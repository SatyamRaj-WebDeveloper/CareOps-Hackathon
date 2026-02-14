"use client";
import { useState } from "react";
import { usePathname } from "next/navigation"; // Import hook to check URL
import Sidebar from "../../../Components/Sidebar.jsx";
import { Menu } from "lucide-react";

export default function AdminLayout({ children }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const pathname = usePathname();

  // Define the path for the login page
  const isLoginPage = pathname === "/admin/login";

  return (
    <div className="flex min-h-screen bg-slate-50 overflow-hidden">
      {/* Conditionally render Sidebar only if NOT on the login page */}
      {!isLoginPage && (
        <Sidebar isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />
      )}

      <div className="flex-1 flex flex-col min-w-0">
        {/* Conditionally render Mobile Header only if NOT on the login page */}
        {!isLoginPage && (
          <header className="lg:hidden flex items-center justify-between p-4 bg-white border-b border-slate-200">
            <div className="flex items-center gap-3">
              <button 
                onClick={() => setIsSidebarOpen(true)}
                className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
              >
                <Menu className="w-6 h-6 text-slate-600" />
              </button>
              <span className="font-bold text-slate-900">CareOps Admin</span>
            </div>
          </header>
        )}

        <main className="flex-1 h-screen overflow-y-auto overflow-x-hidden">
          {children}
        </main>
      </div>
    </div>
  );
}