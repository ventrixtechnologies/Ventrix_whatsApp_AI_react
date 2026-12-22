import { useState } from "react";
import ContactsContent from "../../components/Contacts/ContactsContent";
import ContactsSidebar from "../../components/Contacts/ContactsSidebar";
import ContactsTopbar from "../../components/Contacts/ContactsTopbar";

function Contacts() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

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
        <ContactsContent />
      </main>
    </div>
  );
}

export default Contacts;
