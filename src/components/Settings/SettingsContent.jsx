import useSettings from "../../hooks/useSettings";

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

  const inputClass =
    "w-full rounded-lg border border-[#e4e7ec] bg-white px-[14px] py-3 text-[13px] text-[#344054] outline-none transition focus:border-[#2970ff] focus:ring-[3px] focus:ring-[#2970ff]/10";

  const labelClass = "mb-1 mt-3 block text-xs font-bold text-[#172b4d]";

  const toggleClass = "h-[22px] w-10 shrink-0 cursor-pointer accent-[#25d366]";

  return (
    <section className="animate-[fadeUp_0.7s_both] px-4 py-5 sm:px-8 sm:py-[30px]">
      {/* AI Profile Assistant */}
      <div className="mb-[18px] rounded-xl border border-[#c7d7fe] bg-gradient-to-r from-[#eaf2ff] to-[#f5f3ff] p-4">
        <h4 className="mb-2 flex items-center gap-2 text-[13px] font-bold text-[#2970ff]">
          <i className="bi bi-stars"></i>
          AI Profile Assistant
        </h4>

        <p className="mb-3 text-xs leading-relaxed text-[#344054]">
          AI noticed your profile is {completeness}% complete. Add your city and
          business type to get better AI message suggestions and language
          detection.
        </p>

        <button
          onClick={aiComplete}
          className="inline-flex min-h-10 items-center gap-[7px] rounded-lg bg-gradient-to-r from-[#075e54] via-[#128c7e] to-[#25d366] px-[15px] text-[11px] font-extrabold text-white transition-transform hover:-translate-y-0.5"
        >
          <i className="bi bi-robot"></i>
          AI Complete My Profile
        </button>
      </div>

      {/* My Profile */}
      <div className="mb-[18px] rounded-2xl border border-[#e4e7ec] bg-white p-4 shadow-[0_12px_30px_rgba(16,24,40,0.07)] sm:p-[22px]">
        <div className="mb-4">
          <h3 className="text-[15px] font-bold text-[#172b4d]">
            <i className="bi bi-person mr-2 text-[#128c7e]"></i>
            My Profile
          </h3>

          <div className="mt-1 text-[10.5px] text-[#667085]">
            Edit your personal information
          </div>
        </div>

        {/* Profile Header */}
        <div className="mb-4 flex flex-wrap items-center gap-4">
          <div className="grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-full bg-gradient-to-br from-[#2970ff] to-[#7f56d9] text-[22px] font-extrabold text-white">
            {photo ? (
              <img
                src={photo}
                alt="Profile"
                className="h-full w-full object-cover"
              />
            ) : (
              profile.name
                .split(" ")
                .filter(Boolean)
                .map((word) => word[0])
                .join("")
                .slice(0, 2)
                .toUpperCase()
            )}
          </div>

          <div>
            <strong className="block text-base font-bold text-[#172b4d]">
              {profile.name || "Your Name"}
            </strong>

            <span className="text-xs text-[#667085]">
              Customer since Oct 2026
            </span>
          </div>

          <button
            onClick={changePhoto}
            className="ml-auto inline-flex min-h-10 items-center gap-[7px] rounded-lg border border-[#e4e7ec] bg-white px-[15px] text-[11px] font-extrabold text-[#172b4d] transition hover:border-[#2970ff] hover:text-[#2970ff]"
          >
            <i className="bi bi-camera"></i>
            Change Photo
          </button>
        </div>

        {/* Profile Form */}
        <div className="grid grid-cols-1 gap-x-[14px] gap-y-2 lg:grid-cols-3">
          <div>
            <label className={labelClass}>Full name</label>
            <input
              type="text"
              value={profile.name}
              onChange={(e) => updateProfile("name", e.target.value)}
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Email</label>
            <input
              type="email"
              value={profile.email}
              onChange={(e) => updateProfile("email", e.target.value)}
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Date of birth</label>
            <input
              type="date"
              value={profile.dob}
              onChange={(e) => updateProfile("dob", e.target.value)}
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>City</label>
            <input
              type="text"
              placeholder="e.g. Hyderabad"
              value={profile.city}
              onChange={(e) => updateProfile("city", e.target.value)}
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Business type</label>
            <select
              value={profile.businessType}
              onChange={(e) => updateProfile("businessType", e.target.value)}
              className={inputClass}
            >
              <option value="">Select business type</option>
              <option value="Retail Shop">Retail Shop</option>
              <option value="Real Estate">Real Estate</option>
              <option value="Education">Education</option>
              <option value="Healthcare">Healthcare</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div>
            <label className={labelClass}>Preferred language</label>
            <select
              value={profile.language}
              onChange={(e) => updateProfile("language", e.target.value)}
              className={inputClass}
            >
              <option value="Telugu">Telugu</option>
              <option value="Hindi">Hindi</option>
              <option value="English">English</option>
            </select>
          </div>
        </div>

        {/* Profile Completeness */}
        <div className="mt-[14px] rounded-[11px] border border-[#cfe2f3] bg-[#eaf2ff] p-[14px]">
          <h4 className="mb-2 flex items-center gap-[7px] text-[11.5px] font-bold text-[#2970ff]">
            <i className="bi bi-stars"></i>
            Profile Completeness
          </h4>

          <div className="h-2 overflow-hidden rounded-full bg-[#e4e7ec]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#2970ff] to-[#7f56d9] transition-all duration-700"
              style={{ width: `${completeness}%` }}
            ></div>
          </div>

          <p className="mt-[6px] text-[11px] text-[#667085]">
            {completeness}% complete
          </p>
        </div>

        <button
          onClick={saveProfile}
          className="mt-[18px] inline-flex min-h-10 items-center gap-[7px] rounded-lg bg-[#128c7e] px-[15px] text-[11px] font-extrabold text-white transition hover:bg-[#075e54]"
        >
          <i className="bi bi-check2"></i>
          Save Profile
        </button>
      </div>

      {/* Contact Information */}
      <div className="mb-[18px] rounded-2xl border border-[#e4e7ec] bg-white p-4 shadow-[0_12px_30px_rgba(16,24,40,0.07)] sm:p-[22px]">
        <div className="mb-4">
          <h3 className="text-[15px] font-bold text-[#172b4d]">
            <i className="bi bi-telephone mr-2 text-[#2970ff]"></i>
            Contact Information
          </h3>

          <div className="mt-1 text-[10.5px] text-[#667085]">
            How we reach you
          </div>
        </div>

        <div className="grid grid-cols-1 gap-x-[14px] gap-y-2 md:grid-cols-2">
          <div>
            <label className={labelClass}>WhatsApp number</label>
            <input
              type="text"
              value={contact.phone}
              onChange={(e) => updateContact("phone", e.target.value)}
              placeholder="+91"
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Alternate phone</label>
            <input
              type="text"
              value={contact.alternatePhone}
              onChange={(e) => updateContact("alternatePhone", e.target.value)}
              placeholder="Optional"
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Address</label>
            <input
              type="text"
              value={contact.address}
              onChange={(e) => updateContact("address", e.target.value)}
              placeholder="Street, area"
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Pincode</label>
            <input
              type="text"
              value={contact.pincode}
              onChange={(e) => updateContact("pincode", e.target.value)}
              placeholder="500001"
              className={inputClass}
            />
          </div>
        </div>

        <button
          onClick={saveContact}
          className="mt-[18px] inline-flex min-h-10 items-center gap-[7px] rounded-lg bg-[#2970ff] px-[15px] text-[11px] font-extrabold text-white transition hover:bg-[#175cd3]"
        >
          <i className="bi bi-check2"></i>
          Save Contact Info
        </button>
      </div>

      {/* AI Preferences */}
      <div className="mb-[18px] rounded-2xl border border-[#e4e7ec] bg-white p-4 shadow-[0_12px_30px_rgba(16,24,40,0.07)] sm:p-[22px]">
        <div className="mb-4">
          <h3 className="text-[15px] font-bold text-[#172b4d]">
            <i className="bi bi-stars mr-2 text-[#7f56d9]"></i>
            AI Preferences
          </h3>

          <div className="mt-1 text-[10.5px] text-[#667085]">
            How AI helps you
          </div>
        </div>

        {[
          {
            key: "messageSuggestions",
            title: "AI Message Suggestions",
            description: "AI suggests replies based on my chats",
          },
          {
            key: "languageAutoDetect",
            title: "AI Language Auto-Detect",
            description: "AI detects and replies in my language",
          },
          {
            key: "smartReminders",
            title: "AI Smart Reminders",
            description: "AI reminds me about follow-ups and offers",
          },
        ].map((item) => (
          <div
            key={item.key}
            className="mt-[10px] flex items-center justify-between gap-3 rounded-[11px] border border-[#e4e7ec] bg-[#f5f7fa] p-[14px] sm:px-4"
          >
            <div>
              <strong className="block text-[12.5px] font-bold text-[#172b4d]">
                {item.title}
              </strong>

              <span className="text-[11px] text-[#667085]">
                {item.description}
              </span>
            </div>

            <input
              type="checkbox"
              checked={aiPreferences[item.key]}
              onChange={(e) => updateAI(item.key, e.target.checked)}
              className={toggleClass}
            />
          </div>
        ))}

        <button
          onClick={saveAI}
          className="mt-[18px] inline-flex min-h-10 items-center gap-[7px] rounded-lg bg-gradient-to-r from-[#075e54] via-[#128c7e] to-[#25d366] px-[15px] text-[11px] font-extrabold text-white transition hover:-translate-y-0.5"
        >
          <i className="bi bi-robot"></i>
          Save AI Preferences
        </button>
      </div>

      {/* Notifications */}
      <div className="mb-[18px] rounded-2xl border border-[#e4e7ec] bg-white p-4 shadow-[0_12px_30px_rgba(16,24,40,0.07)] sm:p-[22px]">
        <div className="mb-4">
          <h3 className="text-[15px] font-bold text-[#172b4d]">
            <i className="bi bi-bell mr-2 text-[#2970ff]"></i>
            Notifications
          </h3>

          <div className="mt-1 text-[10.5px] text-[#667085]">
            Choose what alerts you receive
          </div>
        </div>

        {[
          {
            key: "whatsappAlerts",
            title: "WhatsApp alerts",
            description: "Notify me on WhatsApp for important updates",
          },
          {
            key: "emailAlerts",
            title: "Email alerts",
            description: "Send campaign and account updates to my email",
          },
        ].map((item) => (
          <div
            key={item.key}
            className="mt-[10px] flex items-center justify-between gap-3 rounded-[11px] border border-[#e4e7ec] bg-[#f5f7fa] p-[14px] sm:px-4"
          >
            <div>
              <strong className="block text-[12.5px] font-bold text-[#172b4d]">
                {item.title}
              </strong>

              <span className="text-[11px] text-[#667085]">
                {item.description}
              </span>
            </div>

            <input
              type="checkbox"
              checked={notifications[item.key]}
              onChange={(e) => updateNotification(item.key, e.target.checked)}
              className={toggleClass}
            />
          </div>
        ))}

        <button
          onClick={saveNotif}
          className="mt-[18px] inline-flex min-h-10 items-center gap-[7px] rounded-lg bg-[#2970ff] px-[15px] text-[11px] font-extrabold text-white transition hover:bg-[#175cd3]"
        >
          <i className="bi bi-check2"></i>
          Save Notifications
        </button>
      </div>
    </section>
  );
}

export default SettingsContent;
