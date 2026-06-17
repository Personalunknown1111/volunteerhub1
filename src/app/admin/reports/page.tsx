'use client';

import React, { useState, useEffect } from 'react';
import { Database, User, Volunteer, Event, Registration, Attendance } from '@/lib/db';
import { Auth } from '@/lib/auth';
import Layout from '@/app/layout';
import { AdminShell } from '@/components/AdminShell';
import { Button, Select } from '@/components/Primitives';

export default function AdminReports() {
  const [user, setUser] = useState<User | null>(null);
  const [reportType, setReportType] = useState<'volunteer' | 'event'>('volunteer');

  // Datasets
  const [volunteers, setVolunteers] = useState<{ volunteer: Volunteer; user: User }[]>([]);
  const [events, setEvents] = useState<{ event: Event; participantsCount: number; attendanceRate: number }[]>([]);

  useEffect(() => {
    setUser(Auth.getSessionUser());

    const vols = Database.getVolunteers();
    const users = Database.getUsers();
    const evs = Database.getEvents();
    const regs = Database.getRegistrations();
    const atts = Database.getAttendances();

    // Map volunteers
    const volsData = vols.map(v => {
      const usr = users.find(u => u.id === v.user_id);
      return usr ? { volunteer: v, user: usr } : null;
    }).filter((m): m is { volunteer: Volunteer; user: User } => m !== null);
    setVolunteers(volsData);

    // Map events
    const evsData = evs.map(e => {
      const eventRegs = regs.filter(r => r.event_id === e.id);
      const approvedRegs = eventRegs.filter(r => r.status === 'approved');
      
      // Calculate attendance rate
      const approvedRegIds = approvedRegs.map(ar => ar.id);
      const eventAtts = atts.filter(a => approvedRegIds.includes(a.registration_id));
      const presentCount = eventAtts.filter(a => a.present).length;
      
      const attendanceRate = approvedRegs.length > 0 
        ? Math.round((presentCount / approvedRegs.length) * 100)
        : 100; // default to 100 if no registrants approved yet

      return {
        event: e,
        participantsCount: approvedRegs.length,
        attendanceRate
      };
    });
    setEvents(evsData);
  }, []);

  const exportCSV = () => {
    let csvContent = "data:text/csv;charset=utf-8,";
    
    if (reportType === 'volunteer') {
      csvContent += "Name,Email,Availability,Completed Hours,Badge Standing\n";
      volunteers.forEach(v => {
        csvContent += `${v.user.name},${v.user.email},${v.volunteer.availability},${v.volunteer.hours_completed},${v.volunteer.badge}\n`;
      });
    } else {
      csvContent += "Event Title,Category,Date,Approved Participants,Attendance Rate\n";
      events.forEach(e => {
        csvContent += `"${e.event.title}",${e.event.category},${new Date(e.event.date).toLocaleDateString()},${e.participantsCount},${e.attendanceRate}%\n`;
      });
    }

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `${reportType}_report.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <Layout>
      <AdminShell user={user} activePath="/admin/reports">
        <div className="space-y-8">
          <header className="border-b border-stone-200 pb-6 flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
            <div>
              <span className="text-[10px] tracking-widest uppercase font-bold text-stone-400 block mb-2">Systems Director</span>
              <h1 className="text-3xl font-serif text-stone-900">System Reports Center</h1>
            </div>
            <div className="flex gap-4 w-full md:w-auto">
              <Select 
                options={[
                  { label: 'Volunteer Roster Report', value: 'volunteer' },
                  { label: 'Event Campaign Activity', value: 'event' }
                ]}
                value={reportType}
                onChange={(e) => setReportType(e.target.value as any)}
                className="max-w-xs"
              />
              <Button onClick={exportCSV}>
                Download CSV
              </Button>
            </div>
          </header>

          <div className="border border-stone-200 bg-white">
            {reportType === 'volunteer' ? (
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-stone-200 bg-stone-50/50 uppercase font-semibold text-stone-400 font-mono">
                    <th className="p-4">Volunteer Partner</th>
                    <th className="p-4">Availability</th>
                    <th className="p-4 text-center">Completed Service</th>
                    <th className="p-4 text-right">System Badge</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 font-medium text-stone-600">
                  {volunteers.map(({ volunteer: vol, user: usr }) => (
                    <tr key={vol.id}>
                      <td className="p-4">
                        <span className="text-stone-900 font-serif text-sm block">{usr.name}</span>
                        <span className="text-stone-400 font-mono mt-0.5 block">{usr.email}</span>
                      </td>
                      <td className="p-4">{vol.availability}</td>
                      <td className="p-4 text-center font-mono">{vol.hours_completed} Hours</td>
                      <td className="p-4 text-right font-mono text-emerald-700 font-semibold">{vol.badge}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-stone-200 bg-stone-50/50 uppercase font-semibold text-stone-400 font-mono">
                    <th className="p-4">Operational Campaign</th>
                    <th className="p-4">Category</th>
                    <th className="p-4 text-center">Approved Registrants</th>
                    <th className="p-4 text-right">Attendance Rate</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 font-medium text-stone-600">
                  {events.map(({ event, participantsCount, attendanceRate }) => (
                    <tr key={event.id}>
                      <td className="p-4">
                        <span className="text-stone-900 font-serif text-sm block">{event.title}</span>
                        <span className="text-stone-400 font-mono mt-0.5 block">{new Date(event.date).toLocaleDateString()}</span>
                      </td>
                      <td className="p-4 uppercase">{event.category}</td>
                      <td className="p-4 text-center font-mono">{participantsCount} Personnel</td>
                      <td className="p-4 text-right font-mono text-emerald-700 font-semibold">{attendanceRate}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </AdminShell>
    </Layout>
  );
}
