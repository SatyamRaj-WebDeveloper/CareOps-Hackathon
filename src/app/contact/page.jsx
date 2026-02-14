"use client";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
// 1. Import the Textarea component
import { Textarea } from "@/components/ui/textarea"; 
import { toast } from "sonner";
import { MessageSquare } from "lucide-react";


export default function ContactForm() {
  const [loading, setLoading] = useState(false);
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const formData = {
      customerName: e.target.name.value,
      email: e.target.email.value,
      serviceType: "General Inquiry", // Identifying tag for Admin Dashboard
      date: new Date(), // Current timestamp
      status: "Pending" // Businessman must process this
    };

    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        toast.success("Inquiry sent! Check your email.");
        e.target.reset();
      }
    } catch (error) {
      toast.error("Failed to send inquiry.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white flex items-center justify-center p-6">
      <Card className="w-full max-w-md border-t-4 border-indigo-600 shadow-2xl">
        <CardHeader>
          <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center mb-2">
            <MessageSquare className="text-indigo-600 w-6 h-6" />
          </div>
          <CardTitle className="text-2xl font-bold">Send an Inquiry</CardTitle>
          <CardDescription>We'll start a conversation as soon as you submit.</CardDescription>
        </CardHeader>
        
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="name">Full Name</Label>
              <Input id="name" placeholder="Rahul Sharma" required />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email Address</Label>
              <Input id="email" type="email" placeholder="rahul@example.com" required />
            </div>

            {/* 2. Using the Textarea Component */}
            <div className="space-y-2">
              <Label htmlFor="message">How can we help?</Label>
              <Textarea 
                id="message" 
                placeholder="Describe your requirements here..." 
                className="min-h-[120px] focus-visible:ring-indigo-600" 
                required 
              />
            </div>

            <Button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700 h-11 text-lg">
              Submit Inquiry
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}