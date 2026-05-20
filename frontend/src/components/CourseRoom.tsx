"use client";

import React, { useState, useCallback, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import EmotionMonitor from './EmotionMonitor';
import { EmotionResult } from '@/lib/emotion-engine';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Play, Pause, SkipForward, SkipBack, 
  Volume2, Maximize, MessageSquare, 
  Lightbulb, Coffee, RefreshCw, X,
  Activity, AlertCircle, Sparkles, BookOpen, Heart
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { EmotionEngine } from '@/lib/emotion-engine';

const CourseRoom = ({ course, onComplete }: { course: any, onComplete: () => void }) => {
  const [currentEmotions, setCurrentEmotions] = useState<EmotionResult | null>(null);
  const [intervention, setIntervention] = useState<{
    id?: number;
    type: string;
    message: string;
    action: string;
  } | null>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [activeTab, setActiveTab] = useState('notes');
  const [syncStatus, setSyncStatus] = useState<string>('Aligning Spirit...');
  
  // Interactive Gamified & Tracking States
  const [showQuiz, setShowQuiz] = useState(false);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [answerSubmitted, setAnswerSubmitted] = useState(false);
  const [focusStreak, setFocusStreak] = useState(0);
  const [focusPoints, setFocusPoints] = useState(0);
  const [engagementHistory, setEngagementHistory] = useState<number[]>([]);
  
  const lastEmotionRef = useRef<string>('');
  const startTimeRef = useRef<number>(0);
  const currentEmotionsRef = useRef<EmotionResult | null>(null);
  const isSyncingRef = useRef(false);
  const userRef = useRef<any>(null);
  const emotionBufferRef = useRef<string[]>([]);
  const noFaceSinceRef = useRef<number | null>(null);
  const autoClosingRef = useRef(false);
  const lastInterventionAtRef = useRef<number>(0);
  const perStateCooldownRef = useRef<Record<string, number>>({});
  const stateRotationRef = useRef<Record<string, number>>({});
  const router = useRouter();

  const INTERVENTION_LIBRARY: Record<string, { type: string; message: string; action: string; id?: number }[]> = {
    "Uninterested": [
      { type: 'joke', message: "The soul needs a moment of levity: Why do programmers prefer dark mode? Because light attracts bugs. ✨", action: 'dismiss' },
      { type: 'joke', message: "A small spark for your focus: I would tell you a UDP joke, but you might not get it. 🌊", action: 'dismiss' },
      { type: 'break', message: "The flow is stalling. Step away for 30 seconds to breathe, then return with fresh eyes.", action: 'take_break' }
    ],
    "Needs Help": [
      { type: 'hint', message: "I sense a shadow of doubt. Would you like a gentle recap of our last discovery?", action: 'show_hint' },
      { type: 'hint', message: "Confusion is just the beginning of clarity. Try defining one unknown term, then mapping it to an example.", action: 'show_hint' },
      { type: 'quote', message: "Embrace the unknown. Confusion is the cocoon of understanding.", action: 'dismiss' }
    ],
    "Struggling": [
      { type: 'hint', message: "Great effort creates great depth. Try breaking this mountain into two smaller hills.", action: 'show_hint' },
      { type: 'quote', message: "You are forging a path through the difficult. This is where your true strength grows.", action: 'dismiss' },
      { type: 'break', message: "The mind is weary. Let us pause for 45 seconds to let the dust settle.", action: 'take_break' }
    ],
    "Blocked/Frustrated": [
      { type: 'break', message: "The path is obscured. A brief step back will reveal the way forward.", action: 'take_break' },
      { type: 'hint', message: "A new perspective: list what you know, what is hidden, and one small action.", action: 'show_hint' }
    ],
    "Disheartened": [
      { type: 'quote', message: "You are exactly where you need to be. Growth is never a straight line.", action: 'dismiss' },
      { type: 'quote', message: "One small step now will echo through your entire journey. Stay present.", action: 'dismiss' }
    ],
    "Happy & Engaged": [
      { type: 'mcq', message: "Your resonance is beautiful! Ready for a quick challenge to celebrate this clarity?", action: 'take_mcq' },
      { type: 'quote', message: "Your spirit is in harmony. Let's push one level deeper into the essence of this concept.", action: 'dismiss' }
    ],
    "Highly Focused": [
      { type: 'mcq', message: "Your concentration is radiant. Take a moment to test your wisdom while the light is bright.", action: 'take_mcq' },
      { type: 'quote', message: "Exceptional depth of thought. Keep this rhythm and embrace the next challenge.", action: 'dismiss' }
    ]
  };

  const INTERVENTION_RULES: Record<string, { threshold: number; minDurationSec: number; cooldownMs: number }> = {
    "Uninterested": { threshold: 0.38, minDurationSec: 7, cooldownMs: 20000 },
    "Needs Help": { threshold: 0.32, minDurationSec: 6, cooldownMs: 18000 },
    "Struggling": { threshold: 0.34, minDurationSec: 6, cooldownMs: 20000 },
    "Blocked/Frustrated": { threshold: 0.30, minDurationSec: 5, cooldownMs: 22000 },
    "Disheartened": { threshold: 0.9, minDurationSec: 12, cooldownMs: 35000 },
    "Happy & Engaged": { threshold: 0.35, minDurationSec: 5, cooldownMs: 18000 },
    "Highly Focused": { threshold: 0.5, minDurationSec: 5, cooldownMs: 18000 }
  };

  const AURA_COLORS: Record<string, { glow: string; border: string; text: string }> = {
    "Highly Focused": { 
      glow: "from-violet-500/25 via-purple-500/5 to-transparent", 
      border: "border-purple-500/30",
      text: "text-purple-600 font-bold"
    },
    "Happy & Engaged": { 
      glow: "from-amber-500/25 via-yellow-500/5 to-transparent", 
      border: "border-amber-500/30",
      text: "text-amber-600 font-bold"
    },
    "Uninterested": { 
      glow: "from-slate-500/15 via-slate-800/5 to-transparent", 
      border: "border-slate-500/20",
      text: "text-slate-600 font-bold"
    },
    "Needs Help": { 
      glow: "from-emerald-500/25 via-teal-500/5 to-transparent", 
      border: "border-emerald-500/30",
      text: "text-emerald-600 font-bold"
    },
    "Struggling": { 
      glow: "from-orange-500/25 via-red-500/5 to-transparent", 
      border: "border-orange-500/30",
      text: "text-orange-600 font-bold"
    },
    "Blocked/Frustrated": { 
      glow: "from-rose-500/25 via-red-500/5 to-transparent", 
      border: "border-rose-500/30",
      text: "text-rose-600 font-bold"
    },
    "Disheartened": { 
      glow: "from-blue-500/25 via-indigo-500/5 to-transparent", 
      border: "border-blue-500/30",
      text: "text-blue-600 font-bold"
    },
    "Neutral": { 
      glow: "from-accent/20 via-accent/5 to-transparent", 
      border: "border-accent/20",
      text: "text-accent font-bold"
    },
    "Listening...": { 
      glow: "from-accent/10 via-transparent to-transparent", 
      border: "border-warm-100/5",
      text: "text-accent/80 font-bold"
    }
  };

  const getStateScore = (state: string, emotions: EmotionResult) => {
    if (state === "Highly Focused") return emotions.engagement;
    if (state === "Happy & Engaged") return Math.max(emotions.happiness, emotions.engagement * 0.85);
    if (state === "Uninterested") return emotions.boredom;
    if (state === "Needs Help") return emotions.confusion;
    if (state === "Struggling") return emotions.frustration;
    if (state === "Blocked/Frustrated") return emotions.anger;
    if (state === "Disheartened") return emotions.sadness;
    return 0;
  };

  const pickIntervention = (state: string) => {
    const options = INTERVENTION_LIBRARY[state];
    if (!options || options.length === 0) return null;
    if (state === "Highly Focused" || state === "Happy & Engaged") {
      const mcq = options.find((o) => o.action === 'take_mcq');
      if (mcq) return mcq;
    }
    const idx = stateRotationRef.current[state] || 0;
    stateRotationRef.current[state] = (idx + 1) % options.length;
    return options[idx % options.length];
  };

  const triggerIntervention = useCallback((state: string, now: number) => {
    const selected = pickIntervention(state);
    if (!selected) return;
    setIntervention({ ...selected, id: Date.now() });
    startTimeRef.current = now;
    emotionBufferRef.current = [];
    lastInterventionAtRef.current = now;
    perStateCooldownRef.current[state] = now;
    if (userRef.current?.id) {
      supabase.from('interventions').insert({
        student_id: userRef.current.id,
        type: selected.type,
        message: selected.message
      }).then(res => {
        if (res.error) console.error("Persistence Error", res.error);
      });
    }
  }, []);

  const authInitializedRef = useRef(false);
  useEffect(() => {
    if (authInitializedRef.current) return;
    authInitializedRef.current = true;
    supabase.auth.getUser().then(({ data: { user } }) => {
      userRef.current = user;
    });
  }, []);

  const handleEmotionUpdate = useCallback(async (emotions: EmotionResult) => {
    setCurrentEmotions(emotions);
    currentEmotionsRef.current = emotions;

    // Track last 30 readings of engagement for sparkline chart
    setEngagementHistory(prev => {
      const next = [...prev, emotions.engagement];
      if (next.length > 30) next.shift();
      return next;
    });

    // Update Focus Streak
    const state = EmotionEngine.getPrimaryEmotion(emotions);
    if (state === "Highly Focused" || state === "Happy & Engaged") {
      setFocusStreak(prev => prev + 1);
    } else if (state === "Uninterested" || state === "Blocked/Frustrated" || state === "Struggling") {
      setFocusStreak(0);
    }
  }, []);

  useEffect(() => {
    if (!course?.id || !userRef.current?.id) return;
    const pingSession = async () => {
      if (!userRef.current || isSyncingRef.current || !currentEmotionsRef.current) return;
      isSyncingRef.current = true;
      try {
        await supabase.from('profiles').upsert({
          id: userRef.current.id,
          full_name: userRef.current.user_metadata?.full_name || userRef.current.email?.split('@')[0] || 'Learning Student'
        }, { onConflict: 'id' });
        const { error } = await supabase.from('live_sessions').upsert({
          student_id: userRef.current.id,
          course_id: course.id,
          primary_emotion: EmotionEngine.getPrimaryEmotion(currentEmotionsRef.current),
          engagement_score: currentEmotionsRef.current.engagement,
          last_ping: new Date().toISOString(),
          status: 'Online'
        }, { onConflict: 'student_id' });
        setSyncStatus(error ? 'Sync Rhythms Offset' : 'Soul Rhythms Aligned');
      } catch (err) {
        setSyncStatus('Pulse Lost');
      } finally {
        isSyncingRef.current = false;
      }
    };
    const interval = setInterval(pingSession, 10000);
    pingSession(); 
    return () => clearInterval(interval);
  }, [course?.id, userRef.current?.id]);

  useEffect(() => {
    if (!userRef.current?.id) return;
    const channel = supabase
      .channel('student_interventions')
      .on('postgres_changes', { 
        event: 'INSERT', 
        schema: 'public', 
        table: 'interventions',
        filter: `student_id=eq.${userRef.current.id}`
      }, (payload) => {
        setIntervention({
          type: payload.new.type,
          message: payload.new.message,
          action: 'dismiss'
        });
      })
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [userRef.current?.id]);

  useEffect(() => {
    if (!currentEmotions || intervention) return;
    const rawPrimary = EmotionEngine.getPrimaryEmotion(currentEmotions);
    emotionBufferRef.current.push(rawPrimary);
    if (emotionBufferRef.current.length > 60) emotionBufferRef.current.shift();
    const counts = emotionBufferRef.current.reduce((acc, val) => {
      acc[val] = (acc[val] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    const primary = Object.keys(counts).reduce((a, b) => counts[a] > counts[b] ? a : b);
    const now = Date.now();
    const trackedStates = ["Uninterested", "Needs Help", "Struggling", "Blocked/Frustrated", "Disheartened", "Happy & Engaged", "Highly Focused"];
    if (!trackedStates.includes(primary)) {
      lastEmotionRef.current = primary;
      startTimeRef.current = now;
      return;
    }
    if (lastEmotionRef.current !== primary) {
      lastEmotionRef.current = primary;
      startTimeRef.current = now;
      return;
    }
    const durationSec = (now - startTimeRef.current) / 1000;
    const rule = INTERVENTION_RULES[primary];
    const stateScore = getStateScore(primary, currentEmotions);
    const globalCooldownOk = now - lastInterventionAtRef.current >= 12000;
    const stateCooldownOk = now - (perStateCooldownRef.current[primary] || 0) >= (rule?.cooldownMs || 15000);
    const durationOk = durationSec >= (rule?.minDurationSec || 8);
    const scoreOk = stateScore >= (rule?.threshold || 0.32);
    if (!(globalCooldownOk && stateCooldownOk && durationOk && scoreOk)) return;
    triggerIntervention(primary, now);
  }, [currentEmotions, intervention, triggerIntervention]);

  useEffect(() => {
    if (!currentEmotions || intervention) return;
    const now = Date.now();
    if (now - lastInterventionAtRef.current < 10000) return;
    const fallbackCandidates = [
      { state: "Highly Focused", score: currentEmotions.engagement, min: 0.48 },
      { state: "Happy & Engaged", score: Math.max(currentEmotions.happiness, currentEmotions.engagement * 0.85), min: 0.4 },
      { state: "Uninterested", score: currentEmotions.boredom, min: 0.45 },
      { state: "Needs Help", score: currentEmotions.confusion, min: 0.42 },
      { state: "Struggling", score: currentEmotions.frustration, min: 0.42 }
    ];
    const best = fallbackCandidates.filter((c) => c.score >= c.min).sort((a, b) => b.score - a.score)[0];
    if (!best || now - (perStateCooldownRef.current[best.state] || 0) < 15000) return;
    triggerIntervention(best.state, now);
  }, [currentEmotions, intervention, triggerIntervention]);

  const handleCompleteSession = useCallback(async () => {
    if (userRef.current) {
      try {
        await supabase.from('live_sessions').delete().eq('student_id', userRef.current.id);
        onComplete();
      } catch (err) {
        onComplete();
      }
    } else {
      onComplete();
    }
  }, [onComplete]);

  const handleFacePresenceChange = useCallback((detected: boolean) => {
    if (detected) noFaceSinceRef.current = null;
    else if (!noFaceSinceRef.current) noFaceSinceRef.current = Date.now();
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      if (autoClosingRef.current || !noFaceSinceRef.current) return;
      const noFaceDurationMs = Date.now() - noFaceSinceRef.current;
      if (noFaceDurationMs >= 5000) {
        autoClosingRef.current = true;
        alert('We have lost connection to your presence. The study room is closing.');
        handleCompleteSession();
      }
    }, 500);
    return () => clearInterval(timer);
  }, [handleCompleteSession]);

  const openResource = (url?: string | null) => {
    if (!url) {
      alert('The path to this resource is currently being crafted.');
      return;
    }
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const resourceLinks = [
    { label: 'Essence Notes PDF', url: course?.chapter_notes_url || `https://www.google.com/search?q=${encodeURIComponent(`${course?.title || 'learning'} essence notes`)}` },
    { label: 'Practice Journeys', url: course?.practice_set_url || `https://www.google.com/search?q=${encodeURIComponent(`${course?.title || 'learning'} practice questions`)}` },
    { label: 'Anchor Sheet', url: course?.formula_sheet_url || `https://www.google.com/search?q=${encodeURIComponent(`${course?.title || 'learning'} reference sheet`)}` }
  ];

  const primaryEmotion = currentEmotions ? EmotionEngine.getPrimaryEmotion(currentEmotions) : 'Listening...';
  const confidencePct = currentEmotions ? Math.round(Math.max(...Object.values(currentEmotions).filter((v) => typeof v === 'number')) * 100) : 0;
  
  const metricCards = currentEmotions ? [
    { label: 'Engagement', value: currentEmotions.engagement },
    { label: 'Confusion', value: currentEmotions.confusion },
    { label: 'Frustration', value: currentEmotions.frustration },
    { label: 'Harmony', value: currentEmotions.happiness }
  ] : [];

  const dynamicInsight: Record<string, string> = {
    "Highly Focused": "Your mind is a steady river. This depth is perfect for challenging insights.",
    "Happy & Engaged": "Radiant harmony detected. Your spirit is open to new wisdom.",
    "Needs Help": "A momentary ripple in understanding. A gentle recap will bring clarity.",
    "Uninterested": "The drift of attention is natural. A small spark can reignite the flame.",
    "Struggling": "Noble effort detected. Let's break this complex path into simple steps.",
    "Blocked/Frustrated": "The path feels narrow. A breath and a hint will widen the horizon.",
    "Disheartened": "Softness in resolve detected. Remember, every master was once a beginner."
  };

  return (
    <div className="flex flex-col gap-6 p-6 w-full h-auto noise-bg">
      {/* Full-width Video Container */}
      <div className="w-full relative aspect-video max-h-[600px] bg-warm-950 rounded-[56px] overflow-hidden group shadow-3xl ink-border backdrop-blur-xl shrink-0">
          {course?.video_url ? (
            <div className="w-full h-full relative">
              {course.video_url.includes('youtube.com') || course.video_url.includes('youtu.be') ? (
                <iframe 
                  src={`https://www.youtube.com/embed/${course.video_url.split('v=')[1] || course.video_url.split('/').pop()}`}
                  className="w-full h-full border-0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <video src={course.video_url} controls className="w-full h-full object-cover" />
              )}
            </div>
          ) : (
            <div className="absolute inset-0 flex items-center justify-center">
               <div className="text-center space-y-6">
                  <motion.div 
                    animate={{ scale: [1, 1.1, 1] }}
                    transition={{ duration: 4, repeat: Infinity }}
                    className="w-24 h-24 bg-accent/10 rounded-full flex items-center justify-center mx-auto border border-accent/20"
                  >
                    <BookOpen className="w-10 h-10 text-accent opacity-50" />
                  </motion.div>
                  <p className="text-warm-100/30 font-serif font-bold italic text-lg tracking-tight">{course?.title || 'Readying the Room'}</p>
               </div>
            </div>
          )}
          
          <div className="absolute bottom-0 left-0 right-0 p-8 bg-gradient-to-t from-warm-950/90 via-warm-950/40 to-transparent translate-y-full group-hover:translate-y-0 transition-all duration-700 backdrop-blur-md">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-6">
                <button onClick={() => setIsPlaying(!isPlaying)} className="p-4 bg-accent rounded-full hover:scale-110 transition-all text-white shadow-xl">
                  {isPlaying ? <Pause className="w-6 h-6 fill-current" /> : <Play className="w-6 h-6 fill-current" />}
                </button>
                <div className="w-64 md:w-96 h-1.5 bg-warm-100/10 rounded-full overflow-hidden">
                  <motion.div 
                    animate={{ width: isPlaying ? '100%' : '30%' }}
                    transition={{ duration: 600, ease: "linear" }}
                    className="h-full bg-accent" 
                  />
                </div>
              </div>
              <div className="flex items-center gap-6 text-warm-100/50">
                <Volume2 className="w-5 h-5 hover:text-accent cursor-pointer transition-colors" />
                <Maximize className="w-5 h-5 hover:text-accent cursor-pointer transition-colors" />
              </div>
            </div>
          </div>


        </div>

      {/* Bottom section: Resources & Mirror side-by-side */}
      <div className="flex flex-col lg:flex-row gap-6">
        
        {/* Dynamic Study Resources */}
        <div className="flex-1 bg-warm-900/40 ink-border rounded-[48px] p-6 flex flex-col gap-4 backdrop-blur-xl">
          <div className="flex gap-10 border-b border-warm-100/5 pb-4 overflow-x-auto custom-scrollbar">
            {['notes', 'transcript', 'resources'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`pb-4 text-[10px] font-syne font-bold uppercase tracking-[0.4em] transition-all relative ${
                  activeTab === tab ? 'text-accent' : 'text-warm-100/30 hover:text-warm-100/60'
                }`}
              >
                {tab}
                {activeTab === tab && <motion.div layoutId="tab-underline" className="absolute bottom-0 left-0 right-0 h-0.5 bg-accent rounded-full" />}
              </button>
            ))}
          </div>
          <div className="text-warm-100/70">
            {activeTab === 'notes' && (
              <div className="space-y-6">
                <p className="text-xl font-serif italic leading-relaxed text-warm-100/80">
                  Quantum mechanics describes nature at atomic and subatomic scales, where particles behave as probabilities rather than fixed objects.
                </p>
                <div className="bg-accent/5 border border-accent/10 p-6 rounded-[32px] flex items-start gap-4">
                  <div className="mt-1"><Lightbulb className="w-5 h-5 text-accent" /></div>
                  <p className="text-warm-100/60 font-serif text-lg leading-relaxed italic">
                    The wave function describes the full physical state of a quantum system.
                  </p>
                </div>
              </div>
            )}
            {activeTab === 'transcript' && (
              <div className="space-y-4 text-lg font-serif italic text-warm-100/50 leading-relaxed">
                <p><span className="text-accent font-syne font-bold not-italic mr-4 text-[10px] uppercase tracking-widest">Mentor:</span> We now move from classical certainty to quantum probability...</p>
                <p><span className="text-accent font-syne font-bold not-italic mr-4 text-[10px] uppercase tracking-widest">Mentor:</span> The wave function is the canvas of existence at this scale.</p>
              </div>
            )}
            {activeTab === 'resources' && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {resourceLinks.map((resource) => (
                  <button
                    key={resource.label}
                    onClick={() => openResource(resource.url)}
                    className="p-6 rounded-[32px] bg-warm-950/40 border border-warm-100/5 hover:border-accent/30 transition-all text-left group"
                  >
                    <p className="text-[10px] font-syne font-bold text-accent uppercase tracking-widest mb-3">Material</p>
                    <p className="text-warm-100 font-serif font-bold italic group-hover:text-accent transition-colors">{resource.label}</p>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Side Mirror & Insights */}
        <div className="w-full lg:w-[400px] flex flex-col gap-6 shrink-0 h-fit">
          <div className="h-[250px] min-h-[250px] rounded-[56px] overflow-hidden ink-border bg-warm-950 shadow-3xl relative shrink-0">
             <EmotionMonitor
               onEmotionUpdate={handleEmotionUpdate}
               onFacePresenceChange={handleFacePresenceChange}
               showOverlay={false}
             />
          </div>

          {/* Dynamic Biofeedback shifting Aura Container */}
          <div className={`bg-warm-900/40 ink-border rounded-[56px] p-6 lg:p-8 flex flex-col gap-6 backdrop-blur-xl shadow-2xl relative transition-all duration-1000 ${
            AURA_COLORS[primaryEmotion]?.border || 'border-warm-100/5'
          }`}>
            {/* Shifting Aura Background Glow */}
            <div className={`absolute inset-0 bg-gradient-to-b ${
              AURA_COLORS[primaryEmotion]?.glow || 'from-accent/20 to-transparent'
            } opacity-70 transition-all duration-1000 -z-10`} />

            <div className="absolute top-0 right-0 p-8 opacity-5">
               <Heart className="w-40 h-40 text-accent" />
            </div>
            
            <div className="flex items-center justify-between relative z-10">
              <div className="space-y-1">
                <h3 className="font-serif font-bold text-2xl text-warm-100 tracking-tight italic">Inner Resonance</h3>
                <p className="text-accent font-syne font-bold text-[9px] uppercase tracking-[0.4em]">{syncStatus}</p>
              </div>
              
              {/* Gamification Stats */}
              <div className="flex flex-col items-end gap-1.5">
                {focusStreak > 0 && (
                  <motion.div 
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="flex items-center gap-1 px-3 py-1 bg-amber-500/10 border border-amber-500/30 text-amber-400 rounded-full text-[9px] font-syne font-bold uppercase tracking-wider"
                  >
                    <Sparkles className="w-2.5 h-2.5 fill-current animate-pulse" /> {focusStreak}s Focus
                  </motion.div>
                )}
                {focusPoints > 0 && (
                  <motion.div 
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="flex items-center gap-1 px-3 py-1 bg-accent/15 border border-accent/30 text-accent rounded-full text-[9px] font-syne font-bold uppercase tracking-wider"
                  >
                    {focusPoints} Quest Points
                  </motion.div>
                )}
              </div>
            </div>

            <div className="space-y-10 relative z-10">
              <div className="space-y-4">
                <div className="flex justify-between items-end">
                  <p className="text-[10px] font-syne font-bold text-warm-100/30 uppercase tracking-[0.3em]">Cognitive Presence</p>
                  <span className="text-warm-100 font-serif font-bold italic text-2xl">
                    {currentEmotions ? Math.round(currentEmotions.engagement * 100) + '%' : '--'}
                  </span>
                </div>
                <div className="w-full h-2 bg-warm-950 rounded-full overflow-hidden border border-warm-100/5">
                   <motion.div 
                     initial={{ width: 0 }}
                     animate={{ width: `${(currentEmotions?.engagement || 0) * 100}%` }}
                     className="h-full bg-accent rounded-full shadow-[0_0_15px_rgba(230,126,95,0.4)]"
                   />
                </div>
              </div>

              {/* Shifting Aura Dashboard */}
              <div className="p-8 bg-warm-950/40 rounded-[40px] border border-warm-100/5 shadow-inner">
                <div className="flex items-end justify-between gap-6">
                  <div className="space-y-2">
                    <p className="text-[9px] uppercase text-accent font-syne font-bold tracking-widest">Aura</p>
                    <p className={`text-2xl font-serif font-bold italic tracking-tight transition-colors duration-1000 ${AURA_COLORS[primaryEmotion]?.text || 'text-warm-100'}`}>{primaryEmotion}</p>
                  </div>
                  <div className="text-right space-y-2">
                    <p className="text-[9px] uppercase text-warm-100/20 font-syne font-bold tracking-widest">Resonance</p>
                    <p className="text-2xl font-serif font-bold text-accent italic">{confidencePct}%</p>
                  </div>
                </div>
              </div>

              {/* Sparkline Trend Chart (Historical Focus) */}
              <div className="p-6 bg-warm-950/40 rounded-[40px] border border-warm-100/5 shadow-inner space-y-3">
                <div className="flex justify-between items-center text-[9px] font-syne font-bold uppercase tracking-widest text-warm-100/30">
                  <span>Engagement Rhythm</span>
                  <span className="text-accent animate-pulse font-syne">Live Flow</span>
                </div>
                <div className="w-full h-16 flex items-end gap-1 px-1">
                  {engagementHistory.length === 0 ? (
                    <div className="w-full h-full flex items-center justify-center text-[10px] font-syne uppercase tracking-wider text-warm-100/10">
                      Awaiting rhythm data...
                    </div>
                  ) : (
                    engagementHistory.map((val, idx) => (
                      <motion.div
                        key={idx}
                        initial={{ height: 0 }}
                        animate={{ height: `${val * 100}%` }}
                        transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                        className={`flex-1 rounded-t-sm transition-all duration-300 ${
                          val > 0.6 
                            ? 'bg-accent' 
                            : val > 0.3 
                            ? 'bg-accent/60' 
                            : 'bg-accent/20'
                        }`}
                        style={{ minWidth: '4px' }}
                      />
                    ))
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-6">
                {metricCards.map((metric) => (
                  <div key={metric.label} className="p-6 bg-warm-950/30 border border-warm-100/5 rounded-[32px] space-y-4">
                    <div className="flex items-center justify-between">
                      <p className="text-[9px] uppercase text-warm-100/30 font-syne font-bold tracking-widest">{metric.label}</p>
                      <p className="text-xs font-serif font-bold text-warm-100/80">{Math.round(metric.value * 100)}%</p>
                    </div>
                    <div className="w-full h-1 bg-warm-100/5 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${metric.value * 100}%` }}
                        className="h-full bg-accent/40"
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="p-8 bg-accent/5 rounded-[40px] border border-accent/10 space-y-4">
                <p className="text-[10px] font-syne font-bold text-accent uppercase tracking-widest">Nurturer Insights</p>
                <div className="flex items-start gap-4">
                   <Sparkles className="w-5 h-5 text-accent shrink-0 mt-1" />
                   <p className="text-warm-100/70 font-serif italic text-lg leading-relaxed">
                     {`"${dynamicInsight[primaryEmotion] || 'Waiting for your essence to settle...'}"`}
                   </p>
                </div>
              </div>
            </div>

            <button 
              onClick={handleCompleteSession}
              className="w-full py-6 bg-warm-950 hover:bg-warm-800 border border-warm-100/5 rounded-full text-[10px] font-syne font-bold uppercase tracking-[0.4em] flex items-center justify-center gap-4 transition-all text-warm-100/40 hover:text-warm-100 shadow-xl active:scale-95 group"
            >
              Complete Journey <RefreshCw className="w-4 h-4 group-hover:rotate-180 transition-transform duration-700" />
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {intervention && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-warm-950/80 backdrop-blur-xl p-6 md:p-12">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 30 }}
              className="w-full max-w-2xl bg-warm-900/95 ink-border p-12 md:p-16 rounded-[48px] shadow-3xl relative noise-bg overflow-y-auto"
            >
              <div className="absolute -top-10 -right-10 opacity-5">
                <Sparkles className="w-40 h-40 text-accent" />
              </div>
              
              <div className="flex flex-col gap-8 relative z-10">
                <div className="w-16 h-16 rounded-3xl flex items-center justify-center shrink-0 bg-accent/10 border border-accent/20">
                  {intervention.type === 'hint' ? <Lightbulb className="w-8 h-8 text-accent" /> : 
                   intervention.type === 'joke' ? <RefreshCw className="w-8 h-8 text-accent" /> :
                   intervention.type === 'mcq' ? <MessageSquare className="w-8 h-8 text-accent" /> :
                   intervention.type === 'quote' ? <Sparkles className="w-8 h-8 text-accent" /> : <Coffee className="w-8 h-8 text-accent" />}
                </div>
                
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                     <span className="text-[10px] font-syne font-bold uppercase tracking-[0.4em] text-accent">Nurturer Pulse</span>
                     <div className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse shadow-[0_0_10px_rgba(230,126,95,0.6)]" />
                  </div>
                  <h3 className="text-3xl font-serif font-bold text-warm-100 leading-tight italic">
                    {intervention.type === 'joke' ? 'A Moment of Levity' : 
                     intervention.type === 'quote' ? 'Guiding Wisdom' : 
                     intervention.type === 'mcq' ? 'Challenge of Spirit' :
                     intervention.type === 'break' ? 'Time for Stillness' : 'Gentle Nudge'}
                  </h3>
                  <p className="text-warm-100/60 text-lg leading-relaxed font-serif italic">"{intervention.message}"</p>
                </div>

                <div className="flex gap-4 pt-4">
                  {intervention.action !== 'dismiss' && (
                    <button 
                      onClick={() => {
                        if (intervention.action === 'take_mcq') setShowQuiz(true);
                        setIntervention(null);
                      }}
                      className="flex-1 py-5 bg-accent text-warm-950 rounded-full text-[10px] font-syne font-bold uppercase tracking-[0.3em] shadow-xl hover:scale-105 transition-all"
                    >
                      {intervention.action === 'show_hint' ? 'Receive Insight' : intervention.action === 'take_mcq' ? 'Take Quest' : 'Begin Stillness'}
                    </button>
                  )}
                  <button 
                    onClick={() => setIntervention(null)}
                    className="px-10 py-5 bg-warm-950/50 border border-warm-100/5 text-warm-100/40 rounded-full text-[10px] font-syne font-bold uppercase tracking-[0.3em] hover:text-warm-100 transition-all"
                  >
                    {intervention.action === 'dismiss' ? 'Gratitude' : 'Later'}
                  </button>
                </div>
              </div>
              <button onClick={() => setIntervention(null)} className="absolute top-8 right-8 text-warm-100/20 hover:text-accent transition-all p-2">
                <X className="w-6 h-6" />
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showQuiz && (
          <div className="fixed inset-0 z-[101] flex items-center justify-center bg-warm-950/90 backdrop-blur-2xl p-6 md:p-12">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 30 }}
              className="w-full max-w-3xl bg-warm-900/95 ink-border p-12 md:p-16 rounded-[48px] shadow-3xl noise-bg max-h-[90vh] overflow-y-auto"
            >
              <div className="flex justify-between items-center mb-10">
                <div className="space-y-1">
                   <span className="px-4 py-1 bg-accent/10 text-accent text-[9px] font-syne font-bold uppercase tracking-[0.3em] border border-accent/20">Discovery Quest</span>
                   <h4 className="text-warm-100/30 text-xs font-serif italic">Refining your wisdom</h4>
                </div>
                <button onClick={() => setShowQuiz(false)} className="p-3 bg-warm-950 rounded-full border border-warm-100/5 text-warm-100/20 hover:text-accent transition-all">
                  <X className="w-6 h-6" />
                </button>
              </div>
              
              <div className="space-y-10">
                <h2 className="text-3xl font-serif font-bold text-warm-100 leading-tight italic">
                  What is the primary advantage of using a Hash Table over an Array?
                </h2>
                
                <div className="grid gap-4">
                  {["O(1) average time complexity for lookups", "Requires strictly less memory space", "Maintains elements in a sorted order organically", "Does not suffer from memory leaks"].map((opt, i) => {
                    const isCorrect = i === 0;
                    const isSelected = selectedAnswer === i;
                    let btnStyle = "border-warm-100/5 bg-warm-950/40 hover:bg-accent/5 hover:border-accent/30 text-warm-100/80 hover:text-warm-100";
                    if (answerSubmitted) {
                      if (isCorrect) {
                        btnStyle = "border-emerald-500 bg-emerald-500/10 text-emerald-400";
                      } else if (isSelected) {
                        btnStyle = "border-rose-500 bg-rose-500/10 text-rose-400";
                      } else {
                        btnStyle = "border-warm-100/5 bg-warm-950/40 opacity-40 text-warm-100/40";
                      }
                    }

                    return (
                      <button 
                        key={i} 
                        disabled={answerSubmitted}
                        onClick={() => {
                          setSelectedAnswer(i);
                          setAnswerSubmitted(true);
                          if (isCorrect) {
                            setFocusPoints(prev => prev + 10);
                          }
                          setTimeout(() => {
                            setShowQuiz(false);
                            setSelectedAnswer(null);
                            setAnswerSubmitted(false);
                          }, 2200);
                        }} 
                        className={`w-full text-left p-6 rounded-[32px] border transition-all group flex items-start gap-5 ${btnStyle}`}
                      >
                        <span className={`w-8 h-8 shrink-0 rounded-full bg-warm-950 border border-warm-100/10 text-[10px] font-syne font-bold flex items-center justify-center transition-all mt-1 ${
                          answerSubmitted && isCorrect 
                            ? 'bg-emerald-500 text-warm-950 border-emerald-500' 
                            : 'text-accent group-hover:bg-accent group-hover:text-warm-950'
                        }`}>{['A', 'B', 'C', 'D'][i]}</span>
                        <div className="flex-1">
                          <span className="text-xl font-serif leading-tight">{opt}</span>
                          {answerSubmitted && isSelected && (
                            <p className={`text-xs font-syne font-bold uppercase mt-2 ${isCorrect ? 'text-emerald-400' : 'text-rose-400'}`}>
                              {isCorrect ? "✓ Resonance Aligned! +10 Focus Points" : "✗ Discordant Resonance"}
                            </p>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default CourseRoom;
