"use client";
import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from 'next/link';
import { 
  Users, 
  Calendar, 
  Package, 
  AlertTriangle, 
  MessageCircle,
  Loader2 
} from "lucide-react";

export default function AdminDashboard() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState({
    bookingsCount: 0,
    lowStockCount: 0,
    activeCustomers: 0,
    inquiryCount: 0, // Now dynamic
    recentBookings: []
  });

  useEffect(() => {
    async function fetchDashboardData() {
      try {
        // Fetch bookings, inventory, and inquiries in parallel
        const [resBookings, resInventory] = await Promise.all([
          fetch('/api/bookings'),
          fetch('/api/inventory'),
          // Optional: fetch('/api/inquiries') if you have a separate contact collection
        ]);

        const bookingsData = await resBookings.json();
        const inventoryData = await resInventory.json();

        const bookings = Array.isArray(bookingsData) ? bookingsData : (bookingsData.data || []);
        const inventory = Array.isArray(inventoryData) ? inventoryData : (inventoryData.data || []);

        // DYNAMIC LOGIC: Calculate low stock based on individual item thresholds
        const lowItemsCount = inventory.filter(item => {
            const count = item.stock ?? item.stockCount ?? 0;
            const threshold = item.threshold ?? 10;
            return count <= threshold;
        }).length;

        setData({
          bookingsCount: bookings.length,
          lowStockCount: lowItemsCount,
          activeCustomers: [...new Set(bookings.map(b => b.email))].length,
          inquiryCount: bookings.filter(b => b.status === 'pending').length, // Using pending bookings as "inquiries"
          recentBookings: bookings.slice(-3).reverse()
        });
      } catch (err) {
        console.error("Dashboard fetch error:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchDashboardData();
  }, []);

  const stats = [
    { 
      title: "Total Bookings", 
      value: data.bookingsCount, 
      icon: Calendar, 
      color: "text-blue-600", 
      bg: "bg-blue-50" 
    },
    { 
      title: "Staff Inbox", 
      value: data.inquiryCount, 
      icon: MessageCircle, 
      color: "text-indigo-600", 
      bg: "bg-indigo-50" 
    },
    { 
      title: "Low Stock Items", 
      value: data.lowStockCount, 
      icon: AlertTriangle, 
      color: "text-red-600", 
      bg: "bg-red-50" 
    },
    { 
      title: "Active Customers", 
      value: data.activeCustomers, 
      icon: Users, 
      color: "text-emerald-600", 
      bg: "bg-emerald-50" 
    },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
      </div>
    );
  }

  return (
    <div className="p-8 space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Workspace Overview</h1>
        <p className="text-slate-500">Monitoring CareOps operational health in real-time.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, idx) => (
          <Card key={idx} className="border-none shadow-sm outline outline-1 outline-slate-200">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500">{stat.title}</p>
                  <h3 className="text-2xl font-bold mt-1">{stat.value}</h3>
                </div>
                <div className={`${stat.bg} p-3 rounded-xl`}>
                  <stat.icon className={`w-6 h-6 ${stat.color}`} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Card className="lg:col-span-2 shadow-sm border-slate-200">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Recent Activity</CardTitle>
            <Link href="/admin/bookings">
              <Button variant="ghost" size="sm" className="text-indigo-600">Full Schedule</Button>
            </Link>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {data.recentBookings.length > 0 ? data.recentBookings.map((booking, i) => (
                <div key={i} className="flex items-center justify-between p-4 border rounded-xl hover:bg-slate-50 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold uppercase">
                      {booking.customerName?.charAt(0) || "U"}
                    </div>
                    <div>
                      <p className="font-semibold text-slate-800">{booking.customerName}</p>
                      <p className="text-xs text-slate-500">{booking.serviceType}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium">{new Date(booking.date).toLocaleDateString()}</p>
                    <p className="text-xs text-emerald-600 font-bold">Live Sync</p>
                  </div>
                </div>
              )) : (
                <div className="text-center py-12 text-slate-400">
                  <Calendar className="w-12 h-12 mx-auto mb-2 opacity-10" />
                  <p>No recent activity found in database.</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-sm border-indigo-100 bg-indigo-50/30">
          <CardHeader>
            <CardTitle>Operational Tasks</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <Button className="w-full bg-indigo-600 justify-start h-12" asChild>
              <Link href="/admin/inventory">
                <Package className="mr-2 h-4 w-4" /> Manage Inventory
              </Link>
            </Button>
            <Button variant="outline" className="w-full justify-start h-12 bg-white" asChild>
              <Link href="/admin/inbox">
                <MessageCircle className="mr-2 h-4 w-4" /> View Staff Inbox
              </Link>
            </Button>
            <div className="mt-4 p-4 bg-white rounded-xl border border-indigo-100">
              <p className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest">Automation Engine</p>
              <div className="flex items-center gap-2 mt-2">
                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                <span className="text-xs text-slate-600 font-medium">Monitoring thresholds</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}