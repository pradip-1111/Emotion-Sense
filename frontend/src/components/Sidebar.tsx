"use client";

import { 
  LayoutDashboard, BookOpen, Users, Shield, 
  Settings, LogOut, Brain, ChevronRight 
} from "lucide-react";
import { motion } from "framer-motion";

interface SidebarProps {
  role: 'student' | 'teacher' | 'admin';
  user: any;
  activeView: string;
  onViewChange: (view: string) => void;
  onSignOut: () => void;
}

export default function Sidebar({ role, user, activeView, onViewChange, onSignOut }: SidebarProps) {
  const menuItems = {
    student: [
      { id: 'dashboard', label: 'My Journey', icon: LayoutDashboard },
      { id: 'courses', label: 'Explore', icon: BookOpen },
    ],
    teacher: [
      { id: 'dashboard', label: 'Insight Portal', icon: LayoutDashboard },
      { id: 'courses', label: 'Curriculum', icon: BookOpen },
      { id: 'students', label: 'Humanity', icon: Users },
    ],
    admin: [
      { id: 'dashboard', label: 'Nexus Health', icon: LayoutDashboard },
      { id: 'users', label: 'Souls', icon: Users },
      { id: 'security', label: 'Safety', icon: Shield },
    ]
  };

  const navItems = menuItems[role] || [];

  return (
    <div className="fixed left-6 top-6 bottom-6 w-72 flex flex-col z-40">
      <div className="flex-1 bg-warm-900/60 backdrop-blur-2xl rounded-[48px] border border-warm-100/10 flex flex-col shadow-3xl overflow-hidden noise-bg ink-border">
        {/* Brand */}
        <button 
          onClick={() => onViewChange('landing')}
          className="p-10 flex items-center gap-4 w-full text-left hover:opacity-80 transition-opacity group"
        >
          <div className="w-12 h-12 bg-accent rounded-full flex items-center justify-center shadow-xl shadow-accent/20 group-hover:scale-110 transition-transform duration-500">
            <Brain className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-syne font-bold tracking-tight text-warm-100 leading-tight">EmotionSense</h2>
            <span className="text-[10px] uppercase tracking-widest text-accent font-syne font-bold">{role} nexus</span>
          </div>
        </button>

        {/* Navigation */}
        <nav className="flex-1 px-6 space-y-3">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => onViewChange(item.id)}
              className={`w-full flex items-center justify-between p-5 rounded-[28px] transition-all duration-500 group ${
                activeView === item.id 
                ? 'bg-accent text-white shadow-xl shadow-accent/20' 
                : 'text-warm-100/40 hover:bg-warm-100/5 hover:text-warm-100'
              }`}
            >
              <div className="flex items-center gap-4">
                <item.icon className={`w-5 h-5 ${activeView === item.id ? '' : 'group-hover:text-accent'}`} />
                <span className="font-syne font-bold text-xs uppercase tracking-widest">{item.label}</span>
              </div>
              {activeView === item.id && <ChevronRight className="w-4 h-4" />}
            </button>
          ))}
        </nav>

        {/* User & Footer */}
        <div className="p-8 space-y-6">
          <div className="flex items-center gap-4 p-4 bg-warm-950/50 rounded-[32px] border border-warm-100/5">
            <div className="w-12 h-12 rounded-full bg-accent/10 flex items-center justify-center font-serif font-bold text-accent border border-accent/20">
              {user?.full_name?.substring(0, 2).toUpperCase() || 'ES'}
            </div>
            <div className="overflow-hidden">
              <p className="text-sm font-serif font-bold text-warm-100 truncate">{user?.full_name || 'User'}</p>
              <p className="text-[10px] text-warm-100/30 truncate uppercase font-syne font-bold tracking-tight">{user?.email || 'nexus@emotionsense.ai'}</p>
            </div>
          </div>

          <div className="space-y-2">
            <button 
              onClick={() => onViewChange('settings')}
              className={`w-full flex items-center gap-4 p-4 rounded-[24px] transition-all text-[11px] font-syne font-bold uppercase tracking-widest ${
                activeView === 'settings' 
                ? 'bg-accent/10 text-accent border border-accent/20' 
                : 'text-warm-100/40 hover:bg-warm-100/5 hover:text-warm-100'
              }`}
            >
              <Settings className="w-4 h-4" /> Settings
            </button>
            <button 
              onClick={onSignOut}
              className="w-full flex items-center gap-4 p-4 rounded-[24px] text-warm-100/30 hover:bg-rose-500/10 hover:text-rose-400 transition-all text-[11px] font-syne font-bold uppercase tracking-widest"
            >
              <LogOut className="w-4 h-4" /> Sign Out
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

