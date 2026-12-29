import { motion } from "framer-motion";
import useAIAssistant from "../../hooks/useAIAssistant";

const list = { show: { transition: { staggerChildren: 0.08 } } };
const item = { hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0 } };

const card = "rounded-[20px] border border-[#DCE8E2] bg-white p-5 sm:p-6";
const primary =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#07543A] px-5 text-sm font-bold text-white hover:bg-[#053F2B] disabled:opacity-50";
const secondary =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[#07543A] bg-white px-5 text-sm font-bold text-[#07543A] hover:bg-[#E8F9EE] disabled:opacity-50";
const field =
  "rounded-xl border border-[#DCE8E2] bg-white px-4 py-3 text-sm outline-none focus:border-[#07543A] focus:ring-4 focus:ring-[#C9F5D6]";

function LanguageSelect({ label, value, onChange, languages }) {
  return (
    <select
      aria-label={label}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={`${field} min-w-0 flex-1`}
    >
      {languages.map((language) => (
        <option key={language.code} value={language.code}>
          {language.name}
        </option>
      ))}
    </select>
  );
}

function AiAssistantContent() {
  const {
    messages,
    chatInput,
    setChatInput,
    sending,
    chatBoxRef,
    quickQuestions,
    languages,
    fromLang,
    setFromLang,
    toLang,
    setToLang,
    translateInput,
    setTranslateInput,
    translation,
    translating,
    translatorRef,
    handleSendMessage,
    handleQuickAsk,
    handleClearChat,
    handleSwapLanguages,
    handleTranslate,
    handleCopyTranslation,
    handleScrollToTranslator,
  } = useAIAssistant();

  const tools = [
    [
      "AI Message Writer",
      "Write promotional, follow-up, or welcome messages in any language.",
      "Write Message",
      "bg-[#C9F5D6]",
      () => handleQuickAsk("Write a promotional message for my business"),
      sending,
    ],
    [
      "AI Translator",
      "Translate messages between seven different languages.",
      "Open Translator",
      "bg-[#D8D6FF]",
      handleScrollToTranslator,
      false,
    ],
    [
      "AI Business Ideas",
      "Get marketing ideas and growth strategies for your business.",
      "Get Ideas",
      "bg-[#FFE08A]",
      () => handleQuickAsk("Give me 3 marketing ideas for my business"),
      sending,
    ],
    [
      "AI Campaign Advisor",
      "Ask AI to review your campaign and suggest improvements.",
      "Review Campaign",
      "bg-[#FFD0C2]",
      () => handleQuickAsk("Review my campaign and suggest improvements"),
      sending,
    ],
  ];

  return (
    <motion.section
      variants={list}
      initial="hidden"
      animate="show"
      className="space-y-6 bg-white px-4 py-6 text-[#0B2A20] sm:px-8 lg:px-10"
    >
      <motion.div variants={item}>
        <h2 className="text-3xl font-bold">How can AI help you today?</h2>
        <p className="mt-1 text-[#476158]">
          Chat with AI, translate messages and explore smart marketing tools.
        </p>
      </motion.div>

      <motion.div
        variants={item}
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        {tools.map(([title, text, cta, color, onClick, disabled]) => (
          <motion.button
            key={title}
            type="button"
            onClick={onClick}
            disabled={disabled}
            whileHover={{ y: -4 }}
            whileTap={{ scale: 0.98 }}
            className={`flex min-h-[170px] flex-col rounded-[20px] p-5 text-left disabled:opacity-50 ${color}`}
          >
            <span className="text-lg font-bold">{title}</span>
            <span className="mt-2 flex-1 text-sm text-[#27443A]">{text}</span>
            <span className="mt-3 text-sm font-bold">{cta} →</span>
          </motion.button>
        ))}
      </motion.div>

      <motion.div variants={item} className={card}>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-xl font-bold">Chat with AI Assistant</h3>
            <p className="mt-1 text-sm text-[#476158]">
              Ask anything. AI replies in your language.
            </p>
          </div>
          <button type="button" onClick={handleClearChat} className={secondary}>
            <i className="bi bi-trash" />
            Clear Chat
          </button>
        </div>

        <div
          ref={chatBoxRef}
          className="flex max-h-[420px] min-h-[320px] flex-col gap-3 overflow-y-auto rounded-xl bg-[#F6FAF8] p-4"
        >
          {messages.map((message) => (
            <motion.div
              key={message.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className={`max-w-[85%] whitespace-pre-wrap break-words rounded-[20px] px-4 py-3 text-sm ${
                message.sender === "user"
                  ? "self-end bg-[#07543A] text-white"
                  : "self-start bg-white"
              }`}
            >
              {message.text}
            </motion.div>
          ))}
          {sending && (
            <p className="animate-pulse self-start text-sm text-[#476158]">
              AI is typing...
            </p>
          )}
        </div>

        <form
          onSubmit={(event) => {
            event.preventDefault();
            handleSendMessage();
          }}
          className="mt-4 flex flex-col gap-2 sm:flex-row"
        >
          <input
            type="text"
            aria-label="Your message"
            value={chatInput}
            onChange={(event) => setChatInput(event.target.value)}
            placeholder="Type your message..."
            className={`${field} min-w-0 flex-1`}
          />
          <button
            type="submit"
            disabled={sending || !chatInput.trim()}
            className={primary}
          >
            <i className="bi bi-send" />
            Send
          </button>
        </form>

        <div className="mt-4 flex flex-wrap gap-2">
          {quickQuestions.map((question) => (
            <button
              key={question.label}
              type="button"
              disabled={sending}
              onClick={() => handleQuickAsk(question.question)}
              className="rounded-full bg-[#E8F9EE] px-4 py-2 text-sm hover:bg-[#C9F5D6] disabled:opacity-50"
            >
              {question.label}
            </button>
          ))}
        </div>
      </motion.div>

      <motion.div variants={item}>
        <div ref={translatorRef} className={`${card} scroll-mt-24`}>
          <h3 className="text-xl font-bold">AI Translator</h3>
          <p className="mb-5 mt-1 text-sm text-[#476158]">
            Translate between English, Telugu, Tamil, Urdu, Hindi, Malayalam and
            Kannada.
          </p>

          <div className="mb-4 flex items-center gap-2">
            <LanguageSelect
              label="Translate from"
              value={fromLang}
              onChange={setFromLang}
              languages={languages}
            />
            <button
              type="button"
              onClick={handleSwapLanguages}
              aria-label="Swap languages"
              className={secondary}
            >
              <i className="bi bi-arrow-left-right" />
            </button>
            <LanguageSelect
              label="Translate to"
              value={toLang}
              onChange={setToLang}
              languages={languages}
            />
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <textarea
              aria-label="Text to translate"
              value={translateInput}
              onChange={(event) => setTranslateInput(event.target.value)}
              placeholder="Type or paste text here..."
              rows={6}
              className={`${field} resize-y`}
            />
            <div
              aria-live="polite"
              className="min-h-[150px] whitespace-pre-wrap break-words rounded-xl bg-[#F6FAF8] p-4 text-sm"
            >
              {translation || (
                <span className="text-[#476158]">
                  Translation will appear here...
                </span>
              )}
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleTranslate}
              disabled={translating}
              className={primary}
            >
              <i className="bi bi-translate" />
              {translating ? "Translating..." : "Translate"}
            </button>
            <button
              type="button"
              onClick={handleCopyTranslation}
              disabled={
                !translation ||
                translating ||
                translation.startsWith("Translation failed")
              }
              className={secondary}
            >
              <i className="bi bi-clipboard" />
              Copy Translation
            </button>
          </div>
        </div>
      </motion.div>
    </motion.section>
  );
}

export default AiAssistantContent;
