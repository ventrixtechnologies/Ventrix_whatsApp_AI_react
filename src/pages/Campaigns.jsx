
import { useEffect, useState } from "react";
import "../styles/Campaigns.css";

const API_BASE = "http://127.0.0.1:4000/api/v1";
const PAGE_LIMIT = 20;

const emptyForm = {
  name: "",
  template: "",
  audienceType: "ALL_CONTACTS",
  date: "",
  time: "18:00",
  message: "",
  abTesting: "false",
  autoOptimize: "false",
};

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
          ? "Your session has expired. Please log in again."
          : `Request failed (${response.status}).`)
    );
  }

  return data;
}

function formatDate(value) {
  if (!value) return "Not scheduled";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Invalid date";

  return date.toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function statusLabel(status) {
  const labels = {
    DRAFT: "Draft",
    SCHEDULED: "Scheduled",
    ACTIVE: "Active",
    SENT: "Sent",
    COMPLETED: "Completed",
    CANCELLED: "Cancelled",
    READY: "Ready",
  };

  return labels[status] || status || "Unknown";
}

function statusClass(status) {
  if (status === "SCHEDULED") return "campaign-pill-orange";
  if (["SENT", "COMPLETED"].includes(status)) return "campaign-pill-green";
  if (status === "ACTIVE") return "campaign-pill-purple";
  if (status === "CANCELLED") return "campaign-pill-gray";
  return "campaign-pill-blue";
}

function Campaigns() {
  const [form, setForm] = useState(emptyForm);
  const [campaigns, setCampaigns] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [selectedContacts, setSelectedContacts] = useState([]);
  const [statusFilter, setStatusFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCampaigns, setTotalCampaigns] = useState(0);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("success");
  const [aiPrompt, setAiPrompt] = useState("");
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const notify = (text, type = "success") => {
    setMessage(text);
    setMessageType(type);
  };

  const updateForm = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  };

  async function loadContacts() {
    try {
      const data = await apiRequest("/contacts?limit=100");
      setContacts(data.contacts || []);
    } catch (error) {
      notify(`Could not load contacts: ${error.message}`, "error");
    }
  }

  async function loadCampaigns(page = currentPage, filter = statusFilter) {
    setLoading(true);

    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(PAGE_LIMIT),
      });

      if (filter !== "all") params.set("status", filter);

      const data = await apiRequest(`/campaigns?${params.toString()}`);

      setCampaigns(data.campaigns || []);
      setTotalPages(data.pagination?.totalPages || 1);
      setTotalCampaigns(
        data.pagination?.total ?? (data.campaigns || []).length
      );
    } catch (error) {
      setCampaigns([]);
      notify(error.message, "error");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadContacts();
    loadCampaigns(1, "all");
    // Initial page load only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toggleContact = (id) => {
    setSelectedContacts((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id]
    );
  };

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setSelectedContacts([]);
    setMessage("");
  };

  const handleFilterChange = (event) => {
    const value = event.target.value;
    setStatusFilter(value);
    setCurrentPage(1);
    loadCampaigns(1, value);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage("");

    const name = form.name.trim();
    const campaignMessage = form.message.trim();

    if (!name || !campaignMessage) {
      notify("Enter a campaign name and message.", "error");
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

    const payload = {
      name,
      message: campaignMessage,
      template: form.template.trim() || null,
      audienceType: form.audienceType,
      scheduledAt,
      abTesting: form.abTesting === "true",
      autoOptimize: form.autoOptimize === "true",
    };

    if (form.audienceType === "SELECTED_CONTACTS") {
      payload.contactIds = selectedContacts;
    }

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
  };

  const handleEdit = async (id) => {
    setMessage("");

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
            scheduled.getMonth() + 1
          )}-${pad(scheduled.getDate())}`;
          time = `${pad(scheduled.getHours())}:${pad(
            scheduled.getMinutes()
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

      setSelectedContacts(
        (campaign.contacts || []).map((item) => item.contactId)
      );
      setEditingId(campaign.id);

      document
        .getElementById("campaign-create-card")
        ?.scrollIntoView({ behavior: "smooth" });
    } catch (error) {
      notify(error.message, "error");
    }
  };

  const handleDelete = async (id) => {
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
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
    loadCampaigns(page, statusFilter);
  };

  const showAiNotice = () => {
    window.alert(
      "AI features are not connected yet. They will be available after the AI service is configured."
    );
  };

  return (
    <div className="campaigns-app">
      {mobileSidebarOpen && (
        <button
          className="campaigns-overlay"
          aria-label="Close navigation"
          onClick={() => setMobileSidebarOpen(false)}
        />
      )}

      <aside
        className={`campaigns-sidebar ${
          mobileSidebarOpen ? "campaigns-sidebar-open" : ""
        }`}
      >
        <a className="campaigns-brand" href="/">
          <span className="campaigns-brand-mark">V</span>
          <span>Ventrix AI</span>
        </a>

        <div className="campaigns-menu-label">Main Menu</div>

        <nav className="campaigns-nav">
          <a href="/dashboard" className="campaigns-nav-link">
            <i className="bi bi-grid-1x2-fill" /> Dashboard
          </a>
          <a href="/inbox" className="campaigns-nav-link">
            <i className="bi bi-chat-left-text" /> Inbox
          </a>
          <a href="/contacts" className="campaigns-nav-link">
            <i className="bi bi-people" /> Contacts
          </a>
          <a href="/bulk-messages" className="campaigns-nav-link">
            <i className="bi bi-send" /> Bulk Messages
          </a>
          <a href="/scheduler" className="campaigns-nav-link">
            <i className="bi bi-calendar3" /> Scheduler
          </a>
          <a href="/campaigns" className="campaigns-nav-link active">
            <i className="bi bi-megaphone" /> Campaigns
          </a>
          <a href="/templates" className="campaigns-nav-link">
            <i className="bi bi-file-earmark-text" /> Templates
          </a>
          <a href="/ai-assistant" className="campaigns-nav-link">
            <i className="bi bi-stars" /> AI Assistant
          </a>
          <a href="/analytics" className="campaigns-nav-link">
            <i className="bi bi-bar-chart" /> Analytics
          </a>
        </nav>

        <div className="campaigns-menu-label account-label">Account</div>

        <nav className="campaigns-nav">
          <a href="/settings" className="campaigns-nav-link">
            <i className="bi bi-gear" /> Settings
          </a>
        </nav>

        <div className="campaigns-upgrade-card">
          <h3>Ventrix AI</h3>
          <p>Manage your campaigns and audiences.</p>
          <a href="/settings">Account Settings</a>
        </div>
      </aside>

      <main className="campaigns-main">
        <header className="campaigns-topbar">
          <div className="campaigns-topbar-left">
            <button
              className="campaigns-mobile-menu"
              onClick={() => setMobileSidebarOpen(true)}
              aria-label="Open navigation"
            >
              <i className="bi bi-list" />
            </button>

            <div>
              <h1>Campaigns</h1>
              <p>Create, manage and schedule your campaigns</p>
            </div>
          </div>

          <a href="/dashboard" className="campaigns-back-button">
            <i className="bi bi-arrow-left" /> Back
          </a>
        </header>

        <section className="campaigns-content">
          {/* AI CAMPAIGN ASSISTANT */}
          <div className="campaigns-ai-hero">
            <h2>
              <i className="bi bi-stars" /> AI Campaign Assistant
            </h2>
            <p>
              Describe a campaign idea. AI campaign generation will be
              available when the AI service is connected.
            </p>

            <div className="campaigns-ai-prompt">
              <input
                type="text"
                value={aiPrompt}
                onChange={(event) => setAiPrompt(event.target.value)}
                placeholder="Describe the campaign you want to create"
              />
              <button type="button" onClick={showAiNotice}>
                <i className="bi bi-robot" /> AI Generation
              </button>
            </div>
          </div>

          {/* AI TOOLS */}
          <div className="campaigns-ai-grid">
            <article className="campaigns-ai-item">
              <h3>
                <i className="bi bi-graph-up-arrow blue-icon" />
                AI Performance Prediction
              </h3>
              <p>
                Performance predictions will appear when the AI analysis
                service is connected.
              </p>
              <button onClick={showAiNotice}>AI unavailable</button>
            </article>

            <article className="campaigns-ai-item">
              <h3>
                <i className="bi bi-lightbulb orange-icon" />
                AI Optimization
              </h3>
              <p>
                Campaign optimization suggestions require AI and real
                campaign performance data.
              </p>
              <button onClick={showAiNotice}>AI unavailable</button>
            </article>

            <article className="campaigns-ai-item">
              <h3>
                <i className="bi bi-people purple-icon" />
                Audience Analysis
              </h3>
              <p>Select contacts below to create a campaign audience.</p>
              <button
                onClick={() =>
                  document
                    .getElementById("campaign-audience")
                    ?.focus()
                }
              >
                Select Audience
              </button>
            </article>

            <article className="campaigns-ai-item">
              <h3>
                <i className="bi bi-chat-heart green-icon" />
                Sentiment Analysis
              </h3>
              <p>
                Reply sentiment analysis requires real message and reply data.
              </p>
              <button onClick={showAiNotice}>Not connected</button>
            </article>
          </div>

          {message && (
            <div
              className={`campaigns-message ${
                messageType === "error" ? "is-error" : "is-success"
              }`}
              role="status"
            >
              {message}
              <button onClick={() => setMessage("")} aria-label="Dismiss">
                ×
              </button>
            </div>
          )}

          {/* CREATE / EDIT CAMPAIGN */}
          <section
            className="campaigns-card"
            id="campaign-create-card"
          >
            <div className="campaigns-card-heading">
              <div>
                <h2>
                  <i className="bi bi-plus-circle" />
                  {editingId ? "Edit Campaign" : "Create New Campaign"}
                </h2>
                <p>
                  Save a draft or schedule it for a future date. Saving does
                  not send WhatsApp messages.
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="campaigns-form-grid three-columns">
                <div className="campaigns-field">
                  <label htmlFor="campName">Campaign name</label>
                  <input
                    id="campName"
                    name="name"
                    value={form.name}
                    onChange={updateForm}
                    maxLength={120}
                    placeholder="e.g. Diwali Offer — Telugu"
                    required
                  />
                </div>

                <div className="campaigns-field">
                  <label htmlFor="campTpl">
                    Template name (optional)
                  </label>
                  <input
                    id="campTpl"
                    name="template"
                    value={form.template}
                    onChange={updateForm}
                    maxLength={100}
                    placeholder="Enter template name"
                  />
                </div>

                <div className="campaigns-field">
                  <label htmlFor="campaign-audience">Audience</label>
                  <select
                    id="campaign-audience"
                    name="audienceType"
                    value={form.audienceType}
                    onChange={updateForm}
                  >
                    <option value="ALL_CONTACTS">All Contacts</option>
                    <option value="SELECTED_CONTACTS">
                      Selected Contacts
                    </option>
                  </select>
                </div>
              </div>

              {form.audienceType === "SELECTED_CONTACTS" && (
                <div className="campaigns-contact-selection">
                  <label>Select campaign contacts</label>

                  {contacts.length === 0 ? (
                    <div className="campaigns-empty">
                      No contacts found. Add contacts in the Contacts page
                      first.
                    </div>
                  ) : (
                    <div className="campaigns-contact-list">
                      {contacts.map((contact) => (
                        <label
                          className="campaigns-contact-option"
                          key={contact.id}
                        >
                          <input
                            type="checkbox"
                            checked={selectedContacts.includes(contact.id)}
                            onChange={() => toggleContact(contact.id)}
                          />
                          <span>
                            <strong>{contact.name}</strong>
                            <small>
                              {contact.phone} · {contact.language || "Unknown"}{" "}
                              · {contact.tag || "General"}
                            </small>
                          </span>
                        </label>
                      ))}
                    </div>
                  )}

                  <p className="campaigns-help-text">
                    {selectedContacts.length} contact(s) selected
                  </p>
                </div>
              )}

              <div className="campaigns-form-grid two-columns">
                <div className="campaigns-field">
                  <label htmlFor="campDate">Schedule date (optional)</label>
                  <input
                    type="date"
                    id="campDate"
                    name="date"
                    value={form.date}
                    onChange={updateForm}
                    min={new Date().toLocaleDateString("en-CA")}
                  />
                </div>

                <div className="campaigns-field">
                  <label htmlFor="campTime">Schedule time</label>
                  <input
                    type="time"
                    id="campTime"
                    name="time"
                    value={form.time}
                    onChange={updateForm}
                  />
                </div>
              </div>

              <div className="campaigns-field">
                <label htmlFor="campMsg">Campaign message</label>
                <textarea
                  id="campMsg"
                  name="message"
                  value={form.message}
                  onChange={updateForm}
                  maxLength={10000}
                  placeholder="Write your campaign message..."
                  required
                />
              </div>

              <div className="campaigns-form-grid two-columns">
                <div className="campaigns-field">
                  <label htmlFor="campAB">A/B Testing</label>
                  <select
                    id="campAB"
                    name="abTesting"
                    value={form.abTesting}
                    onChange={updateForm}
                  >
                    <option value="false">Off</option>
                    <option value="true">On</option>
                  </select>
                </div>

                <div className="campaigns-field">
                  <label htmlFor="campOpt">AI Auto-Optimize</label>
                  <select
                    id="campOpt"
                    name="autoOptimize"
                    value={form.autoOptimize}
                    onChange={updateForm}
                  >
                    <option value="false">Off</option>
                    <option value="true">On</option>
                  </select>
                </div>
              </div>

              <div className="campaigns-notice">
                <i className="bi bi-info-circle" />
                Campaigns are saved in your database. WhatsApp delivery and
                automatic scheduled sending are not enabled yet.
              </div>

              <div className="campaigns-form-actions">
                <button
                  className="campaigns-primary-button"
                  type="submit"
                  disabled={saving}
                >
                  <i className="bi bi-save" />
                  {saving
                    ? "Saving..."
                    : editingId
                      ? "Update Campaign"
                      : "Save Campaign"}
                </button>

                {editingId && (
                  <button
                    className="campaigns-secondary-button"
                    type="button"
                    onClick={resetForm}
                  >
                    Cancel Edit
                  </button>
                )}
              </div>
            </form>
          </section>

          {/* CAMPAIGN LIST */}
          <section className="campaigns-card">
            <div className="campaigns-card-heading campaigns-list-heading">
              <div>
                <h2>
                  <i className="bi bi-list-ul" />
                  All Campaigns
                </h2>
                <p>Campaign records retrieved from your database</p>
              </div>

              <div className="campaigns-list-controls">
                <select
                  value={statusFilter}
                  onChange={handleFilterChange}
                  aria-label="Filter campaigns by status"
                >
                  <option value="all">All Statuses</option>
                  <option value="DRAFT">Draft</option>
                  <option value="SCHEDULED">Scheduled</option>
                  <option value="ACTIVE">Active</option>
                  <option value="SENT">Sent</option>
                  <option value="COMPLETED">Completed</option>
                  <option value="CANCELLED">Cancelled</option>
                </select>

                <button
                  className="campaigns-secondary-button"
                  onClick={() => loadCampaigns()}
                  disabled={loading}
                >
                  <i className="bi bi-arrow-repeat" />
                  Refresh
                </button>
              </div>
            </div>

            {loading ? (
              <div className="campaigns-empty">Loading campaigns...</div>
            ) : campaigns.length === 0 ? (
              <div className="campaigns-empty">
                <i className="bi bi-megaphone" />
                <strong>No campaigns found.</strong>
                <span>
                  Create your first campaign using the form above.
                </span>
              </div>
            ) : (
              <div className="campaigns-list">
                {campaigns.map((campaign) => {
                  const status = campaign.status || "DRAFT";
                  const editable = [
                    "DRAFT",
                    "SCHEDULED",
                    "READY",
                  ].includes(status);

                  return (
                    <article
                      className="campaigns-list-item"
                      key={campaign.id}
                    >
                      <div className="campaigns-item-top">
                        <div>
                          <h3>{campaign.name}</h3>
                          <p>
                            Created: {formatDate(campaign.createdAt)}
                          </p>
                          <p>
                            Audience: {campaign.audienceType || "ALL_CONTACTS"}
                          </p>
                          <p>
                            Scheduled: {formatDate(campaign.scheduledAt)}
                          </p>
                        </div>

                        <span
                          className={`campaigns-status-pill ${statusClass(
                            status
                          )}`}
                        >
                          {statusLabel(status)}
                        </span>
                      </div>

                      <div className="campaigns-item-message">
                        {campaign.message}
                      </div>

                      <div className="campaigns-item-stats">
                        <div>
                          <strong>
                            {campaign._count?.contacts ?? 0}
                          </strong>
                          <span>Audience contacts</span>
                        </div>
                        <div>
                          <strong>{campaign.template || "—"}</strong>
                          <span>Template</span>
                        </div>
                      </div>

                      <div className="campaigns-item-actions">
                        {editable && (
                          <>
                            <button
                              className="campaigns-secondary-button"
                              onClick={() => handleEdit(campaign.id)}
                            >
                              <i className="bi bi-pencil" /> Edit
                            </button>
                            <button
                              className="campaigns-delete-button"
                              onClick={() => handleDelete(campaign.id)}
                            >
                              <i className="bi bi-trash" /> Delete
                            </button>
                          </>
                        )}

                        <span className="campaigns-delivery-note">
                          WhatsApp sending is not enabled
                        </span>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            <div className="campaigns-pagination">
              <span>
                Page {currentPage} of {totalPages} · {totalCampaigns}{" "}
                campaign(s)
              </span>

              <div>
                <button
                  className="campaigns-secondary-button"
                  disabled={currentPage <= 1 || loading}
                  onClick={() => handlePageChange(currentPage - 1)}
                >
                  Previous
                </button>
                <button
                  className="campaigns-secondary-button"
                  disabled={currentPage >= totalPages || loading}
                  onClick={() => handlePageChange(currentPage + 1)}
                >
                  Next
                </button>
              </div>
            </div>
          </section>
        </section>
      </main>
    </div>
  );
}

export default Campaigns;
