'use client';

import React, { useEffect, useState } from 'react';
import { Auth } from '@/lib/auth';
import { User } from '@/lib/db';
import { EditorialNav, EditorialFooter } from '@/components/EditorialLayout';
import './globals.css';

export default function Layout({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [currentPath, setCurrentPath] = useState<string | undefined>(undefined);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    setUser(Auth.getSessionUser());
    setCurrentPath(window.location.pathname);

    const handleAuthChange = () => {
      setUser(Auth.getSessionUser());
    };
    window.addEventListener('storage', handleAuthChange);
    const interval = setInterval(handleAuthChange, 1000);

    return () => {
      window.removeEventListener('storage', handleAuthChange);
      clearInterval(interval);
    };
  }, []);

  const handleLogout = () => {
    Auth.logout();
    setUser(null);
    window.location.href = '/';
  };

  return (
    <html lang="en">
      <body>
        <div className="min-h-screen flex flex-col bg-stone-50">
          <EditorialNav currentPath={mounted ? currentPath : undefined} user={mounted ? user : null} onLogout={handleLogout} />
          <main className="flex-1">
            {mounted ? children : null}
          </main>
          <EditorialFooter />
        </div>
      </body>
    </html>
  );
}
