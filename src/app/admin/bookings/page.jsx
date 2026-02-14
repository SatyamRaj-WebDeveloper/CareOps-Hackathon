"use client";
import { useEffect, useState } from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Search, 
  Trash2,
  CheckCircle2,
  Filter,
  Loader2
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

export default function BookingsManagement() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  
  // Get current logged-in admin email from local storage
  const adminEmail = typeof window !== 'undefined' ? localStorage.getItem('adminEmail') : null;

  async function fetchBookings() {
    try {
      const res = await fetch('/api/bookings');
      const data = await res.json();
      const result = Array.isArray(data) ? data : (data.data || []);
      
      // MULTI-TENANT FILTER: 
      // Only show bookings that are NOT YET ASSIGNED or ARE ASSIGNED TO ME
      const myBookings = result.filter(b => 
        !b.assignedTo || b.assignedTo === adminEmail
      );
      
      setBookings(myBookings.reverse());
    } catch (err) {
      console.error("Failed to fetch bookings");
      toast.error("Failed to sync with database");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchBookings();
  }, []);

  const handleConfirm = async (id) => {
    try {
      const res = await fetch('/api/bookings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status: 'Confirmed' }) // No assignedTo here
      });
      if (res.ok) {
        setBookings(prev => prev.map(b => b._id === id ? { ...b, status: 'Confirmed' } : b));
        toast.success("Appointment Confirmed and Email Sent!");
      }
    } catch (err) {
      toast.error("Update failed");
    }
  };
  useEffect(() => {
    const handleFocus = () => {
      console.log("Tab focused, syncing data...");
      fetchBookings(); // Or fetchInbox() depending on the page
    };
  
    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, []);

  const handleDelete = async (id) => {
    if (!confirm("Are you sure you want to delete this record?")) return;
    try {
      const res = await fetch(`/api/bookings?id=${id}`, { method: 'DELETE' });
      if (res.ok) {
        setBookings(prev => prev.filter(b => b._id !== id));
        toast.error("Record removed from database");
      }
    } catch (err) {
      toast.error("Delete failed");
    }
  };

  const filteredBookings = bookings.filter(b => 
    b.customerName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    b.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    b.serviceType?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
      </div>
    );
  }

  return (
    <div className="p-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Bookings Manager</h1>
          <p className="text-slate-500">Managing workspace for: <span className="font-semibold text-indigo-600">{adminEmail || "Guest Admin"}</span></p>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input 
              placeholder="Search bookings..." 
              className="pl-10 w-full md:w-64 h-11 rounded-xl"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <Button variant="outline" size="icon" className="h-11 w-11 rounded-xl">
            <Filter className="w-4 h-4" />
          </Button>
        </div>
      </div>

      <Card className="border-none shadow-sm outline outline-1 outline-slate-200 rounded-2xl overflow-hidden">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200">
                  <th className="px-6 py-4 text-sm font-semibold text-slate-600">Customer</th>
                  <th className="px-6 py-4 text-sm font-semibold text-slate-600">Service</th>
                  <th className="px-6 py-4 text-sm font-semibold text-slate-600">Date & Time</th>
                  <th className="px-6 py-4 text-sm font-semibold text-slate-600">Status</th>
                  <th className="px-6 py-4 text-sm font-semibold text-slate-600 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredBookings.length > 0 ? filteredBookings.map((booking) => (
                  <tr key={booking._id} className="hover:bg-slate-50/50 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold uppercase text-xs">
                          {booking.customerName?.charAt(0) || "U"}
                        </div>
                        <div>
                          <p className="font-bold text-slate-900">{booking.customerName}</p>
                          <p className="text-xs text-slate-500 font-medium">{booking.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-sm font-semibold text-slate-700">{booking.serviceType}</p>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="text-sm text-slate-700 font-bold">
                          {new Date(booking.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                        </span>
                        <span className="text-xs text-slate-500 font-medium">
                          {new Date(booking.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <Badge className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider border ${
                        booking.status === 'Confirmed' 
                          ? "bg-emerald-50 text-emerald-700 border-emerald-100" 
                          : "bg-amber-50 text-amber-700 border-amber-100"
                      }`}>
                        {booking.status || 'Pending'}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        {booking.status !== 'Confirmed' && (
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-9 w-9 text-emerald-600 hover:bg-emerald-50 rounded-lg"
                            onClick={() => handleConfirm(booking._id)}
                          >
                            <CheckCircle2 className="w-4 h-4" />
                          </Button>
                        )}
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="h-9 w-9 text-red-600 hover:bg-red-50 rounded-lg"
                          onClick={() => handleDelete(booking._id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan="5" className="px-6 py-12 text-center text-slate-500 font-medium italic">
                      No appointments found for your account.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}