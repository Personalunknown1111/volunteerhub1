'use client';

import React, { useState, useEffect } from 'react';
import { Database, Event, Registration, Volunteer } from '@/lib/db';
import { Auth } from '@/lib/auth';
import Layout from '@/app/layout';
import { Button, Select, Input } from '@/components/Primitives';
import { formatDate } from '@/lib/utils';

export default function Events() {
  const [events, setEvents] = useState<Event[]>([]);
  const [filteredEvents, setFilteredEvents] = useState<Event[]>([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [user, setUser] = useState<any>(null);
  const [volunteer, setVolunteer] = useState<Volunteer | null>(null);
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [activeEvent, setActiveEvent] = useState<Event | null>(null);

  // Load Initial Data
  useEffect(() => {
    const list = Database.getEvents();
    setEvents(list);
    setFilteredEvents(list);
    
    const u = Auth.getSessionUser();
    setUser(u);
    if (u && u.role === 'volunteer') {
      const vol = Database.getVolunteerByUserId(u.id);
      if (vol) {
        setVolunteer(vol);
        setRegistrations(Database.getRegistrations().filter(r => r.volunteer_id === vol.id));
      }
    }

    // Direct link option
    if (typeof window !== 'undefined') {
      const urlParams = new URLSearchParams(window.location.search);
      const id = urlParams.get('id');
      if (id) {
        const matched = list.find(e => e.id === id);
        if (matched) setActiveEvent(matched);
      }
    }
  }, []);

  // Filter Handling
  useEffect(() => {
    let result = events;
    if (search.trim() !== '') {
      const q = search.toLowerCase();
      result = result.filter(e => 
        e.title.toLowerCase().includes(q) || 
        e.description.toLowerCase().includes(q) || 
        e.required_skills.some(s => s.toLowerCase().includes(q))
      );
    }
    if (category !== 'All') {
      result = result.filter(e => e.category === category);
    }
    setFilteredEvents(result);
  }, [search, category, events]);

  const handleJoin = (event: Event) => {
    if (!user) {
      window.location.href = '/auth?tab=login';
      return;
    }
    if (!volunteer) {
      alert('Please complete your volunteer profile to sign up.');
      window.location.href = '/dashboard/profile';
      return;
    }

    const currentRegs = Database.getRegistrations();
    const exists = currentRegs.find(r => r.volunteer_id === volunteer.id && r.event_id === event.id);

    if (exists) {
      alert('You have already registered for this event.');
      return;
    }

    const newReg: Registration = {
      id: `reg-${Date.now()}`,
      volunteer_id: volunteer.id,
      event_id: event.id,
      status: 'pending',
      created_at: new Date().toISOString()
    };

    const updated = [...currentRegs, newReg];
    Database.saveRegistrations(updated);
    setRegistrations(updated.filter(r => r.volunteer_id === volunteer.id));
    alert('Registration submitted. Awaiting administrator review.');
  };

  const handleCancel = (eventId: string) => {
    if (!volunteer) return;
    const currentRegs = Database.getRegistrations();
    const updated = currentRegs.filter(r => !(r.volunteer_id === volunteer.id && r.event_id === eventId));
    Database.saveRegistrations(updated);
    setRegistrations(updated.filter(r => r.volunteer_id === volunteer.id));
    alert('Registration canceled.');
  };

  const getRegStatus = (eventId: string) => {
    const r = registrations.find(reg => reg.event_id === eventId);
    return r ? r.status : null;
  };

  const categories = ['All', ...Array.from(new Set(events.map(e => e.category)))];

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-6 py-16">
        <header className="border-b border-stone-200 pb-8 mb-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <span className="text-[10px] tracking-widest uppercase font-bold text-stone-400 block mb-2">Operational Registry</span>
            <h1 className="text-4xl font-serif text-stone-900">Explore Open Campaigns</h1>
          </div>
          <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto">
            <Input 
              placeholder="Search by title, skill, or scope..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="max-w-xs"
            />
            <Select 
              options={categories.map(c => ({ label: c, value: c }))}
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="max-w-[180px]"
            />
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Main Grid List */}
          <div className={`${activeEvent ? 'lg:col-span-7' : 'lg:col-span-12'} space-y-8`}>
            {filteredEvents.length === 0 ? (
              <div className="border border-stone-200 p-12 text-center bg-white">
                <p className="text-stone-400 text-sm italic">No campaigns found matching current query criteria.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {filteredEvents.map(evt => {
                  const status = getRegStatus(evt.id);
                  return (
                    <div 
                      key={evt.id} 
                      onClick={() => setActiveEvent(evt)}
                      className={`border p-6 bg-white flex flex-col justify-between cursor-pointer transition-all hover:shadow-[0_2px_8px_rgba(0,0,0,0.02)] min-h-[300px] ${activeEvent?.id === evt.id ? 'border-stone-950' : 'border-stone-200'}`}
                    >
                      <div>
                        {evt.imageUrl && (
                          <img 
                            src={evt.imageUrl} 
                            alt={evt.title}
                            className="w-full h-36 object-cover border border-stone-200 mb-4"
                          />
                        )}
                        <div className="flex items-center justify-between mb-3">
                          <span className="text-[9px] tracking-wider font-semibold uppercase text-stone-400">{evt.category}</span>
                          <span className="text-[10px] text-stone-500 font-mono">{formatDate(evt.date).split('at')[0]}</span>
                        </div>
                        <h3 className="font-serif text-lg text-stone-900 mb-2">{evt.title}</h3>
                        <p className="text-stone-500 text-xs line-clamp-3 leading-relaxed mb-4">{evt.description}</p>
                      </div>
                      <div>
                        <div className="flex flex-wrap gap-1 mb-4">
                          {evt.required_skills.map(s => (
                            <span key={s} className="px-2 py-0.5 border border-stone-100 bg-stone-50 text-[8px] uppercase tracking-wider text-stone-500">
                              {s}
                            </span>
                          ))}
                        </div>
                        <div className="flex items-center justify-between pt-2 border-t border-stone-100">
                          <span className="text-[10px] text-stone-400 font-medium">Volunteers required: {evt.required_volunteers}</span>
                          {status ? (
                            <span className={`text-[10px] font-semibold uppercase ${status === 'approved' ? 'text-emerald-700' : status === 'rejected' ? 'text-red-600' : 'text-stone-500'}`}>
                              {status}
                            </span>
                          ) : (
                            <span className="text-[10px] text-emerald-700 font-semibold uppercase">Open</span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Details Panel */}
          {activeEvent && (
            <aside className="lg:col-span-5 border border-stone-900 p-8 bg-white sticky top-6 self-start">
              <div className="flex items-center justify-between border-b border-stone-200 pb-4 mb-6">
                <span className="text-[10px] tracking-widest uppercase font-bold text-stone-400">Campaign Details</span>
                <button 
                  onClick={() => setActiveEvent(null)}
                  className="text-stone-400 hover:text-stone-900 font-semibold text-xs"
                >
                  [CLOSE]
                </button>
              </div>

              <h2 className="text-3xl font-serif text-stone-900 mb-4">{activeEvent.title}</h2>
              {activeEvent.imageUrl && (
                <img 
                  src={activeEvent.imageUrl} 
                  alt={activeEvent.title}
                  className="w-full h-48 object-cover border border-stone-200 mb-6"
                />
              )}
              <div className="space-y-4 text-xs font-medium text-stone-500 mb-6">
                <div className="flex justify-between border-b border-stone-100 pb-2">
                  <span>Category</span>
                  <span className="text-stone-900 uppercase font-semibold">{activeEvent.category}</span>
                </div>
                <div className="flex justify-between border-b border-stone-100 pb-2">
                  <span>Location</span>
                  <span className="text-stone-900">{activeEvent.location}</span>
                </div>
                <div className="flex justify-between border-b border-stone-100 pb-2">
                  <span>Date & Time</span>
                  <span className="text-stone-900">{formatDate(activeEvent.date)}</span>
                </div>
              </div>

              <h4 className="text-[10px] uppercase tracking-wider text-stone-400 font-bold mb-2">Description</h4>
              <p className="text-stone-600 text-sm leading-relaxed mb-6">{activeEvent.description}</p>

              <h4 className="text-[10px] uppercase tracking-wider text-stone-400 font-bold mb-3">Required Capabilities</h4>
              <div className="flex flex-wrap gap-1 mb-8">
                {activeEvent.required_skills.map(s => (
                  <span key={s} className="px-3 py-1 border border-stone-200 bg-stone-50 text-[10px] uppercase tracking-wider text-stone-600">
                    {s}
                  </span>
                ))}
              </div>

              {getRegStatus(activeEvent.id) ? (
                <div className="space-y-4">
                  <div className="p-4 border border-stone-200 bg-stone-50/50 text-center text-xs text-stone-500 rounded-[2px]">
                    Status: <span className="font-semibold uppercase text-stone-900">{getRegStatus(activeEvent.id)}</span>
                  </div>
                  <Button 
                    variant="danger" 
                    onClick={() => handleCancel(activeEvent.id)}
                    className="w-full py-3"
                  >
                    Withdraw Registration
                  </Button>
                </div>
              ) : (
                <Button 
                  onClick={() => handleJoin(activeEvent)}
                  className="w-full py-3"
                >
                  Request Assignment
                </Button>
              )}
            </aside>
          )}
        </div>
      </div>
    </Layout>
  );
}
