'use client';

import React, { useEffect, useState, useRef } from 'react';
import { Database, User, Volunteer, Event, Certificate } from '@/lib/db';
import { Auth } from '@/lib/auth';
import Layout from '@/app/layout';
import { VolunteerShell } from '@/components/VolunteerShell';
import { formatDate } from '@/lib/utils';
import { Button } from '@/components/Primitives';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

export default function Certificates() {
  const [user, setUser] = useState<User | null>(null);
  const [volunteer, setVolunteer] = useState<Volunteer | null>(null);
  const [certificates, setCertificates] = useState<{ cert: Certificate; event: Event }[]>([]);
  const [previewCert, setPreviewCert] = useState<{ cert: Certificate; event: Event } | null>(null);
  const certRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const u = Auth.getSessionUser();
    setUser(u);

    if (u && u.role === 'volunteer') {
      const vol = Database.getVolunteerByUserId(u.id);
      if (vol) {
        setVolunteer(vol);
        const certs = Database.getCertificates().filter(c => c.volunteer_id === vol.id);
        const events = Database.getEvents();
        const mapped = certs.map(c => {
          const ev = events.find(e => e.id === c.event_id);
          return ev ? { cert: c, event: ev } : null;
        }).filter((m): m is { cert: Certificate; event: Event } => m !== null);
        setCertificates(mapped);
      }
    }
  }, []);

  const handleDownload = async () => {
    if (!certRef.current) return;
    const canvas = await html2canvas(certRef.current, { scale: 2 });
    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF('l', 'mm', 'a4');
    const imgWidth = 297;
    const imgHeight = (canvas.height * imgWidth) / canvas.width;
    pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);
    pdf.save(`certificate-${previewCert?.event.id || 'download'}.pdf`);
  };

  return (
    <Layout>
      <VolunteerShell user={user} activePath="/dashboard/certificates">
        <div className="space-y-8">
          <header className="border-b border-stone-200 pb-6">
            <span className="text-[10px] tracking-widest uppercase font-bold text-stone-400 block mb-2">Workspace Records</span>
            <h1 className="text-3xl font-serif text-stone-900">Appreciation Certificates</h1>
          </header>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className={`${previewCert ? 'lg:col-span-5' : 'lg:col-span-12'} space-y-4`}>
              {certificates.length === 0 ? (
                <div className="border border-stone-200 p-8 bg-white text-center text-xs text-stone-400 italic">
                  No verified certificates on file. Earn certificates when admins log your attendance.
                </div>
              ) : (
                <div className="space-y-4">
                  {certificates.map(item => (
                    <div 
                      key={item.cert.id} 
                      onClick={() => setPreviewCert(item)}
                      className={`border p-6 bg-white cursor-pointer hover:border-stone-950 transition-all ${previewCert?.cert.id === item.cert.id ? 'border-stone-900 shadow-[0_2px_8px_rgba(0,0,0,0.02)]' : 'border-stone-200'}`}
                    >
                      <span className="text-[9px] tracking-wider uppercase font-bold text-stone-400 block mb-1">Approved Campaign Completion</span>
                      <h3 className="font-serif text-base text-stone-900">{item.event.title}</h3>
                      <p className="text-[10px] text-stone-500 mt-2">Issued {new Date(item.cert.issued_at).toLocaleDateString()}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {previewCert && user && (
              <div className="lg:col-span-7 space-y-6">
                <div className="flex justify-between items-center border-b border-stone-200 pb-4">
                  <span className="text-[10px] uppercase tracking-wider font-bold text-stone-400">PDF Print Preview</span>
                  <button onClick={() => setPreviewCert(null)} className="text-xs text-stone-400 hover:text-stone-900">[CLOSE]</button>
                </div>

                {/* Print Layout */}
                <div 
                  ref={certRef}
                  className="w-full bg-white border-8 border-stone-900 p-12 text-center select-none shadow-sm relative overflow-hidden"
                  style={{ minHeight: '380px' }}
                >
                  <div className="border border-stone-200 p-8 h-full flex flex-col justify-between items-center">
                    <span className="text-[10px] uppercase tracking-widest font-mono text-stone-400 block mb-4">Official Verification Document</span>
                    <h2 className="font-serif text-3xl text-stone-900 uppercase tracking-widest mb-6">Certificate of Appreciation</h2>
                    
                    <p className="text-stone-400 text-xs italic mb-6">This certifies that</p>
                    
                    <h3 className="font-serif text-2xl text-stone-900 border-b border-stone-900 pb-1 mb-6 font-bold">{user.name}</h3>
                    
                    <p className="text-stone-500 text-xs leading-relaxed max-w-md mb-8">
                      successfully volunteered and contributed verified operational service during the project 
                      <span className="text-stone-900 font-semibold italic block mt-1">&ldquo;{previewCert.event.title}&rdquo;</span>
                    </p>

                    <div className="flex justify-between w-full border-t border-stone-200 pt-6 text-[9px] text-stone-400 uppercase tracking-wider font-mono">
                      <span>VERIFIED: VOLUNTEERHUB LEDGER</span>
                      <span>DATE: {new Date(previewCert.cert.issued_at).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>

                <Button onClick={handleDownload} className="w-full py-3">
                  Download Certificate (PDF)
                </Button>
              </div>
            )}
          </div>
        </div>
      </VolunteerShell>
    </Layout>
  );
}
