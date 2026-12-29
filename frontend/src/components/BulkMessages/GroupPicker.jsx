import { useEffect, useState } from "react";

async function get(path) {
  const res = await fetch(`/api/v1${path}`, { credentials: "include" });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Request failed");
  return data;
}

export default function GroupPicker({ selected, onToggle, onError }) {
  const [groups, setGroups] = useState([]);

  useEffect(() => {
    get("/groups")
      .then((d) => setGroups(d.groups))
      .catch((e) => onError(e.message, "error"));
  }, [onError]);

  const addGroup = async (id) => {
    try {
      const { group } = await get(`/groups/${id}`);
      group.members
        .map((m) => m.contact?.id ?? m.id)
        .filter((cid) => !selected.includes(cid))
        .forEach(onToggle);
    } catch (e) {
      onError(e.message, "error");
    }
  };

  return (
    <div className="mb-3 flex flex-wrap items-center gap-2">
      <strong className="text-sm">Groups:</strong>
      {groups.length === 0 && <span className="text-sm">No groups yet</span>}
      {groups.map((g) => (
        <button
          key={g.id}
          type="button"
          onClick={() => addGroup(g.id)}
          className="rounded-full border border-[#07543A] px-4 py-2 text-sm font-bold text-[#07543A] hover:bg-[#E8F9EE]"
        >
          + {g.name} ({g.memberCount})
        </button>
      ))}
    </div>
  );
}
