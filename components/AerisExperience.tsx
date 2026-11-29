'use client';

import React, { useEffect, useRef, useState, useCallback } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'motion/react';
import { Pause, Play, ArrowDownRight, Menu, X } from 'lucide-react';
import {
  PICTURES,
  TOTAL_PICTURES,
  getPictureUrl,
  ringOffset,
  wrapIndex,
} from '@/lib/pictures';
import { AerisZoomEngine } from '@/lib/webgl-zoom-engine';
import AerisOverlays, { OverlayKind } from './AerisOverlays';

const BASE_DRIFT = 0.085;
const MAX_SPEED = 3.2;
const INITIAL_T = 4.1;

const LANDMARK_INDICES = [4, 19, 30, 0] as const;

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

export default function AerisExperience() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<AerisZoomEngine | null>(null);

  // Mutable animation state (kept in refs for 120fps rAF without React re-renders)
  const stateRef = useRef({
    T: INITIAL_T,
    velocity: BASE_DRIFT,
    driftSign: 1,
    paused: false,
    reducedMotion: false,
    isDragging: false,
    lastDragY: 0,
    glide: null as {
      startT: number;
      deltaT: number;
      startTime: number;
      durationMs: number;
    } | null,
  });

  const [loadProgress, setLoadProgress] = useState(0);
  const [isLoaded, setIsLoaded] = useState(false);
  const [webglError, setWebglError] = useState<string | null>(null);
  const [currentIdx, setCurrentIdx] = useState<number>(wrapIndex(Math.floor(INITIAL_T)));
  const [paused, setPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [activeOverlay, setActiveOverlay] = useState<OverlayKind>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const pushVelocity = useCallback((deltaV: number) => {
    const s = stateRef.current;
    s.glide = null;
    if (Math.abs(deltaV) > 0.001) {
      s.driftSign = deltaV > 0 ? 1 : -1;
    }
    s.velocity = clamp(s.velocity + deltaV, -MAX_SPEED, MAX_SPEED);
  }, []);

  const togglePause = useCallback(() => {
    const s = stateRef.current;
    s.paused = !s.paused;
    setPaused(s.paused);
  }, []);

  const jumpToPicture = useCallback((targetIndex: number) => {
    const s = stateRef.current;
    const currentFloor = Math.floor(s.T);
    const currentWrapped = wrapIndex(currentFloor);
    const diff = ringOffset(currentWrapped, targetIndex);
    const destT = currentFloor + diff + 0.1;

    if (s.reducedMotion) {
      s.T = destT;
      s.velocity = 0;
      setCurrentIdx(targetIndex);
      return;
    }

    s.glide = {
      startT: s.T,
      deltaT: destT - s.T,
      startTime: performance.now(),
      durationMs: Math.min(1300, Math.max(550, Math.abs(diff) * 95)),
    };
    s.driftSign = 1;
    s.velocity = BASE_DRIFT;
  }, []);

  // Initialize WebGL 2 engine, preload 512px textures, and run rAF loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const applyReduced = (matches: boolean) => {
      stateRef.current.reducedMotion = matches;
      setReducedMotion(matches);
      if (matches) {
        stateRef.current.velocity = 0;
      }
    };
    stateRef.current.reducedMotion = mq.matches;
    if (mq.matches) {
      stateRef.current.velocity = 0;
      queueMicrotask(() => setReducedMotion(true));
    }
    const onReducedChange = (ev: MediaQueryListEvent) => applyReduced(ev.matches);
    mq.addEventListener('change', onReducedChange);

    let engine: AerisZoomEngine;
    try {
      engine = new AerisZoomEngine(canvas);
      engineRef.current = engine;
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Unable to initialize WebGL 2.';
      queueMicrotask(() => setWebglError(msg));
      return () => {
        mq.removeEventListener('change', onReducedChange);
      };
    }

    const onResize = () => engine.resize();
    window.addEventListener('resize', onResize);

    let rafId = 0;
    let lastTime = performance.now();
    let startTime = lastTime;
    let lastReportedIdx = wrapIndex(Math.floor(stateRef.current.T));

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;
      const s = stateRef.current;

      if (s.glide) {
        const elapsed = now - s.glide.startTime;
        const p = Math.min(1, elapsed / s.glide.durationMs);
        // Smooth quintic ease-in-out
        const eased =
          p < 0.5 ? 16 * p * p * p * p * p : 1 - Math.pow(-2 * p + 2, 5) / 2;
        s.T = s.glide.startT + s.glide.deltaT * eased;
        if (p >= 1) {
          s.glide = null;
          s.velocity = s.paused || s.reducedMotion ? 0 : BASE_DRIFT;
        }
      } else {
        const targetDrift =
          s.paused || s.reducedMotion ? 0 : s.driftSign * BASE_DRIFT;

        const isFasterThanDrift =
          Math.abs(s.velocity) > Math.abs(targetDrift) + 0.001;
        const rate = isFasterThanDrift ? 1.6 : 0.8;
        s.velocity += (targetDrift - s.velocity) * (1 - Math.exp(-rate * dt));

        // If reduced motion and velocity decayed below threshold, snap to 0
        if (s.reducedMotion && Math.abs(s.velocity) < 0.002) {
          s.velocity = 0;
        }

        s.T += s.velocity * dt;
      }

      const idx = wrapIndex(Math.floor(s.T));
      if (idx !== lastReportedIdx) {
        lastReportedIdx = idx;
        setCurrentIdx(idx);
      }

      engine.render(
        s.T,
        s.velocity,
        dt,
        (now - startTime) / 1000,
        !s.reducedMotion
      );

      rafId = requestAnimationFrame(tick);
    };

    engine
      .preload((fraction) => {
        setLoadProgress(fraction);
      })
      .then(() => {
        setLoadProgress(1);
        setIsLoaded(true);
        lastTime = performance.now();
        startTime = lastTime;
        rafId = requestAnimationFrame(tick);
      });

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      mq.removeEventListener('change', onReducedChange);
      engine.destroy();
      engineRef.current = null;
    };
  }, []);

  // Wheel & Keyboard controls
  useEffect(() => {
    const onWheel = (e: WheelEvent) => {
      if (activeOverlay || mobileMenuOpen) return;
      e.preventDefault();

      let deltaPx = e.deltaY;
      if (e.deltaMode === 1) {
        deltaPx *= 16;
      } else if (e.deltaMode === 2) {
        deltaPx *= window.innerHeight;
      }

      const clamped = clamp(deltaPx, -240, 240);
      pushVelocity(clamped * 0.0022);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveOverlay(null);
        setMobileMenuOpen(false);
        return;
      }

      if (activeOverlay || mobileMenuOpen) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (e.key === 'ArrowDown' || e.key === 'PageDown') {
        e.preventDefault();
        pushVelocity(0.9);
      } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
        e.preventDefault();
        pushVelocity(-0.9);
      } else if (e.code === 'Space') {
        e.preventDefault();
        togglePause();
      }
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [activeOverlay, mobileMenuOpen, pushVelocity, togglePause]);

  // Pointer drag on canvas
  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    stateRef.current.isDragging = true;
    stateRef.current.lastDragY = e.clientY;
    setIsDragging(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const s = stateRef.current;
    if (!s.isDragging) return;
    const dy = s.lastDragY - e.clientY; // upward drag => positive dy
    s.lastDragY = e.clientY;
    pushVelocity(dy * 0.008);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (stateRef.current.isDragging) {
      stateRef.current.isDragging = false;
      setIsDragging(false);
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    }
  };

  const currentPic = PICTURES[currentIdx];
  const nextPic = PICTURES[wrapIndex(currentIdx + 1)];

  // Pick the next curated landmark ahead of currentIdx
  const nextLandmarkIdx =
    LANDMARK_INDICES.find((idx) => ringOffset(currentIdx, idx) > 1) ??
    LANDMARK_INDICES[0];
  const nextLandmarkPic = PICTURES[nextLandmarkIdx];

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#0d1420] text-white font-poppins select-none">
      {/* Full-viewport single-pass WebGL 2 canvas */}
      <canvas
        ref={canvasRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        aria-label="AERIS Sky Homes infinite architectural photograph journey"
        className={`fixed inset-0 w-full h-full block touch-none ${
          isDragging ? 'cursor-grabbing' : 'cursor-grab'
        }`}
      />

      {/* Top and bottom legibility scrims */}
      <div
        aria-hidden="true"
        className="fixed inset-0 pointer-events-none z-10"
        style={{
          background:
            'linear-gradient(to bottom, rgba(8,14,26,0.42) 0%, rgba(8,14,26,0) 24%, rgba(6,10,20,0) 56%, rgba(6,10,20,0.6) 100%)',
        }}
      />

      {/* Top Navigation & Centered Wordmark */}
      <header className="fixed top-0 left-0 right-0 z-20 pt-[30px] px-[6.5vw] pointer-events-none">
        <div className="grid grid-cols-3 items-start">
          {/* Left Navigation Links */}
          <nav
            aria-label="Primary Left"
            className="hidden md:flex items-center pt-2 pointer-events-auto"
            style={{ gap: 'clamp(18px, 3vw, 52px)' }}
          >
            <button
              type="button"
              onClick={() => setActiveOverlay('find-your-sky')}
              className="aeris-nav-link text-[13px] font-medium text-white whitespace-nowrap shrink-0 cursor-pointer"
            >
              Find Your Sky
            </button>
            <button
              type="button"
              onClick={() => setActiveOverlay('get-in-touch')}
              className="aeris-nav-link text-[13px] font-medium text-white whitespace-nowrap shrink-0 cursor-pointer"
            >
              Get in Touch
            </button>
          </nav>

          {/* Mobile left spacer */}
          <div className="md:hidden" />

          {/* Centered Wordmark */}
          <div className="flex flex-col items-center text-center pointer-events-auto">
            <button
              type="button"
              onClick={() => jumpToPicture(4)}
              className="group cursor-pointer focus-visible:outline-none"
              aria-label="Return to rooftop pool"
            >
              <span
                className="block font-marcellus font-normal text-white leading-none pl-[0.2em]"
                style={{
                  fontSize: 'clamp(30px, 3.1vw, 46px)',
                  letterSpacing: '0.2em',
                }}
              >
                AERIS
              </span>
              <span
                className="block font-poppins font-semibold text-white/95 text-[10px] uppercase mt-1.5 pl-[0.38em]"
                style={{ letterSpacing: '0.38em' }}
              >
                SKY HOMES
              </span>
            </button>
          </div>

          {/* Right Navigation Links */}
          <nav
            aria-label="Primary Right"
            className="hidden md:flex items-center justify-end pt-2 pointer-events-auto"
            style={{ gap: 'clamp(18px, 3vw, 52px)' }}
          >
            <button
              type="button"
              onClick={() => setActiveOverlay('global-residences')}
              className="aeris-nav-link text-[13px] font-medium text-white whitespace-nowrap shrink-0 cursor-pointer"
            >
              Global Residences
            </button>
            <button
              type="button"
              onClick={() => setActiveOverlay('view-projects')}
              className="aeris-nav-link text-[13px] font-medium text-white whitespace-nowrap shrink-0 cursor-pointer"
            >
              View Projects
            </button>
          </nav>

          {/* Mobile Menu Button */}
          <div className="flex md:hidden justify-end pt-1 pointer-events-auto">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              className="w-11 h-11 flex items-center justify-center text-white/90 hover:text-white cursor-pointer"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-30 bg-[#0d1420]/95 backdrop-blur-xl flex flex-col items-center justify-center gap-7 md:hidden"
          >
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Close menu"
              className="absolute top-[30px] right-[6.5vw] w-11 h-11 flex items-center justify-center text-white"
            >
              <X className="w-5 h-5" />
            </button>
            {[
              { label: 'Find Your Sky', target: 'find-your-sky' as const },
              { label: 'Global Residences', target: 'global-residences' as const },
              { label: 'View Projects', target: 'view-projects' as const },
              { label: 'Get in Touch', target: 'get-in-touch' as const },
            ].map((item) => (
              <button
                key={item.target}
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setActiveOverlay(item.target);
                }}
                className="text-lg font-medium tracking-wide text-white/90 hover:text-white"
              >
                {item.label}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Quiet Bottom Interface */}
      <footer className="fixed bottom-0 left-0 right-0 z-20 pb-[28px] px-[6.5vw] pointer-events-none">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          {/* Bottom Left: Quiet Frame Identity & Drift Control */}
          <div className="pointer-events-auto max-w-md">
            <div className="flex items-center gap-2 text-[11px] font-medium tracking-[0.18em] uppercase text-white/65 tabular-nums mb-1.5">
              <span>
                {String(currentPic.id).padStart(2, '0')} / {TOTAL_PICTURES}
              </span>
              <span aria-hidden="true">·</span>
              <span>{currentPic.chapter}</span>
            </div>
            <h1
              className="font-medium text-white leading-tight mb-1"
              style={{ fontSize: 'clamp(20px, 1.85vw, 28px)' }}
            >
              {currentPic.title}
            </h1>
            <p className="text-[12px] sm:text-[13px] text-white/75 leading-relaxed line-clamp-2 mb-3">
              {currentPic.description}
            </p>

            <div className="flex items-center gap-4 text-[11px] text-white/60">
              {!reducedMotion && (
                <button
                  type="button"
                  onClick={togglePause}
                  className="inline-flex items-center gap-1.5 text-white/80 hover:text-white transition-colors cursor-pointer py-1"
                  aria-label={paused ? 'Resume inward drift' : 'Pause inward drift'}
                >
                  {paused ? (
                    <Play className="w-3 h-3" />
                  ) : (
                    <Pause className="w-3 h-3" />
                  )}
                  <span>{paused ? 'Resume' : 'Pause'}</span>
                </button>
              )}
              <span className="hidden sm:inline text-white/50">
                Scroll, drag, or use arrow keys
              </span>
            </div>
          </div>

          {/* Bottom Right: Quiet Cards with 512 px thumbnails */}
          <div className="flex items-stretch gap-3 pointer-events-auto">
            {/* First Card: clicking gives a push of +1.5 (~one picture further) */}
            <button
              type="button"
              onClick={() => pushVelocity(1.5)}
              className="group flex items-center gap-3.5 p-2.5 pr-4 bg-[#0d1420]/55 hover:bg-[#0d1420]/80 backdrop-blur-md border border-white/15 hover:border-white/35 rounded-md transition-colors text-left cursor-pointer min-w-0"
            >
              <Image
                src={getPictureUrl(nextPic, 512)}
                alt={nextPic.title}
                width={56}
                height={56}
                sizes="56px"
                referrerPolicy="no-referrer"
                className="w-12 h-12 sm:w-14 sm:h-14 object-cover rounded-sm shrink-0 bg-[#080e1a]"
              />
              <div className="min-w-0">
                <div className="text-[10px] font-medium tracking-[0.16em] uppercase text-white/55 whitespace-nowrap">
                  Step Inward
                </div>
                <div className="text-[13px] font-medium text-white truncate max-w-[135px] sm:max-w-[155px]">
                  {nextPic.title}
                </div>
                <div className="text-[11px] text-white/60 truncate">
                  {nextPic.chapter}
                </div>
              </div>
              <ArrowDownRight className="w-4 h-4 text-white/50 group-hover:text-white group-hover:translate-x-0.5 group-hover:translate-y-0.5 transition-all shrink-0" />
            </button>

            {/* Second Card: Next Sanctuary Landmark */}
            <button
              type="button"
              onClick={() => jumpToPicture(nextLandmarkIdx)}
              className="hidden sm:flex group items-center gap-3.5 p-2.5 pr-4 bg-[#0d1420]/55 hover:bg-[#0d1420]/80 backdrop-blur-md border border-white/15 hover:border-white/35 rounded-md transition-colors text-left cursor-pointer min-w-0"
            >
              <Image
                src={getPictureUrl(nextLandmarkPic, 512)}
                alt={nextLandmarkPic.title}
                width={56}
                height={56}
                sizes="56px"
                referrerPolicy="no-referrer"
                className="w-14 h-14 object-cover rounded-sm shrink-0 bg-[#080e1a]"
              />
              <div className="min-w-0">
                <div className="text-[10px] font-medium tracking-[0.16em] uppercase text-white/55 whitespace-nowrap">
                  Next Sanctuary
                </div>
                <div className="text-[13px] font-medium text-white truncate max-w-[155px]">
                  {nextLandmarkPic.title}
                </div>
                <div className="text-[11px] text-white/60 truncate">
                  {nextLandmarkPic.chapter}
                </div>
              </div>
              <ArrowDownRight className="w-4 h-4 text-white/50 group-hover:text-white group-hover:translate-x-0.5 group-hover:translate-y-0.5 transition-all shrink-0" />
            </button>
          </div>
        </div>
      </footer>

      {/* Interactive Overlays for Navigation Links */}
      <AerisOverlays
        activeOverlay={activeOverlay}
        onClose={() => setActiveOverlay(null)}
        onJumpToPicture={jumpToPicture}
        currentPictureIndex={currentIdx}
      />

      {/* Loader Curtain (#0d1420) following 33 x 512px preload */}
      <AnimatePresence>
        {!isLoaded && (
          <motion.div
            key="aeris-loader"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#0d1420] px-6"
          >
            <div className="flex flex-col items-center text-center mb-8">
              <span
                className="block font-marcellus font-normal text-white leading-none pl-[0.2em]"
                style={{
                  fontSize: 'clamp(32px, 3.4vw, 48px)',
                  letterSpacing: '0.2em',
                }}
              >
                AERIS
              </span>
              <span
                className="block font-poppins font-semibold text-white/90 text-[10px] uppercase mt-2 pl-[0.38em]"
                style={{ letterSpacing: '0.38em' }}
              >
                SKY HOMES
              </span>
            </div>

            {webglError ? (
              <p className="text-xs text-white/75 text-center max-w-sm">
                {webglError}
              </p>
            ) : (
              <div className="w-52 sm:w-64">
                <div className="h-[1px] w-full bg-white/15 overflow-hidden">
                  <div
                    className="h-full bg-white transition-all duration-150 ease-out"
                    style={{ width: `${Math.round(loadProgress * 100)}%` }}
                  />
                </div>
                <div className="mt-3 flex items-center justify-between text-[10px] tracking-[0.2em] uppercase text-white/45 tabular-nums">
                  <span>Preparing Horizon</span>
                  <span>{Math.round(loadProgress * 100)}%</span>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
