import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import AiCampaignBox from "../BulkMessages/AiCampaignBox";
import TranslateBox from "./TranslateBox";
import { api } from "../../api";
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
  if (!value) return "Not available";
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
  SENDING: ["Sending", "bg-[#D8D6FF]"],
  PARTIAL: ["Partial", "bg-[#FFD0C2]"],
  COMPLETED: ["Completed", "bg-[#C9F5D6]"],
  CANCELLED: ["Cancelled", "bg-slate-100"],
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
    templates,
    setTemplates,
    selectedContacts,
    toggleContact,
    statusFilter,
    loading,
    refreshing,
    saving,
    message,
    messageType,
    setMessage,
    handleFilterChange,
    handleSubmit,
    refreshData,
    notify,
    groups,
    selectedGroups,
    setSelectedGroups,
  } = useCampaigns();

  const [sendingId, setSendingId] = useState(null);

  const selectedTemplate = templates.find(
    (t) => String(t.id) === String(form.template),
  );

  const visibleCampaigns =
    statusFilter === "all"
      ? campaigns
      : campaigns.filter((c) => c.status === statusFilter);

  const setField = (name, value) => updateForm({ target: { name, value } });

  const reloadTemplates = async () => {
    const data = await api("/templates");
    setTemplates(data.templates);
  };

  const sendCampaign = async (campaign) => {
    if (!window.confirm(`Send "${campaign.name}" now?`)) return;
    const id = getCampaignId(campaign);
    setSendingId(id);
    try {
      const r = await api(`/campaigns/${id}/send`, { method: "POST" });
      await refreshData();
      notify(`${r.sentThisClick} sent, ${r.remaining} remaining.`);
    } catch (error) {
      notify(error.message, "error");
    } finally {
      setSendingId(null);
    }
  };

  return (
    <motion.section
      variants={list}
      initial="hidden"
      animate="show"
      className="space-y-6 bg-white px-4 py-6 text-[#0B2A20] sm:px-8 lg:px-10"
    >
      <AiCampaignBox
        templates={templates}
        campaignName={form.name}
        setCampaignName={(value) => setField("name", value)}
        onChanged={reloadTemplates}
        onUse={(t) => setField("template", t.id)}
        onDeleted={(t) => {
          if (String(t.id) === String(form.template)) {
            setField("template", "");
          }
        }}
      />

      {message && (
        <div
          role="status"
          className={`flex justify-between gap-3 rounded-xl p-4 text-sm ${
            messageType === "error" ? "bg-red-50 text-red-700" : "bg-[#C9F5D6]"
          }`}
        >
          {message}
          <button
            type="button"
            onClick={() => setMessage("")}
            aria-label="Dismiss notification"
          >
            ×
          </button>
        </div>
      )}

      <motion.div variants={item}>
        <div id="campaign-create-card" className={card}>
          <h2 className="mb-5 text-xl font-bold">Create New Campaign</h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 lg:grid-cols-3">
              <Label text="Campaign name">
                <input
                  name="name"
                  value={form.name}
                  onChange={updateForm}
                  maxLength={100}
                  required
                  placeholder="Mention Your offer"
                  className={field}
                />
              </Label>
              <Label text="Template">
                <select
                  name="template"
                  value={form.template}
                  onChange={updateForm}
                  className={field}
                >
                  <option value="">Choose a template</option>
                  {templates.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name} ({t.language})
                    </option>
                  ))}
                </select>
              </Label>
              <Label text="Audience">
                <select
                  name="audienceType"
                  value={form.audienceType}
                  onChange={updateForm}
                  className={field}
                >
                  <option value="ALL_CONTACTS">All Contacts</option>
                  <option value="SELECTED_CONTACTS">Selected Contacts</option>
                  <option value="GROUPS">Groups</option>
                </select>
              </Label>
            </div>

            {selectedTemplate ? (
              <>
                <p className="whitespace-pre-wrap rounded-xl bg-[#F6FAF8] p-4 text-sm">
                  {selectedTemplate.body}
                </p>
                <TranslateBox
                  key={selectedTemplate.id}
                  template={selectedTemplate}
                  onSaved={(t) => setTemplates((prev) => [t, ...prev])}
                />
              </>
            ) : (
              <p className="rounded-xl border border-dashed border-[#DCE8E2] bg-[#F6FAF8] p-4 text-sm text-[#476158]">
                🌐 Select a template above to translate it into Tamil, Telugu or
                Hindi.
              </p>
            )}

            {form.audienceType === "GROUPS" && (
              <div className="flex flex-wrap gap-3 rounded-xl bg-[#F6FAF8] p-4 text-sm">
                {groups.length === 0 && <p>No groups yet.</p>}
                {groups.map((g) => (
                  <label
                    key={g.id}
                    className="flex items-center gap-2 rounded-xl bg-white p-3"
                  >
                    <input
                      type="checkbox"
                      checked={selectedGroups.includes(g.id)}
                      onChange={() =>
                        setSelectedGroups((prev) =>
                          prev.includes(g.id)
                            ? prev.filter((id) => id !== g.id)
                            : [...prev, g.id],
                        )
                      }
                    />
                    {g.name} ({g.memberCount})
                  </label>
                ))}
              </div>
            )}

            {form.audienceType === "SELECTED_CONTACTS" && (
              <div className="rounded-xl bg-[#F6FAF8] p-4">
                <p className="mb-3 text-sm font-bold">
                  Select contacts ({selectedContacts.length} selected)
                </p>
                {contacts.length === 0 ? (
                  <p className="text-sm">
                    Add contacts in the Contacts page first.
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
                              {contact.phone} · {contact.language || "Unknown"}
                            </span>
                          </span>
                        </label>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            <button type="submit" disabled={saving} className={primary}>
              {saving ? "Saving..." : "Save Campaign"}
            </button>
          </form>
        </div>
      </motion.div>

      <motion.div variants={item} className={card}>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-bold">
            All Campaigns ({visibleCampaigns.length})
          </h2>
          <div className="flex gap-2">
            <select
              value={statusFilter}
              onChange={handleFilterChange}
              aria-label="Filter campaigns by status"
              className={field}
            >
              <option value="all">All Statuses</option>
              {Object.entries(STATUS).map(([key, [text]]) => (
                <option key={key} value={key}>
                  {text}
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
          <p className="animate-pulse py-16 text-center text-sm">
            Loading campaigns...
          </p>
        ) : visibleCampaigns.length === 0 ? (
          <p className="py-14 text-center font-bold">No campaigns found.</p>
        ) : (
          <div className="grid gap-3">
            <AnimatePresence>
              {visibleCampaigns.map((campaign) => {
                const id = getCampaignId(campaign);
                const [statusText, statusColor] = STATUS[campaign.status] || [
                  campaign.status,
                  "bg-[#EEF6F2]",
                ];
                return (
                  <motion.article
                    key={id}
                    layout
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="rounded-[20px] bg-[#F6FAF8] p-5 text-sm"
                  >
                    <div className="mb-3 flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0 text-[#476158]">
                        <h3 className="break-words text-base font-bold text-[#0B2A20]">
                          {campaign.name}
                        </h3>
                        <p>Created: {formatDate(campaign.createdAt)}</p>
                        <p>Audience: {campaign.audienceLabel || "All"}</p>
                        {campaign.scheduledAt && (
                          <p>Scheduled: {formatDate(campaign.scheduledAt)}</p>
                        )}
                      </div>
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-bold ${statusColor}`}
                      >
                        {statusText}
                      </span>
                    </div>
                    <p className="mb-3">
                      <strong>{campaign.totalCount ?? 0}</strong> contacts ·
                      Template: <strong>{campaign.templateName || "—"}</strong>
                    </p>
                    {["DRAFT", "PARTIAL"].includes(campaign.status) && (
                      <button
                        type="button"
                        onClick={() => sendCampaign(campaign)}
                        disabled={sendingId !== null}
                        className={primary}
                      >
                        {sendingId === id
                          ? "Sending..."
                          : campaign.status === "PARTIAL"
                            ? "Send next 100"
                            : "Send now"}
                      </button>
                    )}
                  </motion.article>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </motion.div>
    </motion.section>
  );
}

export default CampaignsContent;
