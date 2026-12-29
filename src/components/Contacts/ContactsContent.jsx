import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import { useContacts } from "../../hooks/useContacts.js";

const group = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } },
};

const item = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: "easeOut" } },
};

const press = { whileHover: { scale: 1.04 }, whileTap: { scale: 0.95 } };

function ContactsContent() {
  const {
    contacts,
    filteredContacts,
    isAddModalOpen,
    isTagging,
    search,
    setSearch,
    languageFilter,
    setLanguageFilter,
    tagFilter,
    setTagFilter,
    formData,
    handleFormChange,
    openAdd,
    closeAdd,
    saveContact,
    deleteContact,
    autoTag,
    importContacts,
    exportContacts,
  } = useContacts();

  const getTagClass = (tag) => {
    switch (tag) {
      case "Customer":
        return "bg-[#c9f4d6] text-[#08533a]";
      case "Hot Lead":
      case "Interested":
        return "bg-[#ffe08a] text-[#0b2a20]";
      default:
        return "bg-[#d9d6fe] text-[#0b2a20]";
    }
  };

  const inputClass =
    "w-full rounded-lg border border-[#e4e7ec] bg-white px-3.5 py-3 text-[13px] text-[#29443a] outline-none transition focus:border-[#08533a] focus:ring-[3px] focus:ring-[#08533a]/10";

  const labelClass = "mb-1.5 mt-3.5 block text-xs font-bold text-[#0b2a20]";

  const buttonClass =
    "inline-flex min-h-10 items-center justify-center gap-[7px] rounded-lg px-[15px] text-[11px] font-extrabold transition-colors disabled:cursor-not-allowed disabled:opacity-60";

  const primary = "bg-[#08533a] text-white hover:bg-[#06402d]";
  const outline =
    "border border-[#e4e7ec] bg-white text-[#0b2a20] hover:border-[#08533a] hover:text-[#08533a]";

  return (
    <MotionConfig reducedMotion="user">
      <motion.section
        variants={group}
        initial="hidden"
        animate="show"
        className="bg-white p-4 sm:p-5 lg:p-[30px_32px]"
      >
        {/* Statistics */}
        <motion.div
          variants={group}
          className="mb-[18px] grid grid-cols-2 gap-3.5 lg:grid-cols-4"
        >
          {[
            {
              icon: "bi-people",
              value: "2,540",
              label: "Total Contacts",
              color: "bg-[#c9f4d6]",
            },
            {
              icon: "bi-person-plus",
              value: "128",
              label: "New This Week",
              color: "bg-[#ffe08a]",
            },
            {
              icon: "bi-whatsapp",
              value: "1,890",
              label: "WhatsApp Active",
              color: "bg-[#d9d6fe]",
            },
            {
              icon: "bi-stars",
              value: "86%",
              label: "AI Tag Accuracy",
              color: "bg-[#ffd0c2]",
            },
          ].map((stat) => (
            <motion.div key={stat.label} variants={item}>
              <motion.div
                whileHover={{ y: -5 }}
                className={`h-full rounded-2xl p-3.5 sm:p-[18px] ${stat.color}`}
              >
                <div className="mb-3 grid h-10 w-10 place-items-center rounded-[11px] bg-white/70 text-base text-[#08533a]">
                  <i className={`bi ${stat.icon}`} />
                </div>

                <h4 className="text-xl font-bold text-[#0b2a20] sm:text-[22px]">
                  {stat.value}
                </h4>

                <p className="mt-[3px] text-[10px] text-[#29443a] sm:text-[11px]">
                  {stat.label}
                </p>
              </motion.div>
            </motion.div>
          ))}
        </motion.div>

        {/* AI Insights */}
        <motion.div
          variants={item}
          className="mb-[18px] rounded-[14px] bg-[#c9f4d6] p-4 sm:p-5"
        >
          <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-[#08533a]">
            <i className="bi bi-stars" />
            AI Contact Insights
          </h3>

          <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
            {/* Best Time */}
            <motion.div
              whileHover={{ y: -3 }}
              className="rounded-xl bg-white p-4"
            >
              <h4 className="mb-1.5 flex items-center gap-[7px] text-[12.5px] font-bold text-[#0b2a20]">
                <i className="bi bi-lightbulb text-[#b7791f]" />
                Best Time to Contact
              </h4>

              <p className="mb-2.5 text-xs leading-relaxed text-[#4b635a]">
                AI analysed reply patterns: contact Telugu customers between{" "}
                <strong className="text-[#29443a]">6–8 PM</strong> for the
                highest response rate.
              </p>

              <motion.button
                {...press}
                className={`${buttonClass} ${primary}`}
                onClick={() =>
                  alert("AI best time applied to your contact list.")
                }
              >
                Apply
              </motion.button>
            </motion.div>

            {/* Auto Tagging */}
            <motion.div
              whileHover={{ y: -3 }}
              className="rounded-xl bg-white p-4"
            >
              <h4 className="mb-1.5 flex items-center gap-[7px] text-[12.5px] font-bold text-[#0b2a20]">
                <i className="bi bi-tags text-[#08533a]" />
                AI Auto-Tagging
              </h4>

              <p className="mb-2.5 text-xs leading-relaxed text-[#4b635a]">
                AI can automatically tag contacts as Customer, Hot Lead,
                Interested, or Follow-up based on their chat history.
              </p>

              <motion.button
                {...press}
                className={`${buttonClass} ${primary}`}
                onClick={autoTag}
                disabled={isTagging}
              >
                <i
                  className={`bi ${
                    isTagging ? "bi-arrow-repeat animate-spin" : "bi-tags"
                  }`}
                />
                {isTagging ? "AI Tagging..." : "Auto-Tag All"}
              </motion.button>
            </motion.div>

            {/* Duplicate Detection */}
            <motion.div
              whileHover={{ y: -3 }}
              className="rounded-xl bg-white p-4"
            >
              <h4 className="mb-1.5 flex items-center gap-[7px] text-[12.5px] font-bold text-[#0b2a20]">
                <i className="bi bi-copy text-[#f04438]" />
                AI Duplicate Detection
              </h4>

              <p className="mb-2.5 text-xs leading-relaxed text-[#4b635a]">
                AI found{" "}
                <strong className="text-[#29443a]">
                  3 possible duplicate contacts
                </strong>{" "}
                with similar numbers. Review and merge them.
              </p>

              <motion.button
                {...press}
                className={`${buttonClass} ${outline}`}
                onClick={() =>
                  alert(
                    "3 duplicates found. Review and merge in the table below.",
                  )
                }
              >
                Review Duplicates
              </motion.button>
            </motion.div>

            {/* Message Suggestion */}
            <motion.div
              whileHover={{ y: -3 }}
              className="rounded-xl bg-white p-4"
            >
              <h4 className="mb-1.5 flex items-center gap-[7px] text-[12.5px] font-bold text-[#0b2a20]">
                <i className="bi bi-chat-dots text-[#08533a]" />
                AI Message Suggestion
              </h4>

              <p className="mb-2.5 text-xs leading-relaxed text-[#4b635a]">
                AI suggests sending a re-engagement message to{" "}
                <strong className="text-[#29443a]">
                  214 inactive contacts
                </strong>{" "}
                who haven't replied in 30 days.
              </p>

              <motion.button
                {...press}
                className={`${buttonClass} ${primary}`}
                onClick={() => (window.location.href = "bulk-messages.html")}
              >
                <i className="bi bi-stars" />
                Create Campaign
              </motion.button>
            </motion.div>
          </div>
        </motion.div>

        {/* Contacts Table Card */}
        <motion.div
          variants={item}
          className="mb-[18px] rounded-2xl border border-[#e4e7ec] bg-white p-4 sm:p-[22px]"
        >
          {/* Header */}
          <div className="mb-4 flex flex-col flex-wrap justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h3 className="text-[15px] font-bold text-[#0b2a20]">
                All Contacts
              </h3>

              <p className="mt-1 text-[10.5px] text-[#4b635a]">
                Search, filter, and manage your contacts
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <motion.button
                {...press}
                className={`${buttonClass} ${primary}`}
                onClick={openAdd}
              >
                <i className="bi bi-person-plus" />
                Add Contact
              </motion.button>

              <motion.label
                {...press}
                className={`${buttonClass} ${outline} cursor-pointer`}
              >
                <i className="bi bi-upload" />
                Import Excel/CSV
                <input
                  type="file"
                  accept=".csv"
                  hidden
                  onChange={importContacts}
                />
              </motion.label>

              <motion.button
                {...press}
                className={`${buttonClass} ${outline}`}
                onClick={exportContacts}
              >
                <i className="bi bi-download" />
                Export
              </motion.button>
            </div>
          </div>

          {/* Filters */}
          <div className="grid grid-cols-1 gap-[14px] lg:grid-cols-3">
            <div>
              <label className={labelClass}>Search</label>
              <input
                type="text"
                placeholder="Search by name or number"
                className={inputClass}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div>
              <label className={labelClass}>Language</label>
              <select
                className={inputClass}
                value={languageFilter}
                onChange={(e) => setLanguageFilter(e.target.value)}
              >
                <option value="all">All languages</option>
                <option value="Telugu">Telugu</option>
                <option value="Hindi">Hindi</option>
                <option value="English">English</option>
                <option value="Marathi">Marathi</option>
                <option value="Gujarati">Gujarati</option>
                <option value="Tamil">Tamil</option>
              </select>
            </div>

            <div>
              <label className={labelClass}>Tag</label>
              <select
                className={inputClass}
                value={tagFilter}
                onChange={(e) => setTagFilter(e.target.value)}
              >
                <option value="all">All tags</option>
                <option value="Customer">Customer</option>
                <option value="Hot Lead">Hot Lead</option>
                <option value="Interested">Interested</option>
                <option value="Follow-up">Follow-up</option>
              </select>
            </div>
          </div>

          {/* Responsive Table */}
          <div className="mt-4 w-full overflow-x-auto">
            <table className="w-full min-w-[650px] border-collapse text-left text-[12.5px]">
              <thead>
                <tr className="border-b border-[#e4e7ec]">
                  {["Name", "Phone", "Language", "AI Tag", "Actions"].map(
                    (heading) => (
                      <th
                        key={heading}
                        className="whitespace-nowrap px-3 py-[11px] text-[9.5px] font-bold uppercase tracking-wide text-[#4b635a]"
                      >
                        {heading}
                      </th>
                    ),
                  )}
                </tr>
              </thead>

              <tbody>
                {filteredContacts.length > 0 ? (
                  filteredContacts.map((contact) => (
                    <motion.tr
                      key={contact.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="border-b border-[#f0f2f5] transition-colors hover:bg-[#f1fcf4]"
                    >
                      <td className="whitespace-nowrap px-3 py-3 font-semibold text-[#0b2a20]">
                        {contact.name}
                      </td>

                      <td className="whitespace-nowrap px-3 py-3 text-[#29443a]">
                        {contact.phone}
                      </td>

                      <td className="px-3 py-3">
                        <span className="inline-flex rounded-full bg-[#ffd0c2] px-2.5 py-1 text-[9.5px] font-bold text-[#0b2a20]">
                          {contact.lang}
                        </span>
                      </td>

                      <td className="px-3 py-3">
                        <span
                          className={`inline-flex rounded-full px-[11px] py-[5px] text-[9.5px] font-bold ${getTagClass(
                            contact.tag,
                          )}`}
                        >
                          {contact.tag}
                        </span>
                      </td>

                      <td className="px-3 py-3">
                        <div className="flex gap-1.5">
                          <motion.button
                            {...press}
                            type="button"
                            title="Edit"
                            onClick={() =>
                              alert("Edit contact functionality coming soon.")
                            }
                            className="grid h-[30px] w-[30px] place-items-center rounded-lg bg-[#f5f7fa] text-[11px] text-[#4b635a] hover:bg-[#c9f4d6] hover:text-[#08533a]"
                          >
                            <i className="bi bi-pencil" />
                          </motion.button>

                          <motion.button
                            {...press}
                            type="button"
                            title="Delete"
                            onClick={() => deleteContact(contact.id)}
                            className="grid h-[30px] w-[30px] place-items-center rounded-lg bg-[#f5f7fa] text-[11px] text-[#4b635a] hover:bg-[#fdecea] hover:text-[#f04438]"
                          >
                            <i className="bi bi-trash" />
                          </motion.button>
                        </div>
                      </td>
                    </motion.tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan="5"
                      className="px-3 py-8 text-center text-sm text-[#4b635a]"
                    >
                      No contacts found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <p className="mt-3 text-[10.5px] text-[#4b635a]">
            Showing {filteredContacts.length} of {contacts.length} contacts
          </p>
        </motion.div>
      </motion.section>

      {/* Add Contact Modal */}
      <AnimatePresence>
        {isAddModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[2000] flex items-center justify-center bg-[#0b2a20]/60 p-4"
            onClick={closeAdd}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="max-h-[92dvh] w-full max-w-[420px] overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl sm:p-[26px]"
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="mb-3.5 flex items-center gap-2 text-base font-bold text-[#0b2a20]">
                <i className="bi bi-person-plus text-[#08533a]" />
                Add New Contact
              </h3>

              <form onSubmit={saveContact}>
                <label className={labelClass}>Name</label>
                <input
                  type="text"
                  name="name"
                  placeholder="Enter name"
                  className={inputClass}
                  value={formData.name}
                  onChange={handleFormChange}
                  required
                />

                <label className={labelClass}>WhatsApp Number</label>
                <input
                  type="tel"
                  name="phone"
                  placeholder="+91"
                  className={inputClass}
                  value={formData.phone}
                  onChange={handleFormChange}
                  required
                />

                <label className={labelClass}>Language</label>
                <select
                  name="lang"
                  className={inputClass}
                  value={formData.lang}
                  onChange={handleFormChange}
                >
                  <option value="Telugu">Telugu</option>
                  <option value="Hindi">Hindi</option>
                  <option value="English">English</option>
                  <option value="Marathi">Marathi</option>
                  <option value="Gujarati">Gujarati</option>
                  <option value="Tamil">Tamil</option>
                </select>

                <label className={labelClass}>Tag</label>
                <select
                  name="tag"
                  className={inputClass}
                  value={formData.tag}
                  onChange={handleFormChange}
                >
                  <option value="Customer">Customer</option>
                  <option value="Hot Lead">Hot Lead</option>
                  <option value="Interested">Interested</option>
                  <option value="Follow-up">Follow-up</option>
                </select>

                <div className="mt-[18px] flex justify-end gap-2.5">
                  <motion.button
                    {...press}
                    type="submit"
                    className={`${buttonClass} ${primary}`}
                  >
                    <i className="bi bi-check2" />
                    Save
                  </motion.button>

                  <motion.button
                    {...press}
                    type="button"
                    onClick={closeAdd}
                    className={`${buttonClass} ${outline}`}
                  >
                    <i className="bi bi-x" />
                    Cancel
                  </motion.button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}

export default ContactsContent;
