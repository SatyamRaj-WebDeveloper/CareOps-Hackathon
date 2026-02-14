"use client";
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, 
  Calendar, 
  Package, 
  MessageSquare, 
  Settings,
  Building2,
  X // Added for mobile close button
} from "lucide-react";
import { cn } from "@/lib/utils";

// Added isOpen and setIsOpen props to control visibility on mobile
export default function Sidebar({ isOpen, setIsOpen }) {
  const pathname = usePathname();
  const [businessName, setBusinessName] = useState("CareOps Admin");

  useEffect(() => {
    async function loadProfile() {
      try {
        const res = await fetch('/api/business/profile');
        if (res.ok) {
          const data = await res.json();
          if (data.name) setBusinessName(data.name);
        }
      } catch (err) {
        console.log("Using default profile name");
      }
    }
    loadProfile();
  }, []);

  const menuItems = [
    { name: 'Dashboard', icon: LayoutDashboard, href: '/admin' },
    { name: 'Bookings', icon: Calendar, href: '/admin/bookings' },
    { name: 'Inventory', icon: Package, href: '/admin/inventory' },
    { name: 'Inbox', icon: MessageSquare, href: '/admin/inbox' },
  ];

  return (
    <>
      {/* 1. Mobile Backdrop: Dims the rest of the screen when sidebar is open */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-40 lg:hidden transition-opacity"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* 2. Responsive Sidebar Container */}
      <div className={cn(
        "fixed inset-y-0 left-0 z-50 w-64 bg-slate-900 text-slate-300 flex flex-col border-r border-slate-800 transition-transform duration-300 ease-in-out lg:relative lg:translate-x-0",
        isOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        
        {/* Header with Mobile Close Button */}
        <div className="p-6 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
              <Building2 className="text-white w-5 h-5" />
            </div>
            <h2 className="text-xl font-bold text-white tracking-tight truncate max-w-[120px]">
              {businessName}
            </h2>
          </div>
          {/* Close button only visible on mobile */}
          <button 
            className="lg:hidden p-1 hover:bg-slate-800 rounded-md" 
            onClick={() => setIsOpen(false)}
          >
            <X className="w-5 h-5 text-slate-400" />
          </button>
        </div>

        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          <p className="px-4 pb-2 text-[10px] text-slate-500 uppercase font-bold tracking-widest">
            Operational Workspace
          </p>
          {menuItems.map((item) => (
            <Link
              key={item.name}
              href={item.href}
              onClick={() => setIsOpen(false)} // Close sidebar on click for mobile
              className={cn(
                "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group",
                pathname === item.href 
                  ? "bg-indigo-600 text-white shadow-lg shadow-indigo-900/20" 
                  : "hover:bg-slate-800 hover:text-white"
              )}
            >
              <item.icon className={cn(
                "w-5 h-5",
                pathname === item.href ? "text-white" : "text-slate-500 group-hover:text-indigo-400"
              )} />
              <span className="font-medium">{item.name}</span>
            </Link>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-800">
          <Link 
            href="/admin/settings" 
            onClick={() => setIsOpen(false)}
            className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-slate-800 transition-all group"
          >
            <Settings className="w-5 h-5 text-slate-500 group-hover:text-white" />
            <span className="text-sm font-medium">Settings</span>
          </Link>
        </div>
      </div>
    </>
  );
}