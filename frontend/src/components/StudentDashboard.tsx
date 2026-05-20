"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { BookOpen, Search, Filter, Play, Clock, Star, User, Sparkles } from "lucide-react";
import { motion } from "framer-motion";

export default function StudentDashboard({ onSelectCourse }: { onSelectCourse?: (course: any) => void }) {
  const [courses, setCourses] = useState<any[]>([]);
  const [filteredCourses, setFilteredCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");

  useEffect(() => {
    fetchCourses();
  }, []);

  useEffect(() => {
    let result = courses;
    if (activeCategory !== "All") {
      result = result.filter(c => c.category === activeCategory);
    }
    if (searchQuery) {
      result = result.filter(c => 
        c.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
        (c.description && c.description.toLowerCase().includes(searchQuery.toLowerCase()))
      );
    }
    setFilteredCourses(result);
  }, [searchQuery, activeCategory, courses]);

  const fetchCourses = async () => {
    try {
      const { data, error } = await supabase
        .from('courses')
        .select(`
          *,
          instructor:profiles(full_name)
        `)
        .order('created_at', { ascending: false });
      
      if (data) {
        setCourses(data);
        setFilteredCourses(data);
      }
    } finally {
      setLoading(false);
    }
  };

  const categories = ["All", "Design", "Development", "Business", "Marketing", "AI"];

  return (
    <div className="p-8 space-y-16 min-h-screen noise-bg">
      {/* Featured Section */}
      <section className="relative h-[450px] rounded-[64px] overflow-hidden group shadow-3xl ink-border">
        <div className="absolute inset-0 bg-gradient-to-r from-warm-950 via-warm-950/80 to-transparent z-10" />
        <img 
          src="https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=2070&auto=format&fit=crop" 
          className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-[2000ms]"
          alt="Featured"
        />
        
        <div className="relative z-20 h-full p-16 flex flex-col justify-center max-w-2xl space-y-10">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-3 text-accent font-syne font-bold uppercase text-[10px] tracking-[0.5em]"
          >
            <span className="w-12 h-[1px] bg-accent/40" /> Recommended for You
          </motion.div>
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-6xl font-serif font-bold text-warm-100 leading-tight tracking-tight"
          >
            The Heart of <br /> <span className="italic serif-italic text-accent">Neural Logic</span>
          </motion.h2>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-warm-100/60 text-lg font-medium max-w-md leading-relaxed italic font-serif"
          >
            Explore the intersection of human empathy and machine intelligence in this deep-dive curriculum.
          </motion.p>
          <motion.button 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            onClick={() => onSelectCourse?.(courses[0])}
            className="w-fit px-12 py-5 bg-accent text-white rounded-full font-syne font-bold text-sm uppercase tracking-widest flex items-center gap-4 hover:scale-110 transition-all shadow-2xl shadow-accent/20 active:scale-95"
          >
            Begin Journey <Play className="w-4 h-4 fill-current" />
          </motion.button>
        </div>

        {/* Floating Badges */}
        <div className="absolute top-12 right-12 z-20 flex flex-col gap-4">
          <div className="glass-morphism px-8 py-4 rounded-full border-warm-100/10 flex items-center gap-4">
            <div className="w-2 h-2 rounded-full bg-accent animate-pulse" />
            <span className="text-warm-100/60 font-syne font-bold text-[10px] uppercase tracking-widest">Active Resonance</span>
          </div>
        </div>
      </section>

      {/* Explorer Tools */}
      <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-12 pt-4">
        <div className="space-y-4">
          <div className="flex items-center gap-3 text-accent font-syne font-bold uppercase text-[10px] tracking-[0.4em]">
            <span className="w-10 h-[1px] bg-accent/30" /> Discovery Nexus
          </div>
          <h3 className="text-5xl font-serif font-bold text-warm-100 tracking-tight">Expand Your Mind</h3>
          <p className="text-warm-100/40 font-medium text-xl italic font-serif">Curated pathways for the curious soul.</p>
        </div>

        <div className="flex items-center gap-6">
          <div className="group relative">
            <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-warm-100/30 group-focus-within:text-accent transition-colors" />
            <input 
              type="text"
              placeholder="What calls to you?"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-warm-900/50 border border-warm-100/5 rounded-full pl-16 pr-10 py-5 text-base text-warm-100 focus:outline-none focus:border-accent/40 w-[450px] transition-all backdrop-blur-xl placeholder:text-warm-100/20"
            />
          </div>
          <button className="p-6 bg-warm-900/50 border border-warm-100/5 rounded-full hover:border-accent/30 transition-all backdrop-blur-xl group">
            <Filter className="w-6 h-6 text-warm-100/30 group-hover:text-accent" />
          </button>
        </div>
      </div>

      {/* Category Pills */}
      <div className="flex gap-4 overflow-x-auto pb-6 scrollbar-none">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`px-10 py-4 rounded-full text-xs font-syne font-bold transition-all duration-500 shrink-0 border uppercase tracking-widest ${
              activeCategory === cat 
              ? 'bg-accent border-accent text-white shadow-2xl shadow-accent/20 scale-105' 
              : 'bg-warm-900/50 border-warm-100/5 text-warm-100/40 hover:border-accent/20 hover:text-warm-100'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Course Grid */}
      {loading ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 2xl:grid-cols-3 gap-12">
          {[1,2,3].map(i => (
            <div key={i} className="h-[550px] bg-warm-900/40 rounded-[56px] animate-pulse border border-warm-100/10" />
          ))}
        </div>
      ) : filteredCourses.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 2xl:grid-cols-3 gap-12 pb-32">
          {filteredCourses.map((course) => (
            <motion.div
              key={course.id}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              whileHover={{ y: -12 }}
              className="bg-warm-900/40 ink-border rounded-[56px] overflow-hidden group hover:bg-warm-800/60 transition-all duration-700 flex flex-col shadow-2xl backdrop-blur-xl"
            >
              <div className="relative h-72 overflow-hidden">
                <img 
                  src={course.thumbnail_url || `https://images.unsplash.com/photo-1542744173-8e7e53415bb0?q=80&w=2070&auto=format&fit=crop`}
                  alt={course.title}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-[2000ms]"
                />
                
                {/* Category Badge */}
                <div className="absolute top-8 left-8 z-20">
                  <span className="px-5 py-2.5 bg-warm-950/80 backdrop-blur-2xl rounded-full text-[9px] font-syne font-bold text-accent uppercase tracking-widest border border-accent/20">
                    {course.category || 'Advanced'}
                  </span>
                </div>

                {/* Rating Overlay */}
                <div className="absolute top-8 right-8 z-20">
                  <div className="w-12 h-12 bg-warm-950/80 backdrop-blur-2xl rounded-full border border-warm-100/10 flex items-center justify-center text-accent shadow-xl">
                    <Sparkles className="w-5 h-5 fill-current" />
                  </div>
                </div>

                <div className="absolute inset-0 bg-gradient-to-t from-warm-950 via-warm-950/20 to-transparent z-10" />
                
                {/* Interaction Overlay */}
                <div className="absolute inset-0 z-30 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-700 scale-75 group-hover:scale-100">
                  <button 
                    onClick={() => onSelectCourse?.(course)}
                    className="w-24 h-24 bg-accent text-white rounded-full flex items-center justify-center shadow-[0_20px_50px_rgba(2,132,199,0.3)] hover:scale-110 transition-transform"
                  >
                    <Play className="w-8 h-8 fill-current ml-1" />
                  </button>
                </div>
              </div>

              <div className="p-10 flex-1 flex flex-col justify-between space-y-10">
                <div className="space-y-5">
                  <h4 className="text-2xl font-serif font-bold text-warm-100 group-hover:text-accent transition-colors duration-500 line-clamp-2 leading-tight">
                    {course.title}
                  </h4>
                  <p className="text-warm-100/40 text-base font-medium line-clamp-3 leading-relaxed italic font-serif">
                    {course.description}
                  </p>
                </div>

                <div className="pt-10 border-t border-warm-100/5 flex items-center justify-between">
                  <div className="flex items-center gap-5">
                    <div className="w-12 h-12 rounded-full bg-accent/10 border border-accent/20 flex items-center justify-center font-serif font-bold text-accent shadow-inner">
                       {course.instructor?.full_name ? (
                         course.instructor.full_name.substring(0, 1).toUpperCase()
                       ) : (
                         <User className="w-5 h-5" />
                       )}
                    </div>
                    <div>
                      <p className="text-[9px] text-warm-100/30 uppercase font-syne font-bold tracking-widest">Mentor</p>
                      <p className="text-sm font-serif font-bold text-warm-100">{course.instructor?.full_name || 'Dr. Sarah Johnson'}</p>
                    </div>
                  </div>
                  <div className="flex flex-col items-end">
                    <p className="text-[9px] text-warm-100/30 uppercase font-syne font-bold tracking-widest">Resonance</p>
                    <p className="text-sm font-syne font-bold text-accent">5.0k+</p>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="py-40 text-center space-y-10">
          <div className="relative w-40 h-40 mx-auto">
             <div className="absolute inset-0 bg-accent/5 blur-[60px] rounded-full animate-pulse" />
             <div className="relative w-full h-full bg-warm-900 rounded-full flex items-center justify-center border border-warm-100/10 shadow-2xl">
               <Search className="w-14 h-14 text-warm-100/10" />
             </div>
          </div>
          <div className="space-y-4">
            <h4 className="text-4xl font-serif font-bold text-warm-100 tracking-tight">The Search is Quiet</h4>
            <p className="text-warm-100/40 text-xl font-medium italic font-serif">No resonance found for "{searchQuery}". Try a different path.</p>
          </div>
          <button 
            onClick={() => {setSearchQuery(""); setActiveCategory("All")}}
            className="px-10 py-4 bg-warm-900 hover:bg-warm-800 text-warm-100 rounded-full font-syne font-bold text-xs uppercase tracking-widest transition-all border border-warm-100/5 shadow-xl"
          >
            Clear Frequency
          </button>
        </div>
      )}
    </div>
  );
}

