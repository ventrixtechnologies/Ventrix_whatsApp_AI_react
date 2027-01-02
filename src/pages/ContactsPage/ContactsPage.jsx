import { useState } from "react";
import ImportFormatGuide from "../../components/Contacts/ImportFormatGuide";
import ContactsContent from "../../components/Contacts/ContactsContent";
import GroupsTab from "../../components/Contacts/GroupsTab";

function ContactsPage() {
  const [tab, setTab] = useState("contacts");

  return (
    <div className="min-h-screen bg-[#f5f7fa] text-[#344054]">
      {/* Tabs */}
      <div className="flex gap-2 px-4 pt-5 sm:px-8">
        {["contacts", "groups"].map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`min-h-10 flex-1 rounded-lg border px-5 text-xs font-bold capitalize transition-all sm:flex-none ${
              tab === t
                ? "border-[#2970ff] bg-[#2970ff] text-white"
                : "border-[#e4e7ec] bg-white text-[#667085] hover:border-[#2970ff] hover:text-[#2970ff]"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {tab === "contacts" ? (
        <>
          <div className="px-4 pt-5 sm:px-8">
            <ImportFormatGuide />
          </div>
          <ContactsContent />
        </>
      ) : (
        <div className="px-4 py-5 sm:px-8">
          <GroupsTab />
        </div>
      )}
    </div>
  );
}

export default ContactsPage;
