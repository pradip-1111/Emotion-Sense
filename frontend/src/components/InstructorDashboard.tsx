"use client";

import React, { useState, useEffect, useRef } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  AreaChart, Area, Cell
} from 'recharts';
import { 
  Users, TrendingUp, AlertTriangle, CheckCircle, 
  Plus, BookOpen, Trash2, ExternalLink, X, AlertCircle, Activity, Sparkles, Heart
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from '@/lib/supabase';

const getSeededData = (id: string) => {
  const seed = (id || '').split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const data = [];
  for (let i = 0; i < 6; i++) {
    const val = (Math.sin(seed + i) * 25 + 65 + (i * 3));
    data.push({
      time: `T-${10 - i * 2}`,
      engagement: Math.min(100, Math.max(20, val)),
      confusion: Math.min(40, Math.max(5, 100 - val - 5))
    });
  }
  return data;
};

const SENTIMENT_DATA = [
  { name: 'Focused', value: 85, color: '#e67e5f' },
  { name: 'Confused', value: 12, color: '#d97706' },
  { name: 'Bored', value: 3, color: '#454039' },
];

const getErrorMessage = (error: any) => {
  if (!error) return 'Unknown error';
  if (typeof error === 'string') return error;
  if (typeof error.message === 'string' && error.message.trim()) return error.message;
  return 'Unknown error';
};

const InstructorDashboard = () => {
  const [courses, setCourses] = useState<any[]>([]);
  const [realLearners, setRealLearners] = useState<any[]>([]);
  const [courseEvents, setCourseEvents] = useState<any[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newCourse, setNewCourse] = useState({ title: '', description: '', category: 'AI', thumbnail_url: '', video_url: '' });
  const [loading, setLoading] = useState(true);
  const [selectedCourse, setSelectedCourse] = useState<any>(null);
  const [selectedStudent, setSelectedStudent] = useState<any>(null);
  const [dbError, setDbError] = useState<string | null>(null);
  const [isGlobalMode, setIsGlobalMode] = useState(true);
  const userRef = useRef<any>(null);
  const initializedRef = useRef(false);

  useEffect(() => {
    if (initializedRef.current) return;
    initializedRef.current = true;

    const init = async () => {
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError) return;
      
      userRef.current = user;
      if (user) {
        fetchCourses(user.id);
        fetchRealLearners(user.id);
      }
    };
    init();

    const interval = setInterval(() => {
      if (userRef.current) fetchRealLearners(userRef.current.id);
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const fetchRealLearners = async (userId: string) => {
    if (!userId) return;
    const { data: instructorCourses } = await supabase
      .from('courses')
      .select('id')
      .eq('instructor_id', userId);
    
    const courseIds = (instructorCourses || []).map(c => c.id);
    
    let query = supabase.from('live_sessions').select('*');
    if (!isGlobalMode && courseIds.length > 0) {
      query = query.in('course_id', courseIds);
    }

    const { data: sessions, error: sessionError } = await query;
    if (sessionError) {
      setDbError(sessionError.message);
      return;
    }
    setDbError(null);

    if (sessions && sessions.length > 0) {
      const studentIds = sessions.map(s => s.student_id).filter(Boolean);
      const { data: profs } = await supabase.from('profiles').select('id, full_name').in('id', studentIds);
      const profileMap = (profs || []).reduce((acc: any, p: any) => {
        acc[p.id] = p;
        return acc;
      }, {});

      const formatted = sessions.map((item: any) => ({
        id: item.student_id,
        name: profileMap[item.student_id]?.full_name || `Student ${String(item.student_id || '').slice(0, 8)}`,
        status: item.primary_emotion || 'Online',
        risk: item.engagement_score < 0.4 ? 'Critical' : 'Minimum',
        score: item.engagement_score > 0.7 ? 'Exceptional' : 'Normal',
        course_id: item.course_id
      }));
      setRealLearners(formatted);
    } else {
      setRealLearners([]);
    }
  };

  const fetchCourses = async (userId: string) => {
    const { data } = await supabase
      .from('courses')
      .select('*')
      .eq('instructor_id', userId)
      .order('created_at', { ascending: false });
    
    if (data) setCourses(data);
    setLoading(false);
  };

  const fetchCourseEvents = async (courseId: string) => {
    const { data: events } = await supabase
      .from('interventions')
      .select(`id, type, message, created_at, profiles!interventions_student_id_fkey(full_name)`)
      .order('created_at', { ascending: false })
      .limit(20);
      
    if (events) {
      setCourseEvents(events.map((ev: any) => ({
        time: new Date(ev.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}),
        user: ev.profiles?.full_name || 'Student',
        event: ev.message,
        type: ev.type === 'nudge' ? 'success' : 'info'
      })));
    }
  };

  const getCourseSentiment = (courseId: string) => {
    const courseLearners = realLearners.filter(l => l.course_id === courseId);
    if (courseLearners.length === 0) return SENTIMENT_DATA;
    
    let focused = 0, confused = 0, bored = 0;
    courseLearners.forEach(l => {
       if (['Focused', 'Optimizing', 'Active', 'Online'].includes(l.status)) focused++;
       else if (['Confusion', 'Struggling'].includes(l.status)) confused++;
       else bored++;
    });

    return [
      { name: 'Focused', value: (focused / courseLearners.length) * 100, color: '#e67e5f' },
      { name: 'Confused', value: (confused / courseLearners.length) * 100, color: '#d97706' },
      { name: 'Bored', value: (bored / courseLearners.length) * 100, color: '#454039' },
    ];
  };

  const handleSelectCourse = (course: any) => {
    setSelectedCourse(course);
    if (course) fetchCourseEvents(course.id);
  };

  const handleAddCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    if (!userRef.current) return;

    const { error } = await supabase.from('courses').insert([
      { ...newCourse, instructor_id: userRef.current.id }
    ]);

    if (!error) {
      setShowAddModal(false);
      setNewCourse({ title: '', description: '', category: 'AI', thumbnail_url: '', video_url: '' });
      fetchCourses(userRef.current.id);
    }
    setLoading(false);
  };

  const handleSendNudge = async () => {
    if (!selectedStudent || !userRef.current) return;
    const { error } = await supabase.from('interventions').insert({
      student_id: selectedStudent.id,
      instructor_id: userRef.current.id,
      type: 'nudge',
      message: "Your focus is radiant! Keep following this thread of thought. 🚀"
    });
    if (!error) alert("Nudge sent to " + selectedStudent.name);
  };

  const stats = [
    { label: 'Souls Connected', val: realLearners.length.toString(), icon: Users, trend: 'Resonant' },
    { label: 'Avg Resonance', val: 'Optimal', icon: TrendingUp, trend: 'Flowing' },
    { label: 'Active Nexuses', val: courses.length.toString(), icon: BookOpen, trend: 'Luminous' },
    { label: 'Risk Vibrations', val: 'Minimal', icon: AlertTriangle, trend: 'Serene' },
  ];

  return (
    <div className="p-10 space-y-12 min-h-screen noise-bg">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
        <div className="space-y-4">
           <div className="flex items-center gap-3 text-accent font-syne font-bold uppercase text-[10px] tracking-[0.4em]">
            <span className="w-10 h-[1px] bg-accent/30" /> Mentor Nexus
            {realLearners.length > 0 && (
              <span className="ml-4 px-3 py-1 bg-accent/10 text-accent rounded-full border border-accent/20 text-[9px] animate-pulse flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-accent" /> Pulse Active
              </span>
            )}
          </div>
          <h1 className="text-5xl font-serif font-bold text-warm-100 tracking-tight">Ethereal Insights</h1>
          <p className="text-warm-100/50 font-serif italic text-lg">Guiding the collective consciousness through empathetic orchestration.</p>
        </div>
        <div className="flex gap-4">
          <button 
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-3 px-10 py-4 bg-accent rounded-full font-syne font-bold text-warm-950 hover:scale-105 transition-all shadow-2xl shadow-accent/20 active:scale-95 uppercase text-[10px] tracking-widest"
          >
            <Plus className="w-5 h-5" /> Manifest Nexus
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-8">
        {stats.map((stat, i) => (
          <motion.div 
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-warm-900/40 ink-border p-10 rounded-[48px] group hover:bg-warm-800/60 transition-all backdrop-blur-xl"
          >
            <div className="flex justify-between items-start mb-8">
              <div className="p-4 rounded-2xl bg-warm-950 border border-warm-100/5 text-accent group-hover:scale-110 transition-transform duration-500">
                <stat.icon className="w-6 h-6" />
              </div>
              <span className="text-[10px] font-syne font-bold px-3 py-1 rounded-full uppercase tracking-widest bg-accent/10 text-accent">
                {stat.trend}
              </span>
            </div>
            <div className="space-y-2">
              <p className="text-4xl font-serif font-bold text-warm-100 tracking-tight">{stat.val}</p>
              <p className="text-[10px] font-syne font-bold text-warm-100/40 uppercase tracking-[0.2em]">{stat.label}</p>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-10">
        <div className="xl:col-span-2 bg-warm-900/40 ink-border p-12 rounded-[56px] space-y-10 shadow-2xl relative overflow-hidden backdrop-blur-xl">
          <div className="absolute top-0 right-0 p-12 opacity-10">
             <TrendingUp className="w-40 h-40 text-accent" />
          </div>
          <div className="relative z-10 space-y-2">
            <h3 className="text-3xl font-serif font-bold text-warm-100 tracking-tight">Resonance Spectrum</h3>
            <p className="text-warm-100/30 text-[10px] font-syne font-bold uppercase tracking-[0.3em]">Collective Student Consciousness</p>
          </div>
          <div className="h-[400px] w-full mt-6 relative z-10">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={SENTIMENT_DATA} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#ffffff05" />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#e67e5f', fontSize: 10, fontWeight: 700, fontStyle: 'italic' }}
                  dy={15}
                />
                <YAxis hide domain={[0, 100]} />
                <Tooltip 
                  cursor={{ fill: 'rgba(230,126,95,0.05)' }}
                  contentStyle={{ backgroundColor: '#1c1b1a', border: '1px solid rgba(230,126,95,0.1)', borderRadius: '24px', padding: '20px', fontFamily: 'serif' }}
                />
                <Bar dataKey="value" radius={[24, 24, 0, 0]} barSize={80}>
                  {SENTIMENT_DATA.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-warm-900/40 ink-border p-12 rounded-[56px] flex flex-col gap-10 shadow-2xl backdrop-blur-xl">
          <div className="flex items-center justify-between">
            <h3 className="text-3xl font-serif font-bold text-warm-100 tracking-tight">Active Nexuses</h3>
            <div className="p-4 bg-warm-950 rounded-full border border-warm-100/5 text-accent"><BookOpen className="w-6 h-6" /></div>
          </div>
          <div className="space-y-4 flex-1 overflow-y-auto pr-2 custom-scrollbar max-h-[400px]">
            {courses.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center space-y-6 opacity-20">
                <BookOpen className="w-12 h-12" />
                <p className="font-serif italic text-xl">The landscape is quiet.</p>
              </div>
            ) : (
              courses.map((course) => (
                <div key={course.id} onClick={() => handleSelectCourse(course)} className="p-6 bg-warm-950/40 border border-warm-100/5 rounded-[32px] group hover:border-accent/30 transition-all cursor-pointer backdrop-blur-md">
                  <div className="flex justify-between items-start">
                    <div className="space-y-1">
                      <h4 className="font-serif font-bold text-lg text-warm-100 group-hover:text-accent transition-colors tracking-tight">{course.title}</h4>
                      <p className="text-[10px] text-warm-100/30 font-syne font-bold uppercase tracking-widest">{course.category}</p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <div className="bg-warm-900/40 ink-border p-12 rounded-[64px] shadow-2xl space-y-12 backdrop-blur-xl">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <h3 className="text-4xl font-serif font-bold text-warm-100 tracking-tight italic">Live Heartbeat Sync</h3>
            <p className="text-warm-100/30 text-[11px] font-syne font-bold uppercase tracking-[0.4em]">Real-time Spiritual Resonance Monitoring</p>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {realLearners.length === 0 ? (
            <div className="col-span-full py-24 text-center opacity-20">
               <Users className="w-16 h-16 mx-auto mb-6 text-accent" />
               <p className="font-serif italic text-2xl">Awaiting the arrival of souls.</p>
            </div>
          ) : (
            realLearners.map((learner) => (
              <div key={learner.id} className="p-8 bg-warm-950/40 border border-warm-100/5 rounded-[48px] group hover:bg-warm-900/80 transition-all flex flex-col gap-6 backdrop-blur-md">
                <div className="flex items-center gap-5">
                  <div className="w-16 h-16 rounded-full bg-warm-900 border border-warm-100/5 flex items-center justify-center text-2xl font-serif font-bold text-accent shrink-0">
                      {learner.name.charAt(0)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-warm-100 font-serif font-bold text-xl leading-tight truncate">{learner.name}</p>
                    <p className="text-[9px] font-syne font-bold text-warm-100/30 uppercase tracking-[0.2em] flex items-center gap-2 mt-1">
                       <span className="w-2 h-2 rounded-full bg-accent animate-pulse" /> Pulse Active
                    </p>
                  </div>
                </div>
                <div className="space-y-3">
                  <div className="flex justify-between items-center bg-warm-950/60 p-4 rounded-3xl border border-warm-100/5">
                      <span className="text-[9px] font-syne font-bold text-warm-100/30 uppercase tracking-widest">Resonance</span>
                      <span className="text-[10px] font-serif font-bold text-accent italic">{learner.status}</span>
                  </div>
                </div>
                <button 
                  onClick={() => setSelectedStudent(learner)}
                  className="w-full py-5 bg-accent/5 hover:bg-accent border border-accent/20 hover:border-accent rounded-full text-[10px] font-syne font-bold text-accent hover:text-warm-950 uppercase tracking-[0.3em] transition-all shadow-xl active:scale-95"
                >
                  Deep Intervene
                </button>
              </div>
            ))
          )}
        </div>
      </div>

      <AnimatePresence>
        {selectedCourse && (
          <div className="fixed inset-0 z-[120] flex items-center justify-center p-8 bg-warm-950/95 backdrop-blur-3xl">
             <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} className="w-full max-w-5xl bg-warm-900 ink-border rounded-[64px] p-16 shadow-3xl noise-bg overflow-y-auto max-h-[90vh]">
                <div className="flex justify-between items-center mb-12">
                   <h2 className="text-4xl font-serif font-bold text-warm-100 italic">{selectedCourse.title} Details</h2>
                   <button onClick={() => setSelectedCourse(null)} className="p-4 bg-warm-950 rounded-full border border-warm-100/5 text-warm-100/30 hover:text-accent transition-all"><X className="w-6 h-6" /></button>
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                   <div className="space-y-8">
                      <div className="h-[300px] bg-warm-950/40 rounded-[48px] ink-border p-8">
                         <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={getCourseSentiment(selectedCourse.id)}>
                               <Bar dataKey="value" radius={[12, 12, 0, 0]}>
                                  {getCourseSentiment(selectedCourse.id).map((entry, index) => (
                                     <Cell key={`cell-modal-${index}`} fill={entry.color} />
                                  ))}
                               </Bar>
                            </BarChart>
                         </ResponsiveContainer>
                      </div>
                      <div className="grid grid-cols-3 gap-6">
                        {['Active Learners', 'Avg Satisfaction', 'Completion Rate'].map((label, i) => (
                          <div key={i} className="bg-warm-950/40 p-6 rounded-[32px] border border-warm-100/5 text-center space-y-2">
                             <p className="text-2xl font-serif font-bold text-warm-100 italic">{i === 0 ? realLearners.filter(l => l.course_id === selectedCourse.id).length : 'Exquisite'}</p>
                             <p className="text-[9px] font-syne font-bold text-warm-100/30 uppercase tracking-widest">{label}</p>
                          </div>
                        ))}
                      </div>
                   </div>
                   <div className="space-y-8">
                      <h4 className="text-[10px] font-syne font-bold text-accent uppercase tracking-[0.4em]">Live Event Feed</h4>
                      <div className="space-y-4 max-h-[400px] overflow-y-auto pr-4 custom-scrollbar">
                         {courseEvents.length === 0 ? <p className="text-center opacity-20 italic font-serif">No resonance echoes detected.</p> : courseEvents.map((ev, i) => (
                            <div key={i} className="p-5 bg-warm-950/40 rounded-[32px] border border-warm-100/5 space-y-2">
                               <div className="flex justify-between items-center text-[10px] font-syne font-bold uppercase tracking-widest">
                                  <span className="text-accent">{ev.user}</span>
                                  <span className="text-warm-100/20">{ev.time}</span>
                               </div>
                               <p className="text-warm-100/60 font-serif italic text-sm">"{ev.event}"</p>
                            </div>
                         ))}
                      </div>
                   </div>
                </div>
             </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {selectedStudent && (
          <div className="fixed inset-0 z-[120] flex items-center justify-center p-8 bg-warm-950/95 backdrop-blur-3xl">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }} className="w-full max-w-4xl bg-warm-900 ink-border rounded-[64px] p-16 shadow-3xl noise-bg overflow-hidden relative">
              <div className="absolute top-0 right-0 p-12 opacity-5"><Heart className="w-60 h-60 text-accent" /></div>
              <div className="flex justify-between items-start mb-12 relative z-10">
                <div className="flex items-center gap-8">
                  <div className="w-24 h-24 rounded-[32px] bg-accent/10 border border-accent/20 flex items-center justify-center text-4xl font-serif font-bold text-accent shadow-2xl shadow-accent/20">
                    {selectedStudent.name.charAt(0)}
                  </div>
                  <div className="space-y-2">
                    <h2 className="text-4xl font-serif font-bold text-warm-100 italic tracking-tight">{selectedStudent.name}</h2>
                    <p className="text-accent font-syne font-bold text-[10px] uppercase tracking-[0.4em] animate-pulse">Soul Resonance Active</p>
                  </div>
                </div>
                <button onClick={() => setSelectedStudent(null)} className="p-4 bg-warm-950 rounded-full border border-warm-100/5 text-warm-100/30 hover:text-accent transition-all"><X className="w-8 h-8" /></button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 relative z-10">
                <div className="space-y-8">
                  <div className="grid grid-cols-2 gap-6">
                    <div className="bg-warm-950/40 p-8 rounded-[40px] border border-warm-100/5 space-y-2">
                      <p className="text-[10px] font-syne font-bold text-warm-100/30 uppercase tracking-widest">Active Aura</p>
                      <p className="text-2xl font-serif font-bold text-accent italic">{selectedStudent.status}</p>
                    </div>
                    <div className="bg-warm-950/40 p-8 rounded-[40px] border border-warm-100/5 space-y-2">
                      <p className="text-[10px] font-syne font-bold text-warm-100/30 uppercase tracking-widest">Vitality Risk</p>
                      <p className={`text-2xl font-serif font-bold italic ${selectedStudent.risk === 'Critical' ? 'text-rose-500' : 'text-accent'}`}>{selectedStudent.risk}</p>
                    </div>
                  </div>
                  <div className="h-[250px] bg-warm-950/20 rounded-[48px] ink-border p-8">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={getSeededData(selectedStudent.id)}>
                        <defs>
                          <linearGradient id="colorEngStudent" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#e67e5f" stopOpacity={0.3}/>
                            <stop offset="95%" stopColor="#e67e5f" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <Area type="monotone" dataKey="engagement" stroke="#e67e5f" strokeWidth={4} fill="url(#colorEngStudent)" />
                        <Tooltip contentStyle={{ backgroundColor: '#1c1b1a', border: 'none', borderRadius: '24px' }} />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="space-y-8">
                  <div className="bg-accent/5 p-10 rounded-[48px] border border-accent/10 space-y-6">
                    <h4 className="text-xl font-serif font-bold text-accent italic">Nurturer Intervention</h4>
                    <p className="text-warm-100/60 font-serif italic text-lg leading-relaxed">The soul is navigating a high cognitive terrain. A gentle whisper of motivation is recommended.</p>
                    <div className="space-y-4 pt-4">
                      <button onClick={handleSendNudge} className="w-full flex items-center justify-between px-8 py-5 bg-accent text-warm-950 rounded-full font-syne font-bold text-[10px] uppercase tracking-[0.3em] hover:scale-105 transition-all shadow-xl shadow-accent/20">
                        Send Motivational Whisper <Sparkles className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showAddModal && (
          <div className="fixed inset-0 z-[150] flex items-center justify-center p-8 bg-warm-950/98 backdrop-blur-3xl">
             <motion.div initial={{ opacity: 0, scale: 0.9, y: 30 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9, y: 30 }} className="w-full max-w-2xl bg-warm-900 ink-border rounded-[64px] p-16 shadow-3xl noise-bg relative">
                <div className="text-center space-y-4 mb-12">
                   <div className="w-20 h-20 bg-accent rounded-full flex items-center justify-center mx-auto mb-6 shadow-2xl shadow-accent/20"><BookOpen className="w-10 h-10 text-warm-950" /></div>
                   <h3 className="text-4xl font-serif font-bold text-warm-100 tracking-tight">Manifest New Nexus</h3>
                   <p className="text-warm-100/40 font-serif italic text-lg">Define the boundary of a new intellectual journey.</p>
                </div>
                <form onSubmit={handleAddCourse} className="space-y-8">
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div className="space-y-3">
                         <label className="text-[10px] font-syne font-bold text-warm-100/30 uppercase tracking-[0.3em] pl-6">Title</label>
                         <input type="text" value={newCourse.title} onChange={(e) => setNewCourse({...newCourse, title: e.target.value})} required className="w-full bg-warm-950/50 border border-warm-100/5 rounded-full px-8 py-5 text-warm-100 focus:outline-none focus:border-accent/40 font-serif" placeholder="e.g. Echoes of AI" />
                      </div>
                      <div className="space-y-3">
                         <label className="text-[10px] font-syne font-bold text-warm-100/30 uppercase tracking-[0.3em] pl-6">Category</label>
                         <select value={newCourse.category} onChange={(e) => setNewCourse({...newCourse, category: e.target.value})} className="w-full bg-warm-950/50 border border-warm-100/5 rounded-full px-8 py-5 text-warm-100 focus:outline-none focus:border-accent/40 font-syne font-bold uppercase text-[10px] tracking-widest cursor-pointer">
                            <option className="bg-warm-950">AI</option>
                            <option className="bg-warm-950">Design</option>
                            <option className="bg-warm-950">Philosophy</option>
                         </select>
                      </div>
                   </div>
                   <div className="space-y-3">
                      <label className="text-[10px] font-syne font-bold text-warm-100/30 uppercase tracking-[0.3em] pl-6">Video Manifestation URL</label>
                      <input type="url" value={newCourse.video_url} onChange={(e) => setNewCourse({...newCourse, video_url: e.target.value})} className="w-full bg-warm-950/50 border border-warm-100/5 rounded-full px-8 py-5 text-warm-100 focus:outline-none focus:border-accent/40 font-serif" placeholder="https://youtube.com/..." />
                   </div>
                   <div className="flex gap-6 pt-8">
                      <button type="button" onClick={() => setShowAddModal(false)} className="flex-1 py-6 bg-warm-950 text-warm-100/40 rounded-full font-syne font-bold uppercase tracking-[0.3em] text-[10px] hover:text-warm-100 transition-all border border-warm-100/5">Recede</button>
                      <button type="submit" disabled={loading} className="flex-1 py-6 bg-accent text-warm-950 rounded-full font-syne font-bold uppercase tracking-[0.3em] text-[10px] hover:scale-105 transition-all shadow-2xl shadow-accent/20">{loading ? 'Manifesting...' : 'Deploy Nexus'}</button>
                   </div>
                </form>
             </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default InstructorDashboard;
