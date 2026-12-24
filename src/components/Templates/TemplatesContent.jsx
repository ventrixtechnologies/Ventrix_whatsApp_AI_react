import { AnimatePresence, motion } from "framer-motion";
import useTemplates from "../../hooks/useTemplates";

const variables = ["{{name}}", "{{city}}", "{{offer}}", "{{last_purchase}}"];
const languageOptions = [
  "Telugu",
  "Hindi",
  "English",
  "Marathi",
  "Gujarati",
  "Tamil",
];
const categoryOptions = [
  "Promotional",
  "Welcome",
  "Follow-up",
  "Feedback",
  "Reminder",
];

const list = { show: { transition: { staggerChildren: 0.08 } } };
const item = { hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0 } };

const card = "rounded-[20px] border border-[#DCE8E2] bg-white p-5 sm:p-6";
const primary =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#07543A] px-5 text-sm font-bold text-white hover:bg-[#053F2B] disabled:opacity-50";
const secondary =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[#07543A] bg-white px-4 text-sm font-bold text-[#07543A] hover:bg-[#E8F9EE]";
const field =
  "w-full rounded-xl border border-[#DCE8E2] bg-white px-4 py-3 text-sm outline-none focus:border-[#07543A] focus:ring-4 focus:ring-[#C9F5D6]";

function StatusBadge({ status }) {
  const styles = {
    Approved: "bg-[#C9F5D6] text-[#07543A]",
    Pending: "bg-[#FFE08A] text-[#5C4300]",
  };
  return (
    <span
      className={`rounded-full px-3 py-1 text-xs font-bold ${styles[status] || "bg-slate-100 text-slate-600"}`}
    >
      {status}
    </span>
  );
}

function Select({ id, label, value, options, onChange }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-bold">
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={field}
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </div>
  );
}

export default function TemplatesContent() {
  const {
    templates,
    form,
    aiPrompt,
    setAiPrompt,
    generating,
    editingId,
    messageRef,
    updateField,
    handleAiGenerate,
    insertVar,
    saveTemplate,
    editTemplate,
    deleteTemplate,
    handleUseTemplate,
    resetForm,
    refreshTemplates,
  } = useTemplates();
  const editing = editingId !== null;

  return (
    <motion.section
      variants={list}
      initial="hidden"
      animate="show"
      className="space-y-6 bg-white px-4 py-6 text-[#0B2A20] sm:px-8 lg:px-10"
    >
      <motion.div variants={item} className="rounded-[20px] bg-[#C9F5D6] p-6">
        <h2 className="text-xl font-bold">AI Template Generator</h2>
        <p className="mb-4 mt-1 text-sm text-[#27443A]">
          Describe your template and AI writes it in your chosen language with
          the right tone.
        </p>
        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            type="text"
            aria-label="Describe your template"
            value={aiPrompt}
            onChange={(event) => setAiPrompt(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") handleAiGenerate();
            }}
            placeholder="e.g. Create a Diwali offer template in Telugu"
            className={`${field} min-w-0 flex-1`}
          />
          <button
            type="button"
            onClick={handleAiGenerate}
            disabled={generating}
            className={primary}
          >
            <i
              className={`bi ${generating ? "bi-arrow-repeat animate-spin" : "bi-robot"}`}
            />
            {generating ? "Generating..." : "Generate Template"}
          </button>
        </div>
      </motion.div>

      <motion.div variants={item}>
        <div id="create-template-card" className={`${card} scroll-mt-24`}>
          <h2 className="text-xl font-bold">
            {editing ? "Edit Template" : "Create New Template"}
          </h2>
          <p className="mb-5 mt-1 text-sm text-[#476158]">
            Save reusable templates for campaigns and bulk messages.
          </p>

          <div className="grid gap-4 md:grid-cols-3">
            <div>
              <label htmlFor="tplName" className="mb-1 block text-sm font-bold">
                Template name
              </label>
              <input
                id="tplName"
                type="text"
                value={form.name}
                onChange={(event) => updateField("name", event.target.value)}
                placeholder="e.g. Diwali Offer — Telugu"
                className={field}
              />
            </div>
            <Select
              id="tplLang"
              label="Language"
              value={form.language}
              options={languageOptions}
              onChange={(value) => updateField("language", value)}
            />
            <Select
              id="tplCat"
              label="Category"
              value={form.category}
              options={categoryOptions}
              onChange={(value) => updateField("category", value)}
            />
          </div>

          <label htmlFor="tplMsg" className="mb-1 mt-4 block text-sm font-bold">
            Template message
          </label>
          <textarea
            ref={messageRef}
            id="tplMsg"
            value={form.message}
            onChange={(event) => updateField("message", event.target.value)}
            placeholder="Type template message or use AI Generate above"
            rows={5}
            className={`${field} resize-y`}
          />

          <p className="mb-2 mt-4 text-sm font-bold">Insert variable</p>
          <div className="flex flex-wrap gap-2">
            {variables.map((variable) => (
              <button
                key={variable}
                type="button"
                onClick={() => insertVar(variable)}
                className="rounded-full bg-[#E8F9EE] px-4 py-2 text-sm font-bold text-[#07543A] hover:bg-[#C9F5D6]"
              >
                {variable}
              </button>
            ))}
          </div>

          <div className="mt-6 flex flex-col gap-2 sm:flex-row">
            <button
              type="button"
              onClick={saveTemplate}
              className={`${primary} flex-1`}
            >
              <i className="bi bi-save" />
              {editing ? "Update Template" : "Save Template"}
            </button>
            {editing && (
              <button type="button" onClick={resetForm} className={secondary}>
                Cancel Editing
              </button>
            )}
          </div>
        </div>
      </motion.div>

      <motion.div variants={item} className={card}>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold">My Templates</h2>
            <p className="mt-1 text-sm text-[#476158]">All saved templates</p>
          </div>
          <button
            type="button"
            onClick={refreshTemplates}
            className={secondary}
          >
            <i className="bi bi-arrow-repeat" />
            Refresh
          </button>
        </div>

        {templates.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#DCE8E2] py-12 text-center">
            <h3 className="font-bold">No templates available</h3>
            <p className="mt-1 text-sm text-[#476158]">
              Create your first message template above.
            </p>
          </div>
        ) : (
          <div className="grid gap-4 lg:grid-cols-2">
            <AnimatePresence>
              {templates.map((template) => (
                <motion.article
                  key={template.id}
                  layout
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  className="rounded-[20px] bg-[#F6FAF8] p-4"
                >
                  <h3 className="break-words font-bold">{template.name}</h3>
                  <div className="my-3 flex flex-wrap gap-2">
                    <span className="rounded-full bg-[#D8D6FF] px-3 py-1 text-xs font-bold">
                      {template.language}
                    </span>
                    <span className="rounded-full bg-white px-3 py-1 text-xs font-bold">
                      {template.category}
                    </span>
                    <StatusBadge status={template.status} />
                  </div>
                  <p className="mb-4 min-h-20 whitespace-pre-wrap break-words rounded-xl bg-white p-3 text-sm">
                    {template.message}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => handleUseTemplate(template.name)}
                      className={primary}
                    >
                      <i className="bi bi-send" />
                      Use
                    </button>
                    <button
                      type="button"
                      onClick={() => editTemplate(template.id)}
                      className={secondary}
                    >
                      <i className="bi bi-pencil" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteTemplate(template.id)}
                      className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-red-50 px-4 text-sm font-bold text-red-700 hover:bg-red-100"
                    >
                      <i className="bi bi-trash" />
                      Delete
                    </button>
                  </div>
                </motion.article>
              ))}
            </AnimatePresence>
          </div>
        )}
      </motion.div>
    </motion.section>
  );
}
