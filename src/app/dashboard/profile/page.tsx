'use client';

import React, { useEffect, useState } from 'react';
import { Database, User, Volunteer } from '@/lib/db';
import { Auth } from '@/lib/auth';
import Layout from '@/app/layout';
import { VolunteerShell } from '@/components/VolunteerShell';
import { Button, Input, Select } from '@/components/Primitives';

export default function Profile() {
  const [user, setUser] = useState<User | null>(null);
  const [volunteer, setVolunteer] = useState<Volunteer | null>(null);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [skills, setSkills] = useState('');
  const [availability, setAvailability] = useState('Weekends');
  const [emergency, setEmergency] = useState('');

  useEffect(() => {
    const u = Auth.getSessionUser();
    setUser(u);

    if (u && u.role === 'volunteer') {
      const vol = Database.getVolunteerByUserId(u.id);
      if (vol) {
        setVolunteer(vol);
        setName(u.name);
        setPhone(u.phone || '');
        setAddress(vol.address);
        setSkills(vol.skills.join(', '));
        setAvailability(vol.availability);
        setEmergency(vol.emergency_contact);
      }
    }
  }, []);

  const handleUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !volunteer) return;

    // Save User details
    const currentUsers = Database.getUsers();
    const updatedUsers = currentUsers.map(u => 
      u.id === user.id ? { ...u, name, phone } : u
    );
    Database.saveUsers(updatedUsers);
    
    // Save Volunteer details
    const currentVols = Database.getVolunteers();
    const updatedVols = currentVols.map(v => 
      v.id === volunteer.id ? { 
        ...v, 
        address, 
        skills: skills.split(',').map(s => s.trim()).filter(s => s.length > 0), 
        availability, 
        emergency_contact: emergency 
      } : v
    );
    Database.saveVolunteers(updatedVols);

    // Update session store
    const updatedUserObj = updatedUsers.find(u => u.id === user.id) || null;
    Auth.setSessionUser(updatedUserObj);

    alert('Information saved successfully.');
  };

  return (
    <Layout>
      <VolunteerShell user={user} activePath="/dashboard/profile">
        <div className="space-y-8">
          <header className="border-b border-stone-200 pb-6">
            <span className="text-[10px] tracking-widest uppercase font-bold text-stone-400 block mb-2">Workspace Settings</span>
            <h1 className="text-3xl font-serif text-stone-900">Profile Parameters</h1>
          </header>

          <form onSubmit={handleUpdate} className="border border-stone-200 bg-white p-8 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Input 
                label="Full Name" 
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
              <Input 
                label="Phone Number" 
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Input 
                label="Mailing Address" 
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />
              <Select 
                label="Availability Status"
                options={[
                  { label: 'Weekends Only', value: 'Weekends' },
                  { label: 'Weekdays Only', value: 'Weekdays' },
                  { label: 'Flexible / On-Call', value: 'Flexible' }
                ]}
                value={availability}
                onChange={(e) => setAvailability(e.target.value)}
              />
            </div>
            <Input 
              label="Capabilities / Skills (Comma Separated)" 
              value={skills}
              onChange={(e) => setSkills(e.target.value)}
              placeholder="e.g. Photography, React development, Event coordination"
            />
            <Input 
              label="Emergency Contacts" 
              value={emergency}
              onChange={(e) => setEmergency(e.target.value)}
            />
            <div className="pt-4 border-t border-stone-100 flex justify-end">
              <Button type="submit" className="px-6 py-3">
                Save Changes
              </Button>
            </div>
          </form>
        </div>
      </VolunteerShell>
    </Layout>
  );
}
