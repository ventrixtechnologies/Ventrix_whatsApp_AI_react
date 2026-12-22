import { useState } from "react";
import ContactsContent from "../../components/Contacts/ContactsContent";
import ContactsSidebar from "../../components/Contacts/ContactsSidebar";
import ContactsTopbar from "../../components/Contacts/ContactsTopbar";
import GroupsTab from "../../components/Contacts/GroupsTab";

function ContactsPage() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [tab, setTab] = useState("contacts");

  const closeSidebar = () => setIsSidebarOpen(false);

  return (
    <div className="flex min-h-screen bg-[#f5f7fa] text-[#344054]">
      {isSidebarOpen && (
        <div
          className="fixed inset-0 z-[999] bg-[#101828]/60 lg:hidden"
          onClick={closeSidebar}
        />
      )}
      <ContactsSidebar isOpen={isSidebarOpen} onClose={closeSidebar} />
      <main className="ml-0 min-w-0 w-full pt-[76px] lg:ml-[265px] lg:w-[calc(100%-265px)]">
        <ContactsTopbar onMenuClick={() => setIsSidebarOpen(!isSidebarOpen)} />

        <div className="flex gap-2 px-4 pt-5 sm:px-8">
          {["contacts", "groups"].map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`min-h-[40px] flex-1 rounded-lg border px-5 text-xs font-bold capitalize sm:flex-none ${
                tab === t
                  ? "border-[#2970ff] bg-[#2970ff] text-white"
                  : "border-[#e4e7ec] bg-white text-[#667085]"
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {tab === "contacts" ? (
          <ContactsContent />
        ) : (
          <div className="px-4 py-5 sm:px-8">
            <GroupsTab />
          </div>
        )}
      </main>
    </div>
  );
}

export default ContactsPage;
