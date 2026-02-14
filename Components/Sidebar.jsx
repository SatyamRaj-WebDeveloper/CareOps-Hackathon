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
  Building2 
} from "lucide-react";
import { cn } from "@/lib/utils";

export default function Sidebar() {
  const pathname = usePathname();
  const [businessName, setBusinessName] = useState("CareOps Admin");

  useEffect(() => {
    // Fetch the business profile from your new YardStickDataBase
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
    <div className="w-64 bg-slate-900 min-h-screen text-slate-300 flex flex-col border-r border-slate-800">
      <div className="p-6 border-b border-slate-800">
        <div className="flex items-center gap-3 mb-1">
          <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
            <Building2 className="text-white w-5 h-5" />
          </div>
          <h2 className="text-xl font-bold text-white tracking-tight truncate">
            {businessName}
          </h2>
        </div>
        <p className="text-[10px] text-slate-500 uppercase font-bold tracking-widest">
          Operational Workspace
        </p>
      </div>

      <nav className="flex-1 p-4 space-y-2">
        {menuItems.map((item) => (
          <Link
            key={item.name}
            href={item.href}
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
        <Link href="/admin/settings" className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-slate-800 transition-all group">
          <Settings className="w-5 h-5 text-slate-500 group-hover:text-white" />
          <span className="text-sm font-medium">Settings</span>
        </Link>
      </div>
    </div>
  );
}