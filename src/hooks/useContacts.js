import { useCallback, useEffect, useMemo, useState } from "react";
import { api } from "../api";
import * as XLSX from "xlsx";

const LEAD_LABELS = {
  FRESH_LEAD: "Fresh lead",
  CUSTOMER: "Customer",
  HOT_LEAD: "Hot Lead",
  INTERESTED: "Interested",
  FOLLOW_UP: "Follow-up",
};

const LABEL_TO_ENUM = Object.fromEntries(
  Object.entries(LEAD_LABELS).map(([key, label]) => [label, key]),
);

const emptyForm = { name: "", phone: "", lang: "Telugu", tag: "Fresh lead" };

// API shape -> UI shape (UI components already use lang / tag)
const toContact = (c) => ({
  id: c.id,
  name: c.name || "",
  phone: c.phone || "",
  lang: c.language || "",
  tag: LEAD_LABELS[c.leadStatus] || "Fresh lead",
  consentStatus: c.consentStatus,
});

// Loads every page, not only the first 100 contacts. No React state in here.
async function fetchContacts() {
  const all = [];
  let page = 1;
  let totalPages;
  do {
    const result = await api(`/contacts?limit=100&page=${page}`);
    all.push(...(Array.isArray(result.contacts) ? result.contacts : []));
    totalPages = result.pagination?.totalPages || 1;
    page++;
  } while (page <= totalPages);
  return all.map(toContact);
}

const loadErrorMessage = (err) =>
  err.status === 401
    ? "Please log in to view your contacts."
    : err.message || "Unable to load contacts.";

function parseCsv(text) {
  const rows = [];
  let row = [];
  let cell = "";
  let quoted = false;
  text = text.replace(/^\uFEFF/, "");

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') quoted = false;
      else cell += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ",") {
      row.push(cell);
      cell = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(cell);
      cell = "";
      if (row.some((c) => c.trim() !== "")) rows.push(row);
      row = [];
    } else cell += ch;
  }
  row.push(cell);
  if (row.some((c) => c.trim() !== "")) rows.push(row);
  return rows;
}

async function readRows(file) {
  if (/\.csv$/i.test(file.name)) return parseCsv(await file.text());

  const wb = XLSX.read(await file.arrayBuffer(), { type: "array" });
  const rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], {
    header: 1,
    defval: "",
  });
  return rows
    .map((r) => r.map(String))
    .filter((r) => r.some((c) => c.trim() !== ""));
}

// "Follow up", "Follow-up", "FOLLOW_UP" ellam same
const toLeadStatus = (value) => {
  const key = String(value || "")
    .trim()
    .toUpperCase()
    .replace(/[\s-]+/g, "_");
  return LEAD_LABELS[key] ? key : "FRESH_LEAD";
};

export function useContacts() {
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const [search, setSearch] = useState("");
  const [languageFilter, setLanguageFilter] = useState("all");
  const [tagFilter, setTagFilter] = useState("all");
  const [formData, setFormData] = useState(emptyForm);
  const [isTagging, setIsTagging] = useState(false);

  // First load: state is only set inside callbacks
  useEffect(() => {
    let cancelled = false;

    fetchContacts()
      .then((list) => {
        if (!cancelled) setContacts(list);
      })
      .catch((err) => {
        if (!cancelled) setError(loadErrorMessage(err));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // Refresh after add / delete / import
  const loadContacts = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setContacts(await fetchContacts());
    } catch (err) {
      setError(loadErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  // Add contact
  const openAdd = () => setIsAddModalOpen(true);

  const closeAdd = () => {
    setIsAddModalOpen(false);
    setFormData(emptyForm);
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const saveContact = async (e) => {
    e.preventDefault();
    if (isSaving) return;

    const { name, phone, lang, tag } = formData;
    if (!name.trim() || !phone.trim()) {
      alert("Enter a contact name and phone number.");
      return;
    }

    setIsSaving(true);
    try {
      await api("/contacts", {
        method: "POST",
        body: {
          name: name.trim(),
          phone: phone.trim(),
          leadStatus: LABEL_TO_ENUM[tag] || "FRESH_LEAD",
          ...(lang ? { language: lang } : {}),
        },
      });
      closeAdd();
      await loadContacts();
    } catch (err) {
      alert(err.message || "Could not save the contact.");
    } finally {
      setIsSaving(false);
    }
  };

  const deleteContact = async (id) => {
    const contact = contacts.find((c) => c.id === id);
    if (!contact) return;
    if (
      !window.confirm(
        `Delete contact "${contact.name}"? This cannot be undone.`,
      )
    )
      return;

    try {
      await api(`/contacts/${encodeURIComponent(id)}`, { method: "DELETE" });
      await loadContacts();
    } catch (err) {
      alert(err.message || "Could not delete the contact.");
    }
  };

  // Opt-in / opt-out
  const toggleOptOut = async (id, isOut) => {
    try {
      await api(
        `/contacts/${encodeURIComponent(id)}/${isOut ? "opt-in" : "opt-out"}`,
        { method: "POST" },
      );
      await loadContacts();
    } catch (err) {
      alert(err.message || "Could not update consent. Please try again.");
    }
  };

  const filteredContacts = useMemo(() => {
    const query = search.trim().toLowerCase();
    return contacts.filter((c) => {
      const matchesSearch =
        c.name.toLowerCase().includes(query) ||
        c.phone.toLowerCase().includes(query);
      const matchesLanguage =
        languageFilter === "all" || c.lang === languageFilter;
      const matchesTag = tagFilter === "all" || c.tag === tagFilter;
      return matchesSearch && matchesLanguage && matchesTag;
    });
  }, [contacts, search, languageFilter, tagFilter]);

  // AI auto-tagging is not connected to the backend yet
  const autoTag = () => {
    if (isTagging) return;
    setIsTagging(true);
    setTimeout(() => {
      setIsTagging(false);
      alert("AI auto-tagging is not connected yet.");
    }, 500);
  };

  // Import CSV (preview/confirm + Excel comes next)
  const importContacts = async (e) => {
    const input = e.target;
    const file = input.files?.[0];
    if (!file) return;

    try {
      const rows = await readRows(file);
      if (rows.length < 2) {
        alert(
          "The file needs a header row (name, phone) and at least one contact.",
        );
        return;
      }

      const head = rows[0].map((h) => h.trim().toLowerCase());
      const nameIdx = head.findIndex((h) => ["name", "full name"].includes(h));
      const phoneIdx = head.findIndex((h) =>
        ["phone", "mobile", "whatsapp", "phone number"].includes(h),
      );
      const langIdx = head.indexOf("language");
      const tagIdx = head.findIndex((h) =>
        ["ai tag", "lead status"].includes(h),
      );

      if (nameIdx === -1 || phoneIdx === -1) {
        alert('The first row must have "name" and "phone" columns.');
        return;
      }

      const list = rows.slice(1).map((r) => ({
        name: r[nameIdx] || "",
        phone: r[phoneIdx] || "",
        language: langIdx === -1 ? "" : r[langIdx] || "",
        leadStatus: toLeadStatus(tagIdx === -1 ? "" : r[tagIdx]),
      }));

      if (
        !window.confirm(
          `${list.length} contacts found. Do all of them agree to receive your WhatsApp messages?`,
        )
      )
        return;

      const result = await api("/contacts/import", {
        method: "POST",
        body: { consentConfirmed: true, contacts: list },
      });

      await loadContacts();
      alert(
        `Imported: ${result.imported}\nAlready existed: ${result.alreadyExisted}\nSkipped: ${result.invalid?.length || 0}`,
      );
    } catch (err) {
      alert(err.message || "Import failed.");
    } finally {
      input.value = "";
    }
  };

  const exportContacts = () => {
    if (!contacts.length) {
      alert("There are no contacts to export.");
      return;
    }

    const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const rows = [
      ["Name", "Phone", "Language", "Lead Status", "Consent"],
      ...contacts.map((c) => [c.name, c.phone, c.lang, c.tag, c.consentStatus]),
    ];
    const csv = rows.map((r) => r.map(esc).join(",")).join("\r\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "ventrix-contacts.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  return {
    contacts,
    filteredContacts,
    loading,
    error,
    isSaving,
    isAddModalOpen,
    isTagging,
    search,
    setSearch,
    languageFilter,
    setLanguageFilter,
    tagFilter,
    setTagFilter,
    formData,
    handleFormChange,
    openAdd,
    closeAdd,
    saveContact,
    deleteContact,
    toggleOptOut,
    autoTag,
    importContacts,
    exportContacts,
    reload: loadContacts,
  };
}
