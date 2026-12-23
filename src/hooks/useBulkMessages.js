import { useCallback, useEffect, useMemo, useState } from "react";

const API_BASE_URL = "http://127.0.0.1:4000/api/v1";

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
  if (Array.isArray(response?.data)) return response.data;
  if (Array.isArray(response?.result)) return response.result;
  if (Array.isArray(response?.data?.data)) return response.data.data;
  if (Array.isArray(response?.result?.data)) return response.result.data;

  return [];
};

async function apiRequest(endpoint, options = {}) {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    credentials: options.credentials ?? "include",
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...options.headers,
    },
  });

  const result = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(result.message || result.error || "Something went wrong");
  }

  return result;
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
  const [templateId, setTemplateId] = useState("");
  const [tone, setTone] = useState("Friendly");
  const [design, setDesign] = useState("green");
  const [enableAB, setEnableAB] = useState(false);
  const [cta, setCta] = useState([]);

  // Prompt
  const [prompt, setPrompt] = useState("");
  const [promptHistory, setPromptHistory] = useState([]);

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
        apiRequest("/contacts"),
        apiRequest("/templates"),
      ]);

      if (contactsResult.status === "fulfilled") {
        setContacts(extractList(contactsResult.value));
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

  // Demo message generation
  const generateMessage = useCallback(() => {
    const promptValue = prompt.trim();

    if (!promptValue) {
      notify("Please enter a message prompt.", "error");
      return;
    }

    setPromptHistory((previous) =>
      [promptValue, ...previous.filter((item) => item !== promptValue)].slice(
        0,
        5,
      ),
    );

    const demoMessage = `Hi {{name}}!

${promptValue}

We would love to hear from you. Reply to this message if you are interested.

Thank you!`;

    setMessage(demoMessage);

    notify(
      "Demo message created. Connect your AI API for real AI generation.",
      "info",
    );
  }, [prompt, notify]);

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
    return message.replace(/\{\{name\}\}/gi, "John");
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
          tag: newContact.tag,
        }),
      });

      const savedContact =
        result?.data?.contact || result?.contact || result?.data;

      if (
        savedContact &&
        getContactId(savedContact) !== undefined &&
        getContactId(savedContact) !== null
      ) {
        setContacts((previous) => [...previous, savedContact]);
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

  // Save campaign
  const saveCampaign = useCallback(async () => {
    if (saving) return false;
    if (!validateCampaign()) return false;

    setSaving(true);

    try {
      const scheduledAt =
        scheduleMode === "later"
          ? new Date(`${scheduleDate}T${scheduleTime}`).toISOString()
          : null;

      const campaignPayload = {
        name: `Bulk Campaign ${new Date().toLocaleDateString()}`,
        message,
        template: templateId || null,
        audienceType: "selected",
        contactIds: selectedContacts,
        scheduledAt,
        abTesting: enableAB,
        autoOptimize: false,
      };

      await apiRequest("/campaigns", {
        method: "POST",
        body: JSON.stringify(campaignPayload),
      });

      notify(
        scheduleMode === "later"
          ? "Campaign schedule saved successfully."
          : "Campaign draft saved successfully.",
        "success",
      );

      setShowConfirm(false);
      return true;
    } catch (error) {
      console.error("Save campaign error:", error);
      notify(error.message || "Unable to save campaign.", "error");
      return false;
    } finally {
      setSaving(false);
    }
  }, [
    saving,
    validateCampaign,
    scheduleMode,
    scheduleDate,
    scheduleTime,
    message,
    templateId,
    selectedContacts,
    enableAB,
    notify,
  ]);

  const saveDraft = useCallback(async () => {
    return saveCampaign();
  }, [saveCampaign]);

  // Confirmation modal
  const openConfirmation = useCallback(() => {
    if (!validateCampaign()) return;
    setShowConfirm(true);
  }, [validateCampaign]);

  const closeConfirmation = useCallback(() => {
    setShowConfirm(false);
  }, []);

  // Sending messages is not connected
  const sendMessages = useCallback(() => {
    notify(
      "WhatsApp delivery is not connected. No messages have been sent. Configure your WhatsApp Business API before sending.",
      "warning",
    );
  }, [notify]);

  const confirmSend = useCallback(async () => {
    return saveCampaign();
  }, [saveCampaign]);

  // Reset composer
  const resetComposer = useCallback(() => {
    setMessage("");
    setMessageB("");
    setTemplateId("");
    setTone("Friendly");
    setDesign("green");
    setEnableAB(false);
    setCta([]);
    setPrompt("");
    setPromptHistory([]);
    setMediaAttachments([]);
  }, []);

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
    templateId,
    tone,
    design,
    enableAB,
    cta,

    // Prompt and preview
    prompt,
    promptHistory,
    previewMessage,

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
