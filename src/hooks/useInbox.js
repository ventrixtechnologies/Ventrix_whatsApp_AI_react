import { useCallback, useEffect, useMemo, useState } from "react";
import { api } from "../api";

const DEMO = [
  {
    phone: "+919800000001",
    name: "Ravi Kumar",
    first: "Hi, I saw your offer. Can I get details?",
  },
  {
    phone: "+919800000002",
    name: "Priya",
    first: "Price enna?",
  },
  {
    phone: "+919800000003",
    name: "Arun",
    first: "Demo venum",
  },
];

export default function useInbox() {
  const [messages, setMessages] = useState([]);
  const [names, setNames] = useState({});
  const [current, setCurrent] = useState(null);

  const [autoOn, setAutoOn] = useState(false);
  const [autoText, setAutoText] = useState("");
  const [note, setNote] = useState("");

  const [draft, setDraft] = useState("");
  const [simText, setSimText] = useState("");
  const [simHint, setSimHint] = useState("");

  const [demoVisible, setDemoVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);

  const isDemo = useCallback(
    (phone) => DEMO.some((item) => item.phone === phone),
    [],
  );

  const labelFor = useCallback((phone) => names[phone] || phone, [names]);

  // Latest message from each contact.
  const conversations = useMemo(() => {
    const latest = new Map();

    messages.forEach((message) => {
      latest.set(message.phone, message);
    });

    return [...latest.values()].sort((a, b) =>
      String(b.createdAt).localeCompare(String(a.createdAt)),
    );
  }, [messages]);

  // Messages for the selected conversation.
  const chatMessages = useMemo(
    () => messages.filter((message) => message.phone === current),
    [messages, current],
  );

  // Load inbox messages from backend.
  const loadMessages = useCallback(async () => {
    try {
      const result = await api("/inbox/messages");
      setMessages(result.messages || []);
    } catch (err) {
      setNote(err.message || "Could not load messages.");
    }
  }, []);

  // Initialize inbox settings, contacts, and demo.
  useEffect(() => {
    let active = true;

    const initialize = async () => {
      try {
        const [auto, contacts] = await Promise.all([
          api("/inbox/auto-reply"),
          api("/inbox/contacts"),
        ]);

        if (!active) return;

        setAutoOn(Boolean(auto.enabled));
        setAutoText(auto.text || "");

        const contactNames = {};

        (contacts.contacts || []).forEach((contact) => {
          contactNames[contact.phone] = contact.name;
        });

        DEMO.forEach((item) => {
          contactNames[item.phone] = `${item.name} (Demo)`;
        });

        setNames(contactNames);
      } catch (err) {
        if (active) {
          setNote(err.message || "Could not initialize inbox.");
        }
      }

      if (!active) return;

      try {
        await api("/inbox/demo/clear", {
          method: "POST",
          body: { phones: [] },
        });

        if (active) {
          setDemoVisible(true);
        }
      } catch (err) {
        if (active) {
          console.warn("Demo initialization unavailable:", err.message);
        }
      }

      if (active) {
        await loadMessages();
      }
    };

    initialize();

    const interval = window.setInterval(() => {
      if (active) {
        loadMessages();
      }
    }, 10000);

    return () => {
      active = false;
      window.clearInterval(interval);
    };
  }, [loadMessages]);

  // Simulate an incoming customer message.
  const simulate = useCallback((phone, text) => {
    return api("/inbox/simulate", {
      method: "POST",
      body: { phone, text },
    });
  }, []);

  const openConversation = useCallback((phone) => {
    setCurrent(phone);
    setChatOpen(true);
    setDraft("");
  }, []);

  const closeConversation = useCallback(() => {
    setChatOpen(false);
    setCurrent(null);
    setDraft("");
  }, []);

  // Send a reply from the business.
  const sendReply = useCallback(async () => {
    const text = draft.trim();

    if (!current || !text || busy) return;

    setBusy(true);

    try {
      await api("/inbox/send", {
        method: "POST",
        body: {
          phone: current,
          text,
        },
      });

      setDraft("");
      await loadMessages();
    } catch (err) {
      window.alert(err.message || "Could not send message.");
    } finally {
      setBusy(false);
    }
  }, [current, draft, busy, loadMessages]);

  // Save auto-reply settings.
  const saveAutoReply = useCallback(async () => {
    if (busy) return;

    setBusy(true);
    setNote("");

    try {
      await api("/inbox/auto-reply", {
        method: "PUT",
        body: {
          enabled: autoOn,
          text: autoText,
        },
      });

      setNote("Auto-reply settings saved successfully.");
    } catch (err) {
      setNote(err.message || "Could not save auto-reply settings.");
    } finally {
      setBusy(false);
    }
  }, [autoOn, autoText, busy]);

  // Send a simulated message as a customer.
  const sendAsCustomer = useCallback(
    async (value) => {
      const text = (value || "").trim();

      if (!text || busy) return;

      setBusy(true);
      setSimHint("");

      const target = isDemo(current) ? current : DEMO[0].phone;

      try {
        const result = await simulate(target, text);

        setCurrent(target);
        setChatOpen(true);
        setSimText("");

        setSimHint(
          result.autoReplied
            ? `Auto-reply sent to ${labelFor(target)}.`
            : "No auto-reply sent. Turn Auto-reply ON and save a message first.",
        );

        await loadMessages();
      } catch (err) {
        setSimHint(err.message || "Could not simulate customer message.");
      } finally {
        setBusy(false);
      }
    },
    [busy, current, isDemo, labelFor, simulate, loadMessages],
  );

  // Load all demo contacts.
  const loadDemo = useCallback(async () => {
    if (busy) return;

    setBusy(true);
    setSimHint("");

    try {
      for (const item of DEMO) {
        await simulate(item.phone, item.first);
      }

      setSimHint("Demo contacts loaded. Tap a chat to see the auto-reply.");

      await loadMessages();
    } catch (err) {
      setSimHint(err.message || "Could not load demo contacts.");
    } finally {
      setBusy(false);
    }
  }, [busy, simulate, loadMessages]);

  // Clear demo conversations.
  const clearDemo = useCallback(async () => {
    if (busy) return;

    const confirmed = window.confirm("Delete all demo chats?");

    if (!confirmed) return;

    setBusy(true);

    try {
      await api("/inbox/demo/clear", {
        method: "POST",
        body: {
          phones: DEMO.map((item) => item.phone),
        },
      });

      if (isDemo(current)) {
        setCurrent(null);
        setChatOpen(false);
      }

      setSimHint("Demo chats cleared.");

      await loadMessages();
    } catch (err) {
      setSimHint(err.message || "Could not clear demo chats.");
    } finally {
      setBusy(false);
    }
  }, [busy, current, isDemo, loadMessages]);

  return {
    messages,
    names,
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
    isDemo,
    labelFor,
    openConversation,
    closeConversation,
    sendReply,
    saveAutoReply,
    sendAsCustomer,
    loadDemo,
    clearDemo,
  };
}
