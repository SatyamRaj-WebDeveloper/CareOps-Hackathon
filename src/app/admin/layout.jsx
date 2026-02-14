"use client";
import { useState } from "react";
import Sidebar from "../../../Components/Sidebar.jsx";
import { Menu } from "lucide-react"; // Ensure lucide-react is installed

export default function AdminLayout({ children }) {
  // State to control sidebar visibility on mobile
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-slate-50 overflow-hidden">
      {/* 1. Sidebar now receives state props to handle mobile toggling */}
      <Sidebar isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />

      <div className="flex-1 flex flex-col min-w-0">
        {/* 2. Mobile Top Bar: Only visible on small screens */}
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

        {/* 3. Main Content Area: Use flex-1 to fill remaining space */}
        <main className="flex-1 h-screen overflow-y-auto overflow-x-hidden">
          {children}
        </main>
      </div>
    </div>
  );
}