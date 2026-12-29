import { useEffect, useRef, useState } from "react";

const initialMessage = {
  id: "welcome-message",
  text: "నమస్కారం! 👋 I'm your Ventrix AI Assistant. Ask me anything about WhatsApp marketing, message writing, campaigns, or business growth. I reply in Telugu, Hindi, or English.",
  sender: "bot",
};

const languages = [
  { code: "en", name: "English" },
  { code: "te", name: "Telugu" },
  { code: "ta", name: "Tamil" },
  { code: "ur", name: "Urdu" },
  { code: "hi", name: "Hindi" },
  { code: "ml", name: "Malayalam" },
  { code: "kn", name: "Kannada" },
];

const quickQuestions = [
  {
    label: "Diwali offer — Telugu",
    question: "Write a Diwali offer message in Telugu",
  },
  {
    label: "Best send time?",
    question: "Best time to send WhatsApp messages?",
  },
  {
    label: "Get more replies",
    question: "How to get more replies?",
  },
  {
    label: "Follow-up message",
    question: "Write a follow-up message",
  },
];

function getBotReply(question) {
  const lower = question.toLowerCase();

  if (lower.includes("diwali") || lower.includes("దీపావళి")) {
    return "నమస్కారం {{name}} గారు! 🪔 దీపావళి ప్రత్యేక ఆఫర్ మీ కోసం — AI WhatsApp మార్కెటింగ్ ₹499/నెలకి. YES అని రిప్లై చేయండి.";
  }

  if (lower.includes("best time") || lower.includes("time")) {
    return "AI analysis: Best time to send is 6:00 PM – 8:00 PM. Tuesday and Thursday are suggested as good days to test your campaigns.";
  }

  if (lower.includes("reply") || lower.includes("replies")) {
    return "To get more replies:\n\n1. Send messages at a suitable time.\n2. Use the contact's name.\n3. Keep messages short and clear.\n4. Add a clear CTA like \"Reply YES\".\n5. Send messages in the contact's language.";
  }

  if (lower.includes("follow")) {
    return "Here's a follow-up template:\n\nనమస్కారం {{name}} గారు! మీ ఆసక్తి కోసం ధన్యవాదాలు. మరిన్ని వివరాల కోసం YES అని రిప్లై చేయండి.";
  }

  if (lower.includes("translate")) {
    return "Use the AI Translator section below. Select the From and To languages, enter your text, and click Translate.";
  }

  if (lower.includes("idea") || lower.includes("marketing")) {
    return "Here are 3 marketing ideas:\n\n1. Send festival offers in the customer's language.\n2. Organize contacts based on their interests.\n3. Test different message versions to find what works best.";
  }

  if (lower.includes("review") || lower.includes("campaign")) {
    return "Campaign improvement suggestions:\n\n1. Keep your messages short.\n2. Use a clear call to action.\n3. Test different sending times.\n4. Segment your audience based on interests.\n5. Track replies and campaign performance.";
  }

  if (lower.includes("promotional") || lower.includes("write")) {
    return "Here's a promotional message:\n\nనమస్కారం {{name}} గారు! 🎉 ప్రత్యేక ఆఫర్ మీ కోసం — AI WhatsApp మార్కెటింగ్ ₹499/నెలకి. వివరాల కోసం YES అని రిప్లై చేయండి.";
  }

  return 'I can help with writing messages, translations, campaign advice, best send times, and marketing ideas.\n\nTry asking: "Write a Diwali offer in Telugu" or "Best time to send?"';
}

export default function useAIAssistant() {
  const [messages, setMessages] = useState([initialMessage]);
  const [chatInput, setChatInput] = useState("");
  const [sending, setSending] = useState(false);

  const [fromLang, setFromLang] = useState("en");
  const [toLang, setToLang] = useState("te");
  const [translateInput, setTranslateInput] = useState("");
  const [translation, setTranslation] = useState("");
  const [translating, setTranslating] = useState(false);

  const chatBoxRef = useRef(null);
  const translatorRef = useRef(null);
  const replyTimeoutRef = useRef(null);

  // Scroll chat to the latest message
  useEffect(() => {
    const chatBox = chatBoxRef.current;

    if (chatBox) {
      chatBox.scrollTo({
        top: chatBox.scrollHeight,
        behavior: "smooth",
      });
    }
  }, [messages]);

  // Clear pending reply timer when the hook unmounts
  useEffect(() => {
    return () => {
      if (replyTimeoutRef.current) {
        window.clearTimeout(replyTimeoutRef.current);
      }
    };
  }, []);

  // Send chat message
  const handleSendMessage = (message = chatInput) => {
    const text = message.trim();

    if (!text || sending) return;

    const userMessage = {
      id: crypto.randomUUID(),
      text,
      sender: "user",
    };

    setMessages((previous) => [...previous, userMessage]);

    setChatInput("");
    setSending(true);

    replyTimeoutRef.current = window.setTimeout(() => {
      const botMessage = {
        id: crypto.randomUUID(),
        text: getBotReply(text),
        sender: "bot",
      };

      setMessages((previous) => [...previous, botMessage]);

      setSending(false);
      replyTimeoutRef.current = null;
    }, 800);
  };

  // Quick question buttons
  const handleQuickAsk = (question) => {
    handleSendMessage(question);
  };

  // Clear chat
  const handleClearChat = () => {
    if (replyTimeoutRef.current) {
      window.clearTimeout(replyTimeoutRef.current);
      replyTimeoutRef.current = null;
    }

    setMessages([initialMessage]);
    setChatInput("");
    setSending(false);
  };

  // Swap translator languages
  const handleSwapLanguages = () => {
    setFromLang(toLang);
    setToLang(fromLang);
    setTranslation("");
  };

  // Translate text
  const handleTranslate = async () => {
    const text = translateInput.trim();

    if (!text) {
      window.alert("Please enter text to translate.");
      return;
    }

    if (fromLang === toLang) {
      window.alert("Please select two different languages.");
      return;
    }

    if (translating) return;

    setTranslating(true);
    setTranslation("Translating...");

    try {
      const url =
        `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}` +
        `&langpair=${fromLang}|${toLang}`;

      const response = await fetch(url);

      if (!response.ok) {
        throw new Error("Translation request failed.");
      }

      const data = await response.json();

      const translatedText = data?.responseData?.translatedText;

      if (translatedText) {
        setTranslation(translatedText);
      } else {
        setTranslation("Translation failed. Please try again.");
      }
    } catch (error) {
      console.error("Translation error:", error);

      setTranslation(
        "Translation failed. Check your internet connection and try again.",
      );
    } finally {
      setTranslating(false);
    }
  };

  // Copy translated text
  const handleCopyTranslation = async () => {
    if (
      !translation ||
      translation === "Translating..." ||
      translation.startsWith("Translation failed")
    ) {
      window.alert("Nothing to copy yet.");
      return;
    }

    try {
      await navigator.clipboard.writeText(translation);
      window.alert("Translation copied!");
    } catch (error) {
      console.error("Clipboard error:", error);
      window.alert("Unable to copy. Please copy the text manually.");
    }
  };

  // Scroll to translator
  const handleScrollToTranslator = () => {
    translatorRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  return {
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
  };
}
