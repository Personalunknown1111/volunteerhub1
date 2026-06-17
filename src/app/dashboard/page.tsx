'use client';

import React, { useEffect, useState } from 'react';
import { Database, User, Volunteer, Event, Registration } from '@/lib/db';
import { Auth } from '@/lib/auth';
import Layout from '@/app/layout';
import { VolunteerShell } from '@/components/VolunteerShell';
import { formatDate } from '@/lib/utils';
import Link from 'next/link';

export default function VolunteerDashboard() {
  const [user, setUser] = useState<User | null>(null);
  const [volunteer, setVolunteer] = useState<Volunteer | null>(null);
  const [metrics, setMetrics] = useState({ joinedEvents: 0, hours: 0, certificates: 0, completion: 0 });
  const [upcomingEvents, setUpcomingEvents] = useState<{ event: Event; reg: Registration }[]>([]);

  useEffect(() => {
    const u = Auth.getSessionUser();
    setUser(u);

    if (u && u.role === 'volunteer') {
      const vol = Database.getVolunteerByUserId(u.id);
      if (vol) {
        setVolunteer(vol);
        const regs = Database.getRegistrations().filter(r => r.volunteer_id === vol.id);
        const certs = Database.getCertificates().filter(c => c.volunteer_id === vol.id);
        const events = Database.getEvents();

        // Calculate profile completion metric
        let filledCount = 0;
        const fields: (keyof Volunteer)[] = ['skills', 'availability', 'address', 'gender', 'dob', 'emergency_contact'];
        fields.forEach(f => {
          const val = vol[f];
          if (Array.isArray(val) ? val.length > 0 : !!val) {
            filledCount++;
          }
        });
        const completionPct = Math.round((filledCount / fields.length) * 100);

        setMetrics({
          joinedEvents: regs.filter(r => r.status === 'approved').length,
          hours: vol.hours_completed,
          certificates: certs.length,
          completion: completionPct
        });

        // Filter incoming operations
        const matchedUpcoming = regs
          .map(r => {
            const ev = events.find(e => e.id === r.event_id);
            return ev ? { event: ev, reg: r } : null;
          })
          .filter((item): item is { event: Event; reg: Registration } => 
            item !== null && new Date(item.event.date) >= new Date()
          );
        setUpcomingEvents(matchedUpcoming);
      }
    }
  }, []);

  return (
    <Layout>
      <VolunteerShell user={user} activePath="/dashboard">
        <div className="space-y-12">
          {/* Section Heading */}
          <header className="border-b border-stone-200 pb-6">
            <span className="text-[10px] tracking-widest uppercase font-bold text-stone-400 block mb-2">Workspace Overview</span>
            <h1 className="text-3xl font-serif text-stone-900">Volunteer Ledgers</h1>
          </header>

          {/* Metrics Grid */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="border border-stone-200 p-6 bg-white">
              <span className="text-[9px] uppercase tracking-wider text-stone-400 font-bold block mb-2">Total Hours</span>
              <span className="text-4xl font-serif text-stone-900">{metrics.hours}</span>
              <span className="text-[10px] text-emerald-700 block mt-2 font-mono">Rank #1 Ledger</span>
            </div>
            <div className="border border-stone-200 p-6 bg-white">
              <span className="text-[9px] uppercase tracking-wider text-stone-400 font-bold block mb-2">Events Joined</span>
              <span className="text-4xl font-serif text-stone-900">{metrics.joinedEvents}</span>
              <span className="text-[10px] text-stone-400 block mt-2">Approved entries</span>
            </div>
            <div className="border border-stone-200 p-6 bg-white">
              <span className="text-[9px] uppercase tracking-wider text-stone-400 font-bold block mb-2">Certificates</span>
              <span className="text-4xl font-serif text-stone-900">{metrics.certificates}</span>
              <span className="text-[10px] text-stone-400 block mt-2">Printable records</span>
            </div>
            <div className="border border-stone-200 p-6 bg-white">
              <span className="text-[9px] uppercase tracking-wider text-stone-400 font-bold block mb-2">Profile Matrix</span>
              <span className="text-4xl font-serif text-stone-900">{metrics.completion}%</span>
              <div className="w-full bg-stone-100 h-1 mt-3 rounded-none overflow-hidden">
                <div className="bg-stone-900 h-1" style={{ width: `${metrics.completion}%` }}></div>
              </div>
            </div>
          </div>

          {/* Gamification Badge Display */}
          {volunteer && (
            <div className="border border-stone-900 bg-white p-8 flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="space-y-2 text-center md:text-left">
                <span className="text-[9px] uppercase tracking-wider text-stone-400 font-bold">Gamification Tiers</span>
                <h3 className="font-serif text-2xl text-stone-900">Current Standing: {volunteer.badge} Volunteer</h3>
                <p className="text-stone-500 text-xs max-w-lg">
                  Accumulate service verification hours to progress through our ranking system: Bronze (0h), Silver (40h), Gold (80h), and Star (120h).
                </p>
              </div>
              <div className="border-2 border-stone-900 px-6 py-4 font-serif text-xl bg-stone-50 tracking-wider">
                {volunteer.badge === 'Bronze' && '🥉 BRONZE'}
                {volunteer.badge === 'Silver' && '🥈 SILVER'}
                {volunteer.badge === 'Gold' && '🥇 GOLD'}
                {volunteer.badge === 'Star' && '⭐ STAR PARTNER'}
              </div>
            </div>
          )}

          {/* Upcoming Schedule */}
          <div className="space-y-6">
            <h3 className="font-serif text-xl text-stone-900">Upcoming Assignments</h3>
            {upcomingEvents.length === 0 ? (
              <div className="border border-stone-200 p-8 text-center bg-white">
                <p className="text-stone-400 text-xs italic">No active registrations on schedule.</p>
                <Link href="/events" className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 uppercase tracking-wider block mt-4">
                  Browse Campaigns
                </Link>
              </div>
            ) : (
              <div className="border border-stone-200 bg-white divide-y divide-stone-100">
                {upcomingEvents.map(({ event, reg }) => (
                  <div key={event.id} className="p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div>
                      <span className="text-[9px] tracking-wider uppercase font-bold text-stone-400 block mb-1">{event.category}</span>
                      <h4 className="font-serif text-base text-stone-900">{event.title}</h4>
                      <p className="text-stone-500 text-xs mt-1">{formatDate(event.date)} · {event.location}</p>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className={`text-[10px] uppercase font-semibold ${reg.status === 'approved' ? 'text-emerald-700' : 'text-stone-400'}`}>
                        {reg.status}
                      </span>
                      <Link href={`/events?id=${event.id}`} className="px-3 py-1.5 border border-stone-200 hover:border-stone-900 text-stone-900 text-[10px] font-semibold tracking-wider uppercase transition-colors">
                        View Info
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </VolunteerShell>
    </Layout>
  );
}
