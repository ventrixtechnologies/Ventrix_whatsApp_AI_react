import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

const initialTemplates = [
  {
    id: "template-1",
    name: "Diwali Offer — Telugu",
    language: "Telugu",
    category: "Promotional",
    status: "Approved",
    message:
      "నమస్కారం {{name}} గారు! 🪔 దీపావళి ప్రత్యేక ఆఫర్ మీ కోసం — AI WhatsApp మార్కెటింగ్ ₹499/నెలకి. YES అని రిప్లై చేయండి.",
  },
  {
    id: "template-2",
    name: "Welcome Message — English",
    language: "English",
    category: "Welcome",
    status: "Approved",
    message:
      "Hi {{name}}! Welcome to Ventrix AI 👋 Start your AI WhatsApp marketing journey today. Reply MENU to see options.",
  },
  {
    id: "template-3",
    name: "Follow-up Reminder — Telugu",
    language: "Telugu",
    category: "Follow-up",
    status: "Pending",
    message:
      "నమస్కారం {{name}} గారు! మీ ఆసక్తి కోసం ధన్యవాదాలు. మరిన్ని వివరాల కోసం YES అని రిప్లై చేయండి.",
  },
];

const initialForm = {
  name: "",
  language: "Telugu",
  category: "Promotional",
  message:
    "నమస్కారం {{name}} గారు! 🪔 దీపావళి ప్రత్యేక ఆఫర్ మీ కోసం — AI WhatsApp మార్కెటింగ్ ₹499/నెలకి. YES అని రిప్లై చేయండి.",
};

export default function useTemplates() {
  const navigate = useNavigate();
  const messageRef = useRef(null);

  const [templates, setTemplates] = useState(initialTemplates);
  const [form, setForm] = useState({ ...initialForm });
  const [aiPrompt, setAiPrompt] = useState("");
  const [generating, setGenerating] = useState(false);
  const [editingId, setEditingId] = useState(null);

  // Update form fields
  const updateField = (field, value) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  // AI template generation (demo)
  const handleAiGenerate = () => {
    const prompt = aiPrompt.trim();

    if (!prompt) {
      window.alert("Type what template you want AI to create.");
      return;
    }

    if (generating) return;

    setGenerating(true);

    window.setTimeout(() => {
      setForm((previous) => ({
        ...previous,
        name: `AI Template — ${prompt.slice(0, 25)}`,
        message: `నమస్కారం {{name}} గారు! 🪔\n\n${prompt}\n\nప్రత్యేక ఆఫర్ మీ కోసం — YES అని రిప్లై చేయండి.`,
      }));

      setGenerating(false);

      window.alert("AI generated template. Review and click Save Template.");
    }, 1200);
  };

  // Insert variable at cursor position
  const insertVar = (variable) => {
    const textarea = messageRef.current;

    if (!textarea) {
      updateField("message", form.message + variable);
      return;
    }

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;

    const updatedMessage =
      form.message.slice(0, start) + variable + form.message.slice(end);

    updateField("message", updatedMessage);

    requestAnimationFrame(() => {
      textarea.focus();

      const cursorPosition = start + variable.length;

      textarea.setSelectionRange(cursorPosition, cursorPosition);
    });
  };

  // Reset form
  const resetForm = () => {
    setForm({ ...initialForm });
    setEditingId(null);
  };

  // Save or update template
  const saveTemplate = () => {
    const name = form.name.trim();
    const message = form.message.trim();

    if (!name) {
      window.alert("Enter template name.");
      return;
    }

    if (!message) {
      window.alert("Enter template message.");
      return;
    }

    if (editingId !== null) {
      setTemplates((previous) =>
        previous.map((item) =>
          item.id === editingId
            ? {
                ...item,
                ...form,
                name,
                message,
              }
            : item,
        ),
      );

      window.alert(`Template "${name}" updated.`);
    } else {
      // Generate a unique ID inside the user event handler
      const newTemplate = {
        id: crypto.randomUUID(),
        ...form,
        name,
        message,
        status: "Pending",
      };

      setTemplates((previous) => [newTemplate, ...previous]);

      window.alert(`Template "${name}" saved. Status: Pending approval.`);
    }

    resetForm();
  };

  // Edit template
  const editTemplate = (id) => {
    const selectedTemplate = templates.find((item) => item.id === id);

    if (!selectedTemplate) return;

    setForm({
      name: selectedTemplate.name,
      language: selectedTemplate.language,
      category: selectedTemplate.category,
      message: selectedTemplate.message,
    });

    setEditingId(id);

    document.getElementById("create-template-card")?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  // Delete template
  const deleteTemplate = (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this template?",
    );

    if (!confirmed) return;

    setTemplates((previous) => previous.filter((item) => item.id !== id));

    if (editingId === id) {
      resetForm();
    }
  };

  // Use template
  // Renamed from useTemplate to avoid React Hook naming rules
  const handleUseTemplate = (name) => {
    window.alert(`Opening "${name}" in Bulk Messages...`);

    navigate("/bulk-messages");
  };

  // Refresh templates
  const refreshTemplates = () => {
    // Replace with backend API request when available
    setTemplates((previous) => [...previous]);

    window.alert("Templates refreshed.");
  };

  return {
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
  };
}
