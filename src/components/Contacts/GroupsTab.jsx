import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import { api } from "../../api";

const LINK_PREFIX = "https://chat.whatsapp.com/";
const input =
  "w-full rounded-lg border border-[#e4e7ec] bg-white px-3 py-2.5 text-base sm:text-sm outline-none focus:border-[#08533a]";
const btn =
  "min-h-[40px] rounded-lg px-4 text-xs font-bold disabled:opacity-50";
const press = { whileHover: { scale: 1.04 }, whileTap: { scale: 0.95 } };

export default function GroupsTab() {
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(null); // null = closed, {} = new, group = edit

  const load = useCallback(async () => {
    try {
      const res = await api("/groups");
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
      await api(`/groups/${group.id}`, { method: "DELETE" });
      load();
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl border border-[#e4e7ec] bg-white p-5"
      >
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-bold text-[#0b2a20]">Groups</h3>
            <p className="text-xs text-[#4b635a]">
              Ventrix audience lists, not live WhatsApp groups.
            </p>
          </div>
          <motion.button
            {...press}
            className={`${btn} bg-[#08533a] text-white`}
            onClick={() => setEditing({})}
          >
            Create group
          </motion.button>
        </div>

        {error && <p className="mb-3 text-sm text-[#f04438]">{error}</p>}
        {loading && <p className="text-sm text-[#4b635a]">Loading groups...</p>}
        {!loading && !error && groups.length === 0 && (
          <p className="py-6 text-center text-sm text-[#4b635a]">
            No groups yet. Create one from your contacts.
          </p>
        )}

        {groups.map((g, index) => (
          <motion.div
            key={g.id}
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: Math.min(index * 0.06, 0.6) }}
            className="flex items-center justify-between gap-3 border-t border-[#f0f2f5] py-3"
          >
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-[#0b2a20]">
                {g.name}
              </p>
              <p className="text-xs text-[#4b635a]">{g.memberCount} members</p>
            </div>
            <div className="flex gap-2">
              <motion.button
                {...press}
                className={`${btn} bg-[#c9f4d6] text-[#08533a]`}
                onClick={() => setEditing(g)}
              >
                Edit
              </motion.button>
              <motion.button
                {...press}
                className={`${btn} bg-[#ffd0c2] text-[#9b1c13]`}
                onClick={() => remove(g)}
              >
                Delete
              </motion.button>
            </div>
          </motion.div>
        ))}
      </motion.div>

      <AnimatePresence>
        {editing && (
          <GroupModal
            key="group-modal"
            groupId={editing.id}
            onClose={() => setEditing(null)}
            onSaved={() => {
              setEditing(null);
              load();
            }}
          />
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}

const LANGS = ["English", "Tamil", "Telugu", "Hindi"];
const STATUSES = {
  FRESH_LEAD: "Fresh lead",
  CUSTOMER: "Customer",
  HOT_LEAD: "Hot Lead",
  INTERESTED: "Interested",
  FOLLOW_UP: "Follow-up",
};

function GroupModal({ groupId, onClose, onSaved }) {
  const [contacts, setContacts] = useState([]);
  const [name, setName] = useState("");
  const [link, setLink] = useState("");
  const [search, setSearch] = useState("");
  const [language, setLanguage] = useState("all");
  const [status, setStatus] = useState("all");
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
          const res = await api(`/contacts?limit=100&page=${page}`);
          all.push(...(res.contacts || []));
          totalPages = res.pagination?.totalPages || 1;
          page++;
        } while (page <= totalPages);

        const group = groupId ? (await api(`/groups/${groupId}`)).group : null;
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
    (c) =>
      (!q ||
        (c.name || "").toLowerCase().includes(q) ||
        (c.phone || "").includes(q)) &&
      (language === "all" || c.language === language) &&
      (status === "all" || c.leadStatus === status),
  );
  const selectable = visible.filter((c) => c.consentStatus !== "OPTED_OUT");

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
      await api(groupId ? `/groups/${groupId}` : "/groups", {
        method: groupId ? "PUT" : "POST",
        body,
      });
      onSaved();
    } catch (e) {
      setError(e.message);
      setSaving(false);
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[2000] flex items-end justify-center bg-[#0b2a20]/60 sm:items-center sm:p-5"
    >
      <motion.div
        initial={{ y: 40 }}
        animate={{ y: 0 }}
        exit={{ y: 40 }}
        className="flex max-h-[92dvh] w-full max-w-lg flex-col gap-3 rounded-t-2xl bg-white p-5 sm:rounded-2xl"
      >
        <h3 className="font-bold text-[#0b2a20]">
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

        <div className="grid grid-cols-2 gap-2">
          <select
            className={input}
            aria-label="Filter by language"
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
          >
            <option value="all">All languages</option>
            {LANGS.map((l) => (
              <option key={l} value={l}>
                {l}
              </option>
            ))}
          </select>
          <select
            className={input}
            aria-label="Filter by status"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="all">All statuses</option>
            {Object.entries(STATUSES).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap justify-between gap-2 text-xs text-[#4b635a]">
          <span>
            {selected.size} selected · {visible.length} shown
          </span>
          <span className="flex gap-3 font-bold text-[#08533a]">
            <button
              type="button"
              onClick={() =>
                setSelected(
                  new Set([...selected, ...selectable.map((c) => c.id)]),
                )
              }
            >
              Select all filtered
            </button>
            <button type="button" onClick={() => setSelected(new Set())}>
              Clear all
            </button>
          </span>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto rounded-lg border border-[#e4e7ec]">
          {!ready && !error && <p className="p-3 text-sm">Loading...</p>}
          {ready && visible.length === 0 && (
            <p className="p-3 text-sm">No contacts match these filters.</p>
          )}
          {visible.map((c) => (
            <label
              key={c.id}
              className="flex items-center gap-3 border-b border-[#f0f2f5] p-3 text-sm hover:bg-[#f1fcf4]"
            >
              <input
                type="checkbox"
                className="accent-[#08533a]"
                checked={selected.has(c.id)}
                onChange={() => toggle(c.id)}
              />
              <span className="min-w-0 flex-1">
                <span className="block truncate">{c.name}</span>
                <span className="block text-xs text-[#4b635a]">
                  {c.language || "No language"} ·{" "}
                  {STATUSES[c.leadStatus] || "Fresh lead"}
                </span>
              </span>
              {c.consentStatus === "OPTED_OUT" && (
                <span className="text-xs text-[#9a5b00]">Opted out</span>
              )}
              <span className="text-xs text-[#4b635a]">{c.phone}</span>
            </label>
          ))}
        </div>

        {error && <p className="text-sm text-[#f04438]">{error}</p>}
        <div className="flex justify-end gap-2">
          <motion.button
            {...press}
            className={`${btn} border border-[#e4e7ec]`}
            onClick={onClose}
          >
            Cancel
          </motion.button>
          <motion.button
            {...press}
            className={`${btn} bg-[#08533a] text-white`}
            disabled={!ready || saving}
            onClick={save}
          >
            {saving ? "Saving..." : groupId ? "Save changes" : "Create group"}
          </motion.button>
        </div>
      </motion.div>
    </motion.div>
  );
}
