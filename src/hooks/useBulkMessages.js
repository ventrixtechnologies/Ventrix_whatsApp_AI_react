import { useCallback, useEffect, useMemo, useState } from "react";
import { api } from "../api";

export const initialContact = {
  name: "",
  phone: "",
  language: "English",
  tag: "hot",
};

export const getContactId = (contact) => contact?._id ?? contact?.id;

const spamWords = [
  "free money",
  "click here",
  "winner",
  "urgent",
  "limited time",
  "act now",
];

const extractList = (response) => {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.contacts)) return response.contacts;
  if (Array.isArray(response?.templates)) return response.templates;
  if (Array.isArray(response?.data)) return response.data;
  if (Array.isArray(response?.result)) return response.result;
  if (Array.isArray(response?.data?.data)) return response.data.data;
  if (Array.isArray(response?.result?.data)) return response.result.data;

  return [];
};

// Backend leadStatus -> UI tag
const toUiContact = (c) => ({
  ...c,
  tag: { HOT_LEAD: "hot", INTERESTED: "interested" }[c.leadStatus] || "",
});

function apiRequest(endpoint, options = {}) {
  const body =
    typeof options.body === "string" ? JSON.parse(options.body) : options.body;

  return api(endpoint, { ...options, body });
}

async function fetchAllContacts() {
  const contacts = [];
  let page = 1;
  let totalPages;
  do {
    const res = await api(`/contacts?limit=100&page=${page}`);
    contacts.push(...(res.contacts || []));
    totalPages = res.pagination?.totalPages || 1;
    page++;
  } while (page <= totalPages);
  return contacts;
}

export default function useBulkMessages() {
  // Main data
  const [contacts, setContacts] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Contact selection
  const [selectedContacts, setSelectedContacts] = useState([]);
  const [filter, setFilter] = useState("all");

  // Message composer
  const [message, setMessage] = useState("");
  const [messageB, setMessageB] = useState("");
  const [campaignName, setCampaignName] = useState("");
  const [templateId, setTemplateId] = useState("");
  const [tone, setTone] = useState("Friendly");
  const [design, setDesign] = useState("green");
  const [enableAB, setEnableAB] = useState(false);
  const [cta, setCta] = useState([]);

  // Prompt
  const [prompt, setPrompt] = useState("");
  const [promptHistory, setPromptHistory] = useState([]);
  const [aiLanguage, setAiLanguage] = useState("English");
  const [aiOptions, setAiOptions] = useState([]);
  const [generating, setGenerating] = useState(false);
  // Media
  const [mediaAttachments, setMediaAttachments] = useState([]);

  // Scheduling
  const [scheduleMode, setScheduleMode] = useState("now");
  const [scheduleDate, setScheduleDate] = useState("");
  const [scheduleTime, setScheduleTime] = useState("18:00");

  // Notifications
  const [notification, setNotification] = useState("");
  const [notificationType, setNotificationType] = useState("success");

  // Campaign saving
  const [saving, setSaving] = useState(false);

  // Add contact modal
  const [showAddContact, setShowAddContact] = useState(false);
  const [newContact, setNewContact] = useState({ ...initialContact });
  const [addingContact, setAddingContact] = useState(false);

  // Confirmation modal
  const [showConfirm, setShowConfirm] = useState(false);

  // Notification helpers
  const notify = useCallback((text, type = "success") => {
    setNotification(text);
    setNotificationType(type);
  }, []);

  const clearNotification = useCallback(() => {
    setNotification("");
  }, []);

  // Load contacts and templates
  const loadPageData = useCallback(async () => {
    setLoading(true);

    try {
      const [contactsResult, templatesResult] = await Promise.allSettled([
        fetchAllContacts(),
        apiRequest("/templates"),
      ]);

      if (contactsResult.status === "fulfilled") {
        setContacts(extractList(contactsResult.value).map(toUiContact));
      } else {
        console.error("Contacts loading error:", contactsResult.reason);
      }

      if (templatesResult.status === "fulfilled") {
        setTemplates(extractList(templatesResult.value));
      } else {
        console.error("Templates loading error:", templatesResult.reason);
      }

      if (
        contactsResult.status === "rejected" &&
        templatesResult.status === "rejected"
      ) {
        notify("Unable to load contacts and templates.", "error");
      } else if (contactsResult.status === "rejected") {
        notify("Unable to load contacts.", "error");
      } else if (templatesResult.status === "rejected") {
        notify("Unable to load templates.", "error");
      }
    } catch (error) {
      console.error("Page loading error:", error);
      notify(error.message || "Unable to load page data.", "error");
    } finally {
      setLoading(false);
    }
  }, [notify]);

  // Initial API loading.
  // Deferring the call avoids the synchronous setState-in-effect lint warning.
  useEffect(() => {
    const timer = setTimeout(() => {
      loadPageData();
    }, 0);

    return () => clearTimeout(timer);
  }, [loadPageData]);

  // Refresh data
  const refreshData = useCallback(async () => {
    setRefreshing(true);

    try {
      await loadPageData();
    } finally {
      setRefreshing(false);
    }
  }, [loadPageData]);

  // Date
  const today = useMemo(() => new Date().toISOString().split("T")[0], []);

  // Filter contacts
  const filteredContacts = useMemo(() => {
    if (filter === "all") return contacts;

    return contacts.filter((contact) => {
      const tag = String(contact.tag || "").toLowerCase();
      const language = String(
        contact.language || contact.lang || "",
      ).toLowerCase();

      if (filter === "hot") return tag === "hot";
      if (filter === "telugu") return language === "telugu";
      if (filter === "interested") return tag === "interested";

      return true;
    });
  }, [contacts, filter]);

  // Contact statistics
  const selectedCount = selectedContacts.length;
  const totalContacts = contacts.length;

  const hotContactsCount = useMemo(
    () =>
      contacts.filter(
        (contact) => String(contact.tag || "").toLowerCase() === "hot",
      ).length,
    [contacts],
  );

  const interestedContactsCount = useMemo(
    () =>
      contacts.filter(
        (contact) => String(contact.tag || "").toLowerCase() === "interested",
      ).length,
    [contacts],
  );

  const allVisibleSelected = useMemo(() => {
    const visibleIds = filteredContacts
      .map(getContactId)
      .filter((id) => id !== undefined && id !== null);

    return (
      visibleIds.length > 0 &&
      visibleIds.every((id) => selectedContacts.includes(id))
    );
  }, [filteredContacts, selectedContacts]);

  // Contact filtering
  const changeFilter = useCallback((value) => {
    setFilter(value);
  }, []);

  // Contact selection
  const toggleContact = useCallback((contactId) => {
    if (contactId === undefined || contactId === null) return;

    setSelectedContacts((previous) =>
      previous.includes(contactId)
        ? previous.filter((id) => id !== contactId)
        : [...previous, contactId],
    );
  }, []);

  const selectAllContacts = useCallback(() => {
    const visibleIds = filteredContacts
      .map(getContactId)
      .filter((id) => id !== undefined && id !== null);

    if (visibleIds.length === 0) return;

    setSelectedContacts((previous) => {
      const allSelected = visibleIds.every((id) => previous.includes(id));

      if (allSelected) {
        return previous.filter((id) => !visibleIds.includes(id));
      }

      return [...new Set([...previous, ...visibleIds])];
    });
  }, [filteredContacts]);

  const clearSelectedContacts = useCallback(() => {
    setSelectedContacts([]);
  }, []);

  // Message composer
  const updateMessage = useCallback((value) => {
    setMessage(value);
  }, []);

  const updateMessageB = useCallback((value) => {
    setMessageB(value);
  }, []);

  const changeTone = useCallback((value) => {
    setTone(value);
  }, []);

  const changeDesign = useCallback((value) => {
    setDesign(value);
  }, []);

  const toggleABTesting = useCallback((value) => {
    setEnableAB(value);
  }, []);

  // Insert personalisation variable
  const insertVariable = useCallback((variable) => {
    setMessage((previous) => (previous ? `${previous} ${variable}` : variable));
  }, []);

  // Template selection
  const selectTemplate = useCallback(
    (value) => {
      setTemplateId(value);

      const selectedTemplate = templates.find(
        (template) => String(template._id ?? template.id) === String(value),
      );

      if (selectedTemplate) {
        setMessage(
          selectedTemplate.message ||
            selectedTemplate.content ||
            selectedTemplate.body ||
            "",
        );
      }
    },
    [templates],
  );

  // CTA selection
  const toggleCTA = useCallback((value) => {
    setCta((previous) =>
      previous.includes(value)
        ? previous.filter((item) => item !== value)
        : [...previous, value],
    );
  }, []);

  // Prompt history
  const updatePrompt = useCallback((value) => {
    setPrompt(value);
  }, []);

  const usePromptHistory = useCallback((value) => {
    setPrompt(value);
  }, []);

  // Real message generation
  const generateMessage = useCallback(async () => {
    const goal = prompt.trim();
    if (goal.length < 5) {
      notify("Describe what you want to send.", "error");
      return;
    }

    setPromptHistory((previous) =>
      [goal, ...previous.filter((item) => item !== goal)].slice(0, 5),
    );
    setGenerating(true);
    setAiOptions([]);

    try {
      const { options } = await api("/ai/campaign", {
        method: "POST",
        body: {
          goal,
          language: aiLanguage,
          tone:
            {
              Friendly: "friendly",
              Professional: "professional",
              Formal: "professional",
              Promotional: "urgent",
            }[tone] || "friendly",
        },
      });
      setAiOptions(options || []);
    } catch (error) {
      notify(error.message, "error");
    } finally {
      setGenerating(false);
    }
  }, [prompt, aiLanguage, tone, notify]);

  // Save the chosen AI message as a template and select it
  const applyAiOption = useCallback(
    async (option) => {
      const slug = String(option.title || "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "_")
        .replace(/^_+|_+$/g, "")
        .slice(0, 60);

      try {
        const { template } = await api("/templates", {
          method: "POST",
          body: {
            name: `bulk_${slug || "ai_message"}_${Date.now().toString(36)}`,
            language: aiLanguage,
            category: "MARKETING",
            body: option.message,
          },
        });
        setTemplates((previous) => [template, ...previous]);
        setTemplateId(template.id);
        setMessage(template.body);
        setAiOptions([]);
        notify("Template saved and selected.");
      } catch (error) {
        notify(error.message, "error");
      }
    },
    [aiLanguage, notify],
  );
  // Media attachments
  const addMediaAttachment = useCallback(
    (files) => {
      if (!files) return;

      const selectedFiles = Array.from(files);

      const attachments = selectedFiles.map((file) => ({
        id: `${Date.now()}-${Math.random()}`,
        name: file.name,
        type: file.type || "unknown",
        size: file.size,
      }));

      if (attachments.length === 0) return;

      setMediaAttachments((previous) => [...previous, ...attachments]);

      notify(
        `${attachments.length} file(s) added to the local preview. File upload is not connected.`,
        "info",
      );
    },
    [notify],
  );

  const removeMediaAttachment = useCallback((attachmentId) => {
    setMediaAttachments((previous) =>
      previous.filter((item) => item.id !== attachmentId),
    );
  }, []);

  const clearMediaAttachments = useCallback(() => {
    setMediaAttachments([]);
  }, []);

  // Preview
  const previewMessage = useMemo(() => {
    return message.replace(/\{\{1\}\}/g, "John");
  }, [message]);

  // Spam checker
  const spamMatches = useMemo(() => {
    const content = message.toLowerCase();
    return spamWords.filter((word) => content.includes(word));
  }, [message]);

  const checkSpam = useCallback(() => {
    if (spamMatches.length > 0) {
      notify(
        `Potential spam phrases found: ${spamMatches.join(", ")}`,
        "warning",
      );
    } else {
      notify("No common spam phrases detected.", "success");
    }

    return {
      isSpam: spamMatches.length > 0,
      matchedWords: spamMatches,
      count: spamMatches.length,
      level:
        spamMatches.length >= 3
          ? "High"
          : spamMatches.length > 0
            ? "Medium"
            : "Low",
    };
  }, [spamMatches, notify]);

  // Scheduling
  const changeScheduleMode = useCallback((value) => {
    setScheduleMode(value);
  }, []);

  const changeScheduleDate = useCallback((value) => {
    setScheduleDate(value);
  }, []);

  const changeScheduleTime = useCallback((value) => {
    setScheduleTime(value);
  }, []);

  // Add contact form
  const updateNewContact = useCallback((field, value) => {
    setNewContact((previous) => ({
      ...previous,
      [field]: value,
    }));
  }, []);

  const openAddContact = useCallback(() => {
    setNewContact({ ...initialContact });
    setShowAddContact(true);
  }, []);

  const closeAddContact = useCallback(() => {
    setShowAddContact(false);
    setNewContact({ ...initialContact });
  }, []);

  const saveContact = useCallback(async () => {
    const name = newContact.name.trim();
    const phone = newContact.phone.trim();

    if (!name || !phone) {
      notify("Please enter the contact name and phone number.", "error");
      return false;
    }

    setAddingContact(true);

    try {
      const result = await apiRequest("/contacts", {
        method: "POST",
        body: JSON.stringify({
          name,
          phone,
          language: newContact.language,
          leadStatus:
            {
              hot: "HOT_LEAD",
              interested: "INTERESTED",
              followup: "FOLLOW_UP",
              customer: "CUSTOMER",
            }[newContact.tag] || "FRESH_LEAD",
        }),
      });

      const savedContact =
        result?.data?.contact || result?.contact || result?.data;

      if (
        savedContact &&
        getContactId(savedContact) !== undefined &&
        getContactId(savedContact) !== null
      ) {
        setContacts((previous) => [...previous, toUiContact(savedContact)]);
      } else {
        await loadPageData();
      }

      setNewContact({ ...initialContact });
      setShowAddContact(false);
      notify("Contact added successfully.", "success");

      return true;
    } catch (error) {
      console.error("Add contact error:", error);
      notify(error.message || "Unable to add contact.", "error");
      return false;
    } finally {
      setAddingContact(false);
    }
  }, [newContact, notify, loadPageData]);

  // Form submit handler used by the component
  const addContact = useCallback(
    async (event) => {
      event?.preventDefault();
      return saveContact();
    },
    [saveContact],
  );

  // Campaign validation
  const validateCampaign = useCallback(() => {
    if (!message.trim()) {
      notify("Please enter your campaign message.", "error");
      return false;
    }

    if (selectedContacts.length === 0) {
      notify("Please select at least one contact.", "error");
      return false;
    }

    if (scheduleMode === "later") {
      if (!scheduleDate || !scheduleTime) {
        notify("Please select a schedule date and time.", "error");
        return false;
      }

      const scheduledAt = new Date(`${scheduleDate}T${scheduleTime}`);

      if (Number.isNaN(scheduledAt.getTime()) || scheduledAt <= new Date()) {
        notify("Please select a future date and time.", "error");
        return false;
      }
    }

    return true;
  }, [
    message,
    selectedContacts,
    scheduleMode,
    scheduleDate,
    scheduleTime,
    notify,
  ]);

  // Create campaign, and send it if sendNow is true
  const submitCampaign = async (sendNow) => {
    if (saving || !validateCampaign()) return false;

    const template = templates.find((t) => String(t.id) === String(templateId));
    if (!template) {
      notify("Please choose a saved template.", "error");
      return false;
    }
    if (message !== template.body) {
      notify("Edited text is not sent. Update it in Templates first.", "error");
      return false;
    }
    if (/\{\{([2-9])\}\}/.test(template.body)) {
      notify(
        "Templates with {{2}} or more are not supported here yet.",
        "error",
      );
      return false;
    }

    setSaving(true);
    let created = false;
    try {
      const later = scheduleMode === "later";
      const { campaign } = await api("/campaigns", {
        method: "POST",
        body: {
          name:
            campaignName.trim() ||
            `Bulk Campaign ${new Date().toLocaleString()}`,
          templateName: template.name,
          defaultLanguage: template.language,
          audience: { addContactIds: selectedContacts },
          ...(later && {
            scheduledAt: new Date(
              `${scheduleDate}T${scheduleTime}`,
            ).toISOString(),
            timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
          }),
        },
      });
      created = true;

      if (later) {
        notify("Campaign scheduled.");
      } else if (sendNow) {
        const r = await api(`/campaigns/${campaign.id}/send`, {
          method: "POST",
        });
        notify(`${r.sentThisClick} sent, ${r.remaining} remaining.`);
      } else {
        notify("Draft saved.");
      }
      setSelectedContacts([]);
      return true;
    } catch (error) {
      notify(
        created ? `Saved but not sent: ${error.message}` : error.message,
        "error",
      );
      return false;
    } finally {
      setShowConfirm(false);
      setSaving(false);
    }
  };

  const saveCampaign = () => submitCampaign(false);
  const saveDraft = saveCampaign;
  const confirmSend = () => submitCampaign(true);

  const openConfirmation = () => {
    if (validateCampaign()) setShowConfirm(true);
  };
  const closeConfirmation = () => setShowConfirm(false);

  const sendMessages = () => {
    if (!validateCampaign()) return;
    if (window.confirm(`Send to ${selectedContacts.length} contact(s)?`)) {
      submitCampaign(true);
    }
  };

  // Reset Composer
  const resetComposer = () => {
    setMessage("");
    setMessageB("");
    setCampaignName("");
    setTemplateId("");
    setTone("Friendly");
    setDesign("green");
    setEnableAB(false);
    setCta([]);
    setPrompt("");
    setPromptHistory([]);
    setMediaAttachments([]);
  };

  // Return values and aliases expected by BulkMessagesContent.jsx
  return {
    // Data
    contacts,
    templates,
    loading,
    refreshing,
    today,

    // Contact selection
    selectedContacts,
    selectedCount,
    filteredContacts,
    filter,
    allVisibleSelected,
    totalContacts,
    hotContactsCount,
    interestedContactsCount,

    // Composer
    message,
    messageB,
    campaignName,
    templateId,
    tone,
    design,
    enableAB,
    cta,

    // Prompt and preview
    prompt,
    promptHistory,
    previewMessage,
    aiLanguage,
    setAiLanguage,
    aiOptions,
    generating,
    applyAiOption,

    // Media
    mediaAttachments,

    // Scheduling
    scheduleMode,
    scheduleDate,
    scheduleTime,

    // Notifications
    notification,
    notificationType,
    saving,

    // Contact modal
    showAddContact,
    newContact,
    addingContact,

    // Confirmation
    showConfirm,

    // Spam checker
    spamMatches,

    // Setters used by the component
    setFilter,
    setMessage,
    setMessageB,
    setCampaignName,
    setTemplateId,
    setPrompt,
    setTone,
    setDesign,
    setScheduleMode,
    setScheduleDate,
    setScheduleTime,
    setEnableAB,
    setNotification,
    setShowAddContact,
    setNewContact,
    setShowConfirm,

    // Notification actions
    notify,
    clearNotification,

    // Data actions
    loadPageData,
    refreshData,

    // Contact actions
    changeFilter,
    toggleContact,
    selectAllContacts,
    clearSelectedContacts,
    openAddContact,
    closeAddContact,
    updateNewContact,
    saveContact,
    addContact,

    // Component-compatible contact selection aliases
    selectAll: selectAllContacts,
    clearSelection: clearSelectedContacts,

    // Message actions
    updateMessage,
    updateMessageB,
    changeTone,
    changeDesign,
    toggleABTesting,
    selectTemplate,
    handleTemplateChange: selectTemplate,
    insertVariable,
    toggleCTA,
    addCta: toggleCTA,

    // Prompt actions
    updatePrompt,
    generateMessage,
    generateBulk: generateMessage,
    usePromptHistory,

    // Media actions
    addMediaAttachment,
    addMedia: addMediaAttachment,
    removeMediaAttachment,
    removeMedia: removeMediaAttachment,
    clearMediaAttachments,

    // Spam checker
    checkSpam,

    // Schedule actions
    changeScheduleMode,
    changeScheduleDate,
    changeScheduleTime,

    // Campaign actions
    validateCampaign,
    saveCampaign,
    saveDraft,
    sendMessages,
    confirmSend,

    // Confirmation actions
    openConfirmation,
    closeConfirmation,

    // Other
    resetComposer,
  };
}
