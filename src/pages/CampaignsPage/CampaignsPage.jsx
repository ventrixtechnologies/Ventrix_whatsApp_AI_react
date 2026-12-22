
import { useEffect, useState } from "react";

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
  if (status === "SCHEDULED") {
    return "bg-amber-50 text-amber-700 ring-amber-200";
  }

  if (["SENT", "COMPLETED"].includes(status)) {
    return "bg-emerald-50 text-emerald-700 ring-emerald-200";
  }

  if (status === "ACTIVE") {
    return "bg-teal-50 text-teal-700 ring-teal-200";
  }

  if (status === "CANCELLED") {
    return "bg-slate-100 text-slate-600 ring-slate-200";
  }

  return "bg-blue-50 text-blue-700 ring-blue-200";
}

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10";

const labelClass = "mb-2 block text-sm font-semibold text-slate-700";

function CampaignsPage() {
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

  const notify = (text, type = "success") => {
    setMessage(text);
    setMessageType(type);
  };

  const updateForm = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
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

      if (filter !== "all") {
        params.set("status", filter);
      }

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

      setForm(emptyForm);
      setEditingId(null);
      setSelectedContacts([]);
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

  const scrollToAudience = () => {
    document.getElementById("campaign-audience")?.focus();
  };

  return (
    <div className="min-h-full animate-[fadeUp_0.7s_both] px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-6">

        {/* PAGE TITLE */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-800">
              Campaigns
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Create, manage and schedule your campaigns
            </p>
          </div>

          <button
            type="button"
            onClick={() =>
              document
                .getElementById("campaign-create-card")
                ?.scrollIntoView({ behavior: "smooth" })
            }
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-800 hover:shadow-md"
          >
            <i className="bi bi-plus-lg" />
            Create Campaign
          </button>
        </div>

        {/* AI CAMPAIGN ASSISTANT */}
        <section className="overflow-hidden rounded-2xl bg-gradient-to-r from-emerald-900 via-emerald-700 to-teal-500 p-6 text-white shadow-lg sm:p-8">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15 text-xl">
              <i className="bi bi-stars" />
            </div>

            <div>
              <h2 className="text-xl font-bold">
                AI Campaign Assistant
              </h2>
              <p className="mt-1 text-sm text-emerald-50">
                Plan your next customer engagement campaign
              </p>
            </div>
          </div>

          <p className="mt-5 max-w-2xl text-sm leading-6 text-emerald-50">
            Describe a campaign idea. AI campaign generation will be
            available when the AI service is connected.
          </p>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <input
              type="text"
              value={aiPrompt}
              onChange={(event) => setAiPrompt(event.target.value)}
              placeholder="Describe the campaign you want to create"
              className="min-w-0 flex-1 rounded-xl border border-white/20 bg-white px-4 py-3.5 text-sm text-slate-800 outline-none placeholder:text-slate-400 focus:ring-4 focus:ring-white/20"
            />

            <button
              type="button"
              onClick={showAiNotice}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-bold text-emerald-800 shadow-sm transition hover:bg-emerald-50"
            >
              <i className="bi bi-robot text-lg" />
              AI Generation
            </button>
          </div>
        </section>

        {/* AI FEATURE CARDS */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-xl text-emerald-700">
              <i className="bi bi-graph-up-arrow" />
            </div>

            <h3 className="font-bold text-slate-800">
              AI Performance Prediction
            </h3>

            <p className="mt-3 min-h-12 text-sm leading-6 text-slate-500">
              Performance predictions require the AI analysis service.
            </p>

            <button
              type="button"
              onClick={showAiNotice}
              className="mt-4 text-sm font-semibold text-emerald-700 hover:text-emerald-900"
            >
              AI unavailable
            </button>
          </article>

          <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-teal-50 text-xl text-teal-700">
              <i className="bi bi-lightbulb" />
            </div>

            <h3 className="font-bold text-slate-800">
              AI Optimization
            </h3>

            <p className="mt-3 min-h-12 text-sm leading-6 text-slate-500">
              Optimization suggestions require AI and campaign performance data.
            </p>

            <button
              type="button"
              onClick={showAiNotice}
              className="mt-4 text-sm font-semibold text-emerald-700 hover:text-emerald-900"
            >
              AI unavailable
            </button>
          </article>

          <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-50 text-xl text-cyan-700">
              <i className="bi bi-people" />
            </div>

            <h3 className="font-bold text-slate-800">
              Audience Analysis
            </h3>

            <p className="mt-3 min-h-12 text-sm leading-6 text-slate-500">
              Select contacts below to create a campaign audience.
            </p>

            <button
              type="button"
              onClick={scrollToAudience}
              className="mt-4 text-sm font-semibold text-emerald-700 hover:text-emerald-900"
            >
              Select Audience
            </button>
          </article>

          <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-green-50 text-xl text-green-700">
              <i className="bi bi-chat-heart" />
            </div>

            <h3 className="font-bold text-slate-800">
              Sentiment Analysis
            </h3>

            <p className="mt-3 min-h-12 text-sm leading-6 text-slate-500">
              Sentiment analysis requires real message and reply data.
            </p>

            <button
              type="button"
              onClick={showAiNotice}
              className="mt-4 text-sm font-semibold text-emerald-700 hover:text-emerald-900"
            >
              Not connected
            </button>
          </article>
        </section>

        {/* NOTIFICATIONS */}
        {message && (
          <div
            role="status"
            className={`flex items-center justify-between gap-4 rounded-xl border px-4 py-3 text-sm ${
              messageType === "error"
                ? "border-red-200 bg-red-50 text-red-700"
                : "border-emerald-200 bg-emerald-50 text-emerald-800"
            }`}
          >
            <span>{message}</span>

            <button
              type="button"
              onClick={() => setMessage("")}
              aria-label="Dismiss"
              className="text-lg font-bold opacity-70 hover:opacity-100"
            >
              ×
            </button>
          </div>
        )}

        {/* CREATE / EDIT CAMPAIGN */}
        <section
          id="campaign-create-card"
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7"
        >
          <div className="mb-7 flex flex-col gap-3 border-b border-slate-100 pb-5 sm:flex-row sm:items-center">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-xl text-emerald-700">
              <i className="bi bi-plus-circle" />
            </div>

            <div>
              <h2 className="text-xl font-bold text-slate-800">
                {editingId ? "Edit Campaign" : "Create New Campaign"}
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Save a draft or schedule it for a future date. Saving does
                not send WhatsApp messages.
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
              <div>
                <label htmlFor="campName" className={labelClass}>
                  Campaign name
                </label>

                <input
                  id="campName"
                  name="name"
                  value={form.name}
                  onChange={updateForm}
                  maxLength={120}
                  placeholder="e.g. Diwali Offer"
                  className={inputClass}
                  required
                />
              </div>

              <div>
                <label htmlFor="campTpl" className={labelClass}>
                  Template name (optional)
                </label>

                <input
                  id="campTpl"
                  name="template"
                  value={form.template}
                  onChange={updateForm}
                  maxLength={100}
                  placeholder="Enter template name"
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="campaign-audience" className={labelClass}>
                  Audience
                </label>

                <select
                  id="campaign-audience"
                  name="audienceType"
                  value={form.audienceType}
                  onChange={updateForm}
                  className={inputClass}
                >
                  <option value="ALL_CONTACTS">All Contacts</option>
                  <option value="SELECTED_CONTACTS">
                    Selected Contacts
                  </option>
                </select>
              </div>
            </div>

            {/* CONTACT SELECTION */}
            {form.audienceType === "SELECTED_CONTACTS" && (
              <div className="rounded-xl border border-emerald-100 bg-emerald-50/40 p-4">
                <div className="mb-3 flex items-center justify-between gap-3">
                  <label className="text-sm font-bold text-slate-800">
                    Select campaign contacts
                  </label>

                  <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">
                    {selectedContacts.length} selected
                  </span>
                </div>

                {contacts.length === 0 ? (
                  <div className="rounded-lg bg-white p-4 text-sm text-slate-500">
                    No contacts found. Add contacts in the Contacts page first.
                  </div>
                ) : (
                  <div className="grid max-h-64 grid-cols-1 gap-2 overflow-y-auto sm:grid-cols-2">
                    {contacts.map((contact) => (
                      <label
                        key={contact.id}
                        className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 bg-white p-3 transition hover:border-emerald-300"
                      >
                        <input
                          type="checkbox"
                          checked={selectedContacts.includes(contact.id)}
                          onChange={() => toggleContact(contact.id)}
                          className="mt-1 h-4 w-4 accent-emerald-700"
                        />

                        <span className="min-w-0">
                          <strong className="block text-sm text-slate-800">
                            {contact.name}
                          </strong>

                          <small className="mt-1 block break-words text-xs text-slate-500">
                            {contact.phone} · {contact.language || "Unknown"} ·{" "}
                            {contact.tag || "General"}
                          </small>
                        </span>
                      </label>
                    ))}
                  </div>
                )}

                <p className="mt-3 text-xs text-slate-500">
                  {selectedContacts.length} contact(s) selected
                </p>
              </div>
            )}

            {/* SCHEDULE */}
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <div>
                <label htmlFor="campDate" className={labelClass}>
                  Schedule date (optional)
                </label>

                <input
                  type="date"
                  id="campDate"
                  name="date"
                  value={form.date}
                  onChange={updateForm}
                  min={new Date().toLocaleDateString("en-CA")}
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="campTime" className={labelClass}>
                  Schedule time
                </label>

                <input
                  type="time"
                  id="campTime"
                  name="time"
                  value={form.time}
                  onChange={updateForm}
                  className={inputClass}
                />
              </div>
            </div>

            {/* MESSAGE */}
            <div>
              <label htmlFor="campMsg" className={labelClass}>
                Campaign message
              </label>

              <textarea
                id="campMsg"
                name="message"
                value={form.message}
                onChange={updateForm}
                maxLength={10000}
                rows={5}
                placeholder="Write your campaign message..."
                className={`${inputClass} resize-y`}
                required
              />

              <p className="mt-1 text-right text-xs text-slate-400">
                {form.message.length}/10000
              </p>
            </div>

            {/* SETTINGS */}
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <div>
                <label htmlFor="campAB" className={labelClass}>
                  A/B Testing
                </label>

                <select
                  id="campAB"
                  name="abTesting"
                  value={form.abTesting}
                  onChange={updateForm}
                  className={inputClass}
                >
                  <option value="false">Off</option>
                  <option value="true">On</option>
                </select>
              </div>

              <div>
                <label htmlFor="campOpt" className={labelClass}>
                  AI Auto-Optimize
                </label>

                <select
                  id="campOpt"
                  name="autoOptimize"
                  value={form.autoOptimize}
                  onChange={updateForm}
                  className={inputClass}
                >
                  <option value="false">Off</option>
                  <option value="true">On</option>
                </select>
              </div>
            </div>

            {/* INFORMATION */}
            <div className="flex items-start gap-3 rounded-xl border border-emerald-100 bg-emerald-50 p-4 text-sm leading-6 text-emerald-900">
              <i className="bi bi-info-circle mt-0.5 text-lg" />

              <p>
                Campaigns are saved in your database. WhatsApp delivery and
                automatic scheduled sending are not enabled yet.
              </p>
            </div>

            {/* FORM BUTTONS */}
            <div className="flex flex-wrap gap-3 border-t border-slate-100 pt-5">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60"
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
                  type="button"
                  onClick={resetForm}
                  className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
                >
                  Cancel Edit
                </button>
              )}
            </div>
          </form>
        </section>

        {/* ALL CAMPAIGNS */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
          <div className="mb-6 flex flex-col gap-4 border-b border-slate-100 pb-5 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="text-xl font-bold text-slate-800">
                <i className="bi bi-list-ul mr-2 text-emerald-700" />
                All Campaigns
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Campaign records retrieved from your database
              </p>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row">
              <select
                value={statusFilter}
                onChange={handleFilterChange}
                aria-label="Filter campaigns by status"
                className={`${inputClass} sm:min-w-40`}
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
                type="button"
                onClick={() => loadCampaigns()}
                disabled={loading}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800 transition hover:bg-emerald-100 disabled:opacity-50"
              >
                <i className="bi bi-arrow-repeat" />
                Refresh
              </button>
            </div>
          </div>

          {loading ? (
            <div className="rounded-xl bg-slate-50 p-10 text-center text-sm text-slate-500">
              <i className="bi bi-arrow-repeat mr-2 animate-spin text-lg text-emerald-700" />
              Loading campaigns...
            </div>
          ) : campaigns.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-5 py-12 text-center">
              <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-2xl text-emerald-700">
                <i className="bi bi-megaphone" />
              </div>

              <h3 className="font-bold text-slate-800">
                No campaigns found.
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                Create your first campaign using the form above.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {campaigns.map((campaign) => {
                const status = campaign.status || "DRAFT";

                const editable = [
                  "DRAFT",
                  "SCHEDULED",
                  "READY",
                ].includes(status);

                return (
                  <article
                    key={campaign.id}
                    className="rounded-xl border border-slate-200 p-4 transition hover:border-emerald-200 hover:shadow-sm sm:p-5"
                  >
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div className="min-w-0">
                        <h3 className="break-words text-lg font-bold text-slate-800">
                          {campaign.name}
                        </h3>

                        <div className="mt-3 grid grid-cols-1 gap-2 text-xs text-slate-500 sm:grid-cols-2">
                          <p>
                            <span className="font-semibold text-slate-600">
                              Created:
                            </span>{" "}
                            {formatDate(campaign.createdAt)}
                          </p>

                          <p>
                            <span className="font-semibold text-slate-600">
                              Audience:
                            </span>{" "}
                            {campaign.audienceType || "ALL_CONTACTS"}
                          </p>

                          <p>
                            <span className="font-semibold text-slate-600">
                              Scheduled:
                            </span>{" "}
                            {formatDate(campaign.scheduledAt)}
                          </p>
                        </div>
                      </div>

                      <span
                        className={`inline-flex w-fit shrink-0 rounded-full px-3 py-1.5 text-xs font-bold ring-1 ${statusClass(
                          status
                        )}`}
                      >
                        {statusLabel(status)}
                      </span>
                    </div>

                    <div className="mt-4 rounded-xl bg-slate-50 p-4 text-sm leading-6 text-slate-600">
                      {campaign.message}
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-3">
                      <div className="rounded-xl bg-emerald-50/70 p-3">
                        <strong className="block text-xl font-bold text-emerald-800">
                          {campaign._count?.contacts ?? 0}
                        </strong>

                        <span className="text-xs text-slate-500">
                          Audience contacts
                        </span>
                      </div>

                      <div className="rounded-xl bg-teal-50/70 p-3">
                        <strong className="block break-words text-sm font-bold text-teal-800">
                          {campaign.template || "—"}
                        </strong>

                        <span className="mt-1 block text-xs text-slate-500">
                          Template
                        </span>
                      </div>
                    </div>

                    <div className="mt-4 flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
                      <span className="text-xs text-slate-400">
                        <i className="bi bi-info-circle mr-1" />
                        WhatsApp sending is not enabled
                      </span>

                      {editable && (
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => handleEdit(campaign.id)}
                            className="inline-flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-100"
                          >
                            <i className="bi bi-pencil" />
                            Edit
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDelete(campaign.id)}
                            className="inline-flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-xs font-semibold text-red-700 transition hover:bg-red-100"
                          >
                            <i className="bi bi-trash" />
                            Delete
                          </button>
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {/* PAGINATION */}
          <div className="mt-6 flex flex-col gap-4 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-slate-500">
              Page {currentPage} of {totalPages} · {totalCampaigns} campaign(s)
            </p>

            <div className="flex gap-2">
              <button
                type="button"
                disabled={currentPage <= 1 || loading}
                onClick={() => handlePageChange(currentPage - 1)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Previous
              </button>

              <button
                type="button"
                disabled={currentPage >= totalPages || loading}
                onClick={() => handlePageChange(currentPage + 1)}
                className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-800 transition hover:bg-emerald-100 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        </section>

      </div>
    </div>
  );
}

export default CampaignsPage;
