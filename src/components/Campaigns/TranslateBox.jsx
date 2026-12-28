import { useEffect, useState } from "react";

async function api(path, body) {
  const res = await fetch(`/api/v1${path}`, {
    credentials: "include",
    ...(body && {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || data.error || "Request failed");
  return data;
}

export default function TranslateBox({ template, onSaved }) {
  const [languages, setLanguages] = useState([]);
  const [to, setTo] = useState("");
  const [text, setText] = useState("");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api("/ai/languages")
      .then((d) => setLanguages(d.languages))
      .catch((e) => setStatus(e.message));
  }, []);

  const run = async (work) => {
    setBusy(true);
    setStatus("");
    try {
      await work();
    } catch (e) {
      setStatus(e.message);
    } finally {
      setBusy(false);
    }
  };

  const translate = () =>
    run(async () => {
      const d = await api("/ai/translate", {
        text: template.body,
        from: template.language,
        to,
      });
      setText(d.text);
    });

  const save = () =>
    run(async () => {
      const d = await api("/templates", {
        name: template.name,
        language: to,
        category: "MARKETING",
        body: text,
      });
      onSaved(d.template);
      setStatus("Saved.");
    });

  return (
    <div className="space-y-3 rounded-xl border border-[#DCE8E2] p-4 text-sm">
      <div className="flex flex-wrap gap-2">
        <select
          value={to}
          onChange={(e) => {
            setTo(e.target.value);
            setText("");
          }}
          className="rounded-xl border border-[#DCE8E2] px-4 py-2"
        >
          <option value="">Translate to...</option>
          {languages
            .filter((l) => l !== template.language)
            .map((l) => (
              <option key={l} value={l}>
                {l}
              </option>
            ))}
        </select>
        <button
          type="button"
          onClick={translate}
          disabled={!to || busy}
          className="rounded-xl bg-[#07543A] px-5 py-2 font-bold text-white disabled:opacity-50"
        >
          {busy ? "Please wait..." : "Translate"}
        </button>
      </div>
      {text && (
        <>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={4}
            className="w-full rounded-xl border border-[#DCE8E2] p-3"
          />
          <button
            type="button"
            onClick={save}
            disabled={busy}
            className="rounded-xl border border-[#07543A] px-5 py-2 font-bold text-[#07543A]"
          >
            Save translation
          </button>
        </>
      )}
      {status && <p>{status}</p>}
    </div>
  );
}
