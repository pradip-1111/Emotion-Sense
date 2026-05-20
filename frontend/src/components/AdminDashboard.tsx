"use client";

import { Users, BookOpen, Shield, BarChart3, Settings, AlertCircle, Activity, MoreVertical, Search as SearchIcon, Trash2 } from "lucide-react";
import { motion } from "framer-motion";

export default function AdminDashboard() {
  const stats = [
    { label: "Total Souls", value: "1,248", icon: Users, color: "accent", trend: "+5.2%" },
    { label: "Nexus Volume", value: "84", icon: BookOpen, color: "warm-100", trend: "+2.1%" },
    { label: "Safety Level", value: "Serene", icon: Shield, color: "accent", trend: "0.0%" },
    { label: "Vitality", value: "99.9%", icon: Activity, color: "accent", trend: "Stable" },
  ];

  return (
    <div className="p-10 space-y-12 min-h-screen noise-bg">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
        <div className="space-y-4">
           <div className="flex items-center gap-3 text-accent font-syne font-bold uppercase text-[10px] tracking-[0.4em]">
            <span className="w-10 h-[1px] bg-accent/30" /> Nexus Oversight
          </div>
          <h1 className="text-5xl font-serif font-bold text-warm-100 tracking-tight">System Vitality</h1>
          <p className="text-warm-100/50 font-medium italic font-serif">Nurturing the infrastructure of empathetic intelligence.</p>
        </div>
        <div className="flex gap-4">
           <button className="flex items-center gap-3 px-8 py-4 bg-warm-900/50 border border-warm-100/5 rounded-full text-warm-100/40 font-syne font-bold hover:text-warm-100 hover:border-accent/30 transition-all uppercase text-[10px] tracking-widest backdrop-blur-xl">
            <BarChart3 className="w-4 h-4" /> Manifest Report
          </button>
          <button className="flex items-center gap-3 px-8 py-4 bg-accent text-warm-950 rounded-full font-syne font-bold hover:scale-105 active:scale-95 transition-all uppercase text-[10px] tracking-widest shadow-lg shadow-accent/20">
            <Settings className="w-4 h-4" /> Core Heartbeat
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-8">
        {stats.map((stat, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-warm-900/40 ink-border p-10 rounded-[48px] group hover:bg-warm-800/60 transition-all relative overflow-hidden backdrop-blur-xl"
          >
            <div className="flex justify-between items-start mb-8">
              <div className={`p-4 rounded-2xl bg-warm-950 border border-warm-100/5 text-accent group-hover:scale-110 transition-transform duration-500`}>
                <stat.icon className="w-6 h-6" />
              </div>
              <span className="text-[10px] font-syne font-bold text-warm-100/30 uppercase tracking-widest">{stat.trend}</span>
            </div>
            
            <div className="space-y-2">
              <p className="text-4xl font-serif font-bold text-warm-100 tracking-tight">{stat.value}</p>
              <p className="text-[10px] font-syne font-bold text-warm-100/40 uppercase tracking-[0.2em]">{stat.label}</p>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* User Management Table */}
        <div className="lg:col-span-2 bg-warm-900/40 ink-border rounded-[56px] overflow-hidden backdrop-blur-xl">
          <div className="p-10 border-b border-warm-100/5 flex flex-col md:flex-row md:items-center justify-between gap-8 bg-warm-950/20">
            <div className="flex items-center gap-4">
               <Users className="w-6 h-6 text-accent" />
               <h3 className="text-2xl font-serif font-bold text-warm-100 tracking-tight">Recent Synchronizations</h3>
            </div>
            <div className="relative group">
              <SearchIcon className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-warm-100/30 group-focus-within:text-accent transition-colors" />
              <input 
                type="text"
                placeholder="Locate a soul..."
                className="bg-warm-950/50 border border-warm-100/5 rounded-full pl-14 pr-8 py-3 text-sm text-warm-100 focus:outline-none focus:border-accent/30 w-72 transition-all placeholder:text-warm-100/20"
              />
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="text-[10px] uppercase text-warm-100/30 font-syne font-bold tracking-[0.3em] bg-warm-950/40">
                <tr>
                  <th className="px-10 py-6">Identity Node</th>
                  <th className="px-10 py-6">Permission</th>
                  <th className="px-10 py-6">Resonance</th>
                  <th className="px-10 py-6 text-right">Ops</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-warm-100/5">
                {[
                  { name: "Dr. Aris Thorne", email: "athor@nexus.io", role: "Admin", status: "Active" },
                  { name: "Marcus Vane", email: "mvane@heart.net", role: "Teacher", status: "Idle" },
                  { name: "Sarah Connor", email: "scon@future.com", role: "Student", status: "Active" },
                  { name: "Jack Reacher", email: "jack@unknown.org", role: "Student", status: "Faded" },
                ].map((u, i) => (
                  <tr key={i} className="text-sm text-warm-100/60 hover:bg-warm-100/[0.02] transition-colors group">
                    <td className="px-10 py-6">
                      <div className="flex items-center gap-5">
                        <div className="w-12 h-12 rounded-full bg-warm-950 border border-warm-100/5 flex items-center justify-center font-serif font-bold text-accent text-sm">
                           {u.name.substring(0, 1)}
                        </div>
                        <div>
                          <div className="font-serif font-bold text-warm-100 group-hover:text-accent transition-colors">{u.name}</div>
                          <div className="text-[10px] text-warm-100/30 font-syne font-bold uppercase tracking-tight">{u.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-10 py-6">
                       <span className={`px-4 py-1.5 rounded-full text-[9px] font-syne font-bold uppercase tracking-widest border ${
                         u.role === 'Admin' ? 'border-accent/20 bg-accent/5 text-accent' : 
                         u.role === 'Teacher' ? 'border-warm-100/20 bg-warm-100/5 text-warm-100/60' : 'border-warm-100/10 bg-warm-100/[0.02] text-warm-100/40'
                       }`}>
                         {u.role}
                       </span>
                    </td>
                    <td className="px-10 py-6">
                       <div className="flex items-center gap-3">
                         <div className={`w-2 h-2 rounded-full ${
                           u.status === 'Active' ? 'bg-accent animate-pulse' : 
                           u.status === 'Idle' ? 'bg-amber-400' : 'bg-rose-400'
                         }`} />
                         <span className="text-[10px] font-syne font-bold text-warm-100/30 uppercase">{u.status}</span>
                       </div>
                    </td>
                    <td className="px-10 py-6 text-right">
                      <button className="p-3 hover:bg-warm-950 rounded-full text-warm-100/20 hover:text-accent transition-all">
                        <MoreVertical className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="p-8 bg-warm-950/40 text-center">
            <button className="text-[10px] font-syne font-bold text-warm-100/30 hover:text-accent uppercase tracking-[0.4em] transition-all">
               Deep Ledger Access
            </button>
          </div>
        </div>

        {/* System Monitoring */}
        <div className="space-y-10">
          <div className="bg-warm-900/40 ink-border p-12 rounded-[56px] backdrop-blur-xl relative overflow-hidden shadow-2xl">
             <div className="absolute top-0 right-0 w-32 h-32 bg-accent/5 blur-[40px] rounded-full -mr-16 -mt-16" />
             <div className="flex items-center gap-4 mb-10">
                <AlertCircle className="w-7 h-7 text-accent" />
                <h3 className="text-2xl font-serif font-bold text-warm-100 tracking-tight">Nexus Alerts</h3>
             </div>
             <div className="space-y-8">
                {[
                  { title: "Cognitive Surge", detail: "Region US-East experiencing heavy flow", priority: "Luminous" },
                  { title: "Protocol Mismatch", detail: "Heartbeat bypass attempt neutralized", priority: "Critical" },
                ].map((a, i) => (
                  <div key={i} className={`p-8 bg-warm-950/60 border-l-2 rounded-3xl ${
                    a.priority === 'Critical' ? 'border-rose-400' : 'border-accent'
                  }`}>
                    <div className="flex justify-between items-start mb-2">
                       <span className="text-xs font-serif font-bold text-warm-100">{a.title}</span>
                       <span className="text-[8px] font-syne font-bold uppercase tracking-widest text-warm-100/30">{a.priority}</span>
                    </div>
                    <p className="text-[11px] text-warm-100/40 font-medium italic font-serif leading-relaxed">{a.detail}</p>
                  </div>
                ))}
             </div>
          </div>

          <div className="bg-warm-900/40 ink-border p-12 rounded-[56px] backdrop-blur-xl shadow-2xl">
             <h3 className="text-2xl font-serif font-bold text-warm-100 tracking-tight mb-10">Pulse Ops</h3>
             <div className="grid grid-cols-2 gap-5">
                {[
                  { label: "Reset Pulse", icon: Activity },
                  { label: "Safety Sync", icon: Shield },
                  { label: "Quiet Purge", icon: Trash2 },
                  { label: "Global Ping", icon: BarChart3 }
                ].map((op, i) => (
                  <button key={i} className="flex flex-col items-center justify-center p-8 bg-warm-950/50 rounded-[40px] border border-warm-100/5 hover:border-accent/30 group transition-all duration-500">
                     <op.icon className="w-7 h-7 text-warm-100/20 group-hover:text-accent mb-4 transition-colors duration-500" />
                     <span className="text-[9px] font-syne font-bold text-warm-100/30 group-hover:text-warm-100 uppercase tracking-widest transition-colors duration-500">{op.label}</span>
                  </button>
                ))}
             </div>
          </div>
        </div>
      </div>
    </div>
  );
}

