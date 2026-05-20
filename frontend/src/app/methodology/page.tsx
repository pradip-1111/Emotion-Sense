"use client";

import Navbar from "@/components/Navbar";

export default function MethodologyPage() {
  return (
    <div className="bg-warm-950 text-warm-100 min-h-screen">
      <Navbar />
      <div className="pt-40 px-6 max-w-7xl mx-auto">
        <h1 className="text-5xl font-serif font-bold mb-8 text-warm-100">Our Methodology</h1>
        <p className="text-xl text-warm-100/60 mb-12">Learn how our adaptive learning engine works to optimize your education.</p>
        <div className="p-20 border border-warm-100/10 rounded-3xl bg-warm-900/20 text-center">
           <p className="text-warm-100/40 font-syne font-bold uppercase tracking-widest">Detailed methodology research paper coming soon.</p>
        </div>
      </div>
    </div>
  );
}
