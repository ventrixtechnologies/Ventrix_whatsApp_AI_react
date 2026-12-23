import { motion } from "framer-motion";
import useInbox from "../../hooks/useInbox";

const list = { show: { transition: { staggerChildren: 0.08 } } };
const item = { hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0 } };

const card = "rounded-[20px] border border-[#DCE8E2] bg-white";
const primary =
  "inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#07543A] px-5 text-sm font-bold text-white hover:bg-[#053F2B] disabled:opacity-50";
const field =
  "min-w-0 flex-1 rounded-xl border border-[#DCE8E2] bg-white px-4 py-3 text-sm outline-none focus:border-[#07543A] focus:ring-4 focus:ring-[#C9F5D6] disabled:bg-[#F6FAF8]";

const format = (date, options) => {
  const parsed = date ? new Date(date) : null;
  return !parsed || Number.isNaN(parsed.getTime())
    ? ""
    : parsed.toLocaleString("en-IN", options);
};
const TIME = { hour: "2-digit", minute: "2-digit" };
const DATE_TIME = { day: "2-digit", month: "short", year: "numeric", ...TIME };

const initials = (name) =>
  name
    .replace("(Demo)", "")
    .trim()
    .split(" ")
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

function InboxContent() {
  const {
    current,
    autoOn,
    setAutoOn,
    autoText,
    setAutoText,
    note,
    draft,
    setDraft,
    simText,
    setSimText,
    simHint,
    demoVisible,
    busy,
    chatOpen,
    conversations,
    chatMessages,
    labelFor,
    openConversation,
    closeConversation,
    sendReply,
    saveAutoReply,
    sendAsCustomer,
    loadDemo,
    clearDemo,
  } = useInbox();

  return (
    <motion.section
      variants={list}
      initial="hidden"
      animate="show"
      className="grid min-w-0 gap-5 bg-white px-4 py-6 text-[#0B2A20] sm:px-8 lg:px-10"
    >
      {!chatOpen && (
        <motion.div variants={item} className="rounded-[20px] bg-[#C9F5D6] p-5">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
            <label className="flex shrink-0 cursor-pointer items-center gap-3">
              <input
                type="checkbox"
                checked={autoOn}
                onChange={(event) => setAutoOn(event.target.checked)}
                className="h-5 w-5 accent-[#07543A]"
              />
              <span className="font-bold">Auto-reply</span>
              <span className="rounded-full bg-white px-3 py-1 text-xs font-bold">
                {autoOn ? "On" : "Off"}
              </span>
            </label>
            <input
              type="text"
              aria-label="Automatic reply message"
              maxLength={1000}
              placeholder="Enter your automatic reply message..."
              value={autoText}
              onChange={(event) => setAutoText(event.target.value)}
              className={field}
            />
            <button
              type="button"
              disabled={busy}
              onClick={saveAutoReply}
              className={primary}
            >
              {busy ? "Saving..." : "Save Settings"}
            </button>
          </div>
          {note && <p className="mt-3 text-sm text-[#27443A]">{note}</p>}
        </motion.div>
      )}

      {demoVisible && !chatOpen && (
        <motion.div variants={item} className="rounded-[20px] bg-[#D8D6FF] p-5">
          <h2 className="font-bold">Live Auto-reply Demo</h2>
          <p className="mb-4 mt-1 text-sm text-[#27443A]">
            Pretend a customer is messaging you and watch the auto-reply go out.
            Demo chats are marked as Demo.
          </p>

          <div className="mb-3 flex flex-wrap gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={loadDemo}
              className={primary}
            >
              {busy ? "Please wait..." : "Load Demo Contacts"}
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={clearDemo}
              className="min-h-11 rounded-xl bg-white px-4 text-sm font-bold text-red-700 disabled:opacity-50"
            >
              Clear Demo
            </button>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              type="text"
              aria-label="Customer message"
              value={simText}
              maxLength={1000}
              onChange={(event) => setSimText(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  sendAsCustomer(simText);
                }
              }}
              placeholder="Type a message as the customer..."
              className={field}
            />
            <button
              type="button"
              disabled={busy || !simText.trim()}
              onClick={() => sendAsCustomer(simText)}
              className={primary}
            >
              Send as Customer
            </button>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
            <span>Try:</span>
            {["hi", "price", "demo venum"].map((quick) => (
              <button
                key={quick}
                type="button"
                disabled={busy}
                onClick={() => sendAsCustomer(quick)}
                className="rounded-full bg-white px-4 py-2 disabled:opacity-50"
              >
                {quick}
              </button>
            ))}
          </div>
          {simHint && <p className="mt-3 text-sm text-[#27443A]">{simHint}</p>}
        </motion.div>
      )}

      <motion.div
        variants={item}
        className="grid min-w-0 gap-4 lg:grid-cols-[300px_minmax(0,1fr)]"
      >
        <div
          className={`${card} min-h-[350px] min-w-0 overflow-hidden ${chatOpen ? "hidden lg:block" : "block"}`}
        >
          <div className="border-b border-[#DCE8E2] p-4">
            <h2 className="font-bold">Conversations</h2>
            <p className="text-sm text-[#476158]">
              {conversations.length} conversations
            </p>
          </div>

          <div className="max-h-[650px] overflow-y-auto p-2">
            {conversations.length === 0 && (
              <p className="px-4 py-16 text-center text-sm text-[#476158]">
                No conversations yet. Customer messages will appear here when
                they arrive.
              </p>
            )}
            {conversations.map((message) => {
              const active = message.phone === current;
              const name = labelFor(message.phone);
              return (
                <motion.button
                  key={message.phone}
                  layout="position"
                  type="button"
                  whileTap={{ scale: 0.98 }}
                  onClick={() => openConversation(message.phone)}
                  className={`mb-1 flex w-full gap-3 rounded-xl p-3 text-left ${active ? "bg-[#C9F5D6]" : "hover:bg-[#F6FAF8]"}`}
                >
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#07543A] text-sm font-bold text-white">
                    {initials(name)}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex justify-between gap-2">
                      <strong className="truncate text-sm">{name}</strong>
                      <span className="shrink-0 text-xs text-[#476158]">
                        {format(message.createdAt, TIME)}
                      </span>
                    </span>
                    <span className="block truncate text-sm text-[#476158]">
                      {message.text}
                    </span>
                    {message.phone.startsWith("+") && (
                      <span className="block truncate text-xs text-[#476158]">
                        {message.phone}
                      </span>
                    )}
                  </span>
                </motion.button>
              );
            })}
          </div>
        </div>

        <div
          className={`${card} min-h-[500px] min-w-0 flex-col overflow-hidden ${chatOpen ? "flex" : "hidden lg:flex"}`}
        >
          <div className="flex min-h-[76px] items-center gap-3 border-b border-[#DCE8E2] px-4">
            <button
              type="button"
              onClick={closeConversation}
              aria-label="Back to conversations"
              className="grid h-11 w-11 place-items-center rounded-xl bg-[#EEF6F2] lg:hidden"
            >
              <i className="bi bi-arrow-left" />
            </button>
            <div className="min-w-0">
              <h2 className="truncate font-bold">
                {current ? labelFor(current) : "Select a conversation"}
              </h2>
              <p className="truncate text-sm text-[#476158]">
                {current || "Choose a contact to view messages."}
              </p>
            </div>
          </div>

          <div className="flex flex-1 flex-col gap-3 overflow-y-auto bg-[#F6FAF8] p-4">
            {!current || chatMessages.length === 0 ? (
              <p className="m-auto max-w-xs text-center text-sm text-[#476158]">
                {current
                  ? "No messages in this conversation"
                  : "Select a conversation from the left to view messages and reply to your customers."}
              </p>
            ) : (
              chatMessages.map((message, index) => {
                const outgoing = message.direction === "OUT";
                return (
                  <motion.div
                    key={`${message.createdAt}-${index}`}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`max-w-[85%] whitespace-pre-wrap break-words rounded-[20px] px-4 py-3 text-sm ${
                      outgoing ? "self-end bg-[#C9F5D6]" : "self-start bg-white"
                    }`}
                  >
                    <p>{message.text}</p>
                    <p className="mt-1 text-right text-xs text-[#476158]">
                      {message.isAuto && "Auto-reply · "}
                      {format(message.createdAt, DATE_TIME)}
                      {outgoing && <i className="bi bi-check2-all ml-1" />}
                    </p>
                  </motion.div>
                );
              })
            )}
          </div>

          <div className="border-t border-[#DCE8E2] p-3">
            <div className="flex gap-2">
              <input
                type="text"
                aria-label="Your reply"
                maxLength={1000}
                value={draft}
                disabled={!current || busy}
                onChange={(event) => setDraft(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && !event.shiftKey) {
                    event.preventDefault();
                    sendReply();
                  }
                }}
                placeholder={
                  current
                    ? "Type your message..."
                    : "Select a conversation first..."
                }
                className={field}
              />
              <button
                type="button"
                disabled={busy || !current || !draft.trim()}
                onClick={sendReply}
                className={primary}
              >
                <i className="bi bi-send-fill" />
                <span className="hidden sm:inline">
                  {busy ? "Sending..." : "Send"}
                </span>
              </button>
            </div>
            <p className="mt-2 text-xs text-[#476158]">
              Press Enter to send your message.
            </p>
          </div>
        </div>
      </motion.div>
    </motion.section>
  );
}

export default InboxContent;
