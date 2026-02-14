"use client";

import { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { CalendarIcon, User, Mail, Stethoscope } from "lucide-react"; // Import Icons

export default function BookingPage() {
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const formData = {
      customerName: e.target.name.value,
      email: e.target.email.value,
      serviceType: e.target.service.value,
      date: e.target.date.value,
    };

    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        toast.success("Booking Confirmed! Check your email.");
        e.target.reset();
      } else {
        toast.error("Something went wrong.");
      }
    } catch (error) {
      toast.error("Failed to connect.");
    } finally {
      setLoading(false);
    }
  };

  return (
    // 1. Added Gradient Background
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-blue-50 via-white to-indigo-50 p-6">
      
      {/* 2. Added colored top border and larger shadow */}
      <Card className="w-full max-w-lg shadow-2xl border-t-4 border-indigo-600">
        <CardHeader className="text-center space-y-2">
          <div className="mx-auto w-12 h-12 bg-indigo-100 rounded-full flex items-center justify-center mb-2">
            <CalendarIcon className="w-6 h-6 text-indigo-600" />
          </div>
          <CardTitle className="text-3xl font-bold text-slate-800">Book Appointment</CardTitle>
          <CardDescription className="text-slate-500 text-lg">
            Schedule your visit with our specialists.
          </CardDescription>
        </CardHeader>
        
        <CardContent>
          <form id="booking-form" onSubmit={handleSubmit} className="space-y-5">
            
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                <User className="w-4 h-4 text-indigo-500"/> Full Name
              </label>
              <Input name="name" placeholder="Ex: Rahul Sharma" required className="h-12 border-slate-200 focus:border-indigo-500 focus:ring-indigo-500" />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                <Mail className="w-4 h-4 text-indigo-500"/> Email Address
              </label>
              <Input name="email" type="email" placeholder="rahul@example.com" required className="h-12 border-slate-200 focus:border-indigo-500" />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                <Stethoscope className="w-4 h-4 text-indigo-500"/> Service Type
              </label>
              <Select name="service" required>
                <SelectTrigger className="h-12 border-slate-200">
                  <SelectValue placeholder="Select a service" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="General Consultation">General Consultation</SelectItem>
                  <SelectItem value="Follow-up">Follow-up Visit</SelectItem>
                  <SelectItem value="Emergency">Emergency / Urgent</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">Preferred Date & Time</label>
              <Input name="date" type="datetime-local" required className="h-12 border-slate-200" />
            </div>

          </form>
        </CardContent>
        
        <CardFooter className="pt-2">
          {/* 3. Gradient Button */}
          <Button 
            type="submit" 
            form="booking-form" 
            className="w-full h-12 text-lg bg-indigo-600 hover:bg-indigo-700 shadow-md transition-all" 
            disabled={loading}
          >
            {loading ? "Confirming..." : "Confirm Booking Now"}
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}