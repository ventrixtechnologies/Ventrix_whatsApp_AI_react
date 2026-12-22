import { useCallback, useEffect, useState } from "react";
// import { apiRequest } from "../../api";

const LINK_PREFIX = "https://chat.whatsapp.com/";
const input =
  "w-full rounded-lg border border-[#e4e7ec] bg-white px-3 py-2.5 text-base sm:text-sm outline-none focus:border-[#2970ff]";
const btn =
  "min-h-[40px] rounded-lg px-4 text-xs font-bold disabled:opacity-50";

export default function GroupsTab() {
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(null); // null = closed, {} = new, group = edit

  const load = useCallback(async () => {
    try {
      const res = await apiRequest("/groups");
      setGroups(res.groups || []);
      setError("");
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function remove(group) {
    if (
      !window.confirm(
        `Delete group "${group.name}"? Contacts will not be deleted.`,
      )
    )
      return;
    try {
      await apiRequest(`/groups/${group.id}`, { method: "DELETE" });
      load();
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <div className="rounded-2xl border border-[#e4e7ec] bg-white p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-bold text-[#172b4d]">Groups</h3>
          <p className="text-xs text-[#667085]">
            Ventrix audience lists, not live WhatsApp groups.
          </p>
        </div>
        <button
          className={`${btn} bg-[#2970ff] text-white`}
          onClick={() => setEditing({})}
        >
          Create group
        </button>
      </div>

      {error && <p className="mb-3 text-sm text-[#f04438]">{error}</p>}
      {loading && <p className="text-sm text-[#667085]">Loading groups...</p>}
      {!loading && !error && groups.length === 0 && (
        <p className="py-6 text-center text-sm text-[#667085]">
          No groups yet. Create one from your contacts.
        </p>
      )}

      {groups.map((g) => (
        <div
          key={g.id}
          className="flex items-center justify-between gap-3 border-t border-[#f0f2f5] py-3"
        >
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-[#172b4d]">
              {g.name}
            </p>
            <p className="text-xs text-[#667085]">{g.memberCount} members</p>
          </div>
          <div className="flex gap-2">
            <button
              className={`${btn} border border-[#e4e7ec]`}
              onClick={() => setEditing(g)}
            >
              Edit
            </button>
            <button
              className={`${btn} border border-[#e4e7ec] text-[#f04438]`}
              onClick={() => remove(g)}
            >
              Delete
            </button>
          </div>
        </div>
      ))}

      {editing && (
        <GroupModal
          groupId={editing.id}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            load();
          }}
        />
      )}
    </div>
  );
}

function GroupModal({ groupId, onClose, onSaved }) {
  const [contacts, setContacts] = useState([]);
  const [name, setName] = useState("");
  const [link, setLink] = useState("");
  const [search, setSearch] = useState("");
  const [original, setOriginal] = useState(new Set());
  const [selected, setSelected] = useState(new Set());
  const [ready, setReady] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const all = [];
        let page = 1;
        let totalPages = 1;
        do {
          const res = await apiRequest(`/contacts?limit=100&page=${page}`);
          all.push(...(res.contacts || []));
          totalPages = res.pagination?.totalPages || 1;
          page++;
        } while (page <= totalPages);

        const group = groupId
          ? (await apiRequest(`/groups/${groupId}`)).group
          : null;
        if (cancelled) return;

        const ids = (group?.members || []).map((m) => m.id);
        setContacts(all);
        setName(group?.name || "");
        setLink(group?.whatsappLink || "");
        setOriginal(new Set(ids));
        setSelected(new Set(ids));
        setReady(true);
      } catch (e) {
        if (!cancelled) setError(e.message);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [groupId]);

  const q = search.trim().toLowerCase();
  const visible = contacts.filter(
    (c) => !q || c.name.toLowerCase().includes(q) || c.phone.includes(q),
  );

  function toggle(id) {
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  async function save() {
    const groupName = name.trim();
    const whatsappLink = link.trim();
    if (!groupName) return setError("Group name is required.");
    if (whatsappLink && !whatsappLink.startsWith(LINK_PREFIX))
      return setError(`Link must start with ${LINK_PREFIX}`);

    const body = groupId
      ? {
          name: groupName,
          whatsappLink,
          addContactIds: [...selected].filter((id) => !original.has(id)),
          removeContactIds: [...original].filter((id) => !selected.has(id)),
        }
      : { name: groupName, whatsappLink, contactIds: [...selected] };

    setSaving(true);
    setError("");
    try {
      await apiRequest(groupId ? `/groups/${groupId}` : "/groups", {
        method: groupId ? "PUT" : "POST",
        body: JSON.stringify(body),
      });
      onSaved();
    } catch (e) {
      setError(e.message);
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[2000] flex items-end justify-center bg-[#101828]/60 sm:items-center sm:p-5">
      <div className="flex max-h-[92dvh] w-full max-w-lg flex-col gap-3 rounded-t-2xl bg-white p-5 sm:rounded-2xl">
        <h3 className="font-bold text-[#172b4d]">
          {groupId ? "Edit group" : "Create group"}
        </h3>
        <input
          className={input}
          placeholder="Group name"
          maxLength={100}
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <input
          className={input}
          placeholder="WhatsApp group link (optional)"
          value={link}
          onChange={(e) => setLink(e.target.value)}
        />
        <input
          className={input}
          type="search"
          placeholder="Search contacts"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <div className="flex justify-between text-xs text-[#667085]">
          <span>{selected.size} selected</span>
          <span className="flex gap-3 font-bold text-[#2970ff]">
            <button
              onClick={() =>
                setSelected(new Set([...selected, ...visible.map((c) => c.id)]))
              }
            >
              Select all shown
            </button>
            <button onClick={() => setSelected(new Set())}>Clear all</button>
          </span>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto rounded-lg border border-[#e4e7ec]">
          {!ready && !error && <p className="p-3 text-sm">Loading...</p>}
          {visible.map((c) => (
            <label
              key={c.id}
              className="flex items-center gap-3 border-b border-[#f0f2f5] p-3 text-sm"
            >
              <input
                type="checkbox"
                checked={selected.has(c.id)}
                onChange={() => toggle(c.id)}
              />
              <span className="min-w-0 flex-1 truncate">{c.name}</span>
              {c.consentStatus === "OPTED_OUT" && (
                <span className="text-xs text-[#f79009]">Opted out</span>
              )}
              <span className="text-xs text-[#667085]">{c.phone}</span>
            </label>
          ))}
        </div>

        {error && <p className="text-sm text-[#f04438]">{error}</p>}
        <div className="flex justify-end gap-2">
          <button
            className={`${btn} border border-[#e4e7ec]`}
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            className={`${btn} bg-[#128c7e] text-white`}
            disabled={!ready || saving}
            onClick={save}
          >
            {saving ? "Saving..." : groupId ? "Save changes" : "Create group"}
          </button>
        </div>
      </div>
    </div>
  );
}
