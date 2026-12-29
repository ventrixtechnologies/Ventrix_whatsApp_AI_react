import { motion } from "framer-motion";
import useSettings from "../../hooks/useSettings";

const list = { show: { transition: { staggerChildren: 0.08 } } };
const item = { hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0 } };

const card = "rounded-[20px] border border-[#DCE8E2] bg-white p-5 sm:p-6";
const inputClass =
  "w-full rounded-xl border border-[#DCE8E2] bg-white px-4 py-3 text-sm outline-none focus:border-[#07543A] focus:ring-4 focus:ring-[#C9F5D6]";
const labelClass = "mb-1 block text-sm font-bold";
const button =
  "inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#07543A] px-5 text-sm font-bold text-white hover:bg-[#053F2B]";

const AI_OPTIONS = [
  [
    "messageSuggestions",
    "AI Message Suggestions",
    "AI suggests replies based on my chats",
  ],
  [
    "languageAutoDetect",
    "AI Language Auto-Detect",
    "AI detects and replies in my language",
  ],
  [
    "smartReminders",
    "AI Smart Reminders",
    "AI reminds me about follow-ups and offers",
  ],
];

const NOTIFY_OPTIONS = [
  [
    "whatsappAlerts",
    "WhatsApp alerts",
    "Notify me on WhatsApp for important updates",
  ],
  [
    "emailAlerts",
    "Email alerts",
    "Send campaign and account updates to my email",
  ],
];

function Heading({ title, text }) {
  return (
    <div className="mb-5">
      <h2 className="text-xl font-bold">{title}</h2>
      <p className="mt-1 text-sm text-[#476158]">{text}</p>
    </div>
  );
}

function Field({ label, ...props }) {
  return (
    <label className="block">
      <span className={labelClass}>{label}</span>
      <input {...props} className={inputClass} />
    </label>
  );
}

function Select({ label, options, placeholder, ...props }) {
  return (
    <label className="block">
      <span className={labelClass}>{label}</span>
      <select {...props} className={inputClass}>
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </label>
  );
}

function Toggles({ options, values, onChange }) {
  return options.map(([key, title, text]) => (
    <label
      key={key}
      className="mb-3 flex cursor-pointer items-center justify-between gap-4 rounded-xl bg-[#F6FAF8] p-4"
    >
      <span>
        <strong className="block text-sm">{title}</strong>
        <span className="text-sm text-[#476158]">{text}</span>
      </span>
      <input
        type="checkbox"
        checked={values[key]}
        onChange={(e) => onChange(key, e.target.checked)}
        className="h-5 w-5 shrink-0 accent-[#07543A]"
      />
    </label>
  ));
}

function SettingsContent() {
  const {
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
  } = useSettings();

  const initials = profile.name
    .split(" ")
    .filter(Boolean)
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const profileField = (key) => ({
    value: profile[key],
    onChange: (e) => updateProfile(key, e.target.value),
  });
  const contactField = (key) => ({
    value: contact[key],
    onChange: (e) => updateContact(key, e.target.value),
  });

  return (
    <motion.section
      variants={list}
      initial="hidden"
      animate="show"
      className="space-y-6 bg-white px-4 py-6 text-[#0B2A20] sm:px-8 lg:px-10"
    >
      <motion.div variants={item} className="rounded-[20px] bg-[#C9F5D6] p-6">
        <h2 className="text-xl font-bold">AI Profile Assistant</h2>
        <p className="mb-4 mt-2 text-[#27443A]">
          AI noticed your profile is {completeness}% complete. Add your city and
          business type to get better AI message suggestions and language
          detection.
        </p>
        <button type="button" onClick={aiComplete} className={button}>
          <i className="bi bi-robot" />
          AI Complete My Profile
        </button>
      </motion.div>

      <motion.div variants={item} className={card}>
        <Heading title="My Profile" text="Edit your personal information" />

        <div className="mb-5 flex flex-wrap items-center gap-4">
          <div className="grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-full bg-[#07543A] text-xl font-bold text-white">
            {photo ? (
              <img
                src={photo}
                alt="Profile"
                className="h-full w-full object-cover"
              />
            ) : (
              initials
            )}
          </div>
          <div>
            <strong className="block">{profile.name || "Your Name"}</strong>
            <span className="text-sm text-[#476158]">
              Customer since Oct 2026
            </span>
          </div>
          <button
            type="button"
            onClick={changePhoto}
            className={`${button} ml-auto`}
          >
            <i className="bi bi-camera" />
            Change Photo
          </button>
        </div>

        <div className="grid gap-4 lg:grid-cols-3">
          <Field
            label="Full name"
            type="text"
            placeholder="e.g. John"
            {...profileField("name")}
          />
          <Field
            label="Email"
            type="email"
            placeholder="e.g. john@gmail.com"
            {...profileField("email")}
          />
          <Field label="Date of birth" type="date" {...profileField("dob")} />
          <Field
            label="City"
            type="text"
            placeholder="e.g. Hyderabad"
            {...profileField("city")}
          />
          <Select
            label="Business type"
            placeholder="Select business type"
            options={[
              "Retail Shop",
              "Real Estate",
              "Education",
              "Healthcare",
              "Other",
            ]}
            {...profileField("businessType")}
          />
          <Select
            label="Preferred language"
            options={["Telugu", "Hindi", "English"]}
            {...profileField("language")}
          />
        </div>

        <div className="my-5">
          <div className="h-3 overflow-hidden rounded-full bg-[#EEF6F2]">
            <motion.div
              className="h-full rounded-full bg-[#07543A]"
              initial={{ width: 0 }}
              animate={{ width: `${completeness}%` }}
              transition={{ duration: 0.7 }}
            />
          </div>
          <p className="mt-2 text-sm text-[#476158]">
            Profile {completeness}% complete
          </p>
        </div>

        <button type="button" onClick={saveProfile} className={button}>
          Save Profile
        </button>
      </motion.div>

      <motion.div variants={item} className={card}>
        <Heading title="Contact Information" text="How we reach you" />
        <div className="mb-5 grid gap-4 md:grid-cols-2">
          <Field
            label="WhatsApp number"
            type="text"
            placeholder="+91"
            {...contactField("phone")}
          />
          <Field
            label="Alternate phone"
            type="text"
            placeholder="Optional"
            {...contactField("alternatePhone")}
          />
          <Field
            label="Address"
            type="text"
            placeholder="Street, area"
            {...contactField("address")}
          />
          <Field
            label="Pincode"
            type="text"
            placeholder="500001"
            {...contactField("pincode")}
          />
        </div>
        <button type="button" onClick={saveContact} className={button}>
          Save Contact Info
        </button>
      </motion.div>

      <motion.div variants={item} className={card}>
        <Heading title="AI Preferences" text="How AI helps you" />
        <Toggles
          options={AI_OPTIONS}
          values={aiPreferences}
          onChange={updateAI}
        />
        <button type="button" onClick={saveAI} className={button}>
          Save AI Preferences
        </button>
      </motion.div>

      <motion.div variants={item} className={card}>
        <Heading title="Notifications" text="Choose what alerts you receive" />
        <Toggles
          options={NOTIFY_OPTIONS}
          values={notifications}
          onChange={updateNotification}
        />
        <button type="button" onClick={saveNotif} className={button}>
          Save Notifications
        </button>
      </motion.div>
    </motion.section>
  );
}

export default SettingsContent;
