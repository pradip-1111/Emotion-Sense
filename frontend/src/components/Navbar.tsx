"use client";

import Link from "next/link";
import { Brain } from "lucide-react";
import { useRouter } from "next/navigation";

export default function Navbar({ user, onGetStarted }: { user?: any, onGetStarted?: () => void }) {
  const router = useRouter();

  const handleAuthClick = () => {
    if (onGetStarted) {
      onGetStarted();
    } else {
      router.push("/?auth=true");
    }
  };

  const handleDashboardClick = () => {
    if (onGetStarted) {
      // If we are on the landing page, clicking Dashboard might just open the app view
      onGetStarted();
    } else {
      router.push("/");
    }
  };

  return (
    <nav className="fixed top-6 left-1/2 -translate-x-1/2 w-[95%] max-w-7xl z-[100] h-20 bg-warm-900/80 backdrop-blur-2xl rounded-full px-8 flex justify-between items-center shadow-[0_10px_30px_rgba(0,0,0,0.04)] border border-warm-100/10">
      <Link href="/" className="flex items-center gap-3 group cursor-pointer">
        <div className="w-10 h-10 bg-gradient-to-br from-accent to-rose-500 rounded-full flex items-center justify-center shadow-lg shadow-accent/20 group-hover:scale-110 transition-transform">
          <Brain className="w-5 h-5 text-white" />
        </div>
        <span className="text-xl font-syne font-bold tracking-tight text-warm-100">EmotionSense</span>
      </Link>
      <div className="flex items-center gap-8">
        {["Courses", "Methodology", "Testimonials"].map((link) => (
          <Link key={link} href={`/${link.toLowerCase()}`} className="text-xs font-syne font-bold text-warm-100/60 hover:text-accent transition-all uppercase tracking-widest hidden lg:block">
            {link}
          </Link>
        ))}
        <div className="w-px h-6 bg-warm-100/10 hidden lg:block" />
        <button 
          onClick={user ? handleDashboardClick : handleAuthClick}
          className="px-8 py-3 bg-accent text-white hover:bg-accent/80 rounded-full font-syne font-bold text-xs uppercase tracking-widest transition-all hover:scale-105 active:scale-95 shadow-xl hover:shadow-[0_10px_20px_-10px_rgba(2,132,199,0.3)]"
        >
          {user ? 'Dashboard' : 'Sign In'}
        </button>
      </div>
    </nav>
  );
}
