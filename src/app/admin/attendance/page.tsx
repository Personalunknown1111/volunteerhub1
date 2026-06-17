'use client';

import React, { useState, useEffect } from 'react';
import { Database, User, Volunteer, Event, Registration, Attendance, Certificate } from '@/lib/db';
import { Auth } from '@/lib/auth';
import Layout from '@/app/layout';
import { AdminShell } from '@/components/AdminShell';
import { Select, Button } from '@/components/Primitives';
import { formatDate } from '@/lib/utils';

export default function AdminAttendance() {
  const [user, setUser] = useState<User | null>(null);
  const [events, setEvents] = useState<Event[]>([]);
  const [selectedEventId, setSelectedEventId] = useState('');
  const [attendees, setAttendees] = useState<{ reg: Registration; user: User; volunteer: Volunteer }[]>([]);

  useEffect(() => {
    setUser(Auth.getSessionUser());
    const evs = Database.getEvents();
    setEvents(evs);
    if (evs.length > 0) {
      setSelectedEventId(evs[0].id);
      loadAttendees(evs[0].id);
    }
  }, []);

  const handleEventChange = (eventId: string) => {
    setSelectedEventId(eventId);
    loadAttendees(eventId);
  };

  const loadAttendees = (eventId: string) => {
    const regs = Database.getRegistrations().filter(r => r.event_id === eventId && r.status === 'approved');
    const vols = Database.getVolunteers();
    const users = Database.getUsers();

    const mapped = regs.map(r => {
      const vol = vols.find(v => v.id === r.volunteer_id);
      const usr = vol ? users.find(u => u.id === vol.user_id) : null;
      return vol && usr ? { reg: r, user: usr, volunteer: vol } : null;
    }).filter((m): m is { reg: Registration; user: User; volunteer: Volunteer } => m !== null);

    setAttendees(mapped);
  };

  const markAttendance = (attendee: { reg: Registration; user: User; volunteer: Volunteer }, present: boolean) => {
    const eventHours = 4; // Mock hours default allocation per event
    const attendanceLogs = Database.getAttendances();

    // Log individual attendance entry
    const newLog: Attendance = {
      id: `att-${Date.now()}`,
      registration_id: attendee.reg.id,
      present,
      hours: present ? eventHours : 0,
      marked_at: new Date().toISOString()
    };
    Database.saveAttendances([...attendanceLogs, newLog]);

    if (present) {
      // 1. Credit Hours Completed
      const currentVols = Database.getVolunteers();
      const updatedVols = currentVols.map(v => {
        if (v.id === attendee.volunteer.id) {
          const updatedHours = v.hours_completed + eventHours;
          
          // Badge tier promotion trigger check
          let newBadge: Volunteer['badge'] = v.badge;
          if (updatedHours >= 120) newBadge = 'Star';
          else if (updatedHours >= 80) newBadge = 'Gold';
          else if (updatedHours >= 40) newBadge = 'Silver';

          return {
            ...v,
            hours_completed: updatedHours,
            badge: newBadge
          };
        }
        return v;
      });
      Database.saveVolunteers(updatedVols);

      // 2. Issue Certificate automatically
      const currentCerts = Database.getCertificates();
      const certExists = currentCerts.find(c => c.volunteer_id === attendee.volunteer.id && c.event_id === selectedEventId);
      if (!certExists) {
        const newCert: Certificate = {
          id: `cert-${Date.now()}`,
          volunteer_id: attendee.volunteer.id,
          event_id: selectedEventId,
          issued_at: new Date().toISOString()
        };
        Database.saveCertificates([...currentCerts, newCert]);
      }
    }

    // Refresh state
    loadAttendees(selectedEventId);
    alert(`Attendance logged. Registered hours credited and certificates processed.`);
  };

  return (
    <Layout>
      <AdminShell user={user} activePath="/admin/attendance">
        <div className="space-y-8">
          <header className="border-b border-stone-200 pb-6 flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
            <div>
              <span className="text-[10px] tracking-widest uppercase font-bold text-stone-400 block mb-2">Systems Director</span>
              <h1 className="text-3xl font-serif text-stone-900">Attendance Log Ledger</h1>
            </div>
            <div className="w-full md:w-auto">
              <Select 
                label="Choose Active Event"
                options={events.map(e => ({ label: e.title, value: e.id }))}
                value={selectedEventId}
                onChange={(e) => handleEventChange(e.target.value)}
                className="max-w-xs"
              />
            </div>
          </header>

          <div className="border border-stone-200 bg-white">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-stone-200 bg-stone-50/50 uppercase font-semibold text-stone-400 font-mono">
                  <th className="p-4">Personnel</th>
                  <th className="p-4">Standing Level</th>
                  <th className="p-4">Current Registered Hours</th>
                  <th className="p-4 text-right">Log Attendance Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 font-medium text-stone-600">
                {attendees.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="p-8 text-center text-stone-400 italic">
                      No approved volunteer registrations registered for this event.
                    </td>
                  </tr>
                ) : (
                  attendees.map(item => (
                    <tr key={item.reg.id} className="hover:bg-stone-50/30">
                      <td className="p-4">
                        <span className="text-stone-900 font-serif text-sm block">{item.user.name}</span>
                        <span className="text-stone-400 font-mono mt-0.5 block">{item.user.email}</span>
                      </td>
                      <td className="p-4">{item.volunteer.badge} Volunteer</td>
                      <td className="p-4 font-mono">{item.volunteer.hours_completed} Hours</td>
                      <td className="p-4 text-right space-x-2">
                        <Button 
                          onClick={() => markAttendance(item, true)}
                          className="bg-emerald-700 text-white hover:bg-emerald-800 text-[9px] px-2.5 py-1"
                        >
                          Mark Present (+4h)
                        </Button>
                        <Button 
                          onClick={() => markAttendance(item, false)}
                          variant="danger"
                          className="text-[9px] px-2.5 py-1"
                        >
                          Mark Absent
                        </Button>
                      </td>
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
