'use client';

import React, { useEffect, useState } from 'react';
import { Database, User, Volunteer, Event, Registration } from '@/lib/db';
import { Auth } from '@/lib/auth';
import Layout from '@/app/layout';
import { VolunteerShell } from '@/components/VolunteerShell';
import { formatDate } from '@/lib/utils';
import { Button } from '@/components/Primitives';

export default function MyEvents() {
  const [user, setUser] = useState<User | null>(null);
  const [volunteer, setVolunteer] = useState<Volunteer | null>(null);
  const [registrations, setRegistrations] = useState<{ reg: Registration; event: Event }[]>([]);

  useEffect(() => {
    const u = Auth.getSessionUser();
    setUser(u);

    if (u && u.role === 'volunteer') {
      const vol = Database.getVolunteerByUserId(u.id);
      if (vol) {
        setVolunteer(vol);
        loadRegistrations(vol.id);
      }
    }
  }, []);

  const loadRegistrations = (volId: string) => {
    const regs = Database.getRegistrations().filter(r => r.volunteer_id === volId);
    const events = Database.getEvents();
    const mapped = regs.map(r => {
      const ev = events.find(e => e.id === r.event_id);
      return ev ? { reg: r, event: ev } : null;
    }).filter((m): m is { reg: Registration; event: Event } => m !== null);
    setRegistrations(mapped);
  };

  const handleCancel = (eventId: string) => {
    if (!volunteer) return;
    const currentRegs = Database.getRegistrations();
    const updated = currentRegs.filter(r => !(r.volunteer_id === volunteer.id && r.event_id === eventId));
    Database.saveRegistrations(updated);
    loadRegistrations(volunteer.id);
    alert('Registration canceled.');
  };

  return (
    <Layout>
      <VolunteerShell user={user} activePath="/dashboard/events">
        <div className="space-y-8">
          <header className="border-b border-stone-200 pb-6">
            <span className="text-[10px] tracking-widest uppercase font-bold text-stone-400 block mb-2">Workspace Logs</span>
            <h1 className="text-3xl font-serif text-stone-900">Campaign Logs & Status</h1>
          </header>

          {registrations.length === 0 ? (
            <div className="border border-stone-200 p-12 text-center bg-white">
              <p className="text-stone-400 text-sm italic">You have not registered for any active campaigns.</p>
            </div>
          ) : (
            <div className="border border-stone-200 bg-white divide-y divide-stone-200">
              {registrations.map(({ reg, event }) => (
                <div key={reg.id} className="p-6 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                  <div className="md:col-span-6">
                    <span className="text-[9px] tracking-wider uppercase font-bold text-stone-400 block mb-1">{event.category}</span>
                    <h3 className="font-serif text-lg text-stone-900">{event.title}</h3>
                    <p className="text-xs text-stone-500 mt-1">{formatDate(event.date)} · {event.location}</p>
                  </div>
                  <div className="md:col-span-3">
                    <span className="text-[9px] tracking-wider uppercase text-stone-400 font-bold block mb-1">Status</span>
                    <span className={`text-[10px] font-semibold uppercase ${reg.status === 'approved' ? 'text-emerald-700' : reg.status === 'rejected' ? 'text-red-600' : 'text-stone-500'}`}>
                      {reg.status}
                    </span>
                  </div>
                  <div className="md:col-span-3 flex justify-end">
                    <Button 
                      variant="danger" 
                      onClick={() => handleCancel(event.id)}
                      className="py-2"
                    >
                      Withdraw
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </VolunteerShell>
    </Layout>
  );
}
