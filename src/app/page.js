"use client";
import Link from 'next/link';
import { Button } from "@/components/ui/button";
import { 
  ArrowRight, 
  Calendar, 
  Package, 
  MessageSquare, 
  ShieldCheck, 
  LayoutDashboard
} from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen bg-white selection:bg-indigo-100">
      {/* Navigation Bar */}
      <nav className="flex items-center justify-between px-6 md:px-12 py-6 border-b border-slate-50 sticky top-0 bg-white/80 backdrop-blur-md z-50">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-200">
            <LayoutDashboard className="text-white w-6 h-6" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">CareOps</h2>
        </div>
        
        <div className="flex items-center gap-3 md:gap-6">
          <Link href="/admin/login">
            <Button variant="ghost" className="text-slate-600 font-medium hover:text-indigo-600 transition-colors">Admin Login</Button>
          </Link>
          <Link href="/admin/onboarding">
            <Button className="bg-indigo-600 hover:bg-indigo-700 shadow-md shadow-indigo-100 hidden md:flex">
              Business Setup
            </Button>
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <header className="px-6 py-16 md:py-24 text-center space-y-8 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-50/40 via-white to-white">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-700 text-sm font-semibold animate-in fade-in duration-700">
          <ShieldCheck className="w-4 h-4" /> Operations Excellence Hackathon 2026
        </div>
        
        <h1 className="text-5xl md:text-7xl font-extrabold text-slate-900 tracking-tight max-w-4xl mx-auto leading-[1.1]">
          The Operating System for <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-violet-600">
            Local Businesses
          </span>
        </h1>
        
        <p className="max-w-2xl mx-auto text-lg md:text-xl text-slate-600 leading-relaxed">
          Connect your inventory, bookings, and customer communication into one <strong>Single Source of Truth</strong>. Professional tools, built for real-world efficiency.
        </p>

        <div className="flex flex-col sm:flex-row justify-center items-center gap-4 pt-6">
          <Link href="/booking" className="w-full sm:w-auto">
            <Button size="lg" className="w-full sm:w-auto h-14 px-10 text-lg bg-indigo-600 hover:bg-indigo-700 shadow-xl shadow-indigo-200 group">
              Book an Appointment 
              <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Button>
          </Link>
          <Link href="/contact" className="w-full sm:w-auto">
            <Button size="lg" variant="outline" className="w-full sm:w-auto h-14 px-10 text-lg border-slate-200 hover:bg-slate-50">
              General Inquiry
            </Button>
          </Link>
        </div>

        {/* Dynamic Badge Section */}
        <div className="pt-12 flex flex-wrap justify-center gap-8 opacity-50 grayscale hover:grayscale-0 transition-all duration-500">
          <div className="text-xs font-black text-slate-400 tracking-widest uppercase">MERN STACK</div>
          <div className="text-xs font-black text-slate-400 tracking-widest uppercase">NEXT.JS 14</div>
          <div className="text-xs font-black text-slate-400 tracking-widest uppercase">MONGODB ATLAS</div>
        </div>
      </header>

      {/* Feature Grid */}
      <section className="px-6 py-20 max-w-7xl mx-auto">
        <div className="text-center mb-16 space-y-4">
          <h2 className="text-3xl font-bold text-slate-900">Platform Capabilities</h2>
          <p className="text-slate-500 max-md mx-auto">Everything you need to run your operations from a single dashboard.</p>
        </div>
        
        <div className="grid md:grid-cols-3 gap-8">
          <FeatureCard 
            icon={<Calendar />}
            title="Frictionless Booking"
            desc="No logins, no passwords. Just a seamless scheduling experience for your customers to increase conversion rates."
            highlight="Customer Facing"
          />
          <FeatureCard 
            icon={<Package />}
            title="Live Inventory Sync"
            desc="Automated resource tracking that monitors stock levels and triggers alerts before you run out of essentials."
            highlight="Operations"
          />
          <FeatureCard 
            icon={<MessageSquare />}
            title="Central Staff Inbox"
            desc="Consolidated view of all appointment requests and inquiries. Reply and manage status from one unified list."
            highlight="Communication"
          />
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-slate-50 bg-slate-50/30">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold text-indigo-600 italic">CareOps</h2>
            <span className="text-slate-400 ml-2">© 2026. Built with Passion.</span>
          </div>
          <div className="flex gap-6 text-slate-500 text-sm font-medium">
            <span>Lucknow, India</span>
            <span className="hover:text-indigo-600 cursor-pointer transition-colors">Privacy</span>
            <span className="hover:text-indigo-600 cursor-pointer transition-colors">Terms</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, desc, highlight }) {
  return (
    <div className="group p-8 bg-white border border-slate-100 rounded-[2.5rem] shadow-sm hover:shadow-2xl hover:border-indigo-100 hover:-translate-y-2 transition-all duration-500 relative overflow-hidden">
      <div className="absolute top-0 right-0 p-6">
        <Badge className="bg-indigo-50 text-indigo-600 border-none text-[10px] uppercase tracking-[0.2em]">{highlight}</Badge>
      </div>
      
      {/* ICON WRAPPER FIX: Defined width/height and internal icon transition */}
      <div className="mb-8 w-16 h-16 flex items-center justify-center bg-indigo-50 text-indigo-600 rounded-2xl group-hover:bg-indigo-600 group-hover:text-white group-hover:rotate-6 transition-all duration-500">
        {/* We clone the icon here to ensure it inherits the parent text color (white on hover) */}
        {React.cloneElement(icon, { className: "w-8 h-8 transition-transform duration-500" })}
      </div>

      <h3 className="text-2xl font-bold text-slate-800 mb-3 tracking-tight">{title}</h3>
      <p className="text-slate-600 leading-relaxed text-sm md:text-base font-medium">{desc}</p>
    </div>
  );
}

function Badge({ children, className }) {
  return (
    <span className={`px-3 py-1 rounded-full text-xs font-black ${className}`}>
      {children}
    </span>
  );
}

// NOTE: Ensure React is imported for React.cloneElement
import React from 'react';