import { useEffect, useMemo, useState } from "react";
import "../styles/BulkMessages.css";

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
          : `Request failed (${response.status}).`),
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

  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);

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
        extractList(results[0].value, ["contacts", "items", "results"]),
      );
    } else {
      notify(`Unable to load contacts: ${results[0].reason.message}`, "error");
    }

    if (results[1].status === "fulfilled") {
      setTemplates(
        extractList(results[1].value, ["templates", "items", "results"]),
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
        : [...previous, id],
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
        : [...previous, value],
    );
  };

  const handleTemplateChange = (event) => {
    const id = event.target.value;
    setTemplateId(id);

    const selected = templates.find(
      (template) => String(template.id) === String(id),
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
          : "Bulk message campaign saved as a draft. No WhatsApp messages were sent.",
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
      "WhatsApp delivery is not connected yet. No messages have been sent. Use Save as Draft to store this campaign.",
      "error",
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
      message.toLowerCase().includes(word),
    );

    notify(
      found.length
        ? `Review these potentially spam-like phrases: ${found.join(", ")}`
        : "No obvious spam-like phrases found. This is only a basic text check.",
      found.length ? "error" : "success",
    );
  };

  const previewMessage = message.replace(/\{\{name\}\}/g, "Customer");

  return (
    <div className="bulk-app">
      {mobileSidebarOpen && (
        <button
          className="bulk-overlay"
          onClick={() => setMobileSidebarOpen(false)}
          aria-label="Close navigation"
        />
      )}

      <aside
        className={`bulk-sidebar ${
          mobileSidebarOpen ? "bulk-sidebar-open" : ""
        }`}
      >
        <a href="/" className="bulk-brand">
          <span className="bulk-brand-logo">V</span>
          <span>
            Ventrix AI
            <small>WhatsApp Platform</small>
          </span>
        </a>

        <p className="bulk-menu-label">Workspace</p>

        <nav className="bulk-nav">
          <a href="/dashboard">
            <i className="bi bi-grid" /> Dashboard
          </a>
          <a href="/inbox">
            <i className="bi bi-chat-left-text" /> Inbox
          </a>
          <a href="/contacts">
            <i className="bi bi-people" /> Contacts
          </a>
          <a href="/bulk-messages" className="active">
            <i className="bi bi-send" /> Bulk Messages
          </a>
          <a href="/scheduler">
            <i className="bi bi-calendar3" /> Scheduler
          </a>
          <a href="/campaigns">
            <i className="bi bi-megaphone" /> Campaigns
          </a>
          <a href="/templates">
            <i className="bi bi-file-earmark-text" /> Templates
          </a>
          <a href="/ai-assistant">
            <i className="bi bi-stars" /> AI Assistant
          </a>
          <a href="/analytics">
            <i className="bi bi-bar-chart" /> Analytics
          </a>
        </nav>

        <p className="bulk-menu-label">Account</p>

        <nav className="bulk-nav">
          <a href="/settings">
            <i className="bi bi-gear" /> Settings
          </a>
        </nav>

        <div className="bulk-upgrade">
          <h3>Growth Plan</h3>
          <p>Manage your WhatsApp campaigns and customers.</p>
          <a href="/settings">Account Settings</a>
        </div>
      </aside>

      <main className="bulk-main">
        <header className="bulk-topbar">
          <div className="bulk-topbar-left">
            <button
              className="bulk-mobile-menu"
              onClick={() => setMobileSidebarOpen(true)}
              aria-label="Open navigation"
            >
              <i className="bi bi-list" />
            </button>

            <div>
              <h1>Bulk Messages</h1>
              <p>Send personalised messages to your selected contacts</p>
            </div>
          </div>

          <div className="bulk-profile-area">
            <a href="/dashboard" className="bulk-back">
              <i className="bi bi-arrow-left" /> Back
            </a>

            <button
              className="bulk-avatar"
              onClick={() => setShowProfileMenu((value) => !value)}
              aria-label="Account menu"
            >
              <i className="bi bi-person-fill" />
            </button>

            {showProfileMenu && (
              <div className="bulk-profile-menu">
                <a href="/settings">
                  <i className="bi bi-gear" /> Settings
                </a>
                <a href="/">
                  <i className="bi bi-box-arrow-right" /> Logout
                </a>
              </div>
            )}
          </div>
        </header>

        <section className="bulk-content">
          <div className="bulk-hero">
            <h2>
              <i className="bi bi-stars" /> Create a Bulk Message
            </h2>
            <p>
              Prepare personalised WhatsApp messages for your customers. Select
              contacts, customise your message and save your campaign.
            </p>
            <div className="bulk-hero-stats">
              <span>
                <i className="bi bi-people" /> {contacts.length} Contacts
              </span>
              <span>
                <i className="bi bi-check-circle" /> {selectedContacts.length}{" "}
                Selected
              </span>
              <span>
                <i className="bi bi-file-earmark-text" /> {templates.length}{" "}
                Templates
              </span>
            </div>
          </div>

          {notification && (
            <div
              className={`bulk-notification ${
                notificationType === "error" ? "error" : "success"
              }`}
              role="status"
            >
              {notification}
              <button onClick={() => setNotification("")}>×</button>
            </div>
          )}

          {/* MESSAGE COMPOSER */}
          <section className="bulk-card">
            <div className="bulk-card-heading">
              <div>
                <h2>
                  <i className="bi bi-pencil-square" /> Message Composer
                </h2>
                <p>Create your message and personalise it for each contact.</p>
              </div>
            </div>

            <div className="bulk-field">
              <label htmlFor="bulkTemplate">Choose a template</label>
              <select
                id="bulkTemplate"
                value={templateId}
                onChange={handleTemplateChange}
              >
                <option value="">Start with a blank message</option>
                {templates.map((template) => (
                  <option key={template.id} value={template.id}>
                    {template.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="bulk-field">
              <label>Message tone</label>
              <div className="bulk-pills">
                {["Friendly", "Professional", "Promotional", "Formal"].map(
                  (item) => (
                    <button
                      key={item}
                      className={tone === item ? "selected" : ""}
                      onClick={() => setTone(item)}
                      type="button"
                    >
                      {item}
                    </button>
                  ),
                )}
              </div>
            </div>

            <div className="bulk-field">
              <label htmlFor="bulkMessage">Your message</label>
              <textarea
                id="bulkMessage"
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                maxLength={4000}
                placeholder="Hello {{name}}, we have a special offer for you..."
              />
              <div className="bulk-counter">
                <span>{message.length} / 4000 characters</span>
                <span>Tone: {tone}</span>
              </div>
            </div>

            <div className="bulk-field">
              <label>Personalisation variables</label>
              <div className="bulk-variable-list">
                {["{{name}}", "{{phone}}", "{{business}}"].map((variable) => (
                  <button
                    key={variable}
                    type="button"
                    onClick={() => insertVariable(variable)}
                  >
                    {variable}
                  </button>
                ))}
              </div>
            </div>

            <div className="bulk-field">
              <label>Call-to-action options</label>
              <div className="bulk-cta-list">
                {[
                  "Reply YES",
                  "Call Now",
                  "Visit Website",
                  "Book Appointment",
                ].map((item) => (
                  <button
                    type="button"
                    key={item}
                    className={cta.includes(item) ? "selected" : ""}
                    onClick={() => addCta(item)}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>

            <div className="bulk-field">
              <label>Choose message design</label>
              <div className="bulk-design-grid">
                <button
                  type="button"
                  className={`bulk-design green ${
                    design === "green" ? "selected" : ""
                  }`}
                  onClick={() => setDesign("green")}
                >
                  <strong>WhatsApp Green</strong>
                  <span>Clean and trusted style</span>
                </button>

                <button
                  type="button"
                  className={`bulk-design blue ${
                    design === "blue" ? "selected" : ""
                  }`}
                  onClick={() => setDesign("blue")}
                >
                  <strong>Professional Blue</strong>
                  <span>Corporate business style</span>
                </button>

                <button
                  type="button"
                  className={`bulk-design dark ${
                    design === "dark" ? "selected" : ""
                  }`}
                  onClick={() => setDesign("dark")}
                >
                  <strong>Premium Dark</strong>
                  <span>Elegant dark style</span>
                </button>

                <button
                  type="button"
                  className={`bulk-design festive ${
                    design === "festive" ? "selected" : ""
                  }`}
                  onClick={() => setDesign("festive")}
                >
                  <strong>Festive</strong>
                  <span>Colourful celebration style</span>
                </button>
              </div>
            </div>

            <label className="bulk-checkbox-label">
              <input
                type="checkbox"
                checked={enableAB}
                onChange={(event) => setEnableAB(event.target.checked)}
              />
              Enable A/B Testing
            </label>

            {enableAB && (
              <div className="bulk-field">
                <label htmlFor="bulkMessageB">Version B message</label>
                <textarea
                  id="bulkMessageB"
                  value={messageB}
                  onChange={(event) => setMessageB(event.target.value)}
                  placeholder="Enter an alternative message..."
                />
              </div>
            )}

            {mediaName && (
              <div className="bulk-media-chip">
                <i className="bi bi-paperclip" /> {mediaName}
                <button onClick={() => setMediaName("")}>×</button>
              </div>
            )}

            <div className="bulk-field">
              <label htmlFor="bulkMedia">
                Attach a file name for your draft
              </label>
              <input
                id="bulkMedia"
                type="text"
                value={mediaName}
                onChange={(event) => setMediaName(event.target.value)}
                placeholder="Optional attachment name"
              />
              <small className="bulk-help">
                File uploading and WhatsApp media delivery are not connected
                yet.
              </small>
            </div>
          </section>

          {/* LIVE PREVIEW */}
          <section className="bulk-card">
            <div className="bulk-card-heading">
              <div>
                <h2>
                  <i className="bi bi-phone" /> WhatsApp Live Preview
                </h2>
                <p>Preview how your message text will look.</p>
              </div>
            </div>

            <div className="bulk-preview-wrap">
              <div className={`bulk-whatsapp-preview ${design}`}>
                <div className="bulk-chat-header">
                  <span className="bulk-chat-logo">V</span>
                  <div>
                    <strong>Ventrix AI Assistant</strong>
                    <small>Online · Preview only</small>
                  </div>
                </div>

                <div className="bulk-chat-body">
                  <div className="bulk-chat-bubble">
                    {previewMessage || "Your message preview will appear here."}
                    {mediaName && (
                      <small className="bulk-preview-media">
                        <i className="bi bi-paperclip" /> {mediaName}
                      </small>
                    )}
                    <small className="bulk-chat-time">Preview</small>
                  </div>

                  {cta.map((item) => (
                    <div className="bulk-preview-cta" key={item}>
                      {item}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* SCHEDULE */}
          <section className="bulk-card">
            <div className="bulk-card-heading">
              <div>
                <h2>
                  <i className="bi bi-calendar-check" /> When to send
                </h2>
                <p>Choose when you intend to send this campaign.</p>
              </div>
            </div>

            <div className="bulk-schedule-options">
              <button
                className={scheduleMode === "now" ? "selected" : ""}
                onClick={() => setScheduleMode("now")}
              >
                <i className="bi bi-lightning-charge" />
                <strong>Send Now</strong>
                <small>Save as a draft for immediate sending later</small>
              </button>

              <button
                className={scheduleMode === "later" ? "selected" : ""}
                onClick={() => setScheduleMode("later")}
              >
                <i className="bi bi-calendar-event" />
                <strong>Schedule Later</strong>
                <small>Save your preferred date and time</small>
              </button>
            </div>

            {scheduleMode === "later" && (
              <div className="bulk-schedule-fields">
                <div className="bulk-field">
                  <label htmlFor="bulkScheduleDate">Date</label>
                  <input
                    id="bulkScheduleDate"
                    type="date"
                    value={scheduleDate}
                    min={new Date().toLocaleDateString("en-CA")}
                    onChange={(event) => setScheduleDate(event.target.value)}
                  />
                </div>

                <div className="bulk-field">
                  <label htmlFor="bulkScheduleTime">Time</label>
                  <input
                    id="bulkScheduleTime"
                    type="time"
                    value={scheduleTime}
                    onChange={(event) => setScheduleTime(event.target.value)}
                  />
                </div>
              </div>
            )}

            <div className="bulk-info">
              <i className="bi bi-info-circle" />
              Saving a campaign does not send WhatsApp messages. Actual delivery
              requires WhatsApp Cloud API integration.
            </div>

            <div className="bulk-actions">
              <button
                className="bulk-primary-button"
                onClick={() => setShowConfirm(true)}
                disabled={saving}
              >
                <i className="bi bi-save" /> Save Campaign
              </button>

              <button className="bulk-secondary-button" onClick={sendMessages}>
                <i className="bi bi-send" /> Send Bulk Messages
              </button>

              <button className="bulk-secondary-button" onClick={checkSpam}>
                <i className="bi bi-shield-check" /> Check Spam
              </button>
            </div>
          </section>

          {/* CONTACT SELECTION */}
          <section className="bulk-card">
            <div className="bulk-card-heading bulk-contact-heading">
              <div>
                <h2>
                  <i className="bi bi-people" /> Select Contacts & Leads
                </h2>
                <p>Choose the recipients for your campaign.</p>
              </div>

              <button
                className="bulk-primary-button"
                onClick={() => setShowAddContact(true)}
              >
                <i className="bi bi-person-plus" /> Add Contact
              </button>
            </div>

            <div className="bulk-contact-controls">
              <div className="bulk-field">
                <label htmlFor="bulkFilter">Filter audience</label>
                <select
                  id="bulkFilter"
                  value={filter}
                  onChange={(event) => setFilter(event.target.value)}
                >
                  <option value="all">All Contacts</option>
                  <option value="hot">Hot Leads</option>
                  <option value="telugu">Telugu Speakers</option>
                  <option value="interested">Interested Leads</option>
                </select>
              </div>

              <div className="bulk-contact-buttons">
                <button className="bulk-secondary-button" onClick={selectAll}>
                  <i className="bi bi-check2-all" /> Select All
                </button>
                <button
                  className="bulk-secondary-button"
                  onClick={clearSelection}
                >
                  Clear Selection
                </button>
                <button
                  className="bulk-secondary-button"
                  onClick={loadPageData}
                >
                  <i className="bi bi-arrow-repeat" /> Refresh
                </button>
              </div>
            </div>

            <div className="bulk-selection-count">
              {selectedContacts.length} contact(s) selected
            </div>

            <div className="bulk-contact-list">
              {loading ? (
                <p className="bulk-empty">Loading contacts...</p>
              ) : filteredContacts.length === 0 ? (
                <p className="bulk-empty">No contacts found for this filter.</p>
              ) : (
                filteredContacts.map((contact) => (
                  <label className="bulk-contact-item" key={contact.id}>
                    <div className="bulk-contact-info">
                      <strong>{contact.name || "Unnamed Contact"}</strong>
                      <span>
                        {contact.phone || contact.phoneNumber || "No number"}
                      </span>
                    </div>

                    <span className="bulk-language">
                      {contact.language || "Unknown"}
                    </span>

                    <input
                      type="checkbox"
                      checked={selectedContacts.includes(contact.id)}
                      onChange={() => toggleContact(contact.id)}
                    />
                  </label>
                ))
              )}
            </div>
          </section>

          {/* QUICK SEND */}
          <section className="bulk-card">
            <div className="bulk-card-heading">
              <div>
                <h2>
                  <i className="bi bi-send" /> Send Bulk Messages
                </h2>
                <p>Review your selection before attempting delivery.</p>
              </div>
            </div>

            <div className="bulk-send-summary">
              <div>
                <strong>{selectedContacts.length}</strong>
                <span>Selected contacts</span>
              </div>
              <div>
                <strong>{message.length}</strong>
                <span>Message characters</span>
              </div>
              <div>
                <strong>{scheduleMode === "now" ? "Now" : "Later"}</strong>
                <span>Selected mode</span>
              </div>
            </div>

            <button className="bulk-secondary-button" onClick={sendMessages}>
              <i className="bi bi-send" /> Send to Selected Contacts
            </button>
          </section>
        </section>
      </main>

      {/* SAVE CONFIRMATION */}
      {showConfirm && (
        <div className="bulk-modal">
          <div className="bulk-modal-box">
            <h2>Save Bulk Campaign?</h2>
            <p>
              Save this message for {selectedContacts.length} selected
              contact(s)? No WhatsApp messages will be sent.
            </p>

            <div className="bulk-modal-actions">
              <button
                className="bulk-primary-button"
                onClick={saveDraft}
                disabled={saving}
              >
                {saving ? "Saving..." : "Confirm Save"}
              </button>
              <button
                className="bulk-secondary-button"
                onClick={() => setShowConfirm(false)}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ADD CONTACT MODAL */}
      {showAddContact && (
        <div className="bulk-modal">
          <form className="bulk-modal-box" onSubmit={addContact}>
            <h2>
              <i className="bi bi-person-plus" /> Add New Contact
            </h2>

            <div className="bulk-field">
              <label htmlFor="newContactName">Name</label>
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
              />
            </div>

            <div className="bulk-field">
              <label htmlFor="newContactPhone">WhatsApp Number</label>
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
              />
            </div>

            <div className="bulk-field">
              <label htmlFor="newContactLanguage">Language</label>
              <select
                id="newContactLanguage"
                value={newContact.language}
                onChange={(event) =>
                  setNewContact({
                    ...newContact,
                    language: event.target.value,
                  })
                }
              >
                {[
                  "Telugu",
                  "Hindi",
                  "English",
                  "Marathi",
                  "Gujarati",
                  "Tamil",
                ].map((language) => (
                  <option key={language}>{language}</option>
                ))}
              </select>
            </div>

            <div className="bulk-field">
              <label htmlFor="newContactTag">Tag</label>
              <select
                id="newContactTag"
                value={newContact.tag}
                onChange={(event) =>
                  setNewContact({
                    ...newContact,
                    tag: event.target.value,
                  })
                }
              >
                <option value="hot">Hot Lead</option>
                <option value="interested">Interested</option>
                <option value="followup">Follow-up</option>
                <option value="customer">Customer</option>
              </select>
            </div>

            <div className="bulk-modal-actions">
              <button
                className="bulk-primary-button"
                type="submit"
                disabled={addingContact}
              >
                {addingContact ? "Adding..." : "Add Contact"}
              </button>
              <button
                className="bulk-secondary-button"
                type="button"
                onClick={() => setShowAddContact(false)}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export default BulkMessages;
