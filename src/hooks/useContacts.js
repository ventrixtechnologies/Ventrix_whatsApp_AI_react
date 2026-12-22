import { useMemo, useState } from "react";

const initialContacts = [
  {
    id: 1,
    name: "Kiran Reddy",
    phone: "+91 9456789567",
    lang: "Telugu",
    tag: "Customer",
  },
  {
    id: 2,
    name: "Priya Mehta",
    phone: "+91 9765432431",
    lang: "English",
    tag: "Hot Lead",
  },
  {
    id: 3,
    name: "Rahul Sharma",
    phone: "+91 9876543210",
    lang: "Hindi",
    tag: "Follow-up",
  },
  {
    id: 4,
    name: "Lakshmi Devi",
    phone: "+91 9345678812",
    lang: "Telugu",
    tag: "Interested",
  },
];

export function useContacts() {
  const [contacts, setContacts] = useState(initialContacts);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const [search, setSearch] = useState("");
  const [languageFilter, setLanguageFilter] = useState("all");
  const [tagFilter, setTagFilter] = useState("all");

  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    lang: "Telugu",
    tag: "Customer",
  });

  const [isTagging, setIsTagging] = useState(false);

  // Add contact
  const openAdd = () => setIsAddModalOpen(true);

  const closeAdd = () => {
    setIsAddModalOpen(false);
    setFormData({
      name: "",
      phone: "",
      lang: "Telugu",
      tag: "Customer",
    });
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const saveContact = (e) => {
    e.preventDefault();

    const { name, phone, lang, tag } = formData;

    if (!name.trim() || !phone.trim()) {
      alert("Enter name and phone number.");
      return;
    }

    const newContact = {
      id: Date.now(),
      name: name.trim(),
      phone: phone.trim(),
      lang,
      tag,
    };

    setContacts((prev) => [newContact, ...prev]);

    closeAdd();

    alert(
      `Contact "${name}" added. AI will auto-tag it based on chat history.`,
    );
  };

  // Delete contact
  const deleteContact = (id) => {
    if (!window.confirm("Delete this contact?")) return;

    setContacts((prev) => prev.filter((contact) => contact.id !== id));
  };

  // Search and filter contacts
  const filteredContacts = useMemo(() => {
    return contacts.filter((contact) => {
      const query = search.toLowerCase();

      const matchesSearch =
        contact.name.toLowerCase().includes(query) ||
        contact.phone.toLowerCase().includes(query);

      const matchesLanguage =
        languageFilter === "all" || contact.lang === languageFilter;

      const matchesTag = tagFilter === "all" || contact.tag === tagFilter;

      return matchesSearch && matchesLanguage && matchesTag;
    });
  }, [contacts, search, languageFilter, tagFilter]);

  // AI Auto-tagging simulation
  const autoTag = () => {
    if (isTagging) return;

    setIsTagging(true);

    setTimeout(() => {
      setIsTagging(false);

      alert(
        "AI tagged all contacts successfully. 86% accuracy based on chat history.",
      );
    }, 1500);
  };

  // Import CSV
  const importContacts = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.name.toLowerCase().endsWith(".csv")) {
      alert("Please upload a CSV file.");
      e.target.value = "";
      return;
    }

    const reader = new FileReader();

    reader.onload = (event) => {
      try {
        const lines = event.target.result.split(/\r?\n/).filter(Boolean);

        const imported = lines
          .slice(1)
          .map((line, index) => {
            const values = line
              .split(",")
              .map((value) => value.trim().replace(/^"|"$/g, ""));

            const [name, phone, lang, tag] = values;

            if (!name || !phone) return null;

            return {
              id: Date.now() + index,
              name,
              phone,
              lang: lang || "English",
              tag: tag || "Customer",
            };
          })
          .filter(Boolean);

        if (imported.length === 0) {
          alert("No valid contacts found in the CSV file.");
          return;
        }

        setContacts((prev) => [...imported, ...prev]);

        alert(`${imported.length} contacts imported successfully.`);
      } catch {
        alert("Unable to import CSV file.");
      } finally {
        e.target.value = "";
      }
    };

    reader.onerror = () => {
      alert("Error reading CSV file.");
      e.target.value = "";
    };

    reader.readAsText(file);
  };

  // Export contacts
  const exportContacts = () => {
    const headers = ["Name", "Phone", "Language", "Tag"];

    const escapeCSV = (value) => `"${String(value ?? "").replace(/"/g, '""')}"`;

    const rows = contacts.map((contact) =>
      [contact.name, contact.phone, contact.lang, contact.tag]
        .map(escapeCSV)
        .join(","),
    );

    const csv = [headers.join(","), ...rows].join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "contacts.csv";
    link.click();

    URL.revokeObjectURL(url);

    alert("Contacts exported.");
  };

  return {
    contacts,
    filteredContacts,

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

    autoTag,
    importContacts,
    exportContacts,
  };
}
