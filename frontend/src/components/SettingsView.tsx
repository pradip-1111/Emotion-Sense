"use client";

import { User, Bell, Shield, Palette, Save, Loader2, CheckCircle2, Sparkles, Heart } from "lucide-react";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { motion } from "framer-motion";

type SettingsTab = "profile" | "notifications" | "security" | "appearance";

export default function SettingsView({ user }: { user: any }) {
  const [activeTab, setActiveTab] = useState<SettingsTab>("profile");

  const [fullName, setFullName] = useState(user?.full_name || "");
  const [bio, setBio] = useState(user?.bio || "");
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileSaved, setProfileSaved] = useState(false);

  const [notifications, setNotifications] = useState({
    emailAlerts: true,
    interventionAlerts: true,
    weeklySummary: false
  });
  const [notificationsSaved, setNotificationsSaved] = useState(false);

  const [appearance, setAppearance] = useState({
    compactMode: false,
    highContrast: false
  });
  const [appearanceSaved, setAppearanceSaved] = useState(false);

  const [passwords, setPasswords] = useState({
    current: "",
    next: "",
    confirm: ""
  });
  const [securityLoading, setSecurityLoading] = useState(false);
  const [securitySaved, setSecuritySaved] = useState(false);

  useEffect(() => {
    if (!user?.id) return;
    const savedNotifications = localStorage.getItem(`settings.notifications.${user.id}`);
    const savedAppearance = localStorage.getItem(`settings.appearance.${user.id}`);

    if (savedNotifications) {
      try {
        setNotifications(JSON.parse(savedNotifications));
      } catch {}
    }

    if (savedAppearance) {
      try {
        const parsed = JSON.parse(savedAppearance);
        setAppearance(parsed);
      } catch {}
    }
  }, [user?.id]);

  useEffect(() => {
    document.documentElement.classList.toggle("high-contrast", appearance.highContrast);
  }, [appearance.highContrast]);

  const handleSaveProfile = async () => {
    setProfileLoading(true);
    setProfileSaved(false);

    const { error } = await supabase
      .from("profiles")
      .update({
        full_name: fullName,
        bio,
        updated_at: new Date().toISOString()
      })
      .eq("id", user.id);

    setProfileLoading(false);

    if (!error) {
      setProfileSaved(true);
      setTimeout(() => setProfileSaved(false), 3000);
      return;
    }

    alert("Error updating profile: " + error.message);
  };

  const handleSaveNotifications = () => {
    if (!user?.id) return;
    localStorage.setItem(`settings.notifications.${user.id}`, JSON.stringify(notifications));
    setNotificationsSaved(true);
    setTimeout(() => setNotificationsSaved(false), 3000);
  };

  const handleSaveAppearance = () => {
    if (!user?.id) return;
    localStorage.setItem(`settings.appearance.${user.id}`, JSON.stringify(appearance));
    setAppearanceSaved(true);
    setTimeout(() => setAppearanceSaved(false), 3000);
  };

  const handleUpdatePassword = async () => {
    if (!passwords.next || passwords.next.length < 8) {
      alert("New password must be at least 8 characters.");
      return;
    }

    if (passwords.next !== passwords.confirm) {
      alert("New password and confirm password do not match.");
      return;
    }

    setSecurityLoading(true);
    setSecuritySaved(false);

    const { error } = await supabase.auth.updateUser({ password: passwords.next });
    setSecurityLoading(false);

    if (error) {
      alert("Error updating password: " + error.message);
      return;
    }

    setSecuritySaved(true);
    setPasswords({ current: "", next: "", confirm: "" });
    setTimeout(() => setSecuritySaved(false), 3000);
  };

  return (
    <div className="p-10 space-y-12 min-h-screen noise-bg">
      <div className="space-y-4">
        <div className="flex items-center gap-3 text-accent font-syne font-bold uppercase text-[10px] tracking-[0.4em]">
          <span className="w-10 h-[1px] bg-accent/30" /> Inner Sanctuary
        </div>
        <h1 className="text-5xl font-serif font-bold text-warm-100 tracking-tight">Personal Essence</h1>
        <p className="text-warm-100/50 font-serif italic text-lg">Tune your presence and define your boundaries.</p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-12">
        <div className="xl:col-span-1 space-y-3">
          {[
            { id: "profile", label: "Soul Profile", icon: User },
            { id: "notifications", label: "Whispers", icon: Bell },
            { id: "security", label: "Fortress", icon: Shield },
            { id: "appearance", label: "Aesthetic Harmony", icon: Palette }
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id as SettingsTab)}
              className={`w-full flex items-center justify-between p-6 rounded-[32px] font-syne font-bold transition-all border uppercase text-[10px] tracking-widest ${
                item.id === activeTab
                  ? "bg-accent text-warm-950 shadow-2xl shadow-accent/20 border-accent"
                  : "text-warm-100/30 border-warm-100/5 hover:bg-warm-900/40 hover:text-warm-100"
              }`}
            >
              <span className="flex items-center gap-4">
                <item.icon className="w-5 h-5" /> {item.label}
              </span>
              {item.id === activeTab && <Sparkles className="w-4 h-4" />}
            </button>
          ))}
        </div>

        <div className="xl:col-span-3 bg-warm-900/40 ink-border rounded-[56px] p-12 shadow-3xl space-y-12 backdrop-blur-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 p-12 opacity-5">
             <Heart className="w-60 h-60 text-accent" />
          </div>
          
          <div className="relative z-10">
            {activeTab === "profile" && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-10">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                  <div className="space-y-4">
                    <label className="text-[10px] font-syne font-bold text-warm-100/30 uppercase tracking-[0.3em] pl-4">Manifested Name</label>
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full bg-warm-950/50 border border-warm-100/5 rounded-full px-8 py-5 text-warm-100 focus:outline-none focus:border-accent/40 font-serif text-lg"
                    />
                  </div>
                  <div className="space-y-4">
                    <label className="text-[10px] font-syne font-bold text-warm-100/30 uppercase tracking-[0.3em] pl-4">Soul Address (Immutable)</label>
                    <input
                      type="text"
                      defaultValue={user?.email}
                      disabled
                      className="w-full bg-warm-950/20 border border-warm-100/5 rounded-full px-8 py-5 text-warm-100/20 cursor-not-allowed font-serif text-lg"
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  <label className="text-[10px] font-syne font-bold text-warm-100/30 uppercase tracking-[0.3em] pl-4">Personal Narrative</label>
                  <textarea
                    rows={4}
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="Share the essence of your journey..."
                    className="w-full bg-warm-950/50 border border-warm-100/5 rounded-[40px] px-8 py-6 text-warm-100 focus:outline-none focus:border-accent/40 font-serif text-lg leading-relaxed placeholder:text-warm-100/10"
                  />
                </div>

                <div className="pt-8 border-t border-warm-100/5 flex justify-end">
                  <button
                    onClick={handleSaveProfile}
                    disabled={profileLoading}
                    className="flex items-center gap-4 px-12 py-5 bg-accent rounded-full font-syne font-bold text-warm-950 hover:scale-105 transition-all shadow-2xl shadow-accent/20 active:scale-95 disabled:opacity-50 uppercase text-[10px] tracking-widest"
                  >
                    {profileLoading ? (
                      <Loader2 className="w-5 h-5 animate-spin" />
                    ) : profileSaved ? (
                      <CheckCircle2 className="w-5 h-5" />
                    ) : (
                      <Save className="w-5 h-5" />
                    )}
                    {profileLoading ? "Aligning..." : profileSaved ? "Aligned!" : "Save Presence"}
                  </button>
                </div>
              </motion.div>
            )}

            {activeTab === "notifications" && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-10">
                <div className="space-y-2">
                  <h3 className="text-3xl font-serif font-bold text-warm-100 italic">Whisper Settings</h3>
                  <p className="text-warm-100/40 font-serif italic">Control the flow of information to your sanctuary.</p>
                </div>

                <div className="space-y-4">
                  {[
                    { key: "emailAlerts", label: "Email Echoes", hint: "Receive important nexuses and account updates via email." },
                    { key: "interventionAlerts", label: "Live Resonance Alerts", hint: "Notifications when the Nurturer sense a ripple in your focus." },
                    { key: "weeklySummary", label: "Weekly Reflection", hint: "A summarized journey of your growth and engagement." }
                  ].map((item) => (
                    <label key={item.key} className="flex items-center justify-between gap-6 p-8 rounded-[40px] border border-warm-100/5 bg-warm-950/40 cursor-pointer group hover:bg-warm-950/60 transition-all">
                      <div className="space-y-1">
                        <p className="text-warm-100 font-serif font-bold text-xl tracking-tight">{item.label}</p>
                        <p className="text-warm-100/30 font-serif italic text-sm">{item.hint}</p>
                      </div>
                      <div className="relative">
                        <input
                          type="checkbox"
                          checked={notifications[item.key as keyof typeof notifications]}
                          onChange={(e) =>
                            setNotifications((prev) => ({
                              ...prev,
                              [item.key]: e.target.checked
                            }))
                          }
                          className="sr-only peer"
                        />
                        <div className="w-14 h-8 bg-warm-950 border border-warm-100/10 rounded-full peer peer-checked:bg-accent transition-all duration-500 shadow-inner" />
                        <div className="absolute top-1 left-1 w-6 h-6 bg-warm-100/10 rounded-full transition-all duration-500 peer-checked:left-7 peer-checked:bg-warm-950" />
                      </div>
                    </label>
                  ))}
                </div>

                <div className="pt-8 border-t border-warm-100/5 flex justify-end">
                  <button
                    onClick={handleSaveNotifications}
                    className="flex items-center gap-4 px-12 py-5 bg-accent rounded-full font-syne font-bold text-warm-950 hover:scale-105 transition-all shadow-2xl shadow-accent/20 active:scale-95 uppercase text-[10px] tracking-widest"
                  >
                    {notificationsSaved ? <CheckCircle2 className="w-5 h-5" /> : <Save className="w-5 h-5" />}
                    {notificationsSaved ? "Saved!" : "Save Whispers"}
                  </button>
                </div>
              </motion.div>
            )}

            {activeTab === "security" && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-10">
                <div className="space-y-2">
                  <h3 className="text-3xl font-serif font-bold text-warm-100 italic">Fortress Integrity</h3>
                  <p className="text-warm-100/40 font-serif italic">Fortify your sanctuary with a new secret key.</p>
                </div>

                <div className="grid grid-cols-1 gap-8">
                  <div className="space-y-4">
                    <label className="text-[10px] font-syne font-bold text-warm-100/30 uppercase tracking-[0.3em] pl-4">Current Key (Reference)</label>
                    <input
                      type="password"
                      value={passwords.current}
                      onChange={(e) => setPasswords((prev) => ({ ...prev, current: e.target.value }))}
                      className="w-full bg-warm-950/50 border border-warm-100/5 rounded-full px-8 py-5 text-warm-100 focus:outline-none focus:border-accent/40 font-serif"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-4">
                      <label className="text-[10px] font-syne font-bold text-warm-100/30 uppercase tracking-[0.3em] pl-4">New Secret Key</label>
                      <input
                        type="password"
                        value={passwords.next}
                        onChange={(e) => setPasswords((prev) => ({ ...prev, next: e.target.value }))}
                        className="w-full bg-warm-950/50 border border-warm-100/5 rounded-full px-8 py-5 text-warm-100 focus:outline-none focus:border-accent/40 font-serif"
                      />
                    </div>
                    <div className="space-y-4">
                      <label className="text-[10px] font-syne font-bold text-warm-100/30 uppercase tracking-[0.3em] pl-4">Confirm Secret Key</label>
                      <input
                        type="password"
                        value={passwords.confirm}
                        onChange={(e) => setPasswords((prev) => ({ ...prev, confirm: e.target.value }))}
                        className="w-full bg-warm-950/50 border border-warm-100/5 rounded-full px-8 py-5 text-warm-100 focus:outline-none focus:border-accent/40 font-serif"
                      />
                    </div>
                  </div>
                </div>

                <div className="pt-8 border-t border-warm-100/5 flex justify-end">
                  <button
                    onClick={handleUpdatePassword}
                    disabled={securityLoading}
                    className="flex items-center gap-4 px-12 py-5 bg-accent rounded-full font-syne font-bold text-warm-950 hover:scale-105 transition-all shadow-2xl shadow-accent/20 active:scale-95 disabled:opacity-50 uppercase text-[10px] tracking-widest"
                  >
                    {securityLoading ? (
                      <Loader2 className="w-5 h-5 animate-spin" />
                    ) : securitySaved ? (
                      <CheckCircle2 className="w-5 h-5" />
                    ) : (
                      <Save className="w-5 h-5" />
                    )}
                    {securityLoading ? "Fortifying..." : securitySaved ? "Fortified!" : "Update Fortress"}
                  </button>
                </div>
              </motion.div>
            )}

            {activeTab === "appearance" && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-10">
                <div className="space-y-2">
                  <h3 className="text-3xl font-serif font-bold text-warm-100 italic">Aesthetic Harmony</h3>
                  <p className="text-warm-100/40 font-serif italic">Tune the visual resonance of your interface.</p>
                </div>

                <div className="space-y-4">
                  {[
                    { key: "compactMode", label: "Condensed Spirit", hint: "Minimize the space between elements for a focused vision." },
                    { key: "highContrast", label: "Luminous Contrast", hint: "Enhance the distinction between light and shadow for clarity." }
                  ].map((item) => (
                    <label key={item.key} className="flex items-center justify-between gap-6 p-8 rounded-[40px] border border-warm-100/5 bg-warm-950/40 cursor-pointer group hover:bg-warm-950/60 transition-all">
                      <div className="space-y-1">
                        <p className="text-warm-100 font-serif font-bold text-xl tracking-tight">{item.label}</p>
                        <p className="text-warm-100/30 font-serif italic text-sm">{item.hint}</p>
                      </div>
                      <div className="relative">
                        <input
                          type="checkbox"
                          checked={appearance[item.key as keyof typeof appearance]}
                          onChange={(e) =>
                            setAppearance((prev) => ({
                              ...prev,
                              [item.key]: e.target.checked
                            }))
                          }
                          className="sr-only peer"
                        />
                        <div className="w-14 h-8 bg-warm-950 border border-warm-100/10 rounded-full peer peer-checked:bg-accent transition-all duration-500 shadow-inner" />
                        <div className="absolute top-1 left-1 w-6 h-6 bg-warm-100/10 rounded-full transition-all duration-500 peer-checked:left-7 peer-checked:bg-warm-950" />
                      </div>
                    </label>
                  ))}
                </div>

                <div className="pt-8 border-t border-warm-100/5 flex justify-end">
                  <button
                    onClick={handleSaveAppearance}
                    className="flex items-center gap-4 px-12 py-5 bg-accent rounded-full font-syne font-bold text-warm-950 hover:scale-105 transition-all shadow-2xl shadow-accent/20 active:scale-95 uppercase text-[10px] tracking-widest"
                  >
                    {appearanceSaved ? <CheckCircle2 className="w-5 h-5" /> : <Save className="w-5 h-5" />}
                    {appearanceSaved ? "Applied!" : "Apply Harmony"}
                  </button>
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
