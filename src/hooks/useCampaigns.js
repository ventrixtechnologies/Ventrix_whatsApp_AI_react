import { useCallback, useEffect, useMemo, useState } from "react";

const API_BASE = "/api/v1";
const PAGE_LIMIT = 20;

export const emptyForm = {
  name: "",
  template: "",
  audienceType: "ALL_CONTACTS",
  date: "",
  time: "18:00",
  message: "",
  abTesting: "false",
  autoOptimize: "false",
};

export const getContactId = (contact) =>
  contact?._id ?? contact?.id ?? contact?.contactId;

export const getCampaignId = (campaign) => campaign?._id ?? campaign?.id;

async function apiRequest(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    credentials: "include",
    ...options,
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...options.headers,
    },
  });

  let data;

  try {
    data = await response.json();
  } catch {
    throw new Error("The server returned an invalid response.");
  }

  if (!response.ok || data.success === false) {
    throw new Error(
      data.message ||
        data.error ||
        (response.status === 401
          ? "Your session has expired. Please log in again."
          : `Request failed (${response.status}).`),
    );
  }

  return data;
}

function getLocalDate() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function extractArray(data, key) {
  if (Array.isArray(data?.[key])) return data[key];
  if (Array.isArray(data?.data?.[key])) return data.data[key];
  if (Array.isArray(data?.result?.[key])) return data.result[key];
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data?.result)) return data.result;

  return [];
}

function getCampaignContacts(campaign) {
  if (!Array.isArray(campaign?.contacts)) return [];

  return campaign.contacts
    .map((item) => {
      if (typeof item === "string") return item;

      return (
        item?.contactId ??
        item?.contact?._id ??
        item?.contact?.id ??
        item?._id ??
        item?.id
      );
    })
    .filter(Boolean);
}

export default function useCampaigns() {
  const [form, setForm] = useState(emptyForm);
  const [campaigns, setCampaigns] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [selectedContacts, setSelectedContacts] = useState([]);

  const [statusFilter, setStatusFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCampaigns, setTotalCampaigns] = useState(0);

  const [editingId, setEditingId] = useState(null);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loadingEdit, setLoadingEdit] = useState(false);

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("success");

  const [aiPrompt, setAiPrompt] = useState("");

  const today = useMemo(() => getLocalDate(), []);

  // Notifications
  const notify = useCallback((text, type = "success") => {
    setMessage(text);
    setMessageType(type);
  }, []);

  const clearMessage = useCallback(() => {
    setMessage("");
  }, []);

  // Load templates
  useEffect(() => {
    apiRequest("/templates")
      .then((data) => setTemplates(extractArray(data, "templates")))
      .catch((error) => notify(error.message, "error"));
  }, [notify]);

  // Form update
  const updateForm = useCallback((event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }, []);

  // Load contacts
  const loadContacts = useCallback(async () => {
    try {
      const data = await apiRequest("/contacts?limit=100");
      setContacts(extractArray(data, "contacts"));
    } catch (error) {
      notify(`Could not load contacts: ${error.message}`, "error");
    }
  }, [notify]);

  // Load campaigns with pagination and status filter
  const loadCampaigns = useCallback(
    async (page = 1, filter = "all") => {
      setLoading(true);

      try {
        const params = new URLSearchParams({
          page: String(page),
          limit: String(PAGE_LIMIT),
        });

        if (filter !== "all") {
          params.set("status", filter);
        }

        const data = await apiRequest(`/campaigns?${params.toString()}`);

        const campaignList = extractArray(data, "campaigns");

        setCampaigns(campaignList);
        setTotalPages(data.pagination?.totalPages || 1);
        setTotalCampaigns(data.pagination?.total ?? campaignList.length);
      } catch (error) {
        setCampaigns([]);
        setTotalPages(1);
        setTotalCampaigns(0);
        notify(error.message, "error");
      } finally {
        setLoading(false);
      }
    },
    [notify],
  );

  // Initial page load.
  // Deferring the request avoids synchronously updating state inside the effect.
  useEffect(() => {
    const timer = setTimeout(() => {
      loadContacts();
      loadCampaigns(1, "all");
    }, 0);

    return () => clearTimeout(timer);
  }, [loadContacts, loadCampaigns]);

  // Refresh both contacts and campaigns
  const refreshData = useCallback(async () => {
    setRefreshing(true);

    try {
      await Promise.all([
        loadContacts(),
        loadCampaigns(currentPage, statusFilter),
      ]);
    } finally {
      setRefreshing(false);
    }
  }, [loadContacts, loadCampaigns, currentPage, statusFilter]);

  // Select / deselect contact
  const toggleContact = useCallback((id) => {
    setSelectedContacts((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id],
    );
  }, []);

  const selectAllContacts = useCallback(() => {
    setSelectedContacts(contacts.map(getContactId).filter(Boolean));
  }, [contacts]);

  const clearSelectedContacts = useCallback(() => {
    setSelectedContacts([]);
  }, []);

  // Reset form
  const resetForm = useCallback(() => {
    setForm({ ...emptyForm });
    setEditingId(null);
    setSelectedContacts([]);
    setMessage("");
  }, []);

  // Change status filter
  const handleFilterChange = useCallback(
    (event) => {
      const value = event.target.value;

      setStatusFilter(value);
      setCurrentPage(1);
      loadCampaigns(1, value);
    },
    [loadCampaigns],
  );

  // Create or update campaign
  const handleSubmit = useCallback(
    async (event) => {
      event.preventDefault();
      setMessage("");

      const name = form.name.trim();
      const template = templates.find(
        (t) => String(t.id) === String(form.template),
      );

      if (!name || (!editingId && !template)) {
        notify("Enter a campaign name and choose a template.", "error");
        return;
      }

      if (
        form.audienceType === "SELECTED_CONTACTS" &&
        selectedContacts.length === 0 &&
        !editingId
      ) {
        notify("Select at least one contact for this audience.", "error");
        return;
      }

      let scheduledAt = null;

      if (form.date) {
        if (!form.time) {
          notify("Please select a schedule time.", "error");
          return;
        }

        const selectedDate = new Date(`${form.date}T${form.time}`);

        if (
          Number.isNaN(selectedDate.getTime()) ||
          selectedDate <= new Date()
        ) {
          notify("Please choose a future date and time.", "error");
          return;
        }

        scheduledAt = selectedDate.toISOString();
      }

      const schedule = scheduledAt
        ? {
            scheduledAt,
            timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
          }
        : {};

      const payload = editingId
        ? { name, ...schedule }
        : {
            name,
            templateName: template.name,
            defaultLanguage: template.language,
            ...(form.audienceType === "SELECTED_CONTACTS" && {
              audience: { addContactIds: selectedContacts },
            }),
            ...schedule,
          };

      setSaving(true);

      try {
        if (editingId) {
          await apiRequest(`/campaigns/${encodeURIComponent(editingId)}`, {
            method: "PATCH",
            body: JSON.stringify(payload),
          });
          notify("Campaign updated successfully.");
        } else {
          await apiRequest("/campaigns", {
            method: "POST",
            body: JSON.stringify(payload),
          });
          notify("Campaign saved successfully.");
        }

        resetForm();
        setCurrentPage(1);
        await loadCampaigns(1, statusFilter);
      } catch (error) {
        notify(error.message, "error");
      } finally {
        setSaving(false);
      }
    },
    [
      form,
      templates,
      selectedContacts,
      editingId,
      statusFilter,
      notify,
      resetForm,
      loadCampaigns,
    ],
  );

  // Edit campaign
  const handleEdit = useCallback(
    async (id) => {
      setMessage("");
      setLoadingEdit(true);

      try {
        const data = await apiRequest(`/campaigns/${encodeURIComponent(id)}`);

        const campaign = data.campaign;

        if (!campaign) {
          throw new Error("Campaign details were not returned.");
        }

        let date = "";
        let time = "18:00";

        if (campaign.scheduledAt) {
          const scheduled = new Date(campaign.scheduledAt);

          if (!Number.isNaN(scheduled.getTime())) {
            const pad = (number) => String(number).padStart(2, "0");

            date = `${scheduled.getFullYear()}-${pad(
              scheduled.getMonth() + 1,
            )}-${pad(scheduled.getDate())}`;

            time = `${pad(scheduled.getHours())}:${pad(
              scheduled.getMinutes(),
            )}`;
          }
        }

        setForm({
          name: campaign.name || "",
          template: campaign.template || "",
          audienceType: campaign.audienceType || "ALL_CONTACTS",
          date,
          time,
          message: campaign.message || "",
          abTesting: String(Boolean(campaign.abTesting)),
          autoOptimize: String(Boolean(campaign.autoOptimize)),
        });

        setSelectedContacts(getCampaignContacts(campaign));
        setEditingId(getCampaignId(campaign) ?? id);

        // Scroll to the form after React updates the edit state.
        setTimeout(() => {
          document
            .getElementById("campaign-create-card")
            ?.scrollIntoView({ behavior: "smooth" });
        }, 0);
      } catch (error) {
        notify(error.message, "error");
      } finally {
        setLoadingEdit(false);
      }
    },
    [notify],
  );

  // Delete campaign
  const handleDelete = useCallback(
    async (id) => {
      if (!window.confirm("Delete this campaign? This cannot be undone.")) {
        return;
      }

      try {
        await apiRequest(`/campaigns/${encodeURIComponent(id)}`, {
          method: "DELETE",
        });

        notify("Campaign deleted successfully.");

        const nextPage =
          campaigns.length === 1 && currentPage > 1
            ? currentPage - 1
            : currentPage;

        setCurrentPage(nextPage);
        await loadCampaigns(nextPage, statusFilter);
      } catch (error) {
        notify(error.message, "error");
      }
    },
    [campaigns.length, currentPage, statusFilter, loadCampaigns, notify],
  );

  // Pagination
  const handlePageChange = useCallback(
    (page) => {
      if (page < 1 || page > totalPages) return;

      setCurrentPage(page);
      loadCampaigns(page, statusFilter);
    },
    [totalPages, statusFilter, loadCampaigns],
  );

  // AI feature placeholder
  const generateCampaign = useCallback(() => {
    if (!aiPrompt.trim()) {
      notify("Type what campaign you want to create.", "error");
      return;
    }

    notify(
      "AI campaign generation is not connected yet. Configure your AI service to enable this feature.",
      "error",
    );
  }, [aiPrompt, notify]);

  // Audience contact count
  const audienceCount = useMemo(() => {
    if (form.audienceType === "ALL_CONTACTS") {
      return contacts.length;
    }

    return selectedContacts.length;
  }, [form.audienceType, contacts.length, selectedContacts.length]);

  // Expose state and handlers to CampaignsContent
  return {
    form,
    setForm,
    updateForm,

    campaigns,
    contacts,
    templates,
    setTemplates,
    selectedContacts,
    setSelectedContacts,
    toggleContact,
    selectAllContacts,
    clearSelectedContacts,
    audienceCount,

    statusFilter,
    setStatusFilter,
    handleFilterChange,

    currentPage,
    totalPages,
    totalCampaigns,
    handlePageChange,

    editingId,
    loading,
    refreshing,
    saving,
    loadingEdit,

    message,
    messageType,
    setMessage,
    notify,
    clearMessage,

    aiPrompt,
    setAiPrompt,
    generateCampaign,

    today,

    loadContacts,
    loadCampaigns,
    refreshData,

    resetForm,
    handleSubmit,
    handleEdit,
    handleDelete,
  };
}
