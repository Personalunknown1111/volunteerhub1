'use client';

import React from 'react';
import Link from 'next/link';
import { User } from '@/lib/db';

interface ShellProps {
  children: React.ReactNode;
  user: User | null;
  activePath: string;
}

export function VolunteerShell({ children, user, activePath }: ShellProps) {
  if (!user || user.role !== 'volunteer') {
    return (
      <div className="max-w-md mx-auto px-6 py-24 text-center">
        <h2 className="text-2xl font-serif text-stone-900 mb-4">Unauthorized Access</h2>
        <p className="text-stone-500 text-sm mb-6">You must be logged in as a volunteer to view this workspace.</p>
        <Link href="/auth?tab=login" className="px-4 py-2 bg-stone-900 text-white text-xs uppercase tracking-wider font-semibold rounded-[2px]">
          Sign In
        </Link>
      </div>
    );
  }

  const navItems = [
    { label: 'Overview', path: '/dashboard' },
    { label: 'My Projects', path: '/dashboard/events' },
    { label: 'Certificates', path: '/dashboard/certificates' },
    { label: 'Profile settings', path: '/dashboard/profile' }
  ];

  return (
    <div className="max-w-7xl mx-auto px-6 py-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        <aside className="lg:col-span-3 space-y-6">
          <div className="border border-stone-200 bg-white p-6">
            <span className="text-[10px] tracking-widest uppercase font-bold text-stone-400 block mb-2">Authenticated User</span>
            <h3 className="font-serif text-lg text-stone-900">{user.name}</h3>
            <span className="text-[10px] uppercase font-mono text-emerald-700 bg-emerald-50 px-2 py-0.5 border border-emerald-100 mt-2 inline-block">
              {user.role}
            </span>
          </div>

          <nav className="border border-stone-200 bg-white divide-y divide-stone-100 flex flex-col">
            {navItems.map(item => (
              <Link 
                key={item.path} 
                href={item.path}
                className={`px-6 py-4 text-xs font-semibold uppercase tracking-wider transition-colors ${activePath === item.path ? 'bg-stone-50 text-stone-900 border-l-2 border-stone-900' : 'text-stone-400 hover:text-stone-900 hover:bg-stone-50/50'}`}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </aside>

        <section className="lg:col-span-9">
          {children}
        </section>
      </div>
    </div>
  );
}
