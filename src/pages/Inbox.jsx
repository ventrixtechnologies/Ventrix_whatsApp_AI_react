
import { useCallback, useEffect, useMemo, useState } from 'react';
import { api } from '../api';

const DEMO = [
  {
    phone: '+919800000001',
    name: 'Ravi Kumar',
    first: 'Hi, I saw your offer. Can I get details?',
  },
  {
    phone: '+919800000002',
    name: 'Priya',
    first: 'Price enna?',
  },
  {
    phone: '+919800000003',
    name: 'Arun',
    first: 'Demo venum',
  },
];

export default function Inbox() {
  const [messages, setMessages] = useState([]);
  const [names, setNames] = useState({});
  const [current, setCurrent] = useState(null);

  const [autoOn, setAutoOn] = useState(false);
  const [autoText, setAutoText] = useState('');
  const [note, setNote] = useState('');

  const [draft, setDraft] = useState('');
  const [simText, setSimText] = useState('');
  const [simHint, setSimHint] = useState('');

  const [demoVisible, setDemoVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);

  const isDemo = (phone) =>
    DEMO.some((item) => item.phone === phone);

  const labelFor = (phone) =>
    names[phone] || phone;

  const conversations = useMemo(() => {
    const latest = new Map();

    messages.forEach((message) => {
      latest.set(message.phone, message);
    });

    return [...latest.values()].sort((a, b) =>
      String(b.createdAt).localeCompare(String(a.createdAt))
    );
  }, [messages]);

  const chatMessages = useMemo(
    () => messages.filter((message) => message.phone === current),
    [messages, current]
  );

  // Load conversations from the backend.
  const loadMessages = useCallback(async () => {
    try {
      const result = await api('/inbox/messages');
      setMessages(result.messages || []);
    } catch (err) {
      setNote(err.message);
    }
  }, []);

  // Initialize Inbox data.
  // The old /auth/me request has been removed.
  // Authentication is now handled by RequireAuth in App.jsx.
  useEffect(() => {
    let active = true;

    const initialize = async () => {
      try {
        const [auto, contacts] = await Promise.all([
          api('/inbox/auto-reply'),
          api('/inbox/contacts'),
        ]);

        if (!active) return;

        setAutoOn(Boolean(auto.enabled));
        setAutoText(auto.text || '');

        const contactNames = {};

        (contacts.contacts || []).forEach((contact) => {
          contactNames[contact.phone] = contact.name;
        });

        DEMO.forEach((item) => {
          contactNames[item.phone] = `${item.name} (Demo)`;
        });

        setNames(contactNames);
      } catch (err) {
        if (active) setNote(err.message);
      }

      try {
        await api('/inbox/demo/clear', {
          method: 'POST',
          body: { phones: [] },
        });

        if (active) setDemoVisible(true);
      } catch (err) {
        if (active) {
          console.warn('Demo initialization unavailable:', err.message);
        }
      }

      if (active) {
        await loadMessages();
      }
    };

    initialize();

    const interval = window.setInterval(loadMessages, 10000);

    return () => {
      active = false;
      window.clearInterval(interval);
    };
  }, [loadMessages]);

  const simulate = (phone, text) =>
    api('/inbox/simulate', {
      method: 'POST',
      body: { phone, text },
    });

  const openConversation = (phone) => {
    setCurrent(phone);
    setChatOpen(true);
  };

  const closeConversation = () => {
    setChatOpen(false);
    setCurrent(null);
  };

  const sendReply = async () => {
    const text = draft.trim();

    if (!current || !text) return;

    setBusy(true);

    try {
      await api('/inbox/send', {
        method: 'POST',
        body: {
          phone: current,
          text,
        },
      });

      setDraft('');
      await loadMessages();
    } catch (err) {
      window.alert(err.message);
    } finally {
      setBusy(false);
    }
  };

  const saveAutoReply = async () => {
    try {
      await api('/inbox/auto-reply', {
        method: 'PUT',
        body: {
          enabled: autoOn,
          text: autoText,
        },
      });

      setNote('Saved');
    } catch (err) {
      setNote(err.message);
    }
  };

  const sendAsCustomer = async (value) => {
    const text = (value || '').trim();

    if (!text || busy) return;

    setBusy(true);

    const target = isDemo(current)
      ? current
      : DEMO[0].phone;

    try {
      const result = await simulate(target, text);

      setCurrent(target);
      setChatOpen(true);
      setSimText('');

      setSimHint(
        result.autoReplied
          ? `Auto-reply sent to ${labelFor(target)}.`
          : 'No auto-reply sent. Turn Auto-reply ON and save a message first.'
      );

      await loadMessages();
    } catch (err) {
      setSimHint(err.message || 'Could not simulate.');
    } finally {
      setBusy(false);
    }
  };

  const loadDemo = async () => {
    if (busy) return;

    setBusy(true);

    try {
      for (const item of DEMO) {
        await simulate(item.phone, item.first);
      }

      setSimHint(
        'Demo contacts loaded. Tap a chat to see the auto-reply.'
      );

      await loadMessages();
    } catch (err) {
      setSimHint(err.message || 'Could not load demo.');
    } finally {
      setBusy(false);
    }
  };

  const clearDemo = async () => {
    if (!window.confirm('Delete all demo chats?')) return;

    try {
      await api('/inbox/demo/clear', {
        method: 'POST',
        body: {
          phones: DEMO.map((item) => item.phone),
        },
      });

      if (isDemo(current)) {
        setCurrent(null);
        setChatOpen(false);
      }

      setSimHint('Demo chats cleared.');

      await loadMessages();
    } catch (err) {
      setSimHint(err.message || 'Could not clear.');
    }
  };

  return (
    <section className="grid gap-4 p-3 sm:p-6">

      {/* AUTO REPLY */}
      {!chatOpen && (
        <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">

          <label className="flex items-center gap-2 text-sm font-semibold text-slate-800">
            <input
              type="checkbox"
              checked={autoOn}
              onChange={(e) => setAutoOn(e.target.checked)}
              className="h-4 w-4 accent-emerald-700"
            />
            Auto-reply
          </label>

          <input
            type="text"
            maxLength={1000}
            placeholder="Auto-reply message"
            value={autoText}
            onChange={(e) => setAutoText(e.target.value)}
            className="min-w-[180px] flex-1 rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
          />

          <button
            onClick={saveAutoReply}
            className="rounded-lg bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-800"
          >
            Save
          </button>

          {note && (
            <span className="text-xs text-slate-500">
              {note}
            </span>
          )}
        </div>
      )}

      {/* DEMO PANEL */}
      {demoVisible && !chatOpen && (
        <div className="rounded-2xl border border-indigo-200 bg-gradient-to-r from-blue-50 to-violet-50 p-4">

          <h2 className="text-sm font-bold text-blue-700">
            ▶ Live auto-reply demo
          </h2>

          <p className="mb-3 mt-1 text-xs text-slate-500">
            Pretend a customer is messaging you, and watch the
            auto-reply go out. Demo chats are marked (Demo).
          </p>

          <div className="flex flex-wrap gap-2">

            <button
              disabled={busy}
              onClick={loadDemo}
              className="rounded-lg bg-teal-700 px-3 py-2 text-xs font-semibold text-white disabled:opacity-50"
            >
              ♙ Load demo contacts
            </button>

            <button
              onClick={clearDemo}
              className="rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-700"
            >
              Clear demo
            </button>

          </div>

          <div className="mt-3 flex flex-wrap gap-2">

            <input
              value={simText}
              onChange={(e) => setSimText(e.target.value)}
              onKeyDown={(e) =>
                e.key === 'Enter' && sendAsCustomer(simText)
              }
              placeholder="Type as the customer..."
              className="min-w-[180px] flex-1 rounded-lg border border-slate-200 px-3 py-2.5 text-sm"
            />

            <button
              disabled={busy}
              onClick={() => sendAsCustomer(simText)}
              className="rounded-lg bg-teal-700 px-4 py-2 text-xs font-semibold text-white disabled:opacity-50"
            >
              Send as customer
            </button>

          </div>

          <div className="mt-2 flex flex-wrap gap-2">
            {['hi', 'price', 'demo venum'].map((quick) => (
              <button
                key={quick}
                onClick={() => sendAsCustomer(quick)}
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700"
              >
                {quick}
              </button>
            ))}
          </div>

          {simHint && (
            <p className="mt-2 text-xs text-slate-600">
              {simHint}
            </p>
          )}

        </div>
      )}

      {/* CONVERSATIONS AND CHAT */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[300px_minmax(0,1fr)]">

        {/* CONVERSATION LIST */}
        <section
          className={`min-h-[300px] rounded-2xl border border-slate-200 bg-white p-3 shadow-sm ${
            chatOpen ? 'hidden lg:block' : 'block'
          }`}
        >

          <h2 className="mb-2 px-2 text-sm font-bold text-[#172b4d]">
            Conversations
          </h2>

          {conversations.length ? (
            conversations.map((message) => (
              <button
                key={message.phone}
                onClick={() => openConversation(message.phone)}
                className={`mb-1 block w-full overflow-hidden rounded-xl border-b border-slate-100 p-3 text-left ${
                  message.phone === current
                    ? 'bg-emerald-50 shadow-[inset_3px_0_#128c7e]'
                    : 'hover:bg-slate-50'
                }`}
              >
                <span className="block truncate text-sm font-bold text-[#172b4d]">
                  {labelFor(message.phone)}
                </span>

                <span className="mt-1 block truncate text-xs text-slate-500">
                  {message.text}
                </span>
              </button>
            ))
          ) : (
            <p className="p-3 text-sm text-slate-500">
              No messages yet.
            </p>
          )}
        </section>

        {/* CHAT WINDOW */}
        <section
          className={`rounded-2xl border border-slate-200 bg-white p-4 shadow-sm ${
            chatOpen ? 'block' : 'hidden lg:block'
          }`}
        >

          <div className="flex min-h-10 items-center gap-3">

            <button
              onClick={closeConversation}
              className="grid h-10 w-10 place-items-center rounded-lg border border-slate-200 bg-slate-50 text-lg lg:hidden"
            >
              ←
            </button>

            <div>
              <h2 className="text-sm font-bold text-[#172b4d]">
                {current ? labelFor(current) : 'Select a conversation'}
              </h2>

              {current && names[current] && (
                <p className="mt-1 text-xs text-slate-500">
                  {current}
                </p>
              )}
            </div>
          </div>

          <div className="my-3 flex h-[min(55vh,520px)] min-h-[280px] flex-col gap-2 overflow-y-auto rounded-xl bg-[#e5ddd5] p-3">

            {chatMessages.map((message, index) => (
              <div
                key={`${message.createdAt}-${index}`}
                className={`max-w-[78%] whitespace-pre-wrap break-words rounded-xl px-3 py-2 text-sm leading-6 shadow-sm ${
                  message.direction === 'OUT'
                    ? 'self-end bg-[#dcf8c6]'
                    : 'self-start bg-white'
                }`}
              >
                <p>{message.text}</p>

                <small className="mt-1 block text-right text-[10px] text-slate-500">
                  {new Date(message.createdAt).toLocaleString('en-IN')}
                  {message.isAuto ? ' · auto' : ''}
                </small>
              </div>
            ))}
          </div>

          <div className="flex gap-2">

            <input
              type="text"
              maxLength={1000}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) =>
                e.key === 'Enter' && sendReply()
              }
              placeholder="Type a message..."
              className="min-w-0 flex-1 rounded-lg border border-slate-200 px-3 py-3 text-sm outline-none focus:border-teal-600"
            />

            <button
              disabled={busy || !current}
              onClick={sendReply}
              className="rounded-lg bg-teal-700 px-5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
            >
              Send
            </button>

          </div>
        </section>
      </div>
    </section>
  );
}
