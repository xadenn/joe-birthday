import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import BeatingHearts from './components/originkit/ui/beating-hearts';
import { ClosingTiles } from './components/ui/closing-tiles-sphere';
import { CountdownSection } from './components/CountdownSection';
import { ScrapbookSections } from './components/ScrapbookSections';
import { MiniGames } from './components/MiniGames';
import { BirthdayCake } from './components/BirthdayCake';
import { SparkleTrail } from './components/SparkleTrail';
import { fireConfetti, haptic } from './utils/celebrate';
import { SARAH_PHOTOS } from './data/photos';

gsap.registerPlugin(ScrollTrigger);

const SURPRISE_NOTES = [
  '20 & iconic — best friend energy!',
  'More late-night laughs & spontaneous plans ahead!',
  'December 14 officially belongs to Sarah!',
  'Certified bestie of the year!',
];

const CHAPTERS = [
  { id: 'hero', label: 'Intro' },
  { id: 'countdown', label: 'Dec 14' },
  { id: 'scrapbook', label: 'Scrapbook' },
  { id: 'letter', label: 'Letter' },
  { id: 'games', label: 'Games' },
  { id: 'wish', label: 'Wish' },
  { id: 'sphere', label: 'Memories' },
];

function StoryProgress() {
  const [active, setActive] = useState('hero');

  useEffect(() => {
    const observers: IntersectionObserver[] = [];
    CHAPTERS.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (!el) return;
      const io = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) setActive(id);
        },
        { threshold: 0.35 },
      );
      io.observe(el);
      observers.push(io);
    });
    return () => observers.forEach((io) => io.disconnect());
  }, []);

  return (
    <nav
      aria-label="Story chapters"
      className="fixed right-4 top-1/2 z-40 hidden -translate-y-1/2 flex-col items-end gap-3 md:flex"
    >
      {CHAPTERS.map((c) => {
        const isCurrent = active === c.id;
        return (
          <a
            key={c.id}
            href={`#${c.id}`}
            className="group flex items-center gap-2.5 focus:outline-none"
          >
            <span
              className={`font-hand text-xs tracking-wide transition duration-300 ${isCurrent ? 'text-[#f6d9d5] opacity-100' : 'text-white/60 opacity-0 group-hover:opacity-100'
                }`}
            >
              {c.label}
            </span>
            <span
              className={`block rounded-full transition-all duration-300 ${isCurrent
                  ? 'h-3 w-3 bg-[#f6d9d5] shadow-[0_0_10px_rgba(246,217,213,0.8)]'
                  : 'h-2 w-2 bg-white/30 group-hover:bg-white/70'
                }`}
            />
          </a>
        );
      })}
    </nav>
  );
}

function CoverGate({ onEnter, exiting }: { onEnter: () => void; exiting: boolean }) {
  return (
    <main
      className={`flex min-h-[100svh] w-full flex-col items-center justify-center overflow-hidden bg-[#762222] px-4 py-12 text-[#f5efe6] transition-all duration-500 ease-out sm:justify-end sm:pb-20 sm:pt-24 ${exiting ? 'scale-105 opacity-0' : 'scale-100 opacity-100'
        }`}
    >
      <button
        type="button"
        onClick={onEnter}
        className="group relative flex cursor-pointer flex-col items-center focus:outline-none"
        aria-label="Open Sarah's birthday gift"
      >
        <div className="relative flex origin-bottom scale-[0.66] items-end justify-center sm:scale-90 md:scale-100">
          {/* Layer 2 (Front-Left): Real White Canon G7X Camera */}
          <div className="relative z-20 -mr-14 mb-2 w-48 shrink-0 transition duration-300 group-hover:-translate-y-1 sm:-mr-16 sm:w-64">
            {/* Tiny red ribbon bow on top-right of camera */}
            <svg
              viewBox="0 0 60 44"
              className="absolute -top-4 right-1 z-30 h-9 w-12 drop-shadow-sm"
              aria-hidden="true"
            >
              <path
                d="M30 22 C18 6, 4 12, 12 22 C18 26, 26 24, 30 22 Z M30 22 C42 6, 56 12, 48 22 C42 26, 34 24, 30 22 Z"
                fill="none"
                stroke="#d64545"
                strokeWidth="2.5"
              />
              <path d="M30 22 Q24 34 16 40 M30 22 Q36 34 44 40" fill="none" stroke="#d64545" strokeWidth="2.2" />
            </svg>
            <img
              src="/assets/camera.png"
              alt="White Canon G7X camera"
              className="h-auto w-full select-none drop-shadow-[0_18px_28px_rgba(0,0,0,0.45)]"
              draggable={false}
            />
          </div>

          {/* Layer 1 (Back-Center): Open Cream Envelope + Textured Happy Birthday Card */}
          <div className="relative z-10 flex h-64 w-72 shrink-0 -rotate-[8deg] items-end justify-center sm:h-72 sm:w-96">
            {/* Top Envelope Flap */}
            <div
              className="absolute inset-x-1 top-0 h-36 bg-gradient-to-b from-[#ebe3d4] to-[#e0d6c3] shadow-inner"
              style={{ clipPath: 'polygon(50% 0%, 100% 100%, 0% 100%)' }}
            />
            {/* Textured White Birthday Card */}
            <div
              className="relative z-10 mb-14 flex h-48 w-64 flex-col items-center justify-center rounded-[2px] border border-[#e3ddd2] bg-[#f8f7f3] px-6 text-center shadow-[0_6px_22px_rgba(0,0,0,0.18)] transition duration-300 group-hover:-translate-y-2 sm:h-52 sm:w-76"
              style={{
                backgroundImage:
                  'radial-gradient(rgba(0,0,0,0.03) 1px, transparent 0), radial-gradient(rgba(0,0,0,0.02) 1px, transparent 0)',
                backgroundSize: '6px 6px',
                backgroundPosition: '0 0, 3px 3px',
              }}
            >
              <span className="font-calligraphy text-[52px] leading-[0.88] text-[#1f1c1a] sm:text-[62px]">
                Happy
                <br />
                Birthday
              </span>
            </div>
            {/* Front Envelope Pocket */}
            <div
              className="absolute inset-x-0 bottom-0 z-20 h-36 rounded-b-sm bg-gradient-to-b from-[#f2ece0] to-[#e4dac8] shadow-[0_22px_50px_rgba(0,0,0,0.48)]"
              style={{ clipPath: 'polygon(0 0, 50% 48%, 100% 0, 100% 100%, 0 100%)' }}
            />
            {/* Gingham Heart Sticker + 3 Little Hearts */}
            <span
              className="absolute bottom-14 right-8 z-30 rotate-6 text-2xl text-[#d96d6d] drop-shadow-sm"
              aria-hidden="true"
            >
              ♥
            </span>
            <span
              className="absolute bottom-4 right-14 z-30 text-xs tracking-widest text-[#c64242]"
              aria-hidden="true"
            >
              ♥ ♥
            </span>
          </div>

          {/* Layer 3 (Front-Right): Real Red Rose & Eucalyptus Bouquet */}
          <div className="relative z-20 -ml-16 -mb-4 w-52 shrink-0 rotate-[10deg] transition duration-300 group-hover:-translate-y-1 sm:-ml-20 sm:w-72">
            <img
              src="/assets/bouquet.png"
              alt="Red rose bouquet"
              className="h-auto w-full select-none drop-shadow-[0_22px_32px_rgba(0,0,0,0.5)]"
              draggable={false}
            />
          </div>
        </div>

        <span className="font-hand -mt-4 text-[20px] tracking-wide text-[#f5efe6] transition group-hover:scale-105 group-hover:text-[#f6d9d5] sm:mt-8">
          click me!
        </span>
      </button>
    </main>
  );
}

export default function App() {
  const [entered, setEntered] = useState(false);
  const [exiting, setExiting] = useState(false);
  const [letterOpen, setLetterOpen] = useState(false);
  const [sealBroken, setSealBroken] = useState(false);
  const [muted, setMuted] = useState(false);
  const [surpriseToast, setSurpriseToast] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const heroCopyRef = useRef<HTMLDivElement>(null);
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    if (!entered) return;
    const lenis = new Lenis({
      duration: 1.2,
      smoothWheel: true,
    });
    lenisRef.current = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    const rafId = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => {
      cancelAnimationFrame(rafId);
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [entered]);

  useEffect(() => {
    if (letterOpen) {
      lenisRef.current?.stop();
      document.documentElement.style.overflow = 'hidden';
      document.body.style.overflow = 'hidden';
    } else {
      document.documentElement.style.overflow = '';
      document.body.style.overflow = '';
      lenisRef.current?.start();
    }
    return () => {
      document.documentElement.style.overflow = '';
      document.body.style.overflow = '';
      lenisRef.current?.start();
    };
  }, [letterOpen]);

  useEffect(() => {
    if (!entered || !heroCopyRef.current) return;
    const ctx = gsap.context(() => {
      gsap.from('.hero-anim', {
        y: 36,
        opacity: 0,
        scale: 0.96,
        duration: 1.05,
        stagger: 0.14,
        ease: 'power3.out',
      });
    }, heroCopyRef);
    return () => ctx.revert();
  }, [entered]);

  const triggerSurprise = () => {
    haptic('celebrate');
    fireConfetti('crazy');
    const note = SURPRISE_NOTES[Math.floor(Math.random() * SURPRISE_NOTES.length)];
    setSurpriseToast(note);
    window.setTimeout(() => setSurpriseToast(null), 3200);
  };

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = 0.55;
    audio.play().catch(() => { });
  }, []);

  const toggleMute = () => {
    const audio = audioRef.current;
    if (!audio) return;
    const next = !muted;
    audio.muted = next;
    setMuted(next);
    if (!next && audio.paused) {
      audio.play().catch(() => { });
    }
  };

  const handleEnter = () => {
    if (exiting) return;
    haptic('celebrate');
    fireConfetti('enter');
    const audio = audioRef.current;
    if (audio) {
      audio.volume = 0.55;
      audio.muted = muted;
      audio.play().catch(() => { });
    }
    setExiting(true);
    window.setTimeout(() => setEntered(true), 420);
  };

  const handleSealTrigger = () => {
    haptic('pop');
    fireConfetti('wish');
    if (sealBroken) {
      setLetterOpen(true);
      return;
    }
    setSealBroken(true);
    window.setTimeout(() => setLetterOpen(true), 950);
  };

  return (
    <>
      <audio ref={audioRef} src="/assets/bg-music.mpeg" loop preload="auto" />
      {!entered ? (
        <>
          <SparkleTrail />
          <CoverGate onEnter={handleEnter} exiting={exiting} />
        </>
      ) : (
        <div className="animate-page-in min-h-screen bg-[#050505] text-[#f5efe6]">
          <SparkleTrail />
          <StoryProgress />
          <button
            type="button"
            onClick={toggleMute}
            aria-label={muted ? 'Unmute background music' : 'Mute background music'}
            className="font-hand fixed bottom-4 left-4 z-40 rounded-full border border-white/25 bg-black/55 px-4 py-2 text-sm text-[#f5efe6] backdrop-blur-md transition active:scale-95 hover:bg-white/15"
          >
            {muted ? 'Sound: Off' : 'Sound: On'}
          </button>
          <button
            type="button"
            onClick={triggerSurprise}
            className="font-hand fixed bottom-4 right-4 z-40 rounded-full border border-[#f6d9d5]/40 bg-[#762222]/90 px-5 py-2 text-sm text-[#f9f3ea] shadow-[0_8px_24px_rgba(0,0,0,0.5)] backdrop-blur-md transition hover:scale-105 active:scale-95"
          >
            Surprise!
          </button>
          {surpriseToast && (
            <div className="animate-page-in font-hand fixed bottom-16 right-4 z-50 rounded-2xl border border-[#f6d9d5]/40 bg-[#f8f3e9] px-5 py-3 text-base text-[#762222] shadow-2xl">
              {surpriseToast}
            </div>
          )}
          {/* Hero with Pure Black BeatingHearts Background */}
          <section id="hero" className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-black">
            <div className="absolute inset-0">
              <BeatingHearts
                background="#000000"
                baseColor="#9e1b32"
                accentColor="#ff6b93"
                style={{ minWidth: 0, minHeight: 0, width: '100%', height: '100%' }}
              />
            </div>
            {/* Smooth black-to-red blend at the bottom */}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-48 bg-gradient-to-b from-transparent to-[#2b090a]" />
            <div ref={heroCopyRef} className="pointer-events-none relative z-10 flex max-w-4xl flex-col items-center px-6 text-center">
              <p className="hero-anim mb-5 text-[11px] font-medium uppercase tracking-[0.34em] text-[#f6d9d5]/75 sm:text-xs">
                December 14 &middot; Issue No. 20
              </p>
              <h1 className="hero-anim font-serif-display text-5xl font-normal leading-[0.95] tracking-[-0.02em] text-[#f9f3ea] drop-shadow-[0_4px_24px_rgba(0,0,0,0.85)] sm:text-7xl md:text-8xl">
                Happy Birthday,{' '}
                <span className="italic text-[#f6d9d5]">Sarah</span>
              </h1>
              <div className="hero-anim my-6 h-px w-16 bg-[#f6d9d5]/40" />
              <p className="hero-anim font-hand max-w-md text-lg leading-relaxed text-[#f6d9d5]/85 sm:text-xl">
                Twenty years of warmth, laughter, and the quiet magic you bring to every room.
              </p>
            </div>
            <span className="pointer-events-none absolute bottom-10 left-1/2 z-10 -translate-x-1/2 text-[10px] uppercase tracking-[0.3em] text-[#f6d9d5]/55">
              Scroll to read
            </span>
          </section>

          {/* December 14th Countdown */}
          <CountdownSection />

          {/* Replicated Little Love Note Scrapbook Spreads */}
          <div id="scrapbook">
            <ScrapbookSections />
          </div>

          {/* Wax-Sealed Envelope -> Fullscreen Handwritten Cursive Letter */}
          <section
            id="letter"
            className="relative flex min-h-[78vh] flex-col items-center justify-center overflow-hidden px-6 py-28"
            style={{
              backgroundImage: "url('/assets/letter-bg.jpg')",
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            }}
          >
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#762222] via-[#4a1113]/75 to-[#762222]" />
            <img
              src="/assets/stickers/maroon_2.png"
              alt=""
              className="pointer-events-none absolute left-6 top-20 z-10 w-12 -rotate-12 opacity-90 drop-shadow-xl sm:left-8 sm:top-24 sm:w-20"
              draggable={false}
            />
            <img
              src="/assets/stickers/pink_10.png"
              alt=""
              className="pointer-events-none absolute right-8 top-16 z-10 hidden w-28 rotate-12 opacity-85 drop-shadow-xl md:block"
              draggable={false}
            />
            <img
              src="/assets/stickers/maroon_13.png"
              alt=""
              className="pointer-events-none absolute bottom-16 left-10 z-10 hidden w-32 -rotate-6 opacity-85 drop-shadow-xl lg:block"
              draggable={false}
            />
            <img
              src="/assets/stickers/pink_6.png"
              alt=""
              className="pointer-events-none absolute bottom-20 right-6 z-10 w-16 rotate-12 opacity-90 drop-shadow-xl sm:bottom-24 sm:right-10 sm:w-24"
              draggable={false}
            />

            <div className="relative z-10 flex flex-col items-center text-center">
              <p className="font-hand mb-10 text-xl text-[#f6d9d5]">
                tap the wax seal to open your handwritten letter
              </p>

              <button
                type="button"
                onClick={handleSealTrigger}
                className="group relative flex h-60 w-80 cursor-pointer items-center justify-center rounded-md bg-gradient-to-b from-[#f5efe4] to-[#e7decb] shadow-[0_28px_65px_rgba(0,0,0,0.55)] transition duration-700 hover:scale-[1.03] focus:outline-none sm:h-68 sm:w-96"
                aria-label="Break wax seal and read handwritten letter"
              >
                {/* Envelope top flap */}
                <div
                  className={`absolute inset-x-0 top-0 h-36 origin-top bg-gradient-to-b from-[#ede4d3] to-[#dfd4be] shadow-md transition-transform duration-1000 ease-out ${sealBroken ? '-scale-y-75 opacity-80' : 'scale-y-100'
                    }`}
                  style={{ clipPath: 'polygon(0 0, 50% 95%, 100% 0)' }}
                />
                <span className="font-calligraphy relative z-10 mt-16 text-4xl text-[#5e191b]">
                  For Sarah
                </span>
                {/* Real Burgundy Wax Seal */}
                <img
                  src="/assets/stickers/maroon_2.png"
                  alt="Wax seal"
                  className={`absolute top-1/2 z-20 w-16 -translate-y-4 drop-shadow-[0_6px_12px_rgba(0,0,0,0.45)] transition duration-700 group-hover:scale-110 ${sealBroken ? 'scale-125 opacity-0' : 'scale-100 opacity-100'
                    }`}
                  draggable={false}
                />
              </button>
            </div>
          </section>

          {/* Fullscreen Handwritten Cursive Letter Overlay */}
          {letterOpen && (
            <div
              data-lenis-prevent
              onWheel={(e) => e.stopPropagation()}
              onTouchMove={(e) => e.stopPropagation()}
              className="animate-page-in fixed inset-0 z-50 flex items-center justify-center overflow-hidden overscroll-contain p-4 sm:p-8"
              style={{
                backgroundImage: "url('/assets/letter-bg.jpg')",
                backgroundSize: 'cover',
                backgroundPosition: 'center',
              }}
              role="dialog"
              aria-modal="true"
              aria-label="Birthday letter for Sarah"
            >
              <div className="pointer-events-none fixed inset-0 bg-[#2d0708]/80 backdrop-blur-[2px]" />
              <div
                data-lenis-prevent
                className="relative z-10 max-h-[86svh] w-full max-w-2xl overflow-y-auto overscroll-contain rounded-sm border border-[#e3d9c8] bg-[#f8f3e9] px-6 py-10 text-[#4f1416] shadow-[0_30px_90px_rgba(0,0,0,0.65)] sm:px-14 sm:py-14"
                style={{
                  backgroundImage:
                    'repeating-linear-gradient(transparent, transparent 35px, rgba(118,34,34,0.08) 36px)',
                  WebkitOverflowScrolling: 'touch',
                }}
              >
                <img
                  src="/assets/stickers/maroon_8.png"
                  alt=""
                  className="pointer-events-none absolute -right-2 -top-4 w-16 rotate-12 drop-shadow-md sm:-right-5 sm:-top-6 sm:w-20"
                  draggable={false}
                />
                <img
                  src="/assets/stickers/pink_12.png"
                  alt=""
                  className="pointer-events-none absolute -bottom-6 -left-5 hidden w-24 -rotate-12 drop-shadow-md sm:block"
                  draggable={false}
                />
                <p className="font-calligraphy text-4xl text-[#762222] sm:text-6xl">Dear Sarah,</p>
                <div className="font-script mt-4 space-y-4 text-[21px] leading-[1.5] text-[#4f1416] sm:mt-5 sm:space-y-5 sm:text-[27px]">
                  <p>
                    Happy 20th Birthday! Turning twenty feels like such a special milestone, and I&apos;m so glad I get to celebrate you today.
                  </p>
                  <p>
                    Thank you for being the kind of friend who makes every hangout, random plan, and late-night conversation effortlessly better. Your kindness, humor, and energy make everything around you brighter.
                  </p>
                  <p>
                    Here&apos;s to a year full of big wins, spontaneous adventures, good food, and memories we&apos;ll be laughing about for years. Never stop being you!
                  </p>
                </div>
                <p className="font-calligraphy mt-8 text-right text-4xl text-[#762222] sm:text-5xl">
                  Cheers to 20, your friend
                </p>
                <div className="mt-9 text-center">
                  <button
                    type="button"
                    onClick={() => setLetterOpen(false)}
                    className="font-hand rounded-full bg-[#762222] px-7 py-2.5 text-lg text-[#f8f3e9] shadow-lg transition hover:scale-105 hover:bg-[#5b1818]"
                  >
                    ← Return to the Website
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Mini Games */}
          <MiniGames />

          {/* Birthday Cake & Blow for Wishes */}
          <BirthdayCake />

          {/* Rotating 3D Photo Sphere */}
          <div id="sphere">
            <ClosingTiles
              plainText="happy bday sarah!"
              tiles={SARAH_PHOTOS}
              speed={2.2}
              background="#050505"
            />
          </div>
        </div>
      )}
    </>
  );
}
