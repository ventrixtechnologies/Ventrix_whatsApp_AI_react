import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "").replace(
  /\/+$/,
  "",
);

// Update this email when your official support email is available.
const SUPPORT = {
  email: "support@example.com",
  whatsapp:
    "https://chat.whatsapp.com/DRXUakTGkTw5mqVKK5ddlU?s=cl&p=a&mlu=4&ilr=4&iam=0",
};

const SUGGESTED_QUESTIONS = [
  "How do I import contacts?",
  "Why can't I reply to a customer?",
  "How do I schedule a campaign?",
  "What is a template?",
];

const FAQS = [
  {
    question: "How do I add contacts?",
    answer: (
      <>
        Open Contacts and click Add Contact, or use Import Excel/CSV. The file
        needs a <strong>name</strong> column and a <strong>phone</strong>{" "}
        column. You will be asked to confirm that these contacts agreed to
        receive your WhatsApp messages.
      </>
    ),
  },
  {
    question: "What is the 24-hour reply window?",
    answer:
      "You can reply to a customer with free text only within 24 hours of their last message. After that, send an approved template from Bulk Messages or Campaigns.",
  },
  {
    question: "How do templates work?",
    answer: (
      <>
        {"{{1}}"} is the contact's name. {"{{2}}"}, {"{{3}}"} are values you
        type when you create a campaign. The same template name in different
        languages is treated as versions of one template.
      </>
    ),
  },
  {
    question: "How many messages are sent at once?",
    answer:
      'The first 100 messages go out right away. Click "Send next 100" to continue with the rest of the audience.',
  },
  {
    question: "How do I schedule a campaign?",
    answer:
      "Open Scheduler, choose the audience and template, then pick a date and time at least 1 minute from now. Times use your device time zone. You can edit or cancel it while it is still scheduled.",
  },
  {
    question: "What happens when a customer replies STOP?",
    answer:
      "The contact is marked as opted out and is skipped in later campaigns.",
  },
];

async function sendSupportMessage(messages) {
  if (!API_BASE_URL) {
    throw new Error(
      "API URL is not configured. Please set VITE_API_BASE_URL in your frontend environment.",
    );
  }

  const response = await fetch(`${API_BASE_URL}/ai/support-chat`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ messages }),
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
        data.error ||
        `Unable to get a response (${response.status}).`,
    );
  }

  if (!data.reply || typeof data.reply !== "string") {
    throw new Error("The AI service returned an empty response.");
  }

  return data.reply;
}

const list = { show: { transition: { staggerChildren: 0.08 } } };
const item = { hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0 } };

const card = "rounded-[20px] border border-[#DCE8E2] bg-white p-5 sm:p-6";
const primary =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#07543A] px-5 text-sm font-bold text-white hover:bg-[#053F2B] disabled:opacity-50";
const secondary =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[#07543A] bg-white px-5 text-sm font-bold text-[#07543A] hover:bg-[#E8F9EE] disabled:opacity-50";
const bubble =
  "max-w-[85%] whitespace-pre-wrap break-words rounded-[20px] px-4 py-3 text-sm";

function SupportContent() {
  const [chatHistory, setChatHistory] = useState([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const chatBoxRef = useRef(null);
  const inputRef = useRef(null);
  const busyRef = useRef(false);
  const historyRef = useRef([]);

  useEffect(() => {
    const chatBox = chatBoxRef.current;
    chatBox?.scrollTo({ top: chatBox.scrollHeight, behavior: "smooth" });
  }, [chatHistory]);

  const addMessage = (text, role) => {
    const newMessage = { id: `${Date.now()}-${Math.random()}`, text, role };
    setChatHistory((previous) => [...previous, newMessage]);
    return newMessage.id;
  };

  const updateMessage = (messageId, text) => {
    setChatHistory((previous) =>
      previous.map((message) =>
        message.id === messageId ? { ...message, text } : message,
      ),
    );
  };

  const sendMessage = async (messageText = input) => {
    const text = messageText.trim();
    if (!text || busyRef.current) return;

    busyRef.current = true;
    setBusy(true);
    setError("");
    setInput("");

    addMessage(text, "user");
    const typingId = addMessage("Typing...", "bot");
    const messages = [...historyRef.current, { role: "user", text }].slice(-9);

    try {
      const reply = await sendSupportMessage(messages);
      updateMessage(typingId, reply);
      historyRef.current = [
        ...messages,
        { role: "model", text: reply.slice(0, 4000) },
      ];
    } catch (err) {
      const errorMessage =
        err.message || "Something went wrong. Please try again.";
      updateMessage(typingId, errorMessage);
      setError(errorMessage);
    } finally {
      busyRef.current = false;
      setBusy(false);
      inputRef.current?.focus();
    }
  };

  const clearChat = () => {
    if (busyRef.current) return;
    historyRef.current = [];
    setChatHistory([]);
    setInput("");
    setError("");
    inputRef.current?.focus();
  };

  const handleKeyDown = (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      sendMessage();
    }
  };

  const mailLink = `mailto:${SUPPORT.email}?subject=Ventrix%20AI%20support`;

  return (
    <motion.section
      variants={list}
      initial="hidden"
      animate="show"
      className="bg-white px-4 py-6 text-[#0B2A20] sm:px-8 lg:px-10"
    >
      <div className="mx-auto max-w-[980px] space-y-6">
        <motion.div variants={item} className={card}>
          <h2 className="text-xl font-bold">Ask AI Support</h2>
          <p className="mt-1 text-sm text-[#476158]">
            Instant answers about using Ventrix AI.
          </p>

          <div
            ref={chatBoxRef}
            className="my-5 flex h-[340px] flex-col gap-3 overflow-y-auto rounded-xl bg-[#F6FAF8] p-4"
            aria-live="polite"
            aria-label="Support chat messages"
          >
            <div className={`${bubble} self-start bg-white`}>
              Hi! 👋 Ask me anything about using Ventrix AI.
            </div>
            {chatHistory.map((message) => (
              <motion.div
                key={message.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className={`${bubble} ${message.role === "user" ? "self-end bg-[#07543A] text-white" : "self-start bg-white"}`}
              >
                {message.text}
              </motion.div>
            ))}
          </div>

          {error && (
            <p
              role="alert"
              className="mb-3 rounded-xl bg-red-50 p-3 text-sm text-red-700"
            >
              {error}
            </p>
          )}

          <form
            onSubmit={(event) => {
              event.preventDefault();
              sendMessage();
            }}
            className="flex flex-col gap-2 sm:flex-row"
          >
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={handleKeyDown}
              maxLength={500}
              disabled={busy}
              aria-label="Your question"
              placeholder="Type your question..."
              className="min-h-11 min-w-0 flex-1 rounded-xl border border-[#DCE8E2] px-4 text-sm outline-none focus:border-[#07543A] focus:ring-4 focus:ring-[#C9F5D6]"
            />
            <button
              type="submit"
              disabled={busy || !input.trim()}
              className={primary}
            >
              <i className="bi bi-send" />
              {busy ? "Sending..." : "Send"}
            </button>
            <button
              type="button"
              onClick={clearChat}
              disabled={busy}
              className={secondary}
            >
              Clear
            </button>
          </form>

          <p className="mb-2 mt-4 text-sm font-bold">Suggested questions</p>
          <div className="flex flex-wrap gap-2">
            {SUGGESTED_QUESTIONS.map((question) => (
              <button
                key={question}
                type="button"
                disabled={busy}
                onClick={() => sendMessage(question)}
                className="rounded-full bg-[#E8F9EE] px-4 py-2 text-sm hover:bg-[#C9F5D6] disabled:opacity-50"
              >
                {question}
              </button>
            ))}
          </div>
        </motion.div>

        <motion.div variants={item} className={card}>
          <h2 className="mb-2 text-xl font-bold">Frequently asked questions</h2>
          {FAQS.map((faq) => (
            <details
              key={faq.question}
              className="group border-b border-[#DCE8E2] py-4 last:border-b-0"
            >
              <summary className="flex cursor-pointer list-none justify-between gap-3 font-bold">
                {faq.question}
                <i className="bi bi-chevron-down transition-transform group-open:rotate-180" />
              </summary>
              <p className="mt-3 text-sm leading-6 text-[#476158]">
                {faq.answer}
              </p>
            </details>
          ))}
        </motion.div>

        <motion.div variants={item} className="rounded-[20px] bg-[#C9F5D6] p-6">
          <h2 className="text-xl font-bold">Contact our team</h2>
          <p className="mb-4 mt-1 text-sm text-[#27443A]">
            Need to talk to a person? Reach us here.
          </p>
          <div className="flex flex-col gap-2 sm:flex-row">
            <a href={mailLink} className={secondary}>
              <i className="bi bi-envelope" />
              Email support
            </a>
            <a
              href={SUPPORT.whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              className={primary}
            >
              <i className="bi bi-whatsapp" />
              WhatsApp us
            </a>
          </div>
        </motion.div>
      </div>
    </motion.section>
  );
}

export default SupportContent;
