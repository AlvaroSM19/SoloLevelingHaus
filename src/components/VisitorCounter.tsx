"use client";
import { useEffect, useState } from 'react';
import { Users } from 'lucide-react';

export default function VisitorCounter() {
  const [mounted, setMounted] = useState(false);
  const [count, setCount] = useState<number | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    
    // Increment visit count on page load (only once per session)
    const hasVisited = sessionStorage.getItem('visited');
    
    const fetchCount = () => {
      fetch('/api/stats/visits')
        .then(res => res.json())
        .then(data => {
          setCount(data.count);
          setIsAdmin(data.isAdmin);
        })
        .catch(() => {});
    };

    if (!hasVisited) {
      // New visitor: increment first, then fetch
      fetch('/api/stats/visits', { method: 'POST' })
        .then(() => {
          sessionStorage.setItem('visited', 'true');
          fetchCount();
        })
        .catch(() => fetchCount());
    } else {
      // Returning visitor in same session: just fetch
      fetchCount();
    }
  }, [mounted]);

  // Render nothing during SSR or before hydration (no placeholder needed since admins only)
  if (!mounted) return null;
  
  // Only show to admins
  if (!isAdmin || count === null) return null;

  return (
    <div className="relative group">
      {/* Glow effect */}
      <div className="absolute -inset-0.5 bg-gradient-to-r from-pink-600 via-purple-600 to-blue-600 rounded-lg blur opacity-30 group-hover:opacity-50 transition duration-300"></div>
      
      {/* Main container */}
      <div className="relative flex flex-col items-center gap-0.5 px-4 py-2 rounded-lg bg-gradient-to-br from-purple-900/50 via-pink-900/50 to-blue-900/50 backdrop-blur-md border border-purple-400/40 shadow-xl">
        <div className="flex items-center gap-1.5">
          <Users className="w-4 h-4 text-pink-300" />
          <span className="text-sm font-bold bg-gradient-to-r from-pink-300 via-purple-300 to-blue-300 bg-clip-text text-transparent tracking-wide">{count.toLocaleString()}</span>
          <span className="text-[9px] text-emerald-400/90 font-semibold">(real)</span>
        </div>
        <span className="text-[9px] uppercase tracking-wider text-purple-200/80 font-semibold">Visits Today</span>
      </div>
    </div>
  );
}
