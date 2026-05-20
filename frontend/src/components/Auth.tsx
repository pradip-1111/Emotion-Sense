"use client";

import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Mail, Lock, User, Shield, GraduationCap, School, ArrowLeft } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Auth() {
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState<'student' | 'teacher' | 'admin'>('student');
  const [isLogin, setIsLogin] = useState(true);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    try {
      if (isLogin) {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      } else {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              full_name: fullName,
              role: role,
            },
          },
        });
        if (error) throw error;
        setMessage({ type: 'success', text: 'An invitation has been sent to your soul (and email). Check it!' });
      }
    } catch (error: any) {
      setMessage({ type: 'error', text: error.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-warm-950 relative overflow-hidden noise-bg">
      {/* Background Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 -z-10 w-[600px] h-[600px] bg-accent/5 blur-[120px] rounded-full animate-organic-float" />
      
      <motion.div 
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-lg glass-morphism p-10 md:p-14 space-y-12 relative z-10 rounded-[64px] ink-border"
      >
        <div className="text-center space-y-4">
          <h2 className="text-4xl md:text-5xl font-serif font-bold tracking-tight text-warm-100">
            {isLogin ? 'Welcome Home' : 'Begin the Nexus'}
          </h2>
          <p className="text-warm-100/50 font-medium italic font-serif">
            {isLogin ? 'Step into your personalized learning journey' : 'Join a world where intelligence meets empathy'}
          </p>
        </div>

        <form onSubmit={handleAuth} className="space-y-10">
          <div className="space-y-6">
            <div className="flex items-center gap-3 text-[10px] font-syne font-bold text-accent uppercase tracking-[0.3em] pl-2">
               <Shield className="w-3 h-3" /> Select Your Path
            </div>
            <div className="grid grid-cols-3 gap-4">
              {(['student', 'teacher', 'admin'] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRole(r)}
                  className={`flex flex-col items-center justify-center p-5 rounded-[32px] border transition-all duration-500 ${
                    role === r 
                    ? 'border-accent bg-accent/10 text-accent shadow-[0_10px_30px_-10px_rgba(230,126,95,0.3)]' 
                    : 'border-warm-100/5 bg-warm-900/40 text-warm-100/40 hover:border-warm-100/10'
                  }`}
                >
                  {r === 'student' && <GraduationCap className="w-6 h-6 mb-2" />}
                  {r === 'teacher' && <School className="w-6 h-6 mb-2" />}
                  {r === 'admin' && <Shield className="w-6 h-6 mb-2" />}
                  <span className="text-[10px] font-syne font-bold uppercase tracking-widest">{r}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-5">
            <AnimatePresence mode="wait">
              {!isLogin && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="relative group"
                >
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 text-warm-100/30 w-5 h-5 group-focus-within:text-accent transition-colors" />
                  <input
                    type="text"
                    placeholder="Your Full Name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required={!isLogin}
                    className="w-full bg-warm-900/50 border border-warm-100/5 rounded-2xl px-12 py-4 text-warm-100 focus:outline-none focus:border-accent/50 transition-all font-medium placeholder:text-warm-100/20"
                  />
                </motion.div>
              )}
            </AnimatePresence>

            <div className="relative group">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-warm-100/30 w-5 h-5 group-focus-within:text-accent transition-colors" />
              <input
                type="email"
                placeholder="Email Address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full bg-warm-900/50 border border-warm-100/5 rounded-2xl px-12 py-4 text-warm-100 focus:outline-none focus:border-accent/50 transition-all font-medium placeholder:text-warm-100/20"
              />
            </div>
            <div className="relative group">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-warm-100/30 w-5 h-5 group-focus-within:text-accent transition-colors" />
              <input
                type="password"
                placeholder="Secure Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full bg-warm-900/50 border border-warm-100/5 rounded-2xl px-12 py-4 text-warm-100 focus:outline-none focus:border-accent/50 transition-all font-medium placeholder:text-warm-100/20"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-5 bg-accent hover:scale-[1.02] active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed text-warm-950 rounded-[32px] font-syne font-bold uppercase tracking-[0.2em] text-xs transition-all shadow-[0_20px_40px_-10px_rgba(230,126,95,0.3)]"
          >
            {loading ? 'Entering...' : isLogin ? `Sign In as ${role}` : `Join as ${role}`}
          </button>
        </form>

        {message && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className={`p-6 rounded-[32px] text-sm font-medium ${message.type === 'success' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'}`}
          >
            {message.text}
          </motion.div>
        )}

        <div className="text-center pt-4">
          <button
            onClick={() => setIsLogin(!isLogin)}
            className="text-warm-100/40 hover:text-accent text-sm font-medium transition-colors font-syne uppercase tracking-widest"
          >
            {isLogin ? "New to the nexus? Register" : 'Returning home? Sign In'}
          </button>
        </div>
      </motion.div>
    </div>
  );
}

