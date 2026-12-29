import { useCallback, useEffect, useMemo, useState } from "react";

const API_BASE = "/api/v1";

export const emptyForm = {
  name: "",
  template: "",
  audienceType: "ALL_CONTACTS",
  date: "",
  time: "18:00",
};

export const getContactId = (contact) => contact?.id;
export const getCampaignId = (campaign) => campaign?.id;

async function apiRequest(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    credentials: "include",
    ...options,
    headers: options.body ? { "Content-Type": "application/json" } : {},
  });

  let data;
  try {
    data = await response.json();
  } catch {
    throw new Error("The server returned an invalid response.");
  }

  if (!response.ok || data.success === false) {
    throw new Error(
      data.message || data.error || `Request failed (${response.status}).`,
    );
  }
  return data;
}

const pad = (n) => String(n).padStart(2, "0");
const toDate = (d) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export default function useCampaigns() {
  const [form, setForm] = useState(emptyForm);
  const [campaigns, setCampaigns] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [groups, setGroups] = useState([]);
  const [selectedContacts, setSelectedContacts] = useState([]);
  const [selectedGroups, setSelectedGroups] = useState([]);
  const [statusFilter, setStatusFilter] = useState("all");
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loadingEdit, setLoadingEdit] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("success");

  const today = useMemo(() => toDate(new Date()), []);

  const notify = useCallback((text, type = "success") => {
    setMessage(text);
    setMessageType(type);
  }, []);

  const updateForm = useCallback((event) => {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  }, []);

  const loadCampaigns = useCallback(async () => {
    try {
      const data = await apiRequest("/campaigns");
      setCampaigns(data.campaigns);
    } catch (error) {
      notify(error.message, "error");
    } finally {
      setLoading(false);
    }
  }, [notify]);

  const loadOptions = useCallback(async () => {
    try {
      const [c, t, g] = await Promise.all([
        apiRequest("/contacts?limit=100"),
        apiRequest("/templates"),
        apiRequest("/groups"),
      ]);
      setContacts(c.contacts);
      setTemplates(t.templates);
      setGroups(g.groups);
    } catch (error) {
      notify(error.message, "error");
    }
  }, [notify]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadOptions();
      loadCampaigns();
    }, 0);
    return () => clearTimeout(timer);
  }, [loadOptions, loadCampaigns]);

  const refreshData = useCallback(async () => {
    setRefreshing(true);
    try {
      await Promise.all([loadOptions(), loadCampaigns()]);
    } finally {
      setRefreshing(false);
    }
  }, [loadOptions, loadCampaigns]);

  const toggleContact = useCallback((id) => {
    setSelectedContacts((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id],
    );
  }, []);

  const resetForm = useCallback(() => {
    setForm(emptyForm);
    setEditingId(null);
    setSelectedContacts([]);
    setSelectedGroups([]);
    setMessage("");
  }, []);

  const handleFilterChange = useCallback((event) => {
    setStatusFilter(event.target.value);
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage("");

    const name = form.name.trim();
    const template = templates.find(
      (t) => String(t.id) === String(form.template),
    );

    if (!name || (!editingId && !template)) {
      return notify("Enter a campaign name and choose a template.", "error");
    }
    if (
      !editingId &&
      form.audienceType === "SELECTED_CONTACTS" &&
      !selectedContacts.length
    ) {
      return notify("Select at least one contact.", "error");
    }
    if (
      !editingId &&
      form.audienceType === "GROUPS" &&
      !selectedGroups.length
    ) {
      return notify("Select at least one group.", "error");
    }

    let schedule = {};
    if (form.date) {
      const when = new Date(`${form.date}T${form.time}`);
      if (!form.time || !(when.getTime() > Date.now() + 60 * 1000)) {
        return notify("Choose a time at least 2 minutes from now.", "error");
      }
      schedule = {
        scheduledAt: when.toISOString(),
        timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      };
    }

    let audience;
    if (form.audienceType === "SELECTED_CONTACTS") {
      audience = { addContactIds: selectedContacts };
    } else if (form.audienceType === "GROUPS") {
      audience = {
        sources: selectedGroups.map((groupId) => ({ type: "GROUP", groupId })),
      };
    }

    const payload = editingId
      ? { name, ...schedule }
      : {
          name,
          templateName: template.name,
          defaultLanguage: template.language,
          audience,
          ...schedule,
        };

    setSaving(true);
    try {
      await apiRequest(editingId ? `/campaigns/${editingId}` : "/campaigns", {
        method: editingId ? "PATCH" : "POST",
        body: JSON.stringify(payload),
      });
      resetForm();
      notify(editingId ? "Campaign updated." : "Campaign saved.");
      await loadCampaigns();
    } catch (error) {
      notify(error.message, "error");
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = async (id) => {
    setMessage("");
    setLoadingEdit(true);
    try {
      const { campaign } = await apiRequest(`/campaigns/${id}`);
      const when = campaign.scheduledAt ? new Date(campaign.scheduledAt) : null;

      setForm({
        ...emptyForm,
        name: campaign.name,
        date: when ? toDate(when) : "",
        time: when
          ? `${pad(when.getHours())}:${pad(when.getMinutes())}`
          : "18:00",
      });
      setEditingId(campaign.id);
      document
        .getElementById("campaign-create-card")
        ?.scrollIntoView({ behavior: "smooth" });
    } catch (error) {
      notify(error.message, "error");
    } finally {
      setLoadingEdit(false);
    }
  };

  return {
    form,
    updateForm,
    campaigns,
    contacts,
    templates,
    setTemplates,
    groups,
    selectedContacts,
    selectedGroups,
    setSelectedGroups,
    toggleContact,
    statusFilter,
    handleFilterChange,
    editingId,
    loading,
    refreshing,
    saving,
    setSaving,
    loadingEdit,
    message,
    messageType,
    setMessage,
    notify,
    today,
    refreshData,
    resetForm,
    handleSubmit,
    handleEdit,
  };
}
