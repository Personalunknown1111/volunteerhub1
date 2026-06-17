'use client';

import React from 'react';
import Layout from '@/app/layout';

export default function About() {
  return (
    <Layout>
      <article className="max-w-4xl mx-auto px-6 py-24">
        <header className="border-b border-stone-200 pb-8 mb-12">
          <span className="text-[10px] tracking-widest uppercase font-bold text-stone-400 block mb-4">Editorial Dossier</span>
          <h1 className="text-5xl font-serif text-stone-900 leading-tight">
            Our commitment to structured coordination and local alignment.
          </h1>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 font-serif text-lg leading-relaxed text-stone-800">
          <div className="md:col-span-4 text-xs font-sans text-stone-400 font-bold tracking-widest uppercase space-y-6 pt-2">
            <div>
              <span>Author</span>
              <p className="text-stone-600 font-semibold mt-1">VOLUNTEERHUB EDITORIAL</p>
            </div>
            <div>
              <span>Publisher</span>
              <p className="text-stone-600 font-semibold mt-1">CIVIC DIRECTORY PRESS</p>
            </div>
            <div>
              <span>Date</span>
              <p className="text-stone-600 font-semibold mt-1">JUNE 2026</p>
            </div>
          </div>
          <div className="md:col-span-8 space-y-8">
            <p>
              In an era dominated by transient connections and high-friction operational tools, we believe community leadership needs structured clarity. Non-profit initiatives and volunteer matching directories are too often reduced to chaotic text chains or spreadsheets.
            </p>
            <p className="font-sans text-sm text-stone-500 leading-relaxed border-l-2 border-stone-900 pl-6 my-8 italic">
              &ldquo;We treat local coordination not as a generic transaction, but as a publication-grade record of human investment. Every hour contributed is an entry in a ledger that deserves hierarchy, grid alignment, and typography.&rdquo;
            </p>
            <p>
              VolunteerHub aligns local skill sets (such as Web Design, Emergency First Aid, Event Management, and Social Outreach) with verified community projects. Using a calculated Jaccard Similarity index, we ensure coordinators connect instantly with individuals qualified to contribute.
            </p>
            <p>
              By combining robust database schemas with clean, quiet, and fast styling parameters, we built VolunteerHub to support community action at the speed of print.
            </p>
          </div>
        </div>
      </article>
    </Layout>
  );
}
