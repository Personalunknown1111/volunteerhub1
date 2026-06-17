'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Database, Event } from '@/lib/db';
import Layout from '@/app/layout';
import { getEmbedUrl } from '@/lib/utils';

export default function Home() {
  const [stats, setStats] = useState({ volunteers: 0, hours: 0, events: 0 });
  const [featuredEvents, setFeaturedEvents] = useState<Event[]>([]);
  const [leaderboard, setLeaderboard] = useState<{ name: string; hours: number; badge: string }[]>([]);
  const [siteConfig, setSiteConfig] = useState<any>(null);

  // Gallery slider state: slides containing 3 images per slide
  const [slideIndex, setSlideIndex] = useState(0);

  useEffect(() => {
    const vols = Database.getVolunteers();
    const evts = Database.getEvents();
    const users = Database.getUsers();
    
    const totalHours = vols.reduce((acc, curr) => acc + curr.hours_completed, 0);
    setStats({
      volunteers: vols.length,
      hours: totalHours,
      events: evts.length
    });

    setFeaturedEvents(evts.slice(0, 3));

    // Compile leaderboard sorted descending
    const leaders = vols.map(v => {
      const u = users.find(usr => usr.id === v.user_id);
      return {
        name: u ? u.name : "Anonymous",
        hours: v.hours_completed,
        badge: v.badge
      };
    }).sort((a, b) => b.hours - a.hours).slice(0, 5);
    setLeaderboard(leaders);

    // Fetch site asset configs
    setSiteConfig(Database.getSiteConfig());
  }, []);

  const bgUrl = siteConfig?.heroBackgroundUrl || '/images/hero.png';
  const directors = siteConfig?.programDirectors || [];
  const gallery = siteConfig?.galleryUrls || [];

  // Group images in chunks of 3 for carousel slides
  const slides: string[][] = [];
  for (let i = 0; i < gallery.length; i += 3) {
    slides.push(gallery.slice(i, i + 3));
  }

  return (
    <Layout>
      {/* Editorial Hero Banner with Background Image & Animation */}
      <section className="relative py-24 border-b border-stone-200 overflow-hidden bg-white text-white min-h-[480px] flex items-center">
        <div 
          className="absolute inset-0 bg-cover bg-center opacity-95 scale-100 animate-[pulse_10s_ease-in-out_infinite]"
          style={{ backgroundImage: `url('${bgUrl}')` }}
        />
        <div className="absolute inset-0 bg-black/15" />

        <div className="relative max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-end w-full z-10">
          <div className="lg:col-span-8">
            <span className="text-[10px] tracking-widest uppercase font-bold text-orange-400 block mb-6">Standard Publication Issue 01</span>
            <h1 className="text-5xl md:text-7xl font-serif text-white leading-tight mb-8">
              A premium ledger of civic impact & volunteer coordination<span className="text-orange-500">.</span>
            </h1>
            <p className="text-stone-200 max-w-xl text-lg leading-relaxed mb-8">
              VolunteerHub is a design-forward information directory built for high-performance non-profit programs, matching talented volunteers with meaningful event coordination.
            </p>
            <div className="flex gap-4">
              <Link href="/events" className="px-6 py-3 bg-orange-600 text-white font-medium hover:bg-orange-700 transition-colors text-xs tracking-wider uppercase rounded-[2px]">
                Browse Operations
              </Link>
              <Link href="/about" className="px-6 py-3 border border-stone-400 text-white bg-transparent hover:bg-white/10 transition-colors text-xs tracking-wider uppercase rounded-[2px]">
                Read Editorial Statement
              </Link>
            </div>
          </div>
          <div className="lg:col-span-4 border-l border-orange-500/30 pl-8 hidden lg:block">
            <div className="space-y-8">
              <div>
                <span className="text-5xl font-serif text-white block">{stats.volunteers}</span>
                <span className="text-[10px] tracking-wider uppercase text-orange-400 font-semibold block mt-1">Registered Partners</span>
              </div>
              <div className="border-t border-stone-800 pt-6">
                <span className="text-5xl font-serif text-white block">{stats.hours} hr</span>
                <span className="text-[10px] tracking-wider uppercase text-orange-400 font-semibold block mt-1">Contributed Service</span>
              </div>
              <div className="border-t border-stone-800 pt-6">
                <span className="text-5xl font-serif text-white block">{stats.events}</span>
                <span className="text-[10px] tracking-wider uppercase text-orange-400 font-semibold block mt-1">Active Projects</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Grid Features & Leaderboard Row */}
      <section className="py-20 max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-8">
          <h2 className="text-3xl font-serif text-stone-900 mb-12">Core Tenets</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="border-t border-stone-300 pt-6">
              <span className="text-xs text-stone-400 font-semibold block mb-2">01</span>
              <h3 className="font-serif text-xl text-stone-900 mb-4">Precision Matchmaking</h3>
              <p className="text-stone-500 text-sm leading-relaxed">
                Our AI Recommendation Engine queries volunteer skill matrix matches, minimizing operational friction for coordinators.
              </p>
            </div>
            <div className="border-t border-stone-300 pt-6">
              <span className="text-xs text-stone-400 font-semibold block mb-2">02</span>
              <h3 className="font-serif text-xl text-stone-900 mb-4">Transparent Ledgers</h3>
              <p className="text-stone-500 text-sm leading-relaxed">
                Verify volunteer attendance and log aggregate contributions instantly. Complete transparency on hours completed.
              </p>
            </div>
            <div className="border-t border-stone-300 pt-6">
              <span className="text-xs text-stone-400 font-semibold block mb-2">03</span>
              <h3 className="font-serif text-xl text-stone-900 mb-4">Print Certificates</h3>
              <p className="text-stone-500 text-sm leading-relaxed">
                Instantly compile verification PDF certificates of appreciation, validated with project coordinates and operational hours.
              </p>
            </div>
          </div>
        </div>

        {/* Dynamic Leaderboard Sidebar */}
        <div className="lg:col-span-4 border border-stone-900 bg-white p-6 self-start">
          <span className="text-[9px] uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2 py-0.5 border border-emerald-100 font-mono font-bold block w-fit mb-3">
            Performance Ledger
          </span>
          <h3 className="font-serif text-xl text-stone-900 mb-4">Volunteer Leaderboard</h3>
          <div className="divide-y divide-stone-100 text-xs">
            {leaderboard.map((lead, idx) => (
              <div key={idx} className="py-2.5 flex justify-between items-center font-medium">
                <div className="flex items-center gap-3">
                  <span className="font-mono text-stone-400">#{idx + 1}</span>
                  <span className="text-stone-900 font-serif text-sm">{lead.name}</span>
                </div>
                <div className="text-right">
                  <span className="text-stone-900 font-bold block">{lead.hours} hrs</span>
                  <span className="text-[9px] text-stone-400 uppercase tracking-widest block">{lead.badge} badge</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Dynamic Team Members Section (Convert program directors to 3, fully customizable) */}
      <section className="py-20 border-t border-stone-200 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="mb-12">
            <span className="text-[10px] tracking-widest uppercase font-bold text-stone-400 block mb-2">Leadership Directory</span>
            <h2 className="text-3xl font-serif text-stone-900">Program Directors</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {directors.map((dir: any) => (
              <div key={dir.id} className="flex flex-col border border-stone-200 p-6 bg-stone-50/50">
                <div 
                  className="w-full aspect-[4/3] bg-stone-100 bg-cover bg-center border border-stone-200 mb-4" 
                  style={{ backgroundImage: `url('${dir.imageUrl}')` }}
                />
                <div>
                  <span className="text-[9px] uppercase tracking-wider font-mono text-stone-500 bg-stone-100 px-2 py-0.5 border border-stone-200">{dir.role}</span>
                  <h3 className="font-serif text-xl text-stone-900 mt-3 mb-2">{dir.name}</h3>
                  <p className="text-stone-500 text-xs leading-relaxed">
                    {dir.bio}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Row changing carousel (3 images at a time) with dots navigator */}
      <section className="py-20 border-t border-stone-200 bg-stone-50/50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="mb-12">
            <span className="text-[10px] tracking-widest uppercase font-bold text-stone-400 block mb-2">Visual Ledger</span>
            <h2 className="text-3xl font-serif text-stone-900">Campaign Activities Gallery</h2>
          </div>

          {slides.length > 0 && (
            <div className="space-y-8">
              {/* Show the 3 images in the current slide */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 transition-all duration-500">
                {slides[slideIndex]?.map((imgUrl, idx) => (
                  <div key={idx} className="border border-stone-200 bg-white p-2 flex flex-col">
                    <img 
                      src={imgUrl}
                      alt={`Asset File ${(slideIndex * 3) + idx + 1}`}
                      className="w-full aspect-[4/3] object-cover border border-stone-100" 
                    />
                    <span className="text-[8px] uppercase tracking-wider text-stone-400 font-semibold mt-2 font-mono">
                      Asset File {(slideIndex * 3) + idx + 1}
                    </span>
                  </div>
                ))}
              </div>

              {/* Dots Controls */}
              <div className="flex justify-center items-center gap-2 mt-6">
                {slides.map((_, idx) => (
                  <button 
                    key={idx}
                    onClick={() => setSlideIndex(idx)}
                    className={`w-2 h-2 rounded-full transition-all cursor-pointer ${slideIndex === idx ? 'bg-stone-900 scale-125' : 'bg-stone-300'}`}
                    aria-label={`Show slide ${idx + 1}`}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Social Media Feed Section */}
      <section id="social-media" className="py-20 border-t border-stone-200 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12">
            <div>
              <span className="text-[10px] tracking-widest uppercase font-bold text-orange-600 block mb-2">Social dispatch</span>
              <h2 className="text-3xl font-serif text-stone-900">Social Connections & Feed</h2>
            </div>
            <div className="flex gap-4 mt-4 md:mt-0">
              {siteConfig?.socialLinks?.instagramUrl && (
                <a href={siteConfig.socialLinks.instagramUrl} target="_blank" rel="noopener noreferrer" className="px-4 py-2 border border-stone-200 hover:border-orange-600 hover:text-orange-600 transition-all text-xs font-semibold uppercase tracking-wider">
                  Instagram
                </a>
              )}
              {siteConfig?.socialLinks?.facebookUrl && (
                <a href={siteConfig.socialLinks.facebookUrl} target="_blank" rel="noopener noreferrer" className="px-4 py-2 border border-stone-200 hover:border-orange-600 hover:text-orange-600 transition-all text-xs font-semibold uppercase tracking-wider">
                  Facebook
                </a>
              )}
              {siteConfig?.socialLinks?.youtubeUrl && (
                <a href={siteConfig.socialLinks.youtubeUrl} target="_blank" rel="noopener noreferrer" className="px-4 py-2 border border-stone-200 hover:border-orange-600 hover:text-orange-600 transition-all text-xs font-semibold uppercase tracking-wider">
                  YouTube
                </a>
              )}
            </div>
          </div>

          {siteConfig?.socialFeeds?.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {siteConfig.socialFeeds.map((feed: any) => (
                <div key={feed.id} className="border border-stone-200 p-6 flex flex-col justify-between bg-stone-50/50 hover:border-orange-500 transition-colors">
                  <div>
                    <div className="flex justify-between items-center mb-4">
                      <span className="text-[9px] uppercase tracking-wider font-semibold font-mono text-orange-600 bg-orange-50 px-2 py-0.5 border border-orange-100">
                        {feed.type} dispatch
                      </span>
                      <span className="text-[10px] font-mono text-stone-400">{feed.date}</span>
                    </div>
                    {feed.type === 'video' || feed.type === 'instagram' || feed.type === 'facebook' ? (
                      <div className="aspect-video w-full border border-stone-200 bg-stone-900 mb-4 overflow-hidden">
                        <iframe 
                          src={getEmbedUrl(feed.url, feed.type)} 
                          title={feed.title}
                          className="w-full h-full border-none"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                        />
                      </div>
                    ) : (
                      <p className="text-stone-700 text-sm leading-relaxed mb-6 font-serif italic">
                        &quot;{feed.title}&quot;
                      </p>
                    )}
                  </div>
                  {(feed.type === 'post' || feed.type === 'instagram' || feed.type === 'facebook') && (
                    <a 
                      href={feed.url} 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className="text-[10px] font-semibold tracking-wider text-orange-600 uppercase hover:underline"
                    >
                      View Original Link →
                    </a>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="border border-stone-200 p-12 text-center text-stone-400 text-xs italic bg-stone-50/50">
              No social media feeds currently posted.
            </div>
          )}
        </div>
      </section>

      {/* Active Events Carousel Section */}
      <section className="py-20 border-t border-stone-200 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex items-end justify-between mb-12">
            <div>
              <h2 className="text-3xl font-serif text-stone-900">Current Assignments</h2>
              <p className="text-stone-500 text-sm mt-2">Active campaigns requiring volunteer skills</p>
            </div>
            <Link href="/events" className="text-xs font-semibold uppercase tracking-wider text-emerald-700 hover:text-emerald-800 transition-colors">
              Explore All Operations →
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {featuredEvents.map(evt => (
              <div key={evt.id} className="border border-stone-200 p-6 flex flex-col justify-between min-h-[300px] hover:border-stone-900 transition-colors bg-stone-50/50">
                <div>
                  {evt.imageUrl && (
                    <img 
                      src={evt.imageUrl} 
                      alt={evt.title} 
                      className="w-full h-40 object-cover border border-stone-200 mb-4"
                    />
                  )}
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-[10px] tracking-widest uppercase font-bold text-stone-400">{evt.category}</span>
                    <span className="text-[10px] font-semibold text-stone-500">{new Date(evt.date).toLocaleDateString()}</span>
                  </div>
                  <h3 className="font-serif text-lg text-stone-900 mb-3">{evt.title}</h3>
                  <p className="text-stone-500 text-xs line-clamp-4 leading-relaxed mb-6">{evt.description}</p>
                </div>
                <div>
                  <div className="flex flex-wrap gap-1 mb-4">
                    {evt.required_skills.map(skill => (
                      <span key={skill} className="px-2 py-0.5 border border-stone-200 bg-white text-[9px] uppercase tracking-wider text-stone-500">
                        {skill}
                      </span>
                    ))}
                  </div>
                  <Link href={`/events?id=${evt.id}`} className="block w-full text-center px-4 py-2 border border-stone-900 text-stone-900 text-[10px] font-semibold tracking-wider uppercase hover:bg-stone-900 hover:text-white transition-all">
                    Register
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </Layout>
  );
}
