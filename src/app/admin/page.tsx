'use client';

import React, { useEffect, useState } from 'react';
import { Database, User, Volunteer, Event, Registration, Certificate } from '@/lib/db';
import { Auth } from '@/lib/auth';
import Layout from '@/app/layout';
import { AdminShell } from '@/components/AdminShell';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';

export default function AdminDashboard() {
  const [user, setUser] = useState<User | null>(null);
  const [metrics, setMetrics] = useState({ totalVols: 0, activeVols: 0, totalEvents: 0, certsIssued: 0 });

  // Custom Neutral Editorial Chart theme data
  const registrationChartData = [
    { name: 'Jan', count: 12 },
    { name: 'Feb', count: 19 },
    { name: 'Mar', count: 25 },
    { name: 'Apr', count: 32 },
    { name: 'May', count: 48 },
    { name: 'Jun', count: 64 },
  ];

  const participationChartData = [
    { name: 'Env', count: 42 },
    { name: 'Health', count: 30 },
    { name: 'Edu', count: 18 },
    { name: 'Comm', count: 54 },
  ];

  const [siteConfig, setSiteConfig] = useState<any>(null);
  const [pendingRegs, setPendingRegs] = useState<{ reg: Registration; user: User; event: Event }[]>([]);
  
  // Customization fields
  const [logoImageUrl, setLogoImageUrl] = useState("");
  const [heroBgUrl, setHeroBgUrl] = useState("");
  const [director1, setDirector1] = useState({ name: "", role: "", bio: "", imageUrl: "" });
  const [director2, setDirector2] = useState({ name: "", role: "", bio: "", imageUrl: "" });
  const [director3, setDirector3] = useState({ name: "", role: "", bio: "", imageUrl: "" });
  const [galleryInput, setGalleryInput] = useState("");

  // Social fields
  const [socialLinks, setSocialLinks] = useState({ instagramUrl: "", facebookUrl: "", youtubeUrl: "" });
  const [socialFeeds, setSocialFeeds] = useState<{ id: string; title: string; url: string; type: 'video' | 'post'; date: string }[]>([]);
  const [newFeedTitle, setNewFeedTitle] = useState("");
  const [newFeedUrl, setNewFeedUrl] = useState("");
  const [newFeedType, setNewFeedType] = useState<'video' | 'post'>('video');

  useEffect(() => {
    const u = Auth.getSessionUser();
    setUser(u);
    loadData();
  }, []);

  const loadData = () => {
    const vols = Database.getVolunteers();
    const evts = Database.getEvents();
    const certs = Database.getCertificates();
    const regs = Database.getRegistrations();
    const users = Database.getUsers();

    const activeIds = new Set(regs.filter(r => r.status === 'approved').map(r => r.volunteer_id));
    setMetrics({
      totalVols: vols.length,
      activeVols: activeIds.size,
      totalEvents: evts.length,
      certsIssued: certs.length
    });

    // Load pending approvals
    const pendingList = regs.filter(r => r.status === 'pending').map(r => {
      const vol = vols.find(v => v.id === r.volunteer_id);
      const usr = vol ? users.find(u => u.id === vol.user_id) : null;
      const ev = evts.find(e => e.id === r.event_id);
      return usr && ev ? { reg: r, user: usr, event: ev } : null;
    }).filter((m): m is { reg: Registration; user: User; event: Event } => m !== null);
    
    setPendingRegs(pendingList);

    // Load site config customization values
    const config = Database.getSiteConfig();
    setSiteConfig(config);
    setLogoImageUrl(config.logoImageUrl || "/images/logo.png");
    setHeroBgUrl(config.heroBackgroundUrl);
    setDirector1(config.programDirectors[0] || { name: "", role: "", bio: "", imageUrl: "" });
    setDirector2(config.programDirectors[1] || { name: "", role: "", bio: "", imageUrl: "" });
    setDirector3(config.programDirectors[2] || { name: "", role: "", bio: "", imageUrl: "" });
    setGalleryInput(config.galleryUrls.join(', '));
    setSocialLinks(config.socialLinks || { instagramUrl: "", facebookUrl: "", youtubeUrl: "" });
    setSocialFeeds(
   (config.socialFeeds || []).filter(
     (f: any) =>
       f.type === "video" ||
       f.type === "post" ||
       f.type === "instagram" ||
       f.type === "facebook"
   ) as any
 );
   };

  const handleUpdateStatus = (regId: string, status: 'approved' | 'rejected') => {
    const allRegs = Database.getRegistrations();
    const updated = allRegs.map(r => r.id === regId ? { ...r, status } : r);
    Database.saveRegistrations(updated);
    loadData();
    alert(`Registration status updated to ${status}.`);
  };

  const handleSaveConfig = (e: React.FormEvent) => {
    e.preventDefault();
    const updatedConfig = {
      logoText: "✦",
      logoImageUrl,
      heroBackgroundUrl: heroBgUrl,
      programDirectors: [
        { id: "pd-1", ...director1 },
        { id: "pd-2", ...director2 },
        { id: "pd-3", ...director3 }
      ],
      galleryUrls: galleryInput.split(',').map(s => s.trim()).filter(s => s.length > 0),
      socialLinks,
      socialFeeds
    };
    Database.saveSiteConfig(updatedConfig);
    alert("Site customization saved successfully. Refresh to see header changes.");
    loadData();
  };

  const handleAddFeedItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFeedTitle || !newFeedUrl) {
      alert("Please specify a title and URL.");
      return;
    }

    const newItem = {
      id: `sf-${Date.now()}`,
      title: newFeedTitle,
      url: newFeedUrl,
      type: newFeedType,
      date: new Date().toISOString().split('T')[0]
    };

    const updatedFeeds = [...socialFeeds, newItem];
    setSocialFeeds(updatedFeeds);
    
    const updatedConfig = {
      ...Database.getSiteConfig(),
      socialLinks,
      socialFeeds: updatedFeeds
    };
    Database.saveSiteConfig(updatedConfig);
    
    setNewFeedTitle("");
    setNewFeedUrl("");
    alert("Social feed entry appended and saved.");
    loadData();
  };

  const handleDeleteFeedItem = (id: string) => {
    if (confirm("Remove this feed entry?")) {
      const updatedFeeds = socialFeeds.filter(f => f.id !== id);
      setSocialFeeds(updatedFeeds);
      
      const updatedConfig = {
        ...Database.getSiteConfig(),
        socialLinks,
        socialFeeds: updatedFeeds
      };
      Database.saveSiteConfig(updatedConfig);
      alert("Feed entry removed.");
      loadData();
    }
  };

  return (
    <Layout>
      <AdminShell user={user} activePath="/admin">
        <div className="space-y-12">
          {/* Section Header */}
          <header className="border-b border-stone-200 pb-6">
            <span className="text-[10px] tracking-widest uppercase font-bold text-stone-400 block mb-2">Systems Overview</span>
            <h1 className="text-3xl font-serif text-stone-900">Analytics Ledger</h1>
          </header>

          {/* Metric Indicators */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="border border-stone-200 p-6 bg-white">
              <span className="text-[9px] uppercase tracking-wider text-stone-400 font-bold block mb-2">Total Volunteers</span>
              <span className="text-4xl font-serif text-stone-900">{metrics.totalVols}</span>
            </div>
            <div className="border border-stone-200 p-6 bg-white">
              <span className="text-[9px] uppercase tracking-wider text-stone-400 font-bold block mb-2">Active Partners</span>
              <span className="text-4xl font-serif text-stone-900">{metrics.activeVols}</span>
            </div>
            <div className="border border-stone-200 p-6 bg-white">
              <span className="text-[9px] uppercase tracking-wider text-stone-400 font-bold block mb-2">Campaigns Run</span>
              <span className="text-4xl font-serif text-stone-900">{metrics.totalEvents}</span>
            </div>
            <div className="border border-stone-200 p-6 bg-white">
              <span className="text-[9px] uppercase tracking-wider text-stone-400 font-bold block mb-2">Certificates Issued</span>
              <span className="text-4xl font-serif text-stone-900">{metrics.certsIssued}</span>
            </div>
          </div>

          {/* Site Configuration Customization Form */}
          <div className="border border-stone-900 bg-white p-6">
            <div className="mb-6">
              <span className="text-[9px] uppercase tracking-wider font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 border border-emerald-100 font-mono inline-block">
                Customizations Panel
              </span>
              <h3 className="font-serif text-xl text-stone-900 mt-2">Homepage Asset Configurator</h3>
            </div>
            <form onSubmit={handleSaveConfig} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] uppercase tracking-wider text-stone-400 font-bold">Logo Image URL</label>
                  <input 
                    className="px-3 py-2 border border-stone-200 text-sm focus:outline-none focus:border-stone-900"
                    value={logoImageUrl}
                    onChange={(e) => setLogoImageUrl(e.target.value)}
                    placeholder="/images/logo.png"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] uppercase tracking-wider text-stone-400 font-bold">Hero Poster Background URL</label>
                  <input 
                    className="px-3 py-2 border border-stone-200 text-sm focus:outline-none focus:border-stone-900"
                    value={heroBgUrl}
                    onChange={(e) => setHeroBgUrl(e.target.value)}
                    placeholder="/images/hero.png"
                  />
                </div>
              </div>

              {/* Director 1 */}
              <div className="border-t border-stone-100 pt-4 space-y-4">
                <h4 className="font-serif text-sm font-semibold text-stone-900">Director 1 Parameters</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <input className="px-3 py-2 border border-stone-200 text-xs focus:outline-none" value={director1.name} onChange={(e) => setDirector1({...director1, name: e.target.value})} placeholder="Name" />
                  <input className="px-3 py-2 border border-stone-200 text-xs focus:outline-none" value={director1.role} onChange={(e) => setDirector1({...director1, role: e.target.value})} placeholder="Role Designation" />
                  <input className="px-3 py-2 border border-stone-200 text-xs focus:outline-none" value={director1.imageUrl} onChange={(e) => setDirector1({...director1, imageUrl: e.target.value})} placeholder="Image path (e.g. /images/member-1.png)" />
                </div>
                <textarea className="w-full px-3 py-2 border border-stone-200 text-xs focus:outline-none" rows={2} value={director1.bio} onChange={(e) => setDirector1({...director1, bio: e.target.value})} placeholder="Director biography description" />
              </div>

              {/* Director 2 */}
              <div className="border-t border-stone-100 pt-4 space-y-4">
                <h4 className="font-serif text-sm font-semibold text-stone-900">Director 2 Parameters</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <input className="px-3 py-2 border border-stone-200 text-xs focus:outline-none" value={director2.name} onChange={(e) => setDirector2({...director2, name: e.target.value})} placeholder="Name" />
                  <input className="px-3 py-2 border border-stone-200 text-xs focus:outline-none" value={director2.role} onChange={(e) => setDirector2({...director2, role: e.target.value})} placeholder="Role Designation" />
                  <input className="px-3 py-2 border border-stone-200 text-xs focus:outline-none" value={director2.imageUrl} onChange={(e) => setDirector2({...director2, imageUrl: e.target.value})} placeholder="Image path" />
                </div>
                <textarea className="w-full px-3 py-2 border border-stone-200 text-xs focus:outline-none" rows={2} value={director2.bio} onChange={(e) => setDirector2({...director2, bio: e.target.value})} placeholder="Director biography description" />
              </div>

              {/* Director 3 */}
              <div className="border-t border-stone-100 pt-4 space-y-4">
                <h4 className="font-serif text-sm font-semibold text-stone-900">Director 3 Parameters</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <input className="px-3 py-2 border border-stone-200 text-xs focus:outline-none" value={director3.name} onChange={(e) => setDirector3({...director3, name: e.target.value})} placeholder="Name" />
                  <input className="px-3 py-2 border border-stone-200 text-xs focus:outline-none" value={director3.role} onChange={(e) => setDirector3({...director3, role: e.target.value})} placeholder="Role Designation" />
                  <input className="px-3 py-2 border border-stone-200 text-xs focus:outline-none" value={director3.imageUrl} onChange={(e) => setDirector3({...director3, imageUrl: e.target.value})} placeholder="Image path" />
                </div>
                <textarea className="w-full px-3 py-2 border border-stone-200 text-xs focus:outline-none" rows={2} value={director3.bio} onChange={(e) => setDirector3({...director3, bio: e.target.value})} placeholder="Director biography description" />
              </div>

              {/* Gallery List */}
              <div className="border-t border-stone-100 pt-4 space-y-2">
                <label className="text-[10px] uppercase tracking-wider text-stone-400 font-bold block">Gallery Image Paths (Comma Separated)</label>
                <textarea 
                  className="w-full px-3 py-2 border border-stone-200 text-xs focus:outline-none focus:border-stone-900" 
                  rows={2} 
                  value={galleryInput} 
                  onChange={(e) => setGalleryInput(e.target.value)} 
                  placeholder="/images/gallery-1.png, /images/gallery-2.png, /images/hero.png" 
                />
              </div>

              {/* Social Media Links Section */}
              <div className="border-t border-stone-100 pt-4 space-y-4">
                <h4 className="font-serif text-sm font-semibold text-stone-900">Manage Social Media Links</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] uppercase tracking-wider text-stone-400 font-bold">Instagram URL</label>
                    <input 
                      className="px-3 py-2 border border-stone-200 text-xs focus:outline-none focus:border-stone-900" 
                      value={socialLinks.instagramUrl} 
                      onChange={(e) => setSocialLinks({...socialLinks, instagramUrl: e.target.value})} 
                      placeholder="https://instagram.com/yourngo" 
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] uppercase tracking-wider text-stone-400 font-bold">Facebook URL</label>
                    <input 
                      className="px-3 py-2 border border-stone-200 text-xs focus:outline-none focus:border-stone-900" 
                      value={socialLinks.facebookUrl} 
                      onChange={(e) => setSocialLinks({...socialLinks, facebookUrl: e.target.value})} 
                      placeholder="https://facebook.com/yourngo" 
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] uppercase tracking-wider text-stone-400 font-bold">YouTube URL</label>
                    <input 
                      className="px-3 py-2 border border-stone-200 text-xs focus:outline-none focus:border-stone-900" 
                      value={socialLinks.youtubeUrl} 
                      onChange={(e) => setSocialLinks({...socialLinks, youtubeUrl: e.target.value})} 
                      placeholder="https://youtube.com/c/yourngo" 
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end pt-2 border-t border-stone-100">
                <button type="submit" className="px-5 py-2.5 bg-stone-900 text-white hover:bg-stone-800 text-xs font-semibold uppercase tracking-wider rounded-[2px]">
                  Save Asset Customizations
                </button>
              </div>
            </form>
          </div>

          {/* Manage Social Feeds (Videos & Posts) Panel */}
          <div className="border border-stone-900 bg-white p-6">
            <div className="mb-6">
              <span className="text-[9px] uppercase tracking-wider font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 border border-emerald-100 font-mono inline-block">
                Social Feed Registry
              </span>
              <h3 className="font-serif text-xl text-stone-900 mt-2">Manage Posted Videos and Posts</h3>
            </div>
            
            {/* List of existing feed items */}
            <div className="space-y-4 mb-8">
              <h4 className="font-serif text-sm font-semibold text-stone-900 border-b border-stone-100 pb-2">Active Social Dispatches</h4>
              {socialFeeds.length === 0 ? (
                <p className="text-xs text-stone-400 italic">No social dispatches published.</p>
              ) : (
                <div className="divide-y divide-stone-100">
                  {socialFeeds.map(item => (
                    <div key={item.id} className="py-3 flex justify-between items-center text-xs">
                      <div>
                        <span className="font-semibold text-stone-950 font-serif mr-2">[{item.type.toUpperCase()}]</span>
                        <span className="text-stone-700">{item.title}</span>
                        <span className="text-stone-400 font-mono ml-2">({item.date})</span>
                      </div>
                      <button 
                        type="button" 
                        onClick={() => handleDeleteFeedItem(item.id)}
                        className="text-red-600 hover:text-red-700 font-semibold uppercase tracking-wider text-[10px]"
                      >
                        Delete
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Add feed item form */}
            <form onSubmit={handleAddFeedItem} className="border-t border-stone-200 pt-6 space-y-4">
              <h4 className="font-serif text-sm font-semibold text-stone-900">Add New Social Dispatch</h4>
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                <div className="md:col-span-4 flex flex-col gap-1">
                  <label className="text-[10px] uppercase tracking-wider text-stone-400 font-bold">Dispatch Title / Post Text</label>
                  <input 
                    className="px-3 py-2 border border-stone-200 text-xs focus:outline-none focus:border-stone-900" 
                    value={newFeedTitle} 
                    onChange={(e) => setNewFeedTitle(e.target.value)} 
                    placeholder="e.g., Planting seeds for tomorrow's forest..." 
                  />
                </div>
                <div className="md:col-span-5 flex flex-col gap-1">
                  <label className="text-[10px] uppercase tracking-wider text-stone-400 font-bold">Source Link / Embed URL</label>
                  <input 
                    className="px-3 py-2 border border-stone-200 text-xs focus:outline-none focus:border-stone-900" 
                    value={newFeedUrl} 
                    onChange={(e) => setNewFeedUrl(e.target.value)} 
                    placeholder="https://www.youtube.com/embed/... or https://instagram.com/p/..." 
                  />
                </div>
                <div className="md:col-span-2 flex flex-col gap-1">
                  <label className="text-[10px] uppercase tracking-wider text-stone-400 font-bold">Dispatch Type</label>
                  <select 
                    className="px-3 py-2 border border-stone-200 text-xs focus:outline-none focus:border-stone-900 bg-white"
                    value={newFeedType}
                    onChange={(e: any) => setNewFeedType(e.target.value)}
                  >
                    <option value="video">YouTube Video</option>
                    <option value="instagram">Instagram Post</option>
                    <option value="facebook">Facebook Post</option>
                    <option value="post">Social Post</option>
                  </select>
                </div>
                <div className="md:col-span-1 flex items-end">
                  <button 
                    type="submit" 
                    className="w-full py-2 bg-orange-600 text-white font-semibold text-[10px] uppercase tracking-wider hover:bg-orange-700 transition-colors rounded-[2px]"
                  >
                    Add
                  </button>
                </div>
              </div>
            </form>
          </div>

          {/* Pending Registrations Acceptance Section */}
          <div className="border border-stone-900 bg-white p-6">
            <div className="mb-6">
              <span className="text-[9px] uppercase tracking-wider font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 border border-emerald-100 font-mono inline-block">
                Operations Approvals
              </span>
              <h3 className="font-serif text-xl text-stone-900 mt-2">Pending Campaign Requests</h3>
            </div>
            {pendingRegs.length === 0 ? (
              <div className="border border-dashed border-stone-200 p-6 text-center text-xs text-stone-400 italic">
                No registrations are currently awaiting validation.
              </div>
            ) : (
              <div className="divide-y divide-stone-100">
                {pendingRegs.map(item => (
                  <div key={item.reg.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <span className="font-serif text-sm font-semibold text-stone-900 block">{item.user.name}</span>
                      <span className="text-[10px] text-stone-500 mt-1 block">Requested join: <span className="font-semibold text-stone-700">{item.event.title}</span></span>
                    </div>
                    <div className="flex gap-2">
                      <button 
                        onClick={() => handleUpdateStatus(item.reg.id, 'approved')}
                        className="px-3 py-1 bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-[10px] uppercase tracking-wider rounded-[2px]"
                      >
                        Approve
                      </button>
                      <button 
                        onClick={() => handleUpdateStatus(item.reg.id, 'rejected')}
                        className="px-3 py-1 border border-red-200 text-red-700 hover:bg-red-50 font-semibold text-[10px] uppercase tracking-wider rounded-[2px]"
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Registrations Area Chart */}
            <div className="border border-stone-200 p-6 bg-white">
              <div className="mb-6">
                <span className="text-[9px] uppercase tracking-wider font-bold text-stone-400">Monthly Volume</span>
                <h3 className="font-serif text-base text-stone-900 mt-1">Volunteer Growth & Registrations</h3>
              </div>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={registrationChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#059669" stopOpacity={0.4}/>
                        <stop offset="95%" stopColor="#059669" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f5f5f4" />
                    <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#78716c' }} stroke="#e7e5e4" />
                    <YAxis tick={{ fontSize: 10, fill: '#78716c' }} stroke="#e7e5e4" />
                    <Tooltip contentStyle={{ background: '#1c1917', border: 'none', color: '#fff', fontSize: '12px', borderRadius: '2px' }} />
                    <Area type="monotone" dataKey="count" stroke="#059669" fillOpacity={1} fill="url(#colorCount)" strokeWidth={2} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Categorized Bar Chart */}
            <div className="border border-stone-200 p-6 bg-white">
              <div className="mb-6">
                <span className="text-[9px] uppercase tracking-wider font-bold text-stone-400">Campaign Categories</span>
                <h3 className="font-serif text-base text-stone-900 mt-1">Operational Area Spread</h3>
              </div>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={participationChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f5f5f4" />
                    <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#78716c' }} stroke="#e7e5e4" />
                    <YAxis tick={{ fontSize: 10, fill: '#78716c' }} stroke="#e7e5e4" />
                    <Tooltip contentStyle={{ background: '#1c1917', border: 'none', color: '#fff', fontSize: '12px', borderRadius: '2px' }} />
                    <Bar dataKey="count" fill="#3b82f6" radius={[2, 2, 0, 0]} barSize={32} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      </AdminShell>
    </Layout>
  );
}
