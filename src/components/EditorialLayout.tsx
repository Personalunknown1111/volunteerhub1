import React from 'react';
import Link from 'next/link';
import { Database } from '@/lib/db';

interface NavProps {
  currentPath?: string;
  user?: any;
  onLogout?: () => void;
}

export function EditorialNav({ currentPath, user, onLogout }: NavProps) {
  const [logoImageUrl, setLogoImageUrl] = React.useState("/images/logo.png");

  React.useEffect(() => {
    if (typeof window !== 'undefined') {
      const config = Database.getSiteConfig();
      if (config && config.logoImageUrl) {
        setLogoImageUrl(config.logoImageUrl);
      }
    }
  }, []);

  return (
    <header className="border-b border-stone-200 bg-white">
      <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
        <div className="flex items-center gap-10">
          <Link href="/" className="font-serif text-2xl tracking-tight text-stone-900 hover:opacity-80 transition-opacity flex items-center gap-3">
            <img src={logoImageUrl} alt="Logo" className="w-8 h-8 object-contain" />
            <span>VolunteerHub</span><span className="text-orange-600">.</span>
          </Link>
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-stone-500">
            <Link href="/" className={`hover:text-orange-600 transition-colors ${currentPath === '/' ? 'text-orange-600 border-b border-orange-600 pb-1' : ''}`}>Home</Link>
            <Link href="/about" className={`hover:text-orange-600 transition-colors ${currentPath === '/about' ? 'text-orange-600 border-b border-orange-600 pb-1' : ''}`}>About</Link>
            <Link href="/events" className={`hover:text-orange-600 transition-colors ${currentPath === '/events' ? 'text-orange-600 border-b border-orange-600 pb-1' : ''}`}>Explore Events</Link>
            <Link href="/#social-media" className="hover:text-orange-600 transition-colors">Social Media</Link>
          </nav>
        </div>

        <div className="flex items-center gap-4 text-sm">
          {user ? (
            <>
              {user.role === 'admin' ? (
                <Link href="/admin" className="px-4 py-2 border border-orange-600 text-orange-600 font-medium hover:bg-orange-50/50 transition-all text-xs tracking-wider uppercase rounded-[2px]">
                  Admin Panel
                </Link>
              ) : (
                <Link href="/dashboard" className="px-4 py-2 border border-orange-600 text-orange-600 font-medium hover:bg-orange-50/50 transition-all text-xs tracking-wider uppercase rounded-[2px]">
                  My Dashboard
                </Link>
              )}
              <button 
                onClick={onLogout}
                className="text-stone-500 hover:text-orange-600 text-xs tracking-wider uppercase"
              >
                Sign Out
              </button>
            </>
          ) : (
            <>
              <Link href="/auth?tab=login" className="text-stone-500 hover:text-orange-600 transition-colors text-xs tracking-wider uppercase">
                Sign In
              </Link>
              <Link href="/auth?tab=register" className="px-4 py-2 bg-orange-600 text-white font-medium hover:bg-orange-700 transition-colors text-xs tracking-wider uppercase rounded-[2px]">
                Join Hub
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

export function EditorialFooter() {
  return (
    <footer className="border-t border-stone-200 bg-white py-12 mt-auto">
      <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="text-xs text-stone-400">
          © 2026 VolunteerHub Inc. All rights reserved. Print edition standard.
        </div>
        <div className="flex gap-8 text-xs text-stone-400">
          <a href="#" className="hover:text-stone-900 transition-colors">Privacy Principles</a>
          <a href="#" className="hover:text-stone-900 transition-colors">Terms of Operations</a>
          <a href="#" className="hover:text-stone-900 transition-colors">Supabase Integrations</a>
        </div>
      </div>
    </footer>
  );
}
