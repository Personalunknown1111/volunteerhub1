'use client';

import React, { useState, useEffect } from 'react';
import { Database, User, Volunteer, Event } from '@/lib/db';
import { Auth } from '@/lib/auth';
import Layout from '@/app/layout';
import { AdminShell } from '@/components/AdminShell';
import { Button, Input, Select } from '@/components/Primitives';

export default function AdminEvents() {
  const [user, setUser] = useState<User | null>(null);
  const [events, setEvents] = useState<Event[]>([]);
  const [editingEvent, setEditingEvent] = useState<Event | null>(null);

  // Form values
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [date, setDate] = useState('');
  const [requiredVols, setRequiredVols] = useState(5);
  const [category, setCategory] = useState('Environment');
  const [requiredSkills, setRequiredSkills] = useState('');
  const [imageUrl, setImageUrl] = useState('');

  // AI Recommendations
  const [recommendations, setRecommendations] = useState<{ volunteer: Volunteer; user: User; matchScore: number; matchedSkills: string[] }[]>([]);

  useEffect(() => {
    setUser(Auth.getSessionUser());
    loadEvents();
  }, []);

  const loadEvents = () => {
    setEvents(Database.getEvents());
  };

  // Recalculate AI suggestions live as user updates the skill inputs
  useEffect(() => {
    const skillsList = requiredSkills
      .split(',')
      .map(s => s.trim())
      .filter(s => s.length > 0);

    if (skillsList.length > 0) {
      const recs = Database.getEventRecommendations(skillsList);
      setRecommendations(recs.slice(0, 5)); // Limit to top 5 matches
    } else {
      setRecommendations([]);
    }
  }, [requiredSkills]);

  const handleCreateOrUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !date || !category) {
      alert('Required fields must be completed.');
      return;
    }

    const currentEvents = Database.getEvents();

    if (editingEvent) {
      // Modify existing campaign
      const updated = currentEvents.map(ev => 
        ev.id === editingEvent.id 
          ? { 
              ...ev, 
              title, 
              description, 
              location, 
              date: new Date(date).toISOString(), 
              required_volunteers: Number(requiredVols), 
              category, 
              required_skills: requiredSkills.split(',').map(s => s.trim()).filter(s => s.length > 0),
              imageUrl: imageUrl || '/images/hero.png'
            }
          : ev
      );
      Database.saveEvents(updated);
      alert('Campaign successfully updated.');
    } else {
      // Create new campaign
      const newEvent: Event = {
        id: `evt-${Date.now()}`,
        title,
        description,
        location,
        date: new Date(date).toISOString(),
        required_volunteers: Number(requiredVols),
        category,
        required_skills: requiredSkills.split(',').map(s => s.trim()).filter(s => s.length > 0),
        imageUrl: imageUrl || '/images/hero.png'
      };
      Database.saveEvents([...currentEvents, newEvent]);
      alert('Campaign successfully launched.');
    }
    
    resetForm();
    loadEvents();
  };

  const handleEditSelect = (ev: Event) => {
    setEditingEvent(ev);
    setTitle(ev.title);
    setDescription(ev.description || '');
    setLocation(ev.location || '');
    // Format date string for datetime-local value format
    const formattedDate = ev.date ? new Date(ev.date).toISOString().slice(0, 16) : '';
    setDate(formattedDate);
    setRequiredVols(ev.required_volunteers);
    setCategory(ev.category);
    setRequiredSkills(ev.required_skills.join(', '));
    setImageUrl(ev.imageUrl || '');
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to remove this campaign?')) {
      const remaining = Database.getEvents().filter(e => e.id !== id);
      Database.saveEvents(remaining);
      loadEvents();
      alert('Campaign removed.');
    }
  };

  const resetForm = () => {
    setEditingEvent(null);
    setTitle('');
    setDescription('');
    setLocation('');
    setDate('');
    setRequiredVols(5);
    setCategory('Environment');
    setRequiredSkills('');
    setImageUrl('');
    setRecommendations([]);
  };

  return (
    <Layout>
      <AdminShell user={user} activePath="/admin/events">
        <div className="space-y-12">
          {/* Section Header */}
          <header className="border-b border-stone-200 pb-6">
            <span className="text-[10px] tracking-widest uppercase font-bold text-stone-400 block mb-2">Systems Director</span>
            <h1 className="text-3xl font-serif text-stone-900">Manage Operational Campaigns</h1>
          </header>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            {/* Create / Edit Form */}
            <form onSubmit={handleCreateOrUpdate} className="lg:col-span-7 border border-stone-200 bg-white p-8 space-y-6">
              <span className="text-[9px] uppercase tracking-wider font-bold text-orange-600 block mb-2">
                {editingEvent ? `Modify Campaign: ${editingEvent.title}` : 'Launch New Campaign'}
              </span>

              <Input 
                label="Campaign Title" 
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Tree Plantation Drive"
              />
              <div className="grid grid-cols-2 gap-4">
                <Select 
                  label="Category Classification"
                  options={[
                    { label: 'Environment', value: 'Environment' },
                    { label: 'Community Support', value: 'Community Support' },
                    { label: 'Healthcare', value: 'Healthcare' },
                    { label: 'Education', value: 'Education' }
                  ]}
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                />
                <Input 
                  label="Date and Execution Time" 
                  type="datetime-local"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <Input 
                  label="Deployment Location" 
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g. City Wellness Center"
                />
                <Input 
                  label="Required Personnel Count" 
                  type="number"
                  value={requiredVols}
                  onChange={(e) => setRequiredVols(Number(e.target.value))}
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-[10px] uppercase tracking-wider text-stone-400 font-semibold">Campaign Description</label>
                <textarea 
                  className="w-full px-3 py-2 border border-stone-200 focus:border-stone-900 bg-white text-stone-900 text-sm focus:outline-none rounded-[2px]"
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Provide scope, expectations, and volunteer objectives..."
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input 
                  label="Required Capabilities / Skills (Comma Separated)" 
                  value={requiredSkills}
                  onChange={(e) => setRequiredSkills(e.target.value)}
                  placeholder="Photography, First Aid, Social Media"
                />
                <Input 
                  label="Campaign Cover Image URL" 
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="/images/gallery-1.png"
                />
              </div>

              <div className="pt-4 border-t border-stone-100 flex justify-between">
                {editingEvent && (
                  <Button type="button" variant="secondary" onClick={resetForm}>
                    Cancel Modifying
                  </Button>
                )}
                <Button type="submit" className="px-6 py-3 ml-auto">
                  {editingEvent ? 'Save Changes' : 'Deploy Campaign'}
                </Button>
              </div>
            </form>

            {/* AI Volunteer Recommendation Engine */}
            <aside className="lg:col-span-5 space-y-6">
              <div className="border border-stone-900 bg-white p-6">
                <span className="text-[9px] uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2.5 py-1 font-bold inline-block mb-3 border border-emerald-100 font-mono">
                  AI Recommendation Engine
                </span>
                <h3 className="font-serif text-xl text-stone-900 mb-2">Matching Personnel</h3>
                <p className="text-stone-500 text-xs leading-relaxed mb-6">
                  Input target capabilities inside the skills field to let our matcher run a Jaccard alignment over our partner registry database.
                </p>

                {recommendations.length === 0 ? (
                  <div className="border border-dashed border-stone-200 p-8 text-center text-xs text-stone-400 italic">
                    Specify skills (e.g. &quot;Photography&quot;) on the left to see recommendations.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {recommendations.map(({ volunteer: vol, user: usr, matchScore, matchedSkills }) => (
                      <div key={vol.id} className="p-4 border border-stone-200 bg-stone-50/50 flex justify-between items-start">
                        <div>
                          <span className="font-serif text-sm font-semibold text-stone-950 block">{usr.name}</span>
                          <span className="text-[10px] text-stone-400 mt-0.5 block">{usr.email}</span>
                          
                          <div className="flex flex-wrap gap-1 mt-2.5">
                            {matchedSkills.map(ms => (
                              <span key={ms} className="text-[8px] bg-stone-900 text-white px-1.5 py-0.5 uppercase tracking-wider font-semibold">
                                {ms}
                              </span>
                            ))}
                          </div>
                        </div>
                        <div className="text-right">
                          <span className="text-emerald-700 font-mono font-bold text-xs">{matchScore}% Match</span>
                          <span className="text-[8px] uppercase tracking-wider font-semibold text-stone-400 block mt-1">Jaccard Alignment</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </aside>
          </div>

          {/* Active Campaigns Management List */}
          <div className="border border-stone-200 bg-white">
            <div className="p-6 border-b border-stone-200">
              <h3 className="font-serif text-xl text-stone-900">Platform Campaign Catalog</h3>
            </div>
            <div className="divide-y divide-stone-100">
              {events.map(ev => (
                <div key={ev.id} className="p-6 flex flex-col md:flex-row items-center justify-between gap-6">
                  <div className="flex items-center gap-4">
                    <div 
                      className="w-16 h-16 bg-stone-100 bg-cover bg-center border border-stone-200 shrink-0"
                      style={{ backgroundImage: `url('${ev.imageUrl || '/images/hero.png'}')` }}
                    />
                    <div>
                      <span className="text-[9px] uppercase tracking-wider font-bold text-stone-400">{ev.category}</span>
                      <h4 className="font-serif text-base text-stone-900 mt-0.5">{ev.title}</h4>
                      <p className="text-stone-500 text-xs mt-1">{ev.location} · {new Date(ev.date).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="secondary" className="px-3 py-1.5" onClick={() => handleEditSelect(ev)}>
                      Modify
                    </Button>
                    <Button variant="danger" className="px-3 py-1.5" onClick={() => handleDelete(ev.id)}>
                      Remove
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </AdminShell>
    </Layout>
  );
}
