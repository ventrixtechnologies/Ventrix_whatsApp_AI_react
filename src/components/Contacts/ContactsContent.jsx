import { useContacts } from "../../hooks/useContacts.js";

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
        return "bg-[#eaf9ef] text-[#12b76a]";
      case "Hot Lead":
      case "Interested":
        return "bg-[#fff4e5] text-[#f79009]";
      default:
        return "bg-[#eaf2ff] text-[#2970ff]";
    }
  };

  const inputClass =
    "w-full rounded-lg border border-[#e4e7ec] bg-white px-3.5 py-3 text-[13px] text-[#344054] outline-none transition focus:border-[#2970ff] focus:ring-[3px] focus:ring-[#2970ff]/10";

  const labelClass = "mb-1.5 mt-3.5 block text-xs font-bold text-[#172b4d]";

  const buttonClass =
    "inline-flex min-h-10 items-center justify-center gap-[7px] rounded-lg px-[15px] text-[11px] font-extrabold transition duration-200 disabled:cursor-not-allowed disabled:opacity-60";

  return (
    <>
      <section className="animate-[fadeUp_0.7s_both] p-4 sm:p-5 lg:p-[30px_32px]">
        {/* Statistics */}
        <div className="mb-[18px] grid grid-cols-2 gap-3.5 lg:grid-cols-4">
          {[
            {
              icon: "bi-people",
              value: "2,540",
              label: "Total Contacts",
              color: "bg-[#e8f8ef] text-[#128c7e]",
            },
            {
              icon: "bi-person-plus",
              value: "128",
              label: "New This Week",
              color: "bg-[#eaf2ff] text-[#2970ff]",
            },
            {
              icon: "bi-whatsapp",
              value: "1,890",
              label: "WhatsApp Active",
              color: "bg-[#fff4e5] text-[#f79009]",
            },
            {
              icon: "bi-stars",
              value: "86%",
              label: "AI Tag Accuracy",
              color: "bg-[#f2edff] text-[#7f56d9]",
            },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-[#e4e7ec] bg-white p-3.5 shadow-[0_12px_30px_rgba(16,24,40,0.05)] sm:p-[18px]"
            >
              <div
                className={`mb-3 grid h-10 w-10 place-items-center rounded-[11px] text-base ${stat.color}`}
              >
                <i className={`bi ${stat.icon}`} />
              </div>

              <h4 className="text-xl font-bold text-[#172b4d] sm:text-[22px]">
                {stat.value}
              </h4>

              <p className="mt-[3px] text-[10px] text-[#667085] sm:text-[11px]">
                {stat.label}
              </p>
            </div>
          ))}
        </div>

        {/* AI Insights */}
        <div className="mb-[18px] rounded-[14px] border border-[#c7d7fe] bg-gradient-to-r from-[#eaf2ff] to-[#f5f3ff] p-4 sm:p-5">
          <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-[#2970ff]">
            <i className="bi bi-stars" />
            AI Contact Insights
          </h3>

          <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
            {/* Best Time */}
            <div className="rounded-xl border border-[#e4e7ec] bg-white p-4">
              <h4 className="mb-1.5 flex items-center gap-[7px] text-[12.5px] font-bold text-[#172b4d]">
                <i className="bi bi-lightbulb text-[#f79009]" />
                Best Time to Contact
              </h4>

              <p className="mb-2.5 text-xs leading-relaxed text-[#667085]">
                AI analysed reply patterns: contact Telugu customers between{" "}
                <strong className="text-[#344054]">6–8 PM</strong> for the
                highest response rate.
              </p>

              <button
                className={`${buttonClass} bg-[#2970ff] text-white hover:bg-blue-700`}
                onClick={() =>
                  alert("AI best time applied to your contact list.")
                }
              >
                Apply
              </button>
            </div>

            {/* Auto Tagging */}
            <div className="rounded-xl border border-[#e4e7ec] bg-white p-4">
              <h4 className="mb-1.5 flex items-center gap-[7px] text-[12.5px] font-bold text-[#172b4d]">
                <i className="bi bi-tags text-[#128c7e]" />
                AI Auto-Tagging
              </h4>

              <p className="mb-2.5 text-xs leading-relaxed text-[#667085]">
                AI can automatically tag contacts as Customer, Hot Lead,
                Interested, or Follow-up based on their chat history.
              </p>

              <button
                className={`${buttonClass} bg-[#128c7e] text-white hover:bg-[#075e54]`}
                onClick={autoTag}
                disabled={isTagging}
              >
                <i
                  className={`bi ${
                    isTagging ? "bi-arrow-repeat animate-spin" : "bi-tags"
                  }`}
                />
                {isTagging ? "AI Tagging..." : "Auto-Tag All"}
              </button>
            </div>

            {/* Duplicate Detection */}
            <div className="rounded-xl border border-[#e4e7ec] bg-white p-4">
              <h4 className="mb-1.5 flex items-center gap-[7px] text-[12.5px] font-bold text-[#172b4d]">
                <i className="bi bi-copy text-[#f04438]" />
                AI Duplicate Detection
              </h4>

              <p className="mb-2.5 text-xs leading-relaxed text-[#667085]">
                AI found{" "}
                <strong className="text-[#344054]">
                  3 possible duplicate contacts
                </strong>{" "}
                with similar numbers. Review and merge them.
              </p>

              <button
                className={`${buttonClass} border border-[#e4e7ec] bg-white text-[#172b4d] hover:border-[#2970ff] hover:text-[#2970ff]`}
                onClick={() =>
                  alert(
                    "3 duplicates found. Review and merge in the table below.",
                  )
                }
              >
                Review Duplicates
              </button>
            </div>

            {/* Message Suggestion */}
            <div className="rounded-xl border border-[#e4e7ec] bg-white p-4">
              <h4 className="mb-1.5 flex items-center gap-[7px] text-[12.5px] font-bold text-[#172b4d]">
                <i className="bi bi-chat-dots text-[#2970ff]" />
                AI Message Suggestion
              </h4>

              <p className="mb-2.5 text-xs leading-relaxed text-[#667085]">
                AI suggests sending a re-engagement message to{" "}
                <strong className="text-[#344054]">
                  214 inactive contacts
                </strong>{" "}
                who haven't replied in 30 days.
              </p>

              <button
                className={`${buttonClass} bg-gradient-to-r from-[#075e54] via-[#128c7e] to-[#25d366] text-white hover:-translate-y-0.5`}
                onClick={() => (window.location.href = "bulk-messages.html")}
              >
                <i className="bi bi-stars" />
                Create Campaign
              </button>
            </div>
          </div>
        </div>

        {/* Contacts Table Card */}
        <div className="mb-[18px] rounded-2xl border border-[#e4e7ec] bg-white p-4 shadow-[0_12px_30px_rgba(16,24,40,0.05)] sm:p-[22px]">
          {/* Header */}
          <div className="mb-4 flex flex-col flex-wrap justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h3 className="text-[15px] font-bold text-[#172b4d]">
                All Contacts
              </h3>

              <p className="mt-1 text-[10.5px] text-[#667085]">
                Search, filter, and manage your contacts
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                className={`${buttonClass} bg-[#2970ff] text-white hover:bg-blue-700`}
                onClick={openAdd}
              >
                <i className="bi bi-person-plus" />
                Add Contact
              </button>

              <label className="mb-0 mt-0 inline-flex min-h-10 cursor-pointer items-center justify-center gap-[7px] rounded-lg border border-[#e4e7ec] bg-white px-[15px] text-[11px] font-extrabold text-[#172b4d] transition hover:border-[#2970ff] hover:text-[#2970ff]">
                <i className="bi bi-upload" />
                Import Excel/CSV
                <input
                  type="file"
                  accept=".csv"
                  hidden
                  onChange={importContacts}
                />
              </label>

              <button
                className={`${buttonClass} border border-[#e4e7ec] bg-white text-[#172b4d] hover:border-[#2970ff] hover:text-[#2970ff]`}
                onClick={exportContacts}
              >
                <i className="bi bi-download" />
                Export
              </button>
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
                        className="whitespace-nowrap px-3 py-[11px] text-[9.5px] font-bold uppercase tracking-wide text-[#667085]"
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
                    <tr
                      key={contact.id}
                      className="border-b border-[#f0f2f5] transition hover:bg-[#f8fcfa]"
                    >
                      <td className="whitespace-nowrap px-3 py-3 font-semibold text-[#172b4d]">
                        {contact.name}
                      </td>

                      <td className="whitespace-nowrap px-3 py-3 text-[#344054]">
                        {contact.phone}
                      </td>

                      <td className="px-3 py-3">
                        <span className="inline-flex rounded-full bg-[#eaf2ff] px-2.5 py-1 text-[9.5px] font-bold text-[#2970ff]">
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
                          <button
                            type="button"
                            title="Edit"
                            onClick={() =>
                              alert("Edit contact functionality coming soon.")
                            }
                            className="grid h-[30px] w-[30px] place-items-center rounded-lg bg-[#f5f7fa] text-[11px] text-[#667085] transition hover:bg-[#eaf2ff] hover:text-[#2970ff]"
                          >
                            <i className="bi bi-pencil" />
                          </button>

                          <button
                            type="button"
                            title="Delete"
                            onClick={() => deleteContact(contact.id)}
                            className="grid h-[30px] w-[30px] place-items-center rounded-lg bg-[#f5f7fa] text-[11px] text-[#667085] transition hover:bg-[#fdecea] hover:text-[#f04438]"
                          >
                            <i className="bi bi-trash" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan="5"
                      className="px-3 py-8 text-center text-sm text-[#667085]"
                    >
                      No contacts found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <p className="mt-3 text-[10.5px] text-[#667085]">
            Showing {filteredContacts.length} of {contacts.length} contacts
          </p>
        </div>
      </section>

      {/* Add Contact Modal */}
      {isAddModalOpen && (
        <div
          className="fixed inset-0 z-[2000] flex items-center justify-center bg-[#101828]/60 p-4"
          onClick={closeAdd}
        >
          <div
            className="w-full max-w-[420px] animate-[popIn_0.3s_ease] rounded-2xl bg-white p-5 shadow-2xl sm:p-[26px]"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="mb-3.5 flex items-center gap-2 text-base font-bold text-[#172b4d]">
              <i className="bi bi-person-plus text-[#128c7e]" />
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
                <button
                  type="submit"
                  className={`${buttonClass} bg-[#128c7e] text-white hover:bg-[#075e54]`}
                >
                  <i className="bi bi-check2" />
                  Save
                </button>

                <button
                  type="button"
                  onClick={closeAdd}
                  className={`${buttonClass} border border-[#e4e7ec] bg-white text-[#172b4d] hover:border-[#2970ff] hover:text-[#2970ff]`}
                >
                  <i className="bi bi-x" />
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

export default ContactsContent;
