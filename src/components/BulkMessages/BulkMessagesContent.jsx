import { motion } from "framer-motion";
import useBulkMessages, {
  getContactId,
  initialContact,
} from "../../hooks/useBulkMessages";

const list = { show: { transition: { staggerChildren: 0.06 } } };
const item = { hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0 } };

const inputClass =
  "w-full rounded-xl border border-[#DCE8E2] bg-white px-4 py-3 text-sm outline-none focus:border-[#07543A] focus:ring-4 focus:ring-[#C9F5D6]";
const labelClass = "mb-2 block text-sm font-bold";
const primary =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#07543A] px-5 text-sm font-bold text-white hover:bg-[#053F2B] disabled:opacity-50";
const secondary =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[#07543A] bg-white px-4 text-sm font-bold text-[#07543A] hover:bg-[#E8F9EE] disabled:opacity-50";
const choice = (active) =>
  `rounded-xl border px-4 py-2 text-sm font-bold ${
    active
      ? "border-[#07543A] bg-[#C9F5D6]"
      : "border-[#DCE8E2] bg-white hover:bg-[#E8F9EE]"
  }`;
const chip = "rounded-full bg-[#E8F9EE] px-4 py-2 text-sm hover:bg-[#C9F5D6]";
const note = "mt-2 text-xs text-[#476158]";

const BACKGROUND = {
  green: "bg-emerald-50",
  blue: "bg-blue-50",
  dark: "bg-slate-800",
  festive: "bg-amber-50",
};
const DESIGNS = [
  ["green", "WhatsApp Green", "Clean and trusted style", "bg-emerald-500"],
  ["blue", "Professional Blue", "Corporate business style", "bg-blue-500"],
  ["dark", "Premium Dark", "Elegant dark style", "bg-slate-800"],
  ["festive", "Festive", "Colourful celebration style", "bg-amber-400"],
];
const PROMPTS = [
  "Write a Diwali offer message in Telugu",
  "Create a welcome message for new customers",
  "Write a follow-up message",
  "Create a promotional WhatsApp message",
];

function Card({ title, description, children }) {
  return (
    <motion.div
      variants={item}
      className="rounded-[20px] border border-[#DCE8E2] bg-white p-5 sm:p-6"
    >
      <h2 className="text-xl font-bold">{title}</h2>
      <p className="mb-5 mt-1 text-sm text-[#476158]">{description}</p>
      {children}
    </motion.div>
  );
}

function Modal({ onClose, children }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 z-[70] flex overflow-y-auto bg-slate-950/50 p-4"
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
    >
      <motion.div
        initial={{ scale: 0.95 }}
        animate={{ scale: 1 }}
        className="m-auto w-full max-w-lg rounded-[20px] bg-white p-6"
      >
        {children}
      </motion.div>
    </motion.div>
  );
}

export default function BulkMessagesContent() {
  const {
    contacts,
    templates,
    selectedContacts,
    filteredContacts,
    filter,
    setFilter,
    message,
    setMessage,
    messageB,
    setMessageB,
    prompt,
    setPrompt,
    promptHistory,
    tone,
    setTone,
    design,
    setDesign,
    templateId,
    scheduleMode,
    setScheduleMode,
    scheduleDate,
    setScheduleDate,
    scheduleTime,
    setScheduleTime,
    enableAB,
    setEnableAB,
    cta,
    mediaAttachments: mediaFiles,
    loading,
    saving,
    notification,
    notificationType,
    setNotification,
    showAddContact,
    setShowAddContact,
    newContact,
    setNewContact,
    addingContact,
    showConfirm,
    setShowConfirm,
    today,
    previewMessage,
    spamMatches,
    notify,
    loadPageData,
    toggleContact,
    selectAll,
    clearSelection,
    insertVariable,
    addCta,
    addMedia,
    removeMedia,
    handleTemplateChange,
    addContact,
    saveCampaign,
    sendMessages,
    checkSpam,
    generateBulk,
  } = useBulkMessages();

  const handleImport = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    notify(
      `${file.name} selected. CSV/XLSX parsing and contact import need to be connected.`,
      "error",
    );
    event.target.value = "";
  };

  const closeContact = () => {
    setShowAddContact(false);
    setNewContact({ ...initialContact });
  };

  const contactField = (key) => ({
    value: newContact[key],
    onChange: (event) => {
      const { value } = event.target;
      setNewContact((previous) => ({ ...previous, [key]: value }));
    },
    className: inputClass,
  });

  const stats = [
    ["Contacts", contacts.length, "bg-[#C9F5D6]"],
    ["Selected", selectedContacts.length, "bg-[#FFE08A]"],
    ["Templates", templates.length, "bg-[#D8D6FF]"],
    ["Characters", message.length, "bg-[#FFD0C2]"],
  ];

  const notificationColor =
    notificationType === "error"
      ? "bg-red-50 text-red-700"
      : notificationType === "warning"
        ? "bg-amber-50 text-amber-800"
        : "bg-[#C9F5D6]";

  return (
    <div className="bg-white px-4 py-6 text-[#0B2A20] sm:px-8 lg:px-10">
      <motion.div
        variants={list}
        initial="hidden"
        animate="show"
        className="mx-auto max-w-7xl space-y-6"
      >
        <motion.div
          variants={item}
          className="flex flex-wrap items-center justify-between gap-4"
        >
          <div>
            <h2 className="text-3xl font-bold">Send one message to many</h2>
            <p className="mt-1 text-[#476158]">
              Prepare personalised WhatsApp campaigns for your contacts.
            </p>
          </div>
          <button
            type="button"
            onClick={loadPageData}
            disabled={loading}
            className={secondary}
          >
            <i
              className={`bi bi-arrow-clockwise ${loading ? "animate-spin" : ""}`}
            />
            Refresh Data
          </button>
        </motion.div>

        <motion.div
          variants={item}
          className="grid grid-cols-2 gap-4 lg:grid-cols-4"
        >
          {stats.map(([name, value, color]) => (
            <div key={name} className={`rounded-[20px] p-5 ${color}`}>
              <p className="text-3xl font-bold">{value}</p>
              <p className="text-sm">{name}</p>
            </div>
          ))}
        </motion.div>

        {notification && (
          <div
            role="status"
            className={`flex justify-between gap-4 rounded-xl p-4 text-sm ${notificationColor}`}
          >
            {notification}
            <button
              type="button"
              onClick={() => setNotification("")}
              aria-label="Dismiss notification"
            >
              ×
            </button>
          </div>
        )}

        <Card
          title="AI Message Assistant"
          description="Describe the message you want to create."
        >
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            rows={3}
            aria-label="AI prompt"
            placeholder="Example: Write a Diwali offer message in Telugu for my customers..."
            className={inputClass}
          />
          <div className="mt-3 flex flex-wrap gap-2">
            {PROMPTS.map((text) => (
              <button
                type="button"
                key={text}
                onClick={() => setPrompt(text)}
                className={chip}
              >
                {text}
              </button>
            ))}
          </div>
          {promptHistory.length > 0 && (
            <div className="mt-4">
              <p className={labelClass}>Recent prompts</p>
              <div className="flex flex-wrap gap-2">
                {promptHistory.map((text, index) => (
                  <button
                    type="button"
                    key={`${text}-${index}`}
                    onClick={() => setPrompt(text)}
                    className={choice(false)}
                  >
                    {text.length > 35 ? `${text.slice(0, 35)}…` : text}
                  </button>
                ))}
              </div>
            </div>
          )}
          <button
            type="button"
            onClick={generateBulk}
            className={`${primary} mt-4`}
          >
            <i className="bi bi-stars" />
            Generate with AI
          </button>
          <p className={note}>
            AI generation requires an AI API endpoint. The current message
            generation is demo content, and prompt history is stored in page
            state only.
          </p>
        </Card>

        <div className="grid items-start gap-6 xl:grid-cols-3">
          <div className="xl:col-span-2">
            <Card
              title="Message Composer"
              description="Create your message and personalise it for each contact."
            >
              <div className="space-y-5">
                <label className="block">
                  <span className={labelClass}>
                    Choose a template ({templates.length} available)
                  </span>
                  <select
                    value={templateId}
                    onChange={(e) => handleTemplateChange(e.target.value)}
                    className={inputClass}
                  >
                    <option value="">Start with a blank message</option>
                    {templates.map((template) => {
                      const id = template.id ?? template._id;
                      return (
                        <option key={id} value={id}>
                          {template.name || "Untitled template"}
                        </option>
                      );
                    })}
                  </select>
                </label>

                <div>
                  <p className={labelClass}>Message tone</p>
                  <div className="flex flex-wrap gap-2">
                    {["Friendly", "Professional", "Promotional", "Formal"].map(
                      (name) => (
                        <button
                          key={name}
                          type="button"
                          onClick={() => setTone(name)}
                          className={choice(tone === name)}
                        >
                          {name}
                        </button>
                      ),
                    )}
                  </div>
                  <p className={note}>
                    Tone is a drafting preference; it does not automatically
                    rewrite your message.
                  </p>
                </div>

                <label className="block">
                  <span className={labelClass}>
                    Your message ({message.length} / 4000)
                  </span>
                  <textarea
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    maxLength={4000}
                    rows={7}
                    placeholder="Hello {{name}}, we have a special offer for you..."
                    className={inputClass}
                  />
                </label>

                <div>
                  <p className={labelClass}>Personalisation variables</p>
                  <div className="flex flex-wrap gap-2">
                    {["{{name}}", "{{phone}}", "{{business}}"].map(
                      (variable) => (
                        <button
                          key={variable}
                          type="button"
                          onClick={() => insertVariable(variable)}
                          className={chip}
                        >
                          + {variable}
                        </button>
                      ),
                    )}
                  </div>
                </div>

                <div>
                  <p className={labelClass}>Call-to-action options</p>
                  <div className="flex flex-wrap gap-2">
                    {[
                      "Reply YES",
                      "Call Now",
                      "Visit Website",
                      "Book Appointment",
                    ].map((name) => (
                      <button
                        type="button"
                        key={name}
                        onClick={() => addCta(name)}
                        className={choice(cta.includes(name))}
                      >
                        {cta.includes(name) ? "✓ " : "+ "}
                        {name}
                      </button>
                    ))}
                  </div>
                  <p className={note}>
                    Selected CTA options appear in the local preview only.
                  </p>
                </div>

                <div>
                  <label className="block">
                    <span className={labelClass}>Attach media</span>
                    <input
                      type="file"
                      accept="image/*,video/*,.pdf"
                      multiple
                      className={inputClass}
                      onChange={(e) => {
                        addMedia(e.target.files);
                        e.target.value = "";
                      }}
                    />
                  </label>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {mediaFiles.map((file) => (
                      <span
                        key={file.id}
                        className="inline-flex items-center gap-2 rounded-full bg-[#F6FAF8] px-4 py-2 text-sm"
                      >
                        <span className="max-w-40 truncate">{file.name}</span>
                        <button
                          type="button"
                          onClick={() => removeMedia(file.id)}
                          aria-label={`Remove ${file.name}`}
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                  <p className={note}>
                    Selected files are shown in this page only. File uploading
                    and WhatsApp media delivery are not connected yet.
                  </p>
                </div>

                <div>
                  <p className={labelClass}>Choose message design</p>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {DESIGNS.map(([id, title, text, color]) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setDesign(id)}
                        className={`text-left ${choice(design === id)}`}
                      >
                        <span
                          className={`mb-2 block h-2 w-10 rounded-full ${color}`}
                        />
                        <strong className="block">{title}</strong>
                        <span className="block text-xs font-normal text-[#476158]">
                          {text}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                <label className="flex cursor-pointer items-center gap-3 rounded-xl bg-[#F6FAF8] p-4">
                  <input
                    type="checkbox"
                    checked={enableAB}
                    onChange={(e) => setEnableAB(e.target.checked)}
                    className="h-5 w-5 accent-[#07543A]"
                  />
                  <span>
                    <strong className="block text-sm">
                      Enable A/B Testing
                    </strong>
                    <span className="text-sm text-[#476158]">
                      Keep an alternative message version for this campaign.
                    </span>
                  </span>
                </label>

                {enableAB && (
                  <div>
                    <label className="block">
                      <span className={labelClass}>Version B message</span>
                      <textarea
                        value={messageB}
                        onChange={(e) => setMessageB(e.target.value)}
                        rows={4}
                        placeholder="Enter an alternative message..."
                        className={inputClass}
                      />
                    </label>
                    <p className={note}>
                      Version B is retained in this editor. Your current
                      campaign API payload only saves Version A.
                    </p>
                  </div>
                )}
              </div>
            </Card>
          </div>

          <div className="xl:sticky xl:top-24">
            <Card
              title="Live Preview"
              description="How your message and design will look."
            >
              <div className="overflow-hidden rounded-[20px] border border-[#DCE8E2]">
                <div className="bg-[#07543A] p-4 text-white">
                  <strong className="block text-sm">
                    Ventrix AI Assistant
                  </strong>
                  <span className="text-xs">Online · Preview only</span>
                </div>
                <div className={`min-h-64 space-y-3 p-4 ${BACKGROUND[design]}`}>
                  <div
                    className={`ml-auto max-w-[90%] rounded-[20px] p-4 ${design === "dark" ? "bg-slate-700 text-white" : "bg-white"}`}
                  >
                    <p className="whitespace-pre-wrap break-words text-sm">
                      {previewMessage ||
                        "Your message preview will appear here."}
                    </p>
                    {mediaFiles.map((file) => (
                      <p
                        key={file.id}
                        className="mt-2 truncate text-xs opacity-70"
                      >
                        <i className="bi bi-paperclip" /> {file.name}
                      </p>
                    ))}
                  </div>
                  {cta.map((name) => (
                    <div
                      key={name}
                      className="rounded-xl bg-white p-3 text-center text-sm font-bold text-[#07543A]"
                    >
                      {name}
                    </div>
                  ))}
                </div>
              </div>
              <p className={note}>
                This is a visual preview, not a live WhatsApp conversation.
              </p>
            </Card>
          </div>
        </div>

        <Card
          title="Message Quality Check"
          description="Check your message for a few common spam-like phrases."
        >
          <div
            className={`flex flex-wrap items-center justify-between gap-3 rounded-xl p-4 ${
              spamMatches.length === 0
                ? "bg-[#C9F5D6]"
                : spamMatches.length <= 2
                  ? "bg-amber-50"
                  : "bg-red-50"
            }`}
          >
            <div>
              <strong className="text-sm">
                {spamMatches.length === 0
                  ? "No obvious spam words"
                  : "Potential spam phrases found"}
              </strong>
              <p className="text-sm">
                {spamMatches.length
                  ? spamMatches.join(", ")
                  : "Your message passed this basic keyword check."}
              </p>
            </div>
            <button type="button" onClick={checkSpam} className={secondary}>
              Check Message
            </button>
          </div>
          <p className={note}>
            This is a basic keyword check, not an official WhatsApp spam
            assessment.
          </p>
        </Card>

        <Card
          title="Select Contacts & Leads"
          description="Choose the recipients for your campaign."
        >
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
            <label className="block w-full sm:max-w-xs">
              <span className={labelClass}>Filter audience</span>
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className={inputClass}
              >
                <option value="all">All Contacts</option>
                <option value="hot">Hot Leads</option>
                <option value="telugu">Telugu Speakers</option>
                <option value="interested">Interested Leads</option>
              </select>
            </label>
            <div className="flex flex-wrap gap-2">
              <label className={`${secondary} cursor-pointer`}>
                <i className="bi bi-file-earmark-arrow-up" />
                Import CSV/XLSX
                <input
                  type="file"
                  accept=".csv,.xlsx"
                  onChange={handleImport}
                  className="hidden"
                />
              </label>
              <button
                type="button"
                onClick={() => setShowAddContact(true)}
                className={primary}
              >
                <i className="bi bi-person-plus" />
                Add Contact
              </button>
            </div>
          </div>

          <div className="mb-3 flex flex-wrap items-center gap-2">
            <button type="button" onClick={selectAll} className={chip}>
              Select All
            </button>
            <button type="button" onClick={clearSelection} className={chip}>
              Clear Selection
            </button>
            <button
              type="button"
              onClick={loadPageData}
              disabled={loading}
              className={chip}
            >
              Refresh
            </button>
            <strong className="ml-auto text-sm">
              {selectedContacts.length} selected
            </strong>
          </div>

          <div className="max-h-[420px] divide-y divide-[#EEF6F2] overflow-y-auto rounded-xl border border-[#DCE8E2]">
            {loading ? (
              <p className="p-8 text-center text-sm text-[#476158]">
                Loading contacts...
              </p>
            ) : filteredContacts.length === 0 ? (
              <p className="p-8 text-center text-sm text-[#476158]">
                No contacts found for this filter.
              </p>
            ) : (
              filteredContacts.map((contact) => {
                const id = getContactId(contact);
                const selected = selectedContacts.includes(id);
                return (
                  <label
                    key={id}
                    className={`flex cursor-pointer items-center gap-3 p-4 ${selected ? "bg-[#E8F9EE]" : ""}`}
                  >
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#C9F5D6] font-bold">
                      {(contact.name || "U").charAt(0).toUpperCase()}
                    </span>
                    <span className="min-w-0 flex-1">
                      <strong className="block truncate text-sm">
                        {contact.name || "Unnamed Contact"}
                      </strong>
                      <span className="block truncate text-xs text-[#476158]">
                        {contact.phone || contact.phoneNumber || "No number"}
                      </span>
                    </span>
                    <span className="text-sm text-[#476158]">
                      {contact.language || contact.lang || "Unknown"}
                    </span>
                    <input
                      type="checkbox"
                      checked={selected}
                      onChange={() => toggleContact(id)}
                      className="h-5 w-5 accent-[#07543A]"
                    />
                  </label>
                );
              })
            )}
          </div>
        </Card>

        <Card
          title="Save your campaign"
          description="Save it as a draft or with a scheduled date."
        >
          <div className="grid gap-3 sm:grid-cols-2">
            {[
              [
                "now",
                "Save as Draft",
                "Save the campaign without sending messages.",
              ],
              ["later", "Schedule Later", "Save your preferred date and time."],
            ].map(([mode, title, text]) => (
              <button
                key={mode}
                type="button"
                onClick={() => setScheduleMode(mode)}
                className={`p-5 text-left ${choice(scheduleMode === mode)}`}
              >
                <strong className="block">{title}</strong>
                <span className="block text-sm font-normal text-[#476158]">
                  {text}
                </span>
              </button>
            ))}
          </div>

          {scheduleMode === "later" && (
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className={labelClass}>Date</span>
                <input
                  type="date"
                  value={scheduleDate}
                  min={today}
                  onChange={(e) => setScheduleDate(e.target.value)}
                  className={inputClass}
                />
              </label>
              <label className="block">
                <span className={labelClass}>Time</span>
                <input
                  type="time"
                  value={scheduleTime}
                  onChange={(e) => setScheduleTime(e.target.value)}
                  className={inputClass}
                />
              </label>
            </div>
          )}

          <p className="mt-4 rounded-xl bg-amber-50 p-4 text-sm text-amber-800">
            Saving a campaign does not send WhatsApp messages. Actual delivery
            requires WhatsApp Cloud API integration. Automatic scheduling also
            requires a backend scheduler.
          </p>

          <div className="mt-4 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => setShowConfirm(true)}
              disabled={saving}
              className={primary}
            >
              <i className="bi bi-save" />
              Save Campaign
            </button>
            <button type="button" onClick={sendMessages} className={secondary}>
              <i className="bi bi-send" />
              Send to Selected Contacts
            </button>
          </div>
        </Card>
      </motion.div>

      {showConfirm && (
        <Modal onClose={() => setShowConfirm(false)}>
          <h2 className="text-xl font-bold">Save Bulk Campaign?</h2>
          <p className="mt-2 text-sm text-[#476158]">
            Save this message for {selectedContacts.length} selected contact(s)?
            No WhatsApp messages will be sent.
          </p>
          <div className="mt-6 flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setShowConfirm(false)}
              className={secondary}
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={saveCampaign}
              disabled={saving}
              className={primary}
            >
              {saving ? "Saving..." : "Confirm Save"}
            </button>
          </div>
        </Modal>
      )}

      {showAddContact && (
        <Modal onClose={closeContact}>
          <form onSubmit={addContact} className="space-y-4">
            <h2 className="text-xl font-bold">Add New Contact</h2>
            <label className="block">
              <span className={labelClass}>Name</span>
              <input
                {...contactField("name")}
                required
                placeholder="Enter contact name"
              />
            </label>
            <label className="block">
              <span className={labelClass}>WhatsApp Number</span>
              <input
                {...contactField("phone")}
                type="tel"
                required
                placeholder="+91"
              />
            </label>
            <label className="block">
              <span className={labelClass}>Language</span>
              <select {...contactField("language")}>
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
            </label>
            <label className="block">
              <span className={labelClass}>Tag</span>
              <select {...contactField("tag")}>
                <option value="hot">Hot Lead</option>
                <option value="interested">Interested</option>
                <option value="followup">Follow-up</option>
                <option value="customer">Customer</option>
              </select>
            </label>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={closeContact}
                className={secondary}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={addingContact}
                className={primary}
              >
                {addingContact ? "Adding..." : "Add Contact"}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
