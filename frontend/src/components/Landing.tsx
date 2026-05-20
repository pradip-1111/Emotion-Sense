"use client";

import { motion } from "framer-motion";
import { 
  Brain, Zap, Shield, ArrowRight, Play, Sparkles,
  Mail, Globe, MessageSquare, Fingerprint, Activity, Lock,
  BookOpen, Users, Award, Star, CheckCircle, GraduationCap, Laptop, PlayCircle
} from "lucide-react";

import Navbar from "./Navbar";

const FeatureCard = ({ icon: Icon, title, desc, delay, className = "" }: any) => (
  <motion.div
    initial={{ opacity: 0, y: 30 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: "-100px" }}
    transition={{ delay, duration: 0.8, ease: [0.19, 1, 0.22, 1] }}
    className={`bg-warm-900/40 ink-border p-10 rounded-[48px] group hover:bg-warm-800/80 transition-all duration-500 relative overflow-hidden backdrop-blur-xl hover:shadow-[0_20px_40px_-15px_rgba(0,0,0,0.5)] ${className}`}
  >
    <div className="absolute inset-0 bg-gradient-to-br from-accent/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
    <div className="relative z-10">
      <div className="p-4 bg-accent/10 rounded-2xl w-fit mb-8 text-accent group-hover:scale-110 group-hover:bg-accent group-hover:text-white transition-all duration-500 shadow-[0_0_20px_rgba(2,132,199,0.1)] group-hover:shadow-[0_0_30px_rgba(2,132,199,0.4)]">
        <Icon className="w-8 h-8" />
      </div>
      <h3 className="text-3xl font-serif font-bold text-warm-100 mb-4 tracking-tight group-hover:text-white transition-colors">{title}</h3>
      <p className="text-warm-100/60 font-medium leading-relaxed text-lg group-hover:text-warm-100/80 transition-colors">{desc}</p>
    </div>
  </motion.div>
);

const CourseCard = ({ title, category, instructor, image, delay, rating, students }: any) => (
  <motion.div
    initial={{ opacity: 0, y: 30 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: "-50px" }}
    transition={{ delay, duration: 0.8, ease: [0.19, 1, 0.22, 1] }}
    className="bg-warm-950 border border-warm-100/5 p-3 rounded-[40px] group hover:bg-warm-900/80 transition-all duration-500 relative overflow-hidden shadow-2xl hover:shadow-[0_30px_60px_-15px_rgba(0,0,0,0.6)] flex flex-col hover:-translate-y-2"
  >
    <div className="w-full aspect-[4/3] bg-warm-900 rounded-[32px] overflow-hidden relative mb-6">
      <div className="absolute inset-0 bg-warm-950/20 group-hover:bg-transparent transition-colors duration-500 z-10" />
      {image ? (
         <img src={image} alt={title} className="w-full h-full object-cover scale-100 group-hover:scale-110 transition-transform duration-700 ease-out" />
      ) : (
         <div className="w-full h-full bg-gradient-to-br from-warm-800 to-warm-900 flex items-center justify-center border border-warm-100/5">
            <BookOpen className="w-12 h-12 text-warm-100/20" />
         </div>
      )}
      <div className="absolute top-4 left-4 z-20 px-4 py-1.5 bg-warm-950/90 backdrop-blur-md rounded-full text-[10px] font-syne font-bold uppercase tracking-widest text-accent border border-warm-100/10 shadow-lg">
        {category}
      </div>
      <div className="absolute top-4 right-4 z-20 w-10 h-10 bg-warm-950/90 backdrop-blur-md rounded-full flex items-center justify-center border border-warm-100/10 shadow-lg group-hover:bg-accent group-hover:text-warm-950 transition-colors duration-300">
        <Play className="w-4 h-4 ml-1" />
      </div>
    </div>
    <div className="px-5 pb-5 flex-1 flex flex-col">
       <div className="flex items-center gap-4 mb-3">
          <div className="flex items-center gap-1 text-accent">
            <Star className="w-4 h-4 fill-current" />
            <span className="text-sm font-bold">{rating}</span>
          </div>
          <div className="w-1 h-1 rounded-full bg-warm-100/20" />
          <span className="text-xs font-syne font-bold text-warm-100/50 uppercase tracking-widest">{students} Enrolled</span>
       </div>
       <h3 className="text-2xl font-serif font-bold text-warm-100 mb-6 tracking-tight leading-snug group-hover:text-white transition-colors">{title}</h3>
       <div className="flex items-center gap-3 mt-auto pt-4 border-t border-warm-100/10">
          <div className="w-10 h-10 rounded-full bg-warm-800 flex items-center justify-center border border-warm-100/20 overflow-hidden">
             <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${instructor}`} alt="Instructor" className="w-full h-full" />
          </div>
          <div>
            <span className="block text-xs font-syne text-warm-100/40 uppercase tracking-widest mb-0.5">Instructor</span>
            <span className="text-sm font-bold text-warm-100/80">{instructor}</span>
          </div>
       </div>
    </div>
  </motion.div>
);

const SectionHeading = ({ sub, title, desc, centered = true }: any) => (
  <div className={`space-y-8 max-w-4xl ${centered ? 'mx-auto text-center' : ''}`}>
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className={`flex items-center gap-3 text-accent font-syne font-bold uppercase text-xs tracking-widest ${centered ? 'justify-center' : ''}`}
    >
       <span className="w-12 h-[1px] bg-accent/30" /> {sub}
    </motion.div>
    <h2 className="text-5xl md:text-7xl font-serif font-bold text-warm-100 tracking-tight leading-[1.1] text-balance">
      {title.split(' ').map((word: string, i: number) => (
        word.startsWith('*') && word.endsWith('*') ? 
        <span key={i} className="text-transparent bg-clip-text bg-gradient-to-r from-accent to-rose-400 italic font-normal mr-3">
          {word.replace(/\*/g, '')}
        </span> : 
        <span key={i} className="mr-3">{word}</span>
      ))}
    </h2>
    <p className="text-xl text-warm-100/60 font-medium leading-relaxed max-w-2xl mx-auto">{desc}</p>
  </div>
);



const Marquee = () => {
  const items = ["Stanford", "MIT", "Harvard", "Oxford", "Cambridge", "Yale", "Princeton", "Columbia"];
  return (
    <div className="w-full overflow-hidden border-y border-warm-100/5 bg-warm-900/20 py-8 relative flex items-center">
      <div className="absolute left-0 top-0 bottom-0 w-32 bg-gradient-to-r from-warm-950 to-transparent z-10" />
      <div className="absolute right-0 top-0 bottom-0 w-32 bg-gradient-to-l from-warm-950 to-transparent z-10" />
      
      <div className="flex gap-16 whitespace-nowrap animate-marquee">
        {[...items, ...items, ...items].map((item, i) => (
          <span key={i} className="text-2xl font-serif font-bold text-warm-100/20 italic tracking-widest hover:text-warm-100/40 transition-colors">
            {item}
          </span>
        ))}
      </div>
    </div>
  );
};

export default function Landing({ user, onGetStarted }: { user?: any, onGetStarted: () => void }) {
  return (
    <div className="bg-warm-950 text-warm-100 overflow-x-hidden min-h-screen selection:bg-accent selection:text-warm-950 noise-bg">
      <Navbar user={user} onGetStarted={onGetStarted} />
      
      {/* Background Ambience */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[-20%] right-[-10%] w-[1000px] h-[1000px] bg-accent/5 blur-[120px] rounded-full animate-organic-float" />
        <div className="absolute bottom-[-20%] left-[-10%] w-[800px] h-[800px] bg-rose-900/10 blur-[150px] rounded-full" style={{ animationDelay: '2s' }} />
      </div>

      {/* Hero Section */}
      <section className="relative pt-56 pb-32 px-6 min-h-screen flex flex-col items-center justify-center text-center z-10">
        <motion.div
           initial={{ opacity: 0, y: 40 }}
           animate={{ opacity: 1, y: 0 }}
           transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
           className="space-y-12 max-w-[1000px] mx-auto w-full relative"
        >
          {/* Floating Badges */}
          <motion.div 
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 1, duration: 1 }}
            className="absolute -top-12 left-0 hidden lg:flex items-center gap-3 p-4 bg-warm-900/50 backdrop-blur-xl border border-warm-100/10 rounded-2xl animate-organic-float shadow-2xl"
          >
             <div className="w-10 h-10 bg-accent/20 rounded-full flex items-center justify-center text-accent">
                <Brain className="w-5 h-5" />
             </div>
             <div className="text-left">
                <p className="text-[10px] font-syne font-bold uppercase tracking-widest text-warm-100/50">Neural Engine</p>
                <p className="text-sm font-bold text-warm-100">Active Real-time</p>
             </div>
          </motion.div>
          
          <motion.div 
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 1.2, duration: 1 }}
            className="absolute top-32 -right-12 hidden lg:flex items-center gap-3 p-4 bg-warm-900/50 backdrop-blur-xl border border-warm-100/10 rounded-2xl animate-organic-float shadow-2xl"
            style={{ animationDelay: '1.5s' }}
          >
             <div className="w-10 h-10 bg-emerald-500/20 rounded-full flex items-center justify-center text-emerald-400">
                <CheckCircle className="w-5 h-5" />
             </div>
             <div className="text-left">
                <p className="text-[10px] font-syne font-bold uppercase tracking-widest text-warm-100/50">Completion Rate</p>
                <p className="text-sm font-bold text-warm-100">98% Success</p>
             </div>
          </motion.div>

          <div className="space-y-8">
             <motion.div 
               initial={{ opacity: 0, scale: 0.9 }}
               animate={{ opacity: 1, scale: 1 }}
               transition={{ delay: 0.3 }}
               className="inline-flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-accent/20 to-transparent text-accent rounded-full text-[11px] font-syne font-bold uppercase tracking-widest border border-accent/20 backdrop-blur-xl"
             >
              <Sparkles className="w-3 h-3" /> The First Emotion-Aware Academy
             </motion.div>
             <h1 className="text-6xl md:text-8xl lg:text-[120px] font-serif font-bold tracking-tight leading-[0.85] text-warm-100">
               Learn at the speed <br /> 
               <span className="italic font-normal text-transparent bg-clip-text bg-gradient-to-r from-accent to-rose-400 font-serif serif-italic pb-4 inline-block">of your mind.</span>
             </h1>
          </div>
          
          <div className="space-y-12">
            <p className="text-xl md:text-2xl text-warm-100/60 max-w-2xl mx-auto font-medium leading-relaxed italic font-serif">
              Our AI tracks your cognitive load and tailors the coursework in real-time. Experience education that <span className="text-warm-100 font-bold">adapts to you</span>.
            </p>

            <div className="flex flex-col sm:flex-row gap-6 justify-center items-center">
              <button 
                onClick={onGetStarted}
                className="w-full sm:w-auto px-12 py-6 bg-gradient-to-r from-accent to-rose-500 text-white rounded-full font-syne font-bold text-sm uppercase tracking-widest flex items-center justify-center gap-4 transition-all hover:scale-105 active:scale-95 shadow-[0_15px_30px_rgba(2,132,199,0.2)] hover:shadow-[0_20px_40px_rgba(2,132,199,0.3)]"
              >
                {user ? 'Go to Dashboard' : 'Start Learning Free'} <ArrowRight className="w-5 h-5" />
              </button>
              <button className="w-full sm:w-auto px-12 py-6 bg-slate-700 border border-warm-100/10 text-slate-100 rounded-full font-syne font-bold text-sm uppercase tracking-widest flex items-center justify-center gap-4 transition-all hover:bg-slate-600 backdrop-blur-xl group">
                See How It Works <PlayCircle className="w-5 h-5 text-slate-300 group-hover:text-accent transition-colors" />
              </button>
            </div>
            
            <div className="pt-8 flex items-center justify-center gap-6 text-sm font-medium text-warm-100/40">
               <div className="flex items-center gap-2"><Lock className="w-4 h-4" /> 100% Privacy</div>
               <div className="w-1 h-1 rounded-full bg-warm-100/20" />
               <div className="flex items-center gap-2"><Shield className="w-4 h-4" /> No Credit Card</div>
            </div>
          </div>
        </motion.div>
      </section>
      
      <Marquee />

      {/* Featured Courses Section */}
      <section className="py-40 px-6 relative z-10">
        <div className="max-w-7xl mx-auto space-y-20">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
            <SectionHeading 
              sub="Curriculum"
              title="World-Class *Programs*"
              desc="Explore our most popular courses, enhanced with real-time adaptive learning technology."
              centered={false}
            />
            <button className="hidden md:flex px-8 py-4 bg-transparent border border-warm-100/20 text-warm-100 rounded-full font-syne font-bold text-xs uppercase tracking-widest transition-all hover:bg-warm-100/10 shrink-0 items-center gap-2">
                View All Catalog <ArrowRight className="w-4 h-4" />
            </button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
            <CourseCard 
              category="Data Science"
              title="Advanced Machine Learning Architecture"
              instructor="AlanTuring"
              image="https://images.unsplash.com/photo-1555949963-aa79dcee981c?auto=format&fit=crop&w=800&q=80"
              rating="4.9"
              students="12.5k"
              delay={0.1}
            />
            <CourseCard 
              category="Design"
              title="UI/UX Principles & Micro-Interactions"
              instructor="SarahDrasner"
              image="https://images.unsplash.com/photo-1561070791-2526d30994b5?auto=format&fit=crop&w=800&q=80"
              rating="4.8"
              students="8.2k"
              delay={0.2}
            />
            <CourseCard 
              category="Business"
              title="Strategic Leadership in the AI Era"
              instructor="MarcusAurelius"
              image="https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=800&q=80"
              rating="5.0"
              students="4.1k"
              delay={0.3}
            />
          </div>
          
          <button className="md:hidden w-full px-8 py-5 bg-warm-900 border border-warm-100/10 text-warm-100 rounded-full font-syne font-bold text-sm uppercase tracking-widest transition-all hover:bg-warm-800 flex justify-center items-center gap-2">
              View All Catalog <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* Feature Section */}
      <section className="py-40 px-6 relative z-10 bg-warm-900/30 border-y border-warm-100/5">
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.03] mix-blend-overlay" />
        <div className="max-w-7xl mx-auto space-y-24 relative">
          <SectionHeading 
            sub="Platform Features"
            title="Education That *Feels* You."
            desc="Our proprietary AI analyzes your micro-expressions to keep you engaged, focused, and absorbing information at your peak."
          />
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <FeatureCard 
              className="md:col-span-2"
              icon={Zap}
              title="Dynamic Pacing Engine"
              desc="The platform speeds up when you're in the zone and slows down when it detects confusion, just like a dedicated 1-on-1 human tutor would."
              delay={0.1}
            />
            <FeatureCard 
              icon={Activity}
              title="Smart Interventions"
              desc="Losing attention? We'll subtly prompt a quick quiz, a joke, or suggest a 5-minute breather."
              delay={0.2}
            />
            <FeatureCard 
              icon={Shield}
              title="Zero-Knowledge Privacy"
              desc="Your webcam feed is processed entirely locally in your browser. Video is never recorded, saved, or sent to any cloud server."
              delay={0.3}
            />
            <FeatureCard 
              className="md:col-span-2"
              icon={Brain}
              title="Instructor Analytics"
              desc="Teachers get an anonymized, aggregated heatmap of class comprehension, allowing them to iterate and improve their material based on real emotional feedback."
              delay={0.4}
            />
          </div>
        </div>
      </section>

      {/* Testimonial / Philosophy Section */}
      <section className="py-40 px-6">
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center gap-24">
           <div className="flex-1 space-y-12">
              <SectionHeading 
                centered={false}
                sub="The Paradigm Shift"
                title="Empowering Both Sides of the Screen."
                desc="Whether you're mastering a new skill or teaching one, EmotionSense bridges the digital divide with empathy."
              />
              <div className="space-y-6">
                 <div className="p-8 bg-warm-900/40 border border-warm-100/5 rounded-3xl flex gap-6 hover:bg-warm-900/60 transition-colors">
                    <div className="w-16 h-16 rounded-full bg-accent/20 shrink-0 flex items-center justify-center">
                       <GraduationCap className="w-8 h-8 text-accent" />
                    </div>
                    <div>
                       <h5 className="font-syne font-bold text-white text-lg mb-2">For Students</h5>
                       <p className="text-warm-100/60 leading-relaxed">Experience a curriculum that bends to your needs. Never get left behind or feel overwhelmed again. You dictate the speed.</p>
                    </div>
                 </div>
                 <div className="p-8 bg-warm-900/40 border border-warm-100/5 rounded-3xl flex gap-6 hover:bg-warm-900/60 transition-colors">
                    <div className="w-16 h-16 rounded-full bg-rose-500/20 shrink-0 flex items-center justify-center">
                       <Laptop className="w-8 h-8 text-rose-400" />
                    </div>
                    <div>
                       <h5 className="font-syne font-bold text-white text-lg mb-2">For Instructors</h5>
                       <p className="text-warm-100/60 leading-relaxed">See the exact moment your students struggle. Use aggregated emotion data to pinpoint confusing lectures and refine your lessons.</p>
                    </div>
                 </div>
              </div>
           </div>
           
           <div className="flex-1 w-full relative">
              <div className="absolute inset-0 bg-gradient-to-br from-accent/20 to-rose-500/20 blur-[120px] rounded-full animate-pulse" />
              <div className="relative glass-morphism p-12 rounded-[48px] border border-warm-100/10 shadow-2xl">
                 <div className="flex items-center gap-4 mb-8">
                    <div className="flex text-accent">
                       {[...Array(5)].map((_, i) => <Star key={i} className="w-6 h-6 fill-current" />)}
                    </div>
                 </div>
                 <p className="text-2xl font-serif leading-relaxed text-warm-100 italic mb-10">
                    "EmotionSense is revolutionary. It felt like the platform actually cared if I understood the material. When I got frustrated with Python pointers, it automatically paused and offered a visual hint. I've never learned this fast."
                 </p>
                 <div className="flex items-center gap-4">
                    <img src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80" alt="Student" className="w-14 h-14 rounded-full border-2 border-warm-100/20" />
                    <div>
                       <p className="font-bold text-white">Elena Rodriguez</p>
                       <p className="text-sm text-warm-100/50 font-syne uppercase tracking-widest">Data Science Student</p>
                    </div>
                 </div>
              </div>
        </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-40 px-6 text-center">
        <motion.div 
           initial={{ opacity: 0, scale: 0.95 }}
           whileInView={{ opacity: 1, scale: 1 }}
           viewport={{ once: true }}
           className="max-w-5xl mx-auto bg-gradient-to-br from-warm-900 to-warm-950 p-20 md:p-32 rounded-[80px] border border-warm-100/10 relative overflow-hidden shadow-2xl"
        >
          <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-accent/10 blur-[100px] rounded-full -mt-[300px] -mr-[300px]" />
          <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-rose-500/10 blur-[100px] rounded-full -mb-[300px] -ml-[300px]" />
          
          <SectionHeading 
            sub="Enroll Today"
            title="Ready to Learn *Smarter?*"
            desc="Join thousands of students and instructors who have revolutionized their educational journey."
          />
          <div className="mt-16 flex flex-col items-center gap-8 relative z-10">
            <button 
              onClick={onGetStarted}
              className="px-16 py-7 bg-accent text-white rounded-full font-syne font-bold text-lg hover:scale-110 active:scale-95 transition-all shadow-2xl flex items-center gap-4"
            >
              Sign Up For Free <ArrowRight className="w-6 h-6" />
            </button>
            <p className="text-warm-100/30 font-syne font-bold text-xs uppercase tracking-[0.4em]">No Credit Card Required</p>
          </div>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="py-24 px-12 border-t border-warm-100/5 bg-warm-950 relative z-10">
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row justify-between gap-24">
          <div className="space-y-10 max-w-sm">
            <div className="flex items-center gap-3">
               <div className="w-10 h-10 bg-accent rounded-full flex items-center justify-center shadow-lg shadow-accent/20">
                 <Brain className="w-5 h-5 text-warm-950" />
               </div>
               <span className="text-xl font-syne font-bold tracking-tight text-white">EmotionSense</span>
            </div>
            <p className="text-warm-100/50 font-serif font-medium leading-relaxed italic">
              Empowering education through intelligent, adaptive AI technology.
            </p>
            <div className="flex gap-4">
              {[Mail, Globe, MessageSquare, Shield].map((Icon, i) => (
                <button key={i} className="p-3 bg-warm-900/50 rounded-full border border-warm-100/5 text-warm-100/40 hover:text-white hover:bg-warm-800 transition-all">
                  <Icon className="w-5 h-5" />
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-3 gap-16 flex-1 max-w-2xl">
            {[
              { title: "Platform", links: ["Browse Courses", "For Enterprise", "For Instructors", "Pricing"] },
              { title: "Company", links: ["About Us", "Careers", "Blog", "Contact"] },
              { title: "Legal", links: ["Terms of Service", "Privacy Policy", "Cookie Policy", "Security"] }
            ].map((col, i) => (
              <div key={i} className="space-y-8 text-left">
                <h4 className="text-[10px] font-syne font-bold uppercase text-accent tracking-widest">{col.title}</h4>
                <div className="flex flex-col gap-4">
                  {col.links.map((link, j) => (
                    <button key={j} className="text-sm font-medium text-warm-100/50 hover:text-white transition-colors text-left">{link}</button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="max-w-7xl mx-auto mt-24 pt-8 border-t border-warm-100/5 flex flex-col md:flex-row justify-between items-center text-warm-100/30 font-syne font-bold text-[10px] uppercase tracking-widest gap-4">
           <span>© 2026 EmotionSense Academy. All rights reserved.</span>
           <div className="flex gap-8">
              <span className="flex items-center gap-2"><Globe className="w-3 h-3" /> System Status: Optimal</span>
              <button className="hover:text-white transition-colors">Help Center</button>
           </div>
        </div>
      </footer>
    </div>
  );
}
