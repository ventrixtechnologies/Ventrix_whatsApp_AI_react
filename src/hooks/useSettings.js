import { useMemo, useState } from "react";

const getSelectedAccount = () => {
  try {
    return JSON.parse(localStorage.getItem("selectedAccount")) || {};
  } catch {
    return {};
  }
};

export default function useSettings() {
  const account = useMemo(() => getSelectedAccount(), []);

  const [profile, setProfile] = useState({
    name: account.name || "Kiran Kumar",
    email: account.email || "kiran@example.com",
    dob: "",
    city: "",
    businessType: "",
    language: "Telugu",
  });

  const [contact, setContact] = useState({
    phone: account.phone || "",
    alternatePhone: "",
    address: "",
    pincode: "",
  });

  const [aiPreferences, setAiPreferences] = useState({
    messageSuggestions: true,
    languageAutoDetect: true,
    smartReminders: false,
  });

  const [notifications, setNotifications] = useState({
    whatsappAlerts: true,
    emailAlerts: false,
  });

  const [photo, setPhoto] = useState(null);

  const completeness = useMemo(() => {
    let score = 40;

    if (profile.name.trim()) score += 10;
    if (profile.email.trim()) score += 10;
    if (profile.dob) score += 10;
    if (profile.city.trim()) score += 10;
    if (profile.businessType) score += 10;
    if (contact.phone.trim()) score += 10;

    return score;
  }, [profile, contact]);

  const updateProfile = (field, value) => {
    setProfile((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const updateContact = (field, value) => {
    setContact((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const updateAI = (field, value) => {
    setAiPreferences((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const updateNotification = (field, value) => {
    setNotifications((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const aiComplete = () => {
    setProfile((prev) => ({
      ...prev,
      city: prev.city || "Hyderabad",
      businessType: prev.businessType || "Retail Shop",
    }));

    alert(
      "AI completed your profile. City and business type have been updated. Review and save.",
    );
  };

  const changePhoto = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";

    input.onchange = (event) => {
      const file = event.target.files?.[0];

      if (file) {
        setPhoto(URL.createObjectURL(file));
        alert(`Photo "${file.name}" selected.`);
      }
    };

    input.click();
  };

  const saveProfile = () => {
    if (!profile.name.trim()) {
      alert("Enter your name.");
      return;
    }

    alert("Profile saved successfully.");
  };

  const saveContact = () => {
    if (!contact.phone.trim()) {
      alert("Enter your WhatsApp number.");
      return;
    }

    alert("Contact information saved successfully.");
  };

  const saveAI = () => {
    alert("AI preferences saved.");
  };

  const saveNotif = () => {
    alert("Notification settings saved.");
  };

  return {
    profile,
    contact,
    aiPreferences,
    notifications,
    photo,
    completeness,
    updateProfile,
    updateContact,
    updateAI,
    updateNotification,
    aiComplete,
    changePhoto,
    saveProfile,
    saveContact,
    saveAI,
    saveNotif,
  };
}
