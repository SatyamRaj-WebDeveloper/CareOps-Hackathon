"use client";
import { useEffect, useState } from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import {
  Mail,
  Search,
  Clock,
  Trash2,
  CheckCircle2,
  Loader2,
  Inbox
} from "lucide-react";

export default function StaffInbox() {
  const [messages, setMessages] = useState([]);
  const [selectedMsg, setSelectedMsg] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [replyText, setReplyText] = useState("");
  const [isReplying, setIsReplying] = useState(false);

  // Unified fetch function to keep everything in sync
  async function fetchInbox() {
    try {
      const res = await fetch('/api/bookings');
      const data = await res.json();
      const bookings = Array.isArray(data) ? data : (data.data || []);

      const transformed = bookings.map(b => ({
        id: b._id,
        sender: b.customerName,
        email: b.email,
        subject: `Appointment: ${b.serviceType}`,
        date: new Date(b.date).toLocaleDateString(),
        time: new Date(b.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        content: `Customer has requested a ${b.serviceType} for ${new Date(b.date).toLocaleDateString()}. Please confirm resource availability.`,
        status: b.status || "Pending", 
        category: "Booking"
      })).reverse();

      setMessages(transformed);
      // Auto-select the first message if nothing is selected yet
      if (transformed.length > 0 && !selectedMsg) {
        setSelectedMsg(transformed[0]);
      }
    } catch (err) {
      console.error("Inbox sync failed:", err);
      toast.error("Failed to sync with database");
    } finally {
      setLoading(false);
    }
  }

  // Handle initial load and tab-focus re-sync
  useEffect(() => {
    fetchInbox();

    const handleFocus = () => {
      fetchInbox();
    };

    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, []);

  const handleConfirm = async (id) => {
    try {
      const res = await fetch('/api/bookings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status: 'Confirmed' }) // Matches mailer.js case
      });

      if (res.ok) {
        toast.success("Appointment Confirmed and Email Sent!");
        setMessages(prev => prev.map(m => m.id === id ? { ...m, status: 'Confirmed' } : m));
        if (selectedMsg?.id === id) {
          setSelectedMsg(prev => ({ ...prev, status: 'Confirmed' }));
        }
      }
    } catch (err) {
      toast.error("Failed to confirm booking.");
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Are you sure you want to remove this booking?")) return;

    try {
      const res = await fetch(`/api/bookings?id=${id}`, { method: 'DELETE' });

      if (res.ok) {
        toast.error("Booking Removed");
        const remaining = messages.filter(m => m.id !== id);
        setMessages(remaining);
        if (selectedMsg?.id === id) {
          setSelectedMsg(remaining.length > 0 ? remaining[0] : null);
        }
      }
    } catch (err) {
      toast.error("Could not delete record.");
    }
  };

  const sendCustomReply = async () => {
    if (!replyText) return;
    setLoading(true);
    try {
      const res = await fetch('/api/bookings/reply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: selectedMsg.email,
          name: selectedMsg.sender,
          message: replyText
        }),
      });

      if (res.ok) {
        toast.success("Reply sent directly to customer!");
        setReplyText("");
        setIsReplying(false);
      }
    } catch (err) {
      toast.error("Failed to send email");
    } finally {
      setLoading(false);
    }
  };

  const filtered = messages.filter(m =>
    m.sender.toLowerCase().includes(searchTerm.toLowerCase()) ||
    m.subject.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) return (
    <div className="flex h-screen items-center justify-center">
      <Loader2 className="w-10 h-10 animate-spin text-indigo-600" />
    </div>
  );

  return (
    <div className="flex h-screen flex-col gap-6 p-8 overflow-hidden bg-slate-50/50">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Staff Inbox</h1>
          <p className="text-slate-500 font-medium">Capture every customer touchpoint in one hub.</p>
        </div>
        <div className="relative w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input
            placeholder="Search bookings..."
            className="pl-10 h-11 rounded-xl bg-white shadow-sm"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-200px)]">
        {/* Message List */}
        <div className="lg:col-span-1 space-y-3 overflow-y-auto pr-2 custom-scrollbar">
          {filtered.length > 0 ? filtered.map((msg) => (
            <div
              key={msg.id}
              onClick={() => setSelectedMsg(msg)}
              className={`p-5 rounded-2xl border cursor-pointer transition-all duration-300 ${selectedMsg?.id === msg.id
                ? "border-indigo-600 bg-indigo-50 shadow-md translate-x-1"
                : "bg-white border-slate-100 hover:border-indigo-200"
                }`}
            >
              <div className="flex justify-between items-start mb-1">
                <span className="font-bold text-slate-900 text-sm">{msg.sender}</span>
                <Badge variant="outline" className={`text-[9px] uppercase ${msg.status === 'Confirmed' ? 'text-emerald-600 bg-emerald-50 border-emerald-100' : 'text-amber-600 bg-amber-50 border-amber-100'}`}>
                  {msg.status}
                </Badge>
              </div>
              <p className="text-xs font-bold text-indigo-600 mb-2">{msg.subject}</p>
              <p className="text-[11px] text-slate-500 line-clamp-1 font-medium">{msg.content}</p>
            </div>
          )) : (
            <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-slate-200">
              <Inbox className="w-12 h-12 text-slate-200 mx-auto mb-3" />
              <p className="text-slate-400 text-sm font-bold uppercase tracking-widest">Inbox Empty</p>
            </div>
          )}
        </div>

        {/* Message Detail View */}
        <Card className="lg:col-span-2 shadow-xl border-slate-200 bg-white flex flex-col rounded-[2rem] overflow-hidden">
          {selectedMsg ? (
            <>
              <div className="p-8 border-b flex justify-between items-center bg-slate-50/30">
                <div className="flex items-center gap-5">
                  <div className="w-14 h-14 rounded-2xl bg-indigo-600 text-white flex items-center justify-center font-black text-2xl shadow-lg shadow-indigo-100">
                    {selectedMsg.sender.charAt(0)}
                  </div>
                  <div>
                    <h3 className="text-xl font-black text-slate-900">{selectedMsg.sender}</h3>
                    <p className="text-sm text-slate-500 font-medium">{selectedMsg.email}</p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <Button 
                    variant="outline" 
                    className="rounded-xl border-indigo-100 text-indigo-600 hover:bg-indigo-50"
                    onClick={() => {
                      const msg = prompt("Enter your reply to " + selectedMsg.sender);
                      if (msg) {
                        setReplyText(msg);
                        setIsReplying(true); // Triggers logic to send email
                      }
                    }}
                  >
                    Reply
                  </Button>
                  <Button variant="outline" className="rounded-xl text-red-500 border-red-100 hover:bg-red-50" onClick={() => handleDelete(selectedMsg.id)}>
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
              <CardContent className="p-10 flex-1 overflow-y-auto">
                <div className="flex items-center gap-3 mb-8">
                  <Badge className="bg-indigo-600 px-4 py-1 rounded-lg uppercase tracking-tighter">{selectedMsg.category}</Badge>
                  <span className="text-xs text-slate-400 font-bold flex items-center gap-1.5">
                    <Clock className="w-4 h-4" /> Received {selectedMsg.date} at {selectedMsg.time}
                  </span>
                </div>
                <h2 className="text-3xl font-black text-slate-800 mb-6 tracking-tight">{selectedMsg.subject}</h2>
                <div className="p-6 bg-slate-50 rounded-3xl border border-slate-100 text-slate-600 leading-relaxed font-medium">
                  {selectedMsg.content}
                </div>

                <div className="mt-12 p-8 rounded-[2rem] bg-indigo-600 text-white flex items-center justify-between shadow-xl shadow-indigo-100">
                  <div className="space-y-1">
                    <p className="text-lg font-black tracking-tight">Operational Excellence Check</p>
                    <p className="text-xs text-indigo-100 font-medium opacity-80">Verify resource availability before confirming.</p>
                  </div>
                  <Button
                    className="bg-white text-indigo-600 hover:bg-indigo-50 px-8 h-12 rounded-xl font-black transition-all active:scale-95"
                    disabled={selectedMsg.status === 'Confirmed'}
                    onClick={() => handleConfirm(selectedMsg.id)}
                  >
                    {selectedMsg.status === 'Confirmed' ? (
                      <><CheckCircle2 className="w-5 h-5 mr-2" /> Booked</>
                    ) : (
                      "Confirm Appointment"
                    )}
                  </Button>
                </div>
              </CardContent>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-slate-300 p-8 space-y-4">
              <Mail className="w-20 h-20 opacity-5" />
              <p className="font-bold uppercase tracking-[0.2em] text-xs">Select a record to manage operations</p>
            </div>
          )}
        </Card>
      </div>
      
      {/* Auto-trigger effect for the reply logic to stay simple */}
      {isReplying && replyText && (
        <div className="hidden">{(() => { sendCustomReply(); })()}</div>
      )}
    </div>
  );
}