'use client';

import React, { useEffect, useState } from 'react';
import { Database, User, Volunteer } from '@/lib/db';
import { Auth } from '@/lib/auth';
import Layout from '@/app/layout';
import { AdminShell } from '@/components/AdminShell';
import { Input, Select, Button } from '@/components/Primitives';

export default function AdminVolunteers() {
  const [user, setUser] = useState<User | null>(null);
  const [volunteers, setVolunteers] = useState<{ volunteer: Volunteer; user: User }[]>([]);
  const [filtered, setFiltered] = useState<{ volunteer: Volunteer; user: User }[]>([]);
  const [search, setSearch] = useState('');
  const [availability, setAvailability] = useState('All');

  useEffect(() => {
    const u = Auth.getSessionUser();
    setUser(u);

    const vols = Database.getVolunteers();
    const users = Database.getUsers();
    
    const mapped = vols.map(v => {
      const usr = users.find(us => us.id === v.user_id);
      return usr ? { volunteer: v, user: usr } : null;
    }).filter((m): m is { volunteer: Volunteer; user: User } => m !== null);

    setVolunteers(mapped);
    setFiltered(mapped);
  }, []);

  useEffect(() => {
    let result = volunteers;
    
    if (search.trim() !== '') {
      const q = search.toLowerCase();
      result = result.filter(v => 
        v.user.name.toLowerCase().includes(q) || 
        v.volunteer.skills.some(s => s.toLowerCase().includes(q))
      );
    }

    if (availability !== 'All') {
      result = result.filter(v => v.volunteer.availability === availability);
    }

    setFiltered(result);
  }, [search, availability, volunteers]);

  const exportCSV = () => {
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "Name,Email,Phone,Skills,Availability,Hours Completed,Badge\n";
    
    filtered.forEach(v => {
      const skillsStr = `"${v.volunteer.skills.join(', ')}"`;
      const row = `${v.user.name},${v.user.email},${v.user.phone || ''},${skillsStr},${v.volunteer.availability},${v.volunteer.hours_completed},${v.volunteer.badge}\n`;
      csvContent += row;
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "volunteer_report.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <Layout>
      <AdminShell user={user} activePath="/admin/volunteers">
        <div className="space-y-8">
          <header className="border-b border-stone-200 pb-6 flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
            <div>
              <span className="text-[10px] tracking-widest uppercase font-bold text-stone-400 block mb-2">Systems Directory</span>
              <h1 className="text-3xl font-serif text-stone-900">Volunteer Roster</h1>
            </div>
            <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto">
              <Input 
                placeholder="Search name, capability..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="max-w-xs"
              />
              <Select 
                options={[
                  { label: 'All Availability', value: 'All' },
                  { label: 'Weekends', value: 'Weekends' },
                  { label: 'Weekdays', value: 'Weekdays' },
                  { label: 'Flexible', value: 'Flexible' }
                ]}
                value={availability}
                onChange={(e) => setAvailability(e.target.value)}
                className="max-w-[160px]"
              />
              <Button onClick={exportCSV} variant="secondary">
                Export CSV
              </Button>
            </div>
          </header>

          <div className="border border-stone-200 bg-white overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-stone-200 bg-stone-50/50 uppercase font-semibold text-stone-400 font-mono">
                  <th className="p-4">Volunteer Partner</th>
                  <th className="p-4">Availability</th>
                  <th className="p-4">Capabilities / Skills</th>
                  <th className="p-4 text-center">Service Hours</th>
                  <th className="p-4 text-right">Standing</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 font-medium text-stone-600">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-stone-400 italic">
                      No matching records located in registry database.
                    </td>
                  </tr>
                ) : (
                  filtered.map(({ volunteer: vol, user: usr }) => (
                    <tr key={vol.id} className="hover:bg-stone-50/30">
                      <td className="p-4">
                        <span className="text-stone-900 font-serif text-sm block">{usr.name}</span>
                        <span className="text-stone-400 font-mono mt-0.5 block">{usr.email}</span>
                      </td>
                      <td className="p-4">{vol.availability}</td>
                      <td className="p-4">
                        <div className="flex flex-wrap gap-1 max-w-xs">
                          {vol.skills.map(s => (
                            <span key={s} className="px-2 py-0.5 border border-stone-100 bg-stone-50/50 text-[9px] uppercase tracking-wider text-stone-500">
                              {s}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="p-4 text-center font-mono text-stone-900">{vol.hours_completed}</td>
                      <td className="p-4 text-right font-mono text-emerald-700 font-semibold">{vol.badge}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </AdminShell>
    </Layout>
  );
}
