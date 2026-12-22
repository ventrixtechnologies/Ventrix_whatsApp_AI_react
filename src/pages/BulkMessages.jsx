
import { useEffect, useMemo, useState } from "react";

const API_BASE = "http://127.0.0.1:4000/api/v1";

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
        (response.status === 401
          ? "Please log in again."
          : `Request failed (${response.status}).`)
    );
  }

  return data;
}

function extractList(data, keys) {
  if (Array.isArray(data)) return data;

  let current = data;

  for (let i = 0; i < 4 && current; i++) {
    for (const key of keys) {
      if (Array.isArray(current[key])) return current[key];
    }

    if (current.data && typeof current.data === "object") {
      current = current.data;
    } else if (current.result && typeof current.result === "object") {
      current = current.result;
    } else {
      break;
    }
  }

  return [];
}

const initialContact = {
  name: "",
  phone: "",
  language: "English",
  tag: "hot",
};

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10";

const labelClass = "mb-2 block text-sm font-semibold text-slate-700";

function SectionCard({ title, description, icon, children, className = "" }) {
  return (
    <section
      className={`rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 ${className}`}
    >
      <div className="mb-6 flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
          <i className={`bi ${icon} text-lg`} />
        </div>
        <div>
          <h2 className="text-lg font-bold text-slate-800">{title}</h2>
          <p className="mt-1 text-sm text-slate-500">{description}</p>
        </div>
      </div>
      {children}
    </section>
  );
}

function BulkMessages() {
  const [contacts, setContacts] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [selectedContacts, setSelectedContacts] = useState([]);
  const [filter, setFilter] = useState("all");

  const [message, setMessage] = useState("");
  const [messageB, setMessageB] = useState("");
  const [templateId, setTemplateId] = useState("");
  const [tone, setTone] = useState("Friendly");
  const [design, setDesign] = useState("green");
  const [scheduleMode, setScheduleMode] = useState("now");
  const [scheduleDate, setScheduleDate] = useState("");
  const [scheduleTime, setScheduleTime] = useState("18:00");
  const [enableAB, setEnableAB] = useState(false);
  const [cta, setCta] = useState([]);
  const [mediaName, setMediaName] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notification, setNotification] = useState("");
  const [notificationType, setNotificationType] = useState("success");

  const [showAddContact, setShowAddContact] = useState(false);
  const [newContact, setNewContact] = useState(initialContact);
  const [addingContact, setAddingContact] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const notify = (text, type = "success") => {
    setNotification(text);
    setNotificationType(type);
  };

  useEffect(() => {
    loadPageData();
  }, []);

  async function loadPageData() {
    setLoading(true);

    const results = await Promise.allSettled([
      apiRequest("/contacts"),
      apiRequest("/templates"),
    ]);

    if (results[0].status === "fulfilled") {
      setContacts(
        extractList(results[0].value, ["contacts", "items", "results"])
      );
    } else {
      notify(
        `Unable to load contacts: ${results[0].reason.message}`,
        "error"
      );
    }

    if (results[1].status === "fulfilled") {
      setTemplates(
        extractList(results[1].value, ["templates", "items", "results"])
      );
    }

    setLoading(false);
  }

  const filteredContacts = useMemo(() => {
    return contacts.filter((contact) => {
      const tags = Array.isArray(contact.tags)
        ? contact.tags.join(" ").toLowerCase()
        : String(contact.tag || "").toLowerCase();

      const language = String(contact.language || "").toLowerCase();

      if (filter === "hot") return tags.includes("hot");
      if (filter === "interested") return tags.includes("interested");
      if (filter === "telugu") return language.includes("telugu");

      return true;
    });
  }, [contacts, filter]);

  const toggleContact = (id) => {
    setSelectedContacts((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id]
    );
  };

  const selectAll = () => {
    const visibleIds = filteredContacts.map((contact) => contact.id);

    setSelectedContacts((previous) => [
      ...new Set([...previous, ...visibleIds]),
    ]);
  };

  const clearSelection = () => setSelectedContacts([]);

  const insertVariable = (variable) => {
    setMessage((previous) => `${previous}${variable}`);
  };

  const addCta = (value) => {
    setCta((previous) =>
      previous.includes(value)
        ? previous.filter((item) => item !== value)
        : [...previous, value]
    );
  };

  const handleTemplateChange = (event) => {
    const id = event.target.value;
    setTemplateId(id);

    const selected = templates.find(
      (template) => String(template.id) === String(id)
    );

    if (selected) {
      setMessage(selected.message || selected.content || selected.body || "");
    }
  };

  const addContact = async (event) => {
    event.preventDefault();

    if (!newContact.name.trim() || !newContact.phone.trim()) {
      notify("Enter the contact name and WhatsApp number.", "error");
      return;
    }

    setAddingContact(true);

    try {
      const result = await apiRequest("/contacts", {
        method: "POST",
        body: JSON.stringify({
          name: newContact.name.trim(),
          phone: newContact.phone.trim(),
          language: newContact.language,
          tags: [newContact.tag],
        }),
      });

      const created = result.contact || result.data?.contact;

      if (created) {
        setContacts((previous) => [...previous, created]);
      } else {
        await loadPageData();
      }

      setNewContact(initialContact);
      setShowAddContact(false);
      notify("Contact added successfully.");
    } catch (error) {
      notify(error.message, "error");
    } finally {
      setAddingContact(false);
    }
  };

  const saveDraft = async () => {
    if (!message.trim()) {
      notify("Please enter a message before saving.", "error");
      return;
    }

    if (!selectedContacts.length) {
      notify("Please select at least one contact.", "error");
      return;
    }

    let scheduledAt = null;

    if (scheduleMode === "later") {
      if (!scheduleDate || !scheduleTime) {
        notify("Choose a schedule date and time.", "error");
        return;
      }

      const date = new Date(`${scheduleDate}T${scheduleTime}`);

      if (Number.isNaN(date.getTime()) || date <= new Date()) {
        notify("Choose a future date and time.", "error");
        return;
      }

      scheduledAt = date.toISOString();
    }

    const payload = {
      name: `Bulk Message - ${new Date().toLocaleDateString("en-IN")}`,
      message: message.trim(),
      template: templateId || null,
      audienceType: "SELECTED_CONTACTS",
      contactIds: selectedContacts,
      scheduledAt,
      abTesting: enableAB,
      autoOptimize: false,
    };

    setSaving(true);

    try {
      await apiRequest("/campaigns", {
        method: "POST",
        body: JSON.stringify(payload),
      });

      notify(
        scheduleMode === "later"
          ? "Campaign saved with its scheduled date. WhatsApp delivery is not connected."
          : "Bulk message campaign saved as a draft. No WhatsApp messages were sent."
      );
    } catch (error) {
      notify(error.message, "error");
    } finally {
      setSaving(false);
      setShowConfirm(false);
    }
  };

  const sendMessages = () => {
    if (!selectedContacts.length) {
      notify("Please select at least one contact.", "error");
      return;
    }

    if (!message.trim()) {
      notify("Please enter your message.", "error");
      return;
    }

    notify(
      "WhatsApp delivery is not connected yet. No messages have been sent. Use Save Campaign to store this campaign.",
      "error"
    );
  };

  const checkSpam = () => {
    if (!message.trim()) {
      notify("Enter a message first to check it.", "error");
      return;
    }

    const spamWords = [
      "guaranteed",
      "free money",
      "click immediately",
      "winner",
      "urgent offer",
    ];

    const found = spamWords.filter((word) =>
      message.toLowerCase().includes(word)
    );

    notify(
      found.length
        ? `Review these potentially spam-like phrases: ${found.join(", ")}`
        : "No obvious spam-like phrases found. This is only a basic text check.",
      found.length ? "error" : "success"
    );
  };

  const previewMessage = message.replace(/\{\{name\}\}/g, "Customer");

  const designClasses = {
    green: "bg-emerald-50",
    blue: "bg-blue-50",
    dark: "bg-slate-800",
    festive: "bg-amber-50",
  };

  const previewTextClasses = {
    green: "bg-white text-slate-800",
    blue: "bg-white text-slate-800",
    dark: "bg-slate-700 text-white",
    festive: "bg-white text-slate-800",
  };

  const today = new Date().toLocaleDateString("en-CA");

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl animate-[fadeUp_0.7s_both] space-y-6">

        {/* PAGE HEADING */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-emerald-600">
              <i className="bi bi-send-fill" />
              Campaign Management
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Bulk Messages
            </h1>
            <p className="mt-2 text-sm text-slate-500 sm:text-base">
              Prepare personalised WhatsApp campaigns for your contacts.
            </p>
          </div>

          <button
            type="button"
            onClick={loadPageData}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-emerald-300 hover:text-emerald-700 disabled:opacity-50"
          >
            <i className={`bi bi-arrow-clockwise ${loading ? "animate-spin" : ""}`} />
            Refresh Data
          </button>
        </div>

        {/* HERO */}
        <div className="overflow-hidden rounded-2xl bg-gradient-to-r from-emerald-600 via-emerald-600 to-teal-600 p-6 text-white shadow-lg shadow-emerald-900/10 sm:p-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <div className="mb-3 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-white/15 text-xl">
                <i className="bi bi-stars" />
              </div>
              <h2 className="text-xl font-bold sm:text-2xl">
                Create a Bulk Message
              </h2>
              <p className="mt-2 text-sm leading-6 text-emerald-50 sm:text-base">
                Create a message, choose your audience, preview the content and
                save your campaign.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-3">
              {[
                { value: contacts.length, label: "Contacts", icon: "bi-people" },
                { value: selectedContacts.length, label: "Selected", icon: "bi-check-circle" },
                { value: templates.length, label: "Templates", icon: "bi-file-earmark-text" },
              ].map((item) => (
                <div
                  key={item.label}
                  className="min-w-0 rounded-xl border border-white/15 bg-white/10 p-3 text-center backdrop-blur-sm"
                >
                  <i className={`bi ${item.icon} text-lg text-emerald-100`} />
                  <p className="mt-2 text-xl font-bold">{item.value}</p>
                  <p className="text-xs text-emerald-100">{item.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* NOTIFICATION */}
        {notification && (
          <div
            role="status"
            className={`flex items-start justify-between gap-4 rounded-xl border p-4 text-sm ${
              notificationType === "error"
                ? "border-red-200 bg-red-50 text-red-700"
                : "border-emerald-200 bg-emerald-50 text-emerald-700"
            }`}
          >
            <div className="flex items-start gap-3">
              <i
                className={`bi ${
                  notificationType === "error"
                    ? "bi-exclamation-circle"
                    : "bi-check-circle"
                } mt-0.5`}
              />
              <span>{notification}</span>
            </div>
            <button
              type="button"
              onClick={() => setNotification("")}
              aria-label="Dismiss notification"
              className="shrink-0 text-lg opacity-70 hover:opacity-100"
            >
              ×
            </button>
          </div>
        )}

        {/* MESSAGE COMPOSER */}
        <SectionCard
          title="Message Composer"
          description="Create your message and personalise it for each contact."
          icon="bi-pencil-square"
        >
          <div className="space-y-5">
            <div>
              <label className={labelClass} htmlFor="bulkTemplate">
                Choose a template
              </label>
              <select
                id="bulkTemplate"
                value={templateId}
                onChange={handleTemplateChange}
                className={inputClass}
              >
                <option value="">Start with a blank message</option>
                {templates.map((template) => (
                  <option key={template.id} value={template.id}>
                    {template.name}
                  </option>
                ))}
              </select>
              <p className="mt-2 text-xs text-slate-400">
                {templates.length} available templates
              </p>
            </div>

            <div>
              <label className={labelClass}>Message tone</label>
              <div className="flex flex-wrap gap-2">
                {["Friendly", "Professional", "Promotional", "Formal"].map(
                  (item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setTone(item)}
                      className={`rounded-full border px-4 py-2 text-sm font-medium transition ${
                        tone === item
                          ? "border-emerald-600 bg-emerald-600 text-white"
                          : "border-slate-200 bg-white text-slate-600 hover:border-emerald-300 hover:text-emerald-700"
                      }`}
                    >
                      {item}
                    </button>
                  )
                )}
              </div>
              <p className="mt-2 text-xs text-slate-400">
                Tone is a drafting preference; it does not automatically rewrite your message.
              </p>
            </div>

            <div>
              <label className={labelClass} htmlFor="bulkMessage">
                Your message
              </label>
              <textarea
                id="bulkMessage"
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                maxLength={4000}
                rows={7}
                placeholder="Hello {{name}}, we have a special offer for you..."
                className={`${inputClass} resize-y`}
              />
              <div className="mt-2 flex flex-wrap justify-between gap-2 text-xs text-slate-400">
                <span>{message.length} / 4000 characters</span>
                <span>Tone: {tone}</span>
              </div>
            </div>

            <div>
              <label className={labelClass}>Personalisation variables</label>
              <div className="flex flex-wrap gap-2">
                {["{{name}}", "{{phone}}", "{{business}}"].map((variable) => (
                  <button
                    key={variable}
                    type="button"
                    onClick={() => insertVariable(variable)}
                    className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 font-mono text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100"
                  >
                    + {variable}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className={labelClass}>Call-to-action options</label>
              <div className="flex flex-wrap gap-2">
                {[
                  "Reply YES",
                  "Call Now",
                  "Visit Website",
                  "Book Appointment",
                ].map((item) => (
                  <button
                    type="button"
                    key={item}
                    onClick={() => addCta(item)}
                    className={`rounded-lg border px-3 py-2 text-sm font-medium transition ${
                      cta.includes(item)
                        ? "border-teal-600 bg-teal-50 text-teal-700"
                        : "border-slate-200 text-slate-600 hover:border-teal-300"
                    }`}
                  >
                    {cta.includes(item) ? "✓ " : "+ "}
                    {item}
                  </button>
                ))}
              </div>
              <p className="mt-2 text-xs text-slate-400">
                These options appear in the local preview only.
              </p>
            </div>

            <div>
              <label className={labelClass}>Choose message design</label>
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                {[
                  {
                    id: "green",
                    title: "WhatsApp Green",
                    description: "Clean and trusted style",
                    color: "bg-emerald-500",
                  },
                  {
                    id: "blue",
                    title: "Professional Blue",
                    description: "Corporate business style",
                    color: "bg-blue-500",
                  },
                  {
                    id: "dark",
                    title: "Premium Dark",
                    description: "Elegant dark style",
                    color: "bg-slate-800",
                  },
                  {
                    id: "festive",
                    title: "Festive",
                    description: "Colourful celebration style",
                    color: "bg-amber-400",
                  },
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setDesign(item.id)}
                    className={`rounded-xl border p-4 text-left transition ${
                      design === item.id
                        ? "border-emerald-500 bg-emerald-50 ring-2 ring-emerald-500/10"
                        : "border-slate-200 hover:border-emerald-200"
                    }`}
                  >
                    <span className={`mb-3 block h-2 w-10 rounded-full ${item.color}`} />
                    <strong className="block text-sm text-slate-800">
                      {item.title}
                    </strong>
                    <span className="mt-1 block text-xs text-slate-500">
                      {item.description}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200 p-4 transition hover:border-emerald-300">
              <input
                type="checkbox"
                checked={enableAB}
                onChange={(event) => setEnableAB(event.target.checked)}
                className="h-4 w-4 accent-emerald-600"
              />
              <span>
                <strong className="block text-sm text-slate-700">
                  Enable A/B Testing
                </strong>
                <span className="text-xs text-slate-500">
                  Keep an alternative message version for this campaign.
                </span>
              </span>
            </label>

            {enableAB && (
              <div>
                <label className={labelClass} htmlFor="bulkMessageB">
                  Version B message
                </label>
                <textarea
                  id="bulkMessageB"
                  value={messageB}
                  onChange={(event) => setMessageB(event.target.value)}
                  rows={4}
                  placeholder="Enter an alternative message..."
                  className={`${inputClass} resize-y`}
                />
                <p className="mt-2 text-xs text-slate-400">
                  Version B is retained in this editor. The current campaign API payload only saves Version A.
                </p>
              </div>
            )}

            <div>
              <label className={labelClass} htmlFor="bulkMedia">
                Attachment name
              </label>
              <input
                id="bulkMedia"
                type="text"
                value={mediaName}
                onChange={(event) => setMediaName(event.target.value)}
                placeholder="Optional attachment name"
                className={inputClass}
              />
              <p className="mt-2 text-xs text-slate-400">
                File uploading and WhatsApp media delivery are not connected yet.
              </p>
            </div>
          </div>
        </SectionCard>

        {/* LIVE PREVIEW */}
        <SectionCard
          title="WhatsApp Live Preview"
          description="Preview how your message text and selected design will look."
          icon="bi-phone"
        >
          <div className="mx-auto max-w-md overflow-hidden rounded-2xl border border-slate-200 shadow-sm">
            <div className="flex items-center gap-3 bg-emerald-700 px-4 py-4 text-white">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/20 font-bold">
                V
              </div>
              <div>
                <strong className="block text-sm">Ventrix AI Assistant</strong>
                <span className="text-xs text-emerald-100">Online · Preview only</span>
              </div>
            </div>

            <div className={`min-h-64 space-y-3 p-4 ${designClasses[design]}`}>
              <div className={`ml-auto max-w-[90%] rounded-2xl rounded-tr-sm p-4 shadow-sm ${previewTextClasses[design]}`}>
                <p className="whitespace-pre-wrap break-words text-sm leading-6">
                  {previewMessage || "Your message preview will appear here."}
                </p>

                {mediaName && (
                  <div className="mt-3 flex items-center gap-2 border-t border-slate-200/60 pt-3 text-xs opacity-70">
                    <i className="bi bi-paperclip" />
                    {mediaName}
                  </div>
                )}

                <span className="mt-2 block text-right text-[10px] opacity-50">
                  Preview
                </span>
              </div>

              {cta.map((item) => (
                <div
                  key={item}
                  className="mx-auto max-w-[90%] rounded-xl border border-emerald-200 bg-white px-4 py-3 text-center text-sm font-semibold text-emerald-700 shadow-sm"
                >
                  {item}
                </div>
              ))}
            </div>
          </div>
          <p className="mt-3 text-center text-xs text-slate-400">
            This is a visual preview, not a live WhatsApp conversation.
          </p>
        </SectionCard>

        {/* SCHEDULE */}
        <SectionCard
          title="When to send"
          description="Choose when you intend to send this campaign."
          icon="bi-calendar-check"
        >
          <div className="grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setScheduleMode("now")}
              className={`rounded-xl border p-5 text-left transition ${
                scheduleMode === "now"
                  ? "border-emerald-500 bg-emerald-50 ring-2 ring-emerald-500/10"
                  : "border-slate-200 hover:border-emerald-200"
              }`}
            >
              <i className="bi bi-lightning-charge text-xl text-emerald-600" />
              <strong className="mt-3 block text-sm text-slate-800">
                Save as Draft
              </strong>
              <span className="mt-1 block text-xs text-slate-500">
                Save the campaign without sending messages.
              </span>
            </button>

            <button
              type="button"
              onClick={() => setScheduleMode("later")}
              className={`rounded-xl border p-5 text-left transition ${
                scheduleMode === "later"
                  ? "border-emerald-500 bg-emerald-50 ring-2 ring-emerald-500/10"
                  : "border-slate-200 hover:border-emerald-200"
              }`}
            >
              <i className="bi bi-calendar-event text-xl text-teal-600" />
              <strong className="mt-3 block text-sm text-slate-800">
                Schedule Later
              </strong>
              <span className="mt-1 block text-xs text-slate-500">
                Save your preferred date and time.
              </span>
            </button>
          </div>

          {scheduleMode === "later" && (
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div>
                <label className={labelClass} htmlFor="bulkScheduleDate">
                  Date
                </label>
                <input
                  id="bulkScheduleDate"
                  type="date"
                  value={scheduleDate}
                  min={today}
                  onChange={(event) => setScheduleDate(event.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass} htmlFor="bulkScheduleTime">
                  Time
                </label>
                <input
                  id="bulkScheduleTime"
                  type="time"
                  value={scheduleTime}
                  onChange={(event) => setScheduleTime(event.target.value)}
                  className={inputClass}
                />
              </div>
            </div>
          )}

          <div className="mt-5 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
            <i className="bi bi-info-circle mt-0.5" />
            <p>
              Saving a campaign does not send WhatsApp messages. Actual delivery
              requires WhatsApp Cloud API integration. Scheduling here stores
              the requested date; automatic delivery must be supported by the backend.
            </p>
          </div>

          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => setShowConfirm(true)}
              disabled={saving}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-5 py-3 text-sm font-semibold text-white shadow-md shadow-emerald-600/20 transition hover:-translate-y-0.5 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50"
            >
              <i className="bi bi-save" />
              Save Campaign
            </button>

            <button
              type="button"
              onClick={sendMessages}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-emerald-300 hover:text-emerald-700"
            >
              <i className="bi bi-send" />
              Send Bulk Messages
            </button>

            <button
              type="button"
              onClick={checkSpam}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-teal-300 hover:text-teal-700"
            >
              <i className="bi bi-shield-check" />
              Check Spam
            </button>
          </div>
        </SectionCard>

        {/* CONTACT SELECTION */}
        <SectionCard
          title="Select Contacts & Leads"
          description="Choose the recipients for your campaign."
          icon="bi-people"
        >
          <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="w-full sm:max-w-xs">
              <label className={labelClass} htmlFor="bulkFilter">
                Filter audience
              </label>
              <select
                id="bulkFilter"
                value={filter}
                onChange={(event) => setFilter(event.target.value)}
                className={inputClass}
              >
                <option value="all">All Contacts</option>
                <option value="hot">Hot Leads</option>
                <option value="telugu">Telugu Speakers</option>
                <option value="interested">Interested Leads</option>
              </select>
            </div>

            <button
              type="button"
              onClick={() => setShowAddContact(true)}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700"
            >
              <i className="bi bi-person-plus" />
              Add Contact
            </button>
          </div>

          <div className="mb-4 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={selectAll}
              className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:border-emerald-300 hover:text-emerald-700"
            >
              <i className="bi bi-check2-all mr-1" />
              Select All
            </button>
            <button
              type="button"
              onClick={clearSelection}
              className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:border-red-200 hover:text-red-600"
            >
              Clear Selection
            </button>
            <button
              type="button"
              onClick={loadPageData}
              disabled={loading}
              className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:border-emerald-300 hover:text-emerald-700 disabled:opacity-50"
            >
              <i className="bi bi-arrow-repeat mr-1" />
              Refresh
            </button>
            <span className="ml-auto rounded-full bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-700">
              {selectedContacts.length} selected
            </span>
          </div>

          <div className="overflow-hidden rounded-xl border border-slate-200">
            <div className="hidden grid-cols-[1fr_150px_60px] gap-3 bg-slate-50 px-4 py-3 text-xs font-bold uppercase tracking-wide text-slate-500 sm:grid">
              <span>Contact</span>
              <span>Language</span>
              <span className="text-center">Select</span>
            </div>

            {loading ? (
              <div className="p-8 text-center text-sm text-slate-500">
                <i className="bi bi-arrow-repeat mr-2 animate-spin" />
                Loading contacts...
              </div>
            ) : filteredContacts.length === 0 ? (
              <div className="p-8 text-center">
                <i className="bi bi-people text-3xl text-slate-300" />
                <p className="mt-2 text-sm font-medium text-slate-600">
                  No contacts found for this filter.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {filteredContacts.map((contact) => (
                  <label
                    key={contact.id}
                    className={`grid cursor-pointer grid-cols-[1fr_auto] items-center gap-3 px-4 py-4 transition hover:bg-emerald-50/50 sm:grid-cols-[1fr_150px_60px] ${
                      selectedContacts.includes(contact.id)
                        ? "bg-emerald-50/50"
                        : "bg-white"
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-sm font-bold text-emerald-700">
                        {(contact.name || "U").charAt(0).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <strong className="block truncate text-sm text-slate-800">
                          {contact.name || "Unnamed Contact"}
                        </strong>
                        <span className="block truncate text-xs text-slate-500">
                          {contact.phone || contact.phoneNumber || "No number"}
                        </span>
                      </div>
                    </div>

                    <span className="hidden text-sm text-slate-500 sm:block">
                      {contact.language || "Unknown"}
                    </span>

                    <span className="flex items-center justify-end gap-2 sm:justify-center">
                      <span className="text-xs text-slate-400 sm:hidden">
                        {contact.language || "Unknown"}
                      </span>
                      <input
                        type="checkbox"
                        checked={selectedContacts.includes(contact.id)}
                        onChange={() => toggleContact(contact.id)}
                        className="h-4 w-4 accent-emerald-600"
                      />
                    </span>
                  </label>
                ))}
              </div>
            )}
          </div>
        </SectionCard>

        {/* QUICK SUMMARY */}
        <SectionCard
          title="Campaign Summary"
          description="Review your selection before saving the campaign."
          icon="bi-send"
        >
          <div className="grid gap-3 sm:grid-cols-3">
            {[
              {
                value: selectedContacts.length,
                label: "Selected contacts",
                icon: "bi-people",
              },
              {
                value: message.length,
                label: "Message characters",
                icon: "bi-chat-left-text",
              },
              {
                value: scheduleMode === "now" ? "Draft" : "Later",
                label: "Selected mode",
                icon: "bi-calendar-check",
              },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-xl border border-slate-200 bg-slate-50 p-4"
              >
                <i className={`bi ${item.icon} text-lg text-emerald-600`} />
                <strong className="mt-2 block text-2xl font-bold text-slate-800">
                  {item.value}
                </strong>
                <span className="text-xs text-slate-500">{item.label}</span>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={sendMessages}
            className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-emerald-300 hover:text-emerald-700 sm:w-auto"
          >
            <i className="bi bi-send" />
            Send to Selected Contacts
          </button>
        </SectionCard>
      </div>

      {/* SAVE CONFIRMATION MODAL */}
      {showConfirm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setShowConfirm(false);
            }
          }}
        >
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-xl text-emerald-600">
              <i className="bi bi-save" />
            </div>
            <h2 className="text-xl font-bold text-slate-800">
              Save Bulk Campaign?
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              Save this message for {selectedContacts.length} selected
              contact(s)? No WhatsApp messages will be sent.
            </p>

            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setShowConfirm(false)}
                className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={saveDraft}
                disabled={saving}
                className="rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-50"
              >
                {saving ? "Saving..." : "Confirm Save"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ADD CONTACT MODAL */}
      {showAddContact && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setShowAddContact(false);
            }
          }}
        >
          <form
            className="my-auto w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl"
            onSubmit={addContact}
          >
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-slate-800">
                  Add New Contact
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Add a contact to your audience.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAddContact(false)}
                aria-label="Close modal"
                className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              >
                <i className="bi bi-x-lg" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className={labelClass} htmlFor="newContactName">
                  Name
                </label>
                <input
                  id="newContactName"
                  value={newContact.name}
                  onChange={(event) =>
                    setNewContact({
                      ...newContact,
                      name: event.target.value,
                    })
                  }
                  placeholder="Enter contact name"
                  required
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass} htmlFor="newContactPhone">
                  WhatsApp Number
                </label>
                <input
                  id="newContactPhone"
                  value={newContact.phone}
                  onChange={(event) =>
                    setNewContact({
                      ...newContact,
                      phone: event.target.value,
                    })
                  }
                  placeholder="+91"
                  required
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass} htmlFor="newContactLanguage">
                  Language
                </label>
                <select
                  id="newContactLanguage"
                  value={newContact.language}
                  onChange={(event) =>
                    setNewContact({
                      ...newContact,
                      language: event.target.value,
                    })
                  }
                  className={inputClass}
                >
                  {[
                    "Telugu",
                    "Hindi",
                    "English",
                    "Marathi",
                    "Gujarati",
                    "Tamil",
                  ].map((language) => (
                    <option key={language} value={language}>
                      {language}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={labelClass} htmlFor="newContactTag">
                  Tag
                </label>
                <select
                  id="newContactTag"
                  value={newContact.tag}
                  onChange={(event) =>
                    setNewContact({
                      ...newContact,
                      tag: event.target.value,
                    })
                  }
                  className={inputClass}
                >
                  <option value="hot">Hot Lead</option>
                  <option value="interested">Interested</option>
                  <option value="followup">Follow-up</option>
                  <option value="customer">Customer</option>
                </select>
              </div>
            </div>

            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setShowAddContact(false)}
                className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={addingContact}
                className="rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-50"
              >
                {addingContact ? "Adding..." : "Add Contact"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export default BulkMessages;
