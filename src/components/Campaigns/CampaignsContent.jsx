import { AnimatePresence, motion } from "framer-motion";
import useCampaigns, {
  getContactId,
  getCampaignId,
} from "../../hooks/useCampaigns";

const list = { show: { transition: { staggerChildren: 0.08 } } };
const item = { hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0 } };

const card = "rounded-[20px] border border-[#DCE8E2] bg-white p-5 sm:p-6";
const primary =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#07543A] px-5 text-sm font-bold text-white hover:bg-[#053F2B] disabled:opacity-50";
const secondary =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[#07543A] bg-white px-4 text-sm font-bold text-[#07543A] hover:bg-[#E8F9EE] disabled:opacity-40";
const field =
  "w-full rounded-xl border border-[#DCE8E2] bg-white px-4 py-3 text-sm outline-none focus:border-[#07543A] focus:ring-4 focus:ring-[#C9F5D6]";

function formatDate(value) {
  if (!value) return "Not scheduled";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Invalid date";
  return date.toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

const STATUS = {
  DRAFT: ["Draft", "bg-[#EEF6F2]"],
  SCHEDULED: ["Scheduled", "bg-[#FFE08A]"],
  ACTIVE: ["Active", "bg-[#D8D6FF]"],
  SENT: ["Sent", "bg-[#C9F5D6]"],
  COMPLETED: ["Completed", "bg-[#C9F5D6]"],
  CANCELLED: ["Cancelled", "bg-slate-100"],
  READY: ["Ready", "bg-[#EEF6F2]"],
};

function Label({ text, children }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-bold">{text}</span>
      {children}
    </label>
  );
}

function CampaignsContent() {
  const {
    form,
    updateForm,
    campaigns,
    contacts,
    selectedContacts,
    toggleContact,
    statusFilter,
    currentPage,
    totalPages,
    totalCampaigns,
    editingId,
    loading,
    refreshing,
    saving,
    loadingEdit,
    message,
    messageType,
    setMessage,
    aiPrompt,
    setAiPrompt,
    generateCampaign,
    today,
    handleFilterChange,
    handlePageChange,
    resetForm,
    handleSubmit,
    handleEdit,
    handleDelete,
    refreshData,
  } = useCampaigns();

  const showAiNotice = () => {
    window.alert(
      "AI features are not connected yet. They will be available after the AI service is configured.",
    );
  };

  const tools = [
    [
      "AI Performance Prediction",
      "Predictions will appear when the AI analysis service is connected.",
      "AI unavailable",
      "bg-[#D8D6FF]",
      showAiNotice,
    ],
    [
      "AI Optimization",
      "Suggestions require AI and real campaign performance data.",
      "AI unavailable",
      "bg-[#FFE08A]",
      showAiNotice,
    ],
    [
      "Audience Analysis",
      "Select contacts below to create a campaign audience.",
      "Select Audience",
      "bg-[#C9F5D6]",
      () => document.getElementById("campaign-audience")?.focus(),
    ],
    [
      "Sentiment Analysis",
      "Reply sentiment analysis requires real message and reply data.",
      "Not connected",
      "bg-[#FFD0C2]",
      showAiNotice,
    ],
  ];

  return (
    <motion.section
      variants={list}
      initial="hidden"
      animate="show"
      className="space-y-6 bg-white px-4 py-6 text-[#0B2A20] sm:px-8 lg:px-10"
    >
      <motion.div
        variants={item}
        className="rounded-[20px] bg-[#07543A] p-6 text-white"
      >
        <h2 className="text-xl font-bold">AI Campaign Assistant</h2>
        <p className="mb-4 mt-1 text-sm text-[#E2F5EB]">
          Describe a campaign idea. AI campaign generation will be available
          when the AI service is connected.
        </p>
        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            type="text"
            aria-label="Describe your campaign"
            value={aiPrompt}
            onChange={(event) => setAiPrompt(event.target.value)}
            placeholder="Describe the campaign you want to create"
            className={`${field} min-w-0 flex-1 text-[#0B2A20]`}
          />
          <button
            type="button"
            onClick={generateCampaign}
            className="min-h-11 rounded-xl bg-[#C9F5D6] px-5 text-sm font-bold text-[#07543A]"
          >
            AI Generation
          </button>
        </div>
      </motion.div>

      <motion.div
        variants={item}
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        {tools.map(([title, text, cta, color, onClick]) => (
          <motion.button
            key={title}
            type="button"
            onClick={onClick}
            whileHover={{ y: -4 }}
            className={`flex flex-col rounded-[20px] p-5 text-left ${color}`}
          >
            <span className="font-bold">{title}</span>
            <span className="mt-2 flex-1 text-sm text-[#27443A]">{text}</span>
            <span className="mt-3 text-sm font-bold">{cta}</span>
          </motion.button>
        ))}
      </motion.div>

      {message && (
        <motion.div
          role="status"
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className={`flex justify-between gap-3 rounded-xl p-4 text-sm ${messageType === "error" ? "bg-red-50 text-red-700" : "bg-[#C9F5D6]"}`}
        >
          {message}
          <button
            type="button"
            onClick={() => setMessage("")}
            aria-label="Dismiss notification"
          >
            ×
          </button>
        </motion.div>
      )}

      <motion.div variants={item}>
        <div id="campaign-create-card" className={card}>
          <h2 className="text-xl font-bold">
            {editingId ? "Edit Campaign" : "Create New Campaign"}
          </h2>
          <p className="mb-5 mt-1 text-sm text-[#476158]">
            Save a draft or schedule it for a future date. Saving does not send
            WhatsApp messages.
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 lg:grid-cols-3">
              <Label text="Campaign name">
                <input
                  name="name"
                  value={form.name}
                  onChange={updateForm}
                  maxLength={120}
                  required
                  placeholder="e.g. Diwali Offer — Telugu"
                  className={field}
                />
              </Label>
              <Label text="Template name (optional)">
                <input
                  name="template"
                  value={form.template}
                  onChange={updateForm}
                  maxLength={100}
                  placeholder="Enter template name"
                  className={field}
                />
              </Label>
              <Label text="Audience">
                <select
                  id="campaign-audience"
                  name="audienceType"
                  value={form.audienceType}
                  onChange={updateForm}
                  className={field}
                >
                  <option value="ALL_CONTACTS">All Contacts</option>
                  <option value="SELECTED_CONTACTS">Selected Contacts</option>
                </select>
              </Label>
            </div>

            {form.audienceType === "SELECTED_CONTACTS" && (
              <div className="rounded-xl bg-[#F6FAF8] p-4">
                <p className="mb-3 text-sm font-bold">
                  Select campaign contacts ({selectedContacts.length} selected)
                </p>
                {contacts.length === 0 ? (
                  <p className="text-sm text-[#476158]">
                    No contacts found. Add contacts in the Contacts page first.
                  </p>
                ) : (
                  <div className="grid max-h-64 gap-2 overflow-y-auto sm:grid-cols-2">
                    {contacts.map((contact) => {
                      const id = getContactId(contact);
                      return (
                        <label
                          key={id}
                          className="flex cursor-pointer items-center gap-3 rounded-xl bg-white p-3"
                        >
                          <input
                            type="checkbox"
                            checked={selectedContacts.includes(id)}
                            onChange={() => toggleContact(id)}
                            className="h-4 w-4 accent-[#07543A]"
                          />
                          <span className="min-w-0">
                            <strong className="block truncate text-sm">
                              {contact.name || "Unnamed Contact"}
                            </strong>
                            <span className="block truncate text-xs text-[#476158]">
                              {contact.phone || "No phone"} ·{" "}
                              {contact.language || "Unknown"} ·{" "}
                              {contact.tag || "General"}
                            </span>
                          </span>
                        </label>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <Label text="Schedule date (optional)">
                <input
                  type="date"
                  name="date"
                  value={form.date}
                  onChange={updateForm}
                  min={today}
                  className={field}
                />
              </Label>
              <Label text="Schedule time">
                <input
                  type="time"
                  name="time"
                  value={form.time}
                  onChange={updateForm}
                  className={field}
                />
              </Label>
            </div>

            <Label text={`Campaign message (${form.message.length}/10000)`}>
              <textarea
                name="message"
                value={form.message}
                onChange={updateForm}
                maxLength={10000}
                required
                placeholder="Write your campaign message..."
                className={`${field} min-h-[140px] resize-y`}
              />
            </Label>

            <div className="grid gap-4 sm:grid-cols-2">
              {[
                ["abTesting", "A/B Testing"],
                ["autoOptimize", "AI Auto-Optimize"],
              ].map(([name, text]) => (
                <Label key={name} text={text}>
                  <select
                    name={name}
                    value={form[name]}
                    onChange={updateForm}
                    className={field}
                  >
                    <option value="false">Off</option>
                    <option value="true">On</option>
                  </select>
                </Label>
              ))}
            </div>

            <p className="rounded-xl bg-[#D8D6FF] p-4 text-sm">
              Campaigns are saved in your database. WhatsApp delivery and
              automatic scheduled sending are not enabled yet.
            </p>

            <div className="flex flex-wrap gap-3">
              <button type="submit" disabled={saving} className={primary}>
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
                  disabled={saving}
                  className={secondary}
                >
                  Cancel Edit
                </button>
              )}
            </div>
          </form>
        </div>
      </motion.div>

      <motion.div variants={item} className={card}>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-bold">All Campaigns</h2>
          <div className="flex gap-2">
            <select
              value={statusFilter}
              onChange={handleFilterChange}
              aria-label="Filter campaigns by status"
              className={field}
            >
              <option value="all">All Statuses</option>
              {[
                "DRAFT",
                "SCHEDULED",
                "ACTIVE",
                "SENT",
                "COMPLETED",
                "CANCELLED",
              ].map((status) => (
                <option key={status} value={status}>
                  {STATUS[status][0]}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={refreshData}
              disabled={loading || refreshing}
              className={secondary}
            >
              {refreshing ? "Refreshing..." : "Refresh"}
            </button>
          </div>
        </div>

        {loading ? (
          <p className="animate-pulse py-16 text-center text-sm text-[#476158]">
            Loading campaigns...
          </p>
        ) : campaigns.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#DCE8E2] py-14 text-center">
            <p className="font-bold">No campaigns found.</p>
            <p className="text-sm text-[#476158]">
              Create your first campaign using the form above.
            </p>
          </div>
        ) : (
          <div className="grid gap-3">
            <AnimatePresence>
              {campaigns.map((campaign) => {
                const id = getCampaignId(campaign);
                const status = campaign.status || "DRAFT";
                const [statusText, statusColor] = STATUS[status] || [
                  status,
                  "bg-[#EEF6F2]",
                ];
                return (
                  <motion.article
                    key={id}
                    layout
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="rounded-[20px] bg-[#F6FAF8] p-5"
                  >
                    <div className="mb-3 flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0 text-sm text-[#476158]">
                        <h3 className="break-words text-base font-bold text-[#0B2A20]">
                          {campaign.name || "Untitled Campaign"}
                        </h3>
                        <p>Created: {formatDate(campaign.createdAt)}</p>
                        <p>
                          Audience: {campaign.audienceType || "ALL_CONTACTS"}
                        </p>
                        <p>Scheduled: {formatDate(campaign.scheduledAt)}</p>
                      </div>
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-bold ${statusColor}`}
                      >
                        {statusText}
                      </span>
                    </div>
                    <p className="mb-3 whitespace-pre-wrap break-words rounded-xl bg-white p-3 text-sm">
                      {campaign.message || "No message available."}
                    </p>
                    <p className="mb-3 text-sm">
                      <strong>
                        {campaign._count?.contacts ??
                          campaign.contacts?.length ??
                          0}
                      </strong>{" "}
                      audience contacts · Template:{" "}
                      <strong>{campaign.template || "—"}</strong>
                    </p>
                    <div className="flex flex-wrap items-center gap-2">
                      {["DRAFT", "SCHEDULED", "READY"].includes(status) && (
                        <>
                          <button
                            type="button"
                            onClick={() => handleEdit(id)}
                            disabled={loadingEdit}
                            className={secondary}
                          >
                            {loadingEdit ? "Loading..." : "Edit"}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(id)}
                            className="min-h-11 rounded-xl bg-red-50 px-4 text-sm font-bold text-red-700"
                          >
                            Delete
                          </button>
                        </>
                      )}
                      <span className="ml-auto text-xs text-[#476158]">
                        WhatsApp sending is not enabled
                      </span>
                    </div>
                  </motion.article>
                );
              })}
            </AnimatePresence>
          </div>
        )}

        <div className="mt-5 flex flex-col items-center justify-between gap-3 border-t border-[#DCE8E2] pt-5 sm:flex-row">
          <span className="text-sm text-[#476158]">
            Page {currentPage} of {totalPages} · {totalCampaigns} campaign(s)
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={currentPage <= 1 || loading}
              onClick={() => handlePageChange(currentPage - 1)}
              className={secondary}
            >
              Previous
            </button>
            <button
              type="button"
              disabled={currentPage >= totalPages || loading}
              onClick={() => handlePageChange(currentPage + 1)}
              className={secondary}
            >
              Next
            </button>
          </div>
        </div>
      </motion.div>
    </motion.section>
  );
}

export default CampaignsContent;
