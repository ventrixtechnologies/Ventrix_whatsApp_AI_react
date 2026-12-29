import { useState } from "react";
import { api } from "../../api";

const PREFIX = "bulk_";
const field =
  "rounded-xl bg-white px-4 py-3 text-sm text-slate-800 outline-none";
const ghost =
  "rounded-xl border border-white/50 bg-white/20 px-4 py-2 text-sm font-bold disabled:opacity-50";
const solid =
  "rounded-lg bg-[#07543A] px-4 py-2 text-xs font-bold text-white disabled:opacity-50";

export default function AiCampaignBox({
  templates,
  campaignName,
  setCampaignName,
  onUse,
  onDeleted,
  onChanged,
}) {
  const [goal, setGoal] = useState("");
  const [language, setLanguage] = useState("English");
  const [names, setNames] = useState([]);
  const [options, setOptions] = useState([]);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const saved = templates.filter((t) => t.name.startsWith(PREFIX));

  const run = async (text, work) => {
    setBusy(true);
    setStatus(text);
    try {
      await work();
    } catch (err) {
      setStatus(err.message);
    } finally {
      setBusy(false);
    }
  };

  const suggestName = () => {
    if (goal.trim().length < 3) return setStatus("Type what you want to send.");
    run("Thinking of names...", async () => {
      const res = await api("/ai/names", {
        body: { goal: goal.trim(), language },
      });
      setNames(res.names || []);
      setCampaignName(res.names?.[0] || "");
      setStatus(
        res.names?.length ? "Tap a name to use it." : "No names. Try again.",
      );
    });
  };

  const writeMessage = () => {
    if (goal.trim().length < 5) return setStatus("Describe it in a few words.");
    setOptions([]);
    run("Writing messages...", async () => {
      const res = await api("/ai/campaign", {
        body: { goal: goal.trim(), tone: "friendly", language },
      });
      setOptions(res.options || []);
      setStatus(
        res.options?.length
          ? "Pick one to save and use."
          : "No suggestions. Try again.",
      );
    });
  };

  const save = (option) =>
    run("Saving...", async () => {
      const slug = option.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "_")
        .replace(/^_+|_+$/g, "")
        .slice(0, 30);
      const name = `${PREFIX}${slug || "ai_message"}_${Math.random().toString(36).slice(2, 6)}`;
      await api("/templates", {
        body: { name, language, category: "MARKETING", body: option.message },
      });
      const { templates: all } = await api("/templates");
      await onChanged();
      const created = all.find((t) => t.name === name);
      if (created) onUse(created);
      setStatus("Saved and selected below.");
    });

  const remove = (t) => {
    if (!window.confirm("Delete this AI template?")) return;
    run("Deleting...", async () => {
      await api(`/templates/${t.id}`, { method: "DELETE" });
      onDeleted(t);
      await onChanged();
      setStatus("Deleted.");
    });
  };

  return (
    <div className="space-y-4">
      <div className="rounded-[20px] bg-[#07543A] p-5 text-white">
        <h2 className="text-xl font-bold">AI Campaign Generator</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          <input
            className={`${field} min-w-0 flex-1 basis-60`}
            maxLength={300}
            value={goal}
            placeholder="e.g. Diwali offer for Tamil customers"
            onChange={(e) => setGoal(e.target.value)}
          />
          <select
            className={field}
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
          >
            {["English", "Tamil", "Telugu", "Hindi"].map((l) => (
              <option key={l}>{l}</option>
            ))}
          </select>
          <button
            type="button"
            className={ghost}
            disabled={busy}
            onClick={suggestName}
          >
            Suggest name
          </button>
          <button
            type="button"
            className={ghost}
            disabled={busy}
            onClick={writeMessage}
          >
            Write message
          </button>
        </div>
        <input
          className={`${field} mt-3 w-full`}
          maxLength={100}
          value={campaignName}
          placeholder="Campaign name"
          onChange={(e) => setCampaignName(e.target.value)}
        />
        <div className="mt-3 flex flex-wrap gap-2">
          {names.map((n) => (
            <button
              key={n}
              type="button"
              className={ghost}
              onClick={() => setCampaignName(n)}
            >
              {n}
            </button>
          ))}
        </div>
        {status && <p className="mt-2 text-sm">{status}</p>}
        <div className="mt-3 grid gap-3 lg:grid-cols-3">
          {options.map((o, i) => (
            <div key={i} className="rounded-xl bg-white p-4 text-slate-700">
              <strong className="text-sm">{o.title}</strong>
              <p className="my-2 whitespace-pre-wrap text-sm">{o.message}</p>
              <button
                type="button"
                className={solid}
                disabled={busy}
                onClick={() => save(o)}
              >
                Save as template & use
              </button>
            </div>
          ))}
        </div>
      </div>

      {saved.length > 0 && (
        <div className="grid gap-3 sm:grid-cols-2">
          {saved.map((t) => (
            <div key={t.id} className="rounded-xl border border-[#DCE8E2] p-4">
              <strong className="text-sm">
                {t.name.slice(PREFIX.length)} ({t.language})
              </strong>
              <p className="my-2 whitespace-pre-wrap text-sm">{t.body}</p>
              <div className="flex gap-2">
                <button
                  type="button"
                  className={solid}
                  onClick={() => onUse(t)}
                >
                  Use
                </button>
                <button
                  type="button"
                  className="text-xs font-bold text-red-600"
                  onClick={() => remove(t)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
