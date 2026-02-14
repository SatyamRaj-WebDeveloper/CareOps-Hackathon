"use client";
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Building2, Mail, CheckCircle2, ArrowRight, ArrowLeft, Loader2, ShieldCheck } from "lucide-react";

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    businessName: '',
    address: '',
    email: '',
    password: '',
    timezone: 'IST',
    emailAlerts: false
  });

  const nextStep = () => setStep(step + 1);
  const prevStep = () => setStep(step - 1);

  const handleComplete = async () => {
    // Final Validation Guard
    if (!formData.businessName || !formData.address || !formData.email || !formData.password) {
      toast.error("All fields are mandatory to activate your workspace.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: "signup",
          email: formData.email,
          password: formData.password,
          businessName: formData.businessName,
          address: formData.address,
          preferences: {
            emailAlerts: formData.emailAlerts
          }
        }),
      });

      const data = await res.json();
      if (data.success) {
        toast.success("Workspace Activated! Login to continue.");
        router.push('/admin/login');
      } else {
        throw new Error(data.message);
      }
    } catch (error) {
      toast.error(error.message || "Activation failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8 max-w-2xl mx-auto space-y-8 min-h-screen flex flex-col justify-center">
      {/* Progress Header */}
      <div className="flex items-center justify-between px-2 mb-4">
        {[1, 2, 3].map((num) => (
          <div key={num} className="flex items-center">
            <div className={cn(
              "w-10 h-10 rounded-full flex items-center justify-center font-bold transition-all shadow-sm",
              step >= num ? "bg-indigo-600 text-white" : "bg-slate-200 text-slate-500"
            )}>
              {step > num ? <CheckCircle2 className="w-6 h-6" /> : num}
            </div>
            {num < 3 && <div className={cn("w-16 md:w-32 h-1 mx-2 rounded", step > num ? "bg-indigo-600" : "bg-slate-200")} />}
          </div>
        ))}
      </div>

      <Card className="shadow-2xl border-t-4 border-indigo-600 overflow-hidden">
        {step === 1 && (
          <div className="animate-in fade-in slide-in-from-right-4 duration-300">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-2xl font-bold">
                <Building2 className="text-indigo-600 w-7 h-7" /> Create Workspace
              </CardTitle>
              <CardDescription className="text-base">Tell us about your business to get started.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="space-y-2">
                <Label className="text-slate-700">Business Name <span className="text-red-500">*</span></Label>
                <Input
                  placeholder="Ex: Apollo Dental Clinic"
                  value={formData.businessName}
                  onChange={(e) => setFormData({ ...formData, businessName: e.target.value })}
                  className="h-11"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-slate-700">Business Address <span className="text-red-500">*</span></Label>
                <Input
                  placeholder="123 Street, Lucknow"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  className="h-11"
                />
              </div>
            </CardContent>
          </div>
        )}

        {step === 2 && (
          <CardContent className="space-y-6 pt-6 animate-in fade-in duration-300">
            <div className="p-4 border rounded-xl bg-indigo-50/50 border-indigo-100">
              <Label className="text-base font-bold text-slate-900">Communication Mode</Label>
              <p className="text-xs text-slate-500 mb-4">How should we notify you of new bookings?</p>
              <div className="space-y-3">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input type="checkbox" defaultChecked readOnly className="w-4 h-4 accent-indigo-600" />
                  <span className="text-sm font-medium">Dashboard Notifications (Default)</span>
                </label>
                <label className="flex items-center gap-3 cursor-pointer">
                  <input 
                    type="checkbox" 
                    checked={formData.emailAlerts}
                    onChange={(e) => setFormData({...formData, emailAlerts: e.target.checked})}
                    className="w-4 h-4 accent-indigo-600" 
                  />
                  <span className="text-sm font-medium">Email Alerts (to your business email)</span>
                </label>
              </div>
            </div>
            <div className="text-center">
              <p className="text-[10px] text-slate-400 italic">Advanced integrations (SMTP/Twilio) can be configured in Settings later.</p>
            </div>
          </CardContent>
        )}

        {step === 3 && (
          <div className="animate-in fade-in zoom-in-95 duration-300">
            <CardHeader className="text-center pb-8">
              <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm">
                <ShieldCheck className="w-10 h-10 text-emerald-600" />
              </div>
              <CardTitle className="text-3xl font-bold text-slate-900">Create Admin Account</CardTitle>
              <CardDescription className="text-base mt-2">
                These credentials will be used to access your dashboard.
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-6 px-6">
              <div className="space-y-2">
                <Label className="text-sm font-semibold text-slate-700 ml-1">Admin Email Address <span className="text-red-500">*</span></Label>
                <Input
                  type="email"
                  placeholder="admin@yourbusiness.com"
                  className="h-12 border-slate-200 focus:ring-indigo-500 rounded-xl"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label className="text-sm font-semibold text-slate-700 ml-1">Secure Password <span className="text-red-500">*</span></Label>
                <Input
                  type="password"
                  placeholder="Minimum 6 characters"
                  className="h-12 border-slate-200 focus:ring-indigo-500 rounded-xl"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                />
              </div>
            </CardContent>
          </div>
        )}

        <CardFooter className="flex justify-between border-t pt-6 bg-slate-50/50 px-8 py-6">
          <Button variant="ghost" onClick={prevStep} disabled={step === 1 || loading} className="font-semibold">
            <ArrowLeft className="w-4 h-4 mr-2" /> Back
          </Button>
          
          {step < 3 ? (
            <Button
              onClick={nextStep}
              // Mandatory validation for Step 1
              disabled={step === 1 && (!formData.businessName || !formData.address)}
              className="bg-indigo-600 hover:bg-indigo-700 px-8 font-semibold shadow-lg shadow-indigo-100"
            >
              Next Step <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          ) : (
            <Button
              onClick={handleComplete}
              // Mandatory validation for Final Step
              disabled={loading || !formData.email || !formData.password || formData.password.length < 6}
              className="bg-emerald-600 hover:bg-emerald-700 px-10 font-bold shadow-lg shadow-emerald-100"
            >
              {loading ? (
                <><Loader2 className="w-5 h-5 animate-spin mr-2" /> Activating...</>
              ) : (
                "Activate Workspace"
              )}
            </Button>
          )}
        </CardFooter>
      </Card>
    </div>
  );
}

function cn(...classes) {
  return classes.filter(Boolean).join(' ');
}