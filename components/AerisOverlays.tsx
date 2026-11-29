'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'motion/react';
import { X, ArrowUpRight, Check } from 'lucide-react';
import {
  PICTURES,
  RESIDENCE_CHAPTERS,
  getPictureUrl,
  AerisPicture,
} from '@/lib/pictures';

export type OverlayKind =
  | null
  | 'find-your-sky'
  | 'global-residences'
  | 'view-projects'
  | 'get-in-touch';

interface AerisOverlaysProps {
  activeOverlay: OverlayKind;
  onClose: () => void;
  onJumpToPicture: (index: number) => void;
  currentPictureIndex: number;
}

const CHAPTER_FILTERS = [
  'All',
  'Sky Penthouse',
  'The Valley',
  'Hilltop Estate',
  'Water Pavilion',
  'The Crossing',
  'AERIS Tower',
] as const;

export default function AerisOverlays({
  activeOverlay,
  onClose,
  onJumpToPicture,
  currentPictureIndex,
}: AerisOverlaysProps) {
  const [chapterFilter, setChapterFilter] = useState<string>('All');
  const [selectedResidence, setSelectedResidence] = useState<string>(
    RESIDENCE_CHAPTERS[0].name
  );
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [notes, setNotes] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim()) return;
    setSubmitted(true);
  };

  const resetForm = () => {
    setSubmitted(false);
    setFullName('');
    setEmail('');
    setNotes('');
  };

  const filteredPictures: AerisPicture[] =
    chapterFilter === 'All'
      ? PICTURES
      : PICTURES.filter((p) => p.chapter === chapterFilter);

  return (
    <AnimatePresence>
      {activeOverlay && (
        <motion.div
          key="overlay-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-0 z-40 flex items-center justify-center bg-[#080e1a]/75 backdrop-blur-xl p-4 sm:p-8"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
        >
          <motion.div
            key={activeOverlay}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full max-w-5xl max-h-[84vh] overflow-y-auto bg-[#0d1420]/95 border border-white/15 rounded-lg p-6 sm:p-10 text-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close panel"
              className="absolute top-6 right-6 w-10 h-10 flex items-center justify-center rounded-full border border-white/15 text-white/75 hover:text-white hover:border-white/40 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            {activeOverlay === 'find-your-sky' && (
              <div>
                <p className="text-[11px] font-medium tracking-[0.26em] uppercase text-white/55 mb-2">
                  Signature Sanctuary Collection
                </p>
                <h2 className="text-2xl sm:text-3xl font-medium tracking-tight mb-2">
                  Find Your Sky
                </h2>
                <p className="text-sm text-white/70 max-w-xl mb-8 leading-relaxed">
                  Three distinct architectural realms connected along one continuous horizon—above the skyline, across the ridge, and suspended over calm coastal water.
                </p>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {RESIDENCE_CHAPTERS.map((res) => {
                    const pic = PICTURES[res.pictureIndex];
                    return (
                      <div
                        key={res.id}
                        className="flex flex-col border border-white/12 bg-white/[0.03] rounded-md overflow-hidden"
                      >
                        <div className="relative aspect-square w-full overflow-hidden bg-[#080e1a]">
                          <Image
                            src={getPictureUrl(pic, 512)}
                            alt={res.name}
                            fill
                            sizes="(max-width: 768px) 100vw, 300px"
                            referrerPolicy="no-referrer"
                            className="object-cover transition-transform duration-700 hover:scale-105"
                          />
                        </div>
                        <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                          <div>
                            <div className="text-[11px] text-white/55 tracking-wide mb-1.5">
                              {res.location}
                            </div>
                            <h3 className="text-lg font-medium mb-1">
                              {res.name}
                            </h3>
                            <p className="text-xs text-white/65 leading-relaxed mb-3">
                              {res.summary}
                            </p>
                            <div className="text-xs text-white/80 tabular-nums pt-3 border-t border-white/10 flex items-center justify-between">
                              <span>{res.elevation}</span>
                              <span>{res.area}</span>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              onJumpToPicture(res.pictureIndex);
                              onClose();
                            }}
                            className="w-full py-2.5 px-4 text-xs font-medium tracking-[0.14em] uppercase border border-white/25 hover:bg-white hover:text-[#0d1420] transition-colors flex items-center justify-center gap-2 cursor-pointer"
                          >
                            <span>Enter Residence</span>
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {activeOverlay === 'global-residences' && (
              <div>
                <p className="text-[11px] font-medium tracking-[0.26em] uppercase text-white/55 mb-2">
                  The Continuous Horizon
                </p>
                <h2 className="text-2xl sm:text-3xl font-medium tracking-tight mb-2">
                  Global Residences
                </h2>
                <p className="text-sm text-white/70 max-w-xl mb-8 leading-relaxed">
                  Move directly to any chapter in the AERIS ring. Each residence opens into the next through aligned architectural apertures.
                </p>

                <div className="divide-y divide-white/10 border-t border-b border-white/10">
                  {[
                    {
                      title: 'Sky Penthouse & Infinity Terrace',
                      range: 'Frames 05 – 16',
                      meta: 'Rooftop Pool · Sky Lounge · Dining · Gallery · Walnut Library · Primary Suite',
                      target: 4,
                    },
                    {
                      title: 'The Valley Crossing',
                      range: 'Frames 17 – 18',
                      meta: 'Linen Balcony · Golden-Hour Vineyards · River Bend',
                      target: 16,
                    },
                    {
                      title: 'Villa Aeris — Hilltop Estate',
                      range: 'Frames 19 – 27',
                      meta: 'Cypress Drive · Oak Entrance · Reflecting Courtyard · Limestone Loggia · Garden Salon',
                      target: 19,
                    },
                    {
                      title: 'The Water Pavilion',
                      range: 'Frames 28 – 32',
                      meta: 'Terraced Steps · Timber Jetty · Over-Water Lounge · Square Sea Window',
                      target: 29,
                    },
                    {
                      title: 'Open Sea & AERIS Tower Ascent',
                      range: 'Frames 33 · 01 – 04',
                      meta: 'Sea Window · Open Horizon · Bay Skyline · Waterfront Spire',
                      target: 0,
                    },
                  ].map((item) => {
                    const thumb = PICTURES[item.target];
                    return (
                      <button
                        key={item.title}
                        type="button"
                        onClick={() => {
                          onJumpToPicture(item.target);
                          onClose();
                        }}
                        className="w-full py-4 px-2 flex items-center justify-between gap-4 text-left hover:bg-white/[0.04] transition-colors group cursor-pointer"
                      >
                        <div className="flex items-center gap-4 min-w-0">
                          <Image
                            src={getPictureUrl(thumb, 512)}
                            alt={item.title}
                            width={56}
                            height={56}
                            sizes="56px"
                            referrerPolicy="no-referrer"
                            className="w-14 h-14 object-cover rounded-sm shrink-0 bg-[#080e1a]"
                          />
                          <div className="min-w-0">
                            <div className="text-xs text-white/55 tabular-nums mb-0.5">
                              {item.range}
                            </div>
                            <div className="text-base font-medium truncate">
                              {item.title}
                            </div>
                            <div className="text-xs text-white/65 truncate mt-0.5">
                              {item.meta}
                            </div>
                          </div>
                        </div>
                        <ArrowUpRight className="w-4 h-4 text-white/50 group-hover:text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0" />
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {activeOverlay === 'view-projects' && (
              <div>
                <p className="text-[11px] font-medium tracking-[0.26em] uppercase text-white/55 mb-2">
                  Architectural Ring · 33 Frames
                </p>
                <h2 className="text-2xl sm:text-3xl font-medium tracking-tight mb-5">
                  View Projects
                </h2>

                <div className="flex flex-wrap items-center gap-2 mb-6">
                  {CHAPTER_FILTERS.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setChapterFilter(cat)}
                      className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        chapterFilter === cat
                          ? 'bg-white text-[#0d1420]'
                          : 'bg-white/[0.06] text-white/75 hover:text-white hover:bg-white/[0.12]'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                  {filteredPictures.map((pic) => {
                    const isCurrent = pic.index === currentPictureIndex;
                    return (
                      <button
                        key={pic.id}
                        type="button"
                        onClick={() => {
                          onJumpToPicture(pic.index);
                          onClose();
                        }}
                        className={`group text-left border rounded-md overflow-hidden transition-colors cursor-pointer ${
                          isCurrent
                            ? 'border-white/70 bg-white/[0.08]'
                            : 'border-white/10 bg-white/[0.02] hover:border-white/35'
                        }`}
                      >
                        <div className="relative aspect-square w-full overflow-hidden bg-[#080e1a]">
                          <Image
                            src={getPictureUrl(pic, 512)}
                            alt={pic.title}
                            fill
                            sizes="(max-width: 640px) 50vw, (max-width: 768px) 33vw, 220px"
                            referrerPolicy="no-referrer"
                            className="object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                        </div>
                        <div className="p-3">
                          <div className="text-[10px] text-white/50 tabular-nums">
                            {String(pic.id).padStart(2, '0')} · {pic.chapter}
                          </div>
                          <div className="text-xs font-medium text-white truncate mt-0.5">
                            {pic.title}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {activeOverlay === 'get-in-touch' && (
              <div className="max-w-xl">
                <p className="text-[11px] font-medium tracking-[0.26em] uppercase text-white/55 mb-2">
                  Private Client Office
                </p>
                <h2 className="text-2xl sm:text-3xl font-medium tracking-tight mb-2">
                  Get in Touch
                </h2>
                <p className="text-sm text-white/70 mb-8 leading-relaxed">
                  Arrange a private architectural dossier or confidential viewing of the AERIS Sky Homes collection.
                </p>

                {submitted ? (
                  <div className="border border-white/15 bg-white/[0.04] rounded-md p-6">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="w-7 h-7 rounded-full border border-white/30 flex items-center justify-center">
                        <Check className="w-3.5 h-3.5" />
                      </span>
                      <h3 className="text-base font-medium">
                        Private Inquiry Received
                      </h3>
                    </div>
                    <p className="text-sm text-white/70 leading-relaxed mb-5">
                      Thank you, {fullName}. A dedicated advisor from the AERIS Private Office will respond regarding {selectedResidence}.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        resetForm();
                        onClose();
                      }}
                      className="px-5 py-2.5 text-xs font-medium tracking-[0.14em] uppercase border border-white/25 hover:bg-white hover:text-[#0d1420] transition-colors cursor-pointer"
                    >
                      Return to Journey
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-5">
                    <div>
                      <label className="block text-xs text-white/65 mb-2">
                        Residence of Interest
                      </label>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        {RESIDENCE_CHAPTERS.map((res) => (
                          <button
                            key={res.id}
                            type="button"
                            onClick={() => setSelectedResidence(res.name)}
                            className={`px-3 py-2.5 text-xs font-medium border rounded-md transition-colors text-left cursor-pointer ${
                              selectedResidence === res.name
                                ? 'border-white bg-white text-[#0d1420]'
                                : 'border-white/15 bg-white/[0.03] text-white/80 hover:border-white/35'
                            }`}
                          >
                            {res.name}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="aeris-name"
                          className="block text-xs text-white/65 mb-1.5"
                        >
                          Full Name
                        </label>
                        <input
                          id="aeris-name"
                          type="text"
                          required
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          placeholder="Your name"
                          className="w-full px-3.5 py-2.5 text-sm bg-white/[0.04] border border-white/15 rounded-md text-white placeholder:text-white/35 focus:outline-none focus:border-white/60"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="aeris-email"
                          className="block text-xs text-white/65 mb-1.5"
                        >
                          Email Address
                        </label>
                        <input
                          id="aeris-email"
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="name@domain.com"
                          className="w-full px-3.5 py-2.5 text-sm bg-white/[0.04] border border-white/15 rounded-md text-white placeholder:text-white/35 focus:outline-none focus:border-white/60"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="aeris-notes"
                        className="block text-xs text-white/65 mb-1.5"
                      >
                        Viewing Preferences
                      </label>
                      <textarea
                        id="aeris-notes"
                        rows={3}
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Preferred dates, residence dossier requests, or architectural questions"
                        className="w-full px-3.5 py-2.5 text-sm bg-white/[0.04] border border-white/15 rounded-md text-white placeholder:text-white/35 focus:outline-none focus:border-white/60 resize-none"
                      />
                    </div>

                    <button
                      type="submit"
                      className="px-6 py-3 text-xs font-medium tracking-[0.16em] uppercase bg-white text-[#0d1420] hover:bg-white/90 transition-colors rounded-md cursor-pointer"
                    >
                      Request Private Dossier
                    </button>
                  </form>
                )}
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
