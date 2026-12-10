import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SARAH_PHOTOS } from '../data/photos';
import { haptic } from '../utils/celebrate';
import JournalSpreadCarousel, { type JournalSpread } from './ui/journal-spread-carousel';

gsap.registerPlugin(ScrollTrigger);

function Reveal({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { y: 44, scale: 0.96, opacity: 0 },
        {
          y: 0,
          scale: 1,
          opacity: 1,
          duration: 0.85,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 84%',
            once: true,
          },
        },
      );
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

function WordReveal({ text, className = '' }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          io.disconnect();
        }
      },
      { threshold: 0.25 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const words = text.split(' ');
  return (
    <p ref={ref} className={className}>
      {words.map((word, i) => (
        <span
          key={i}
          className="inline-block transition-all duration-500 ease-out"
          style={{
            opacity: visible ? 1 : 0,
            transform: visible ? 'translateY(0px)' : 'translateY(8px)',
            transitionDelay: visible ? `${i * 36}ms` : '0ms',
            marginRight: '0.28em',
          }}
        >
          {word}
        </span>
      ))}
    </p>
  );
}

const SARAH_SPREADS: JournalSpread[] = [
  {
    label: 'Happy Birthday 20',
    paper: '#f7f4ee',
    custom: (
      <div className="relative grid h-full w-full grid-cols-2 text-[#762222]">
        {/* Left Page: 20 + Cupcake + Birthday Note */}
        <div className="flex flex-col items-center justify-center px-[10%] text-center">
          <div className="relative inline-flex items-baseline">
            <span className="font-serif-display text-[clamp(34px,6.5cqi,92px)] font-bold leading-none tracking-tight">
              20
            </span>
            <img
              src="/assets/stickers/pink_16.png"
              alt=""
              className="-ml-1.5 w-[clamp(20px,3.2cqi,42px)] translate-y-0.5 drop-shadow-sm"
              draggable={false}
            />
          </div>
          <p className="font-hand mt-[6%] max-w-[92%] text-[clamp(9px,1.25cqi,16px)] leading-[1.45]">
            Happy Birthday Sarah!
            <br />
            Another year of being you, and somehow you keep making life a little better just by being in it.
          </p>
        </div>
        {/* Right Page: Striped Backing + Tilted Polaroid + Favorite Person */}
        <div className="flex flex-col items-center justify-center px-[6%] text-center sm:px-[8%]">
          <div className="relative p-[7%]">
            <div
              className="absolute inset-x-[4%] inset-y-[9%]"
              style={{
                backgroundImage:
                  'repeating-linear-gradient(90deg, #981d21 0px, #981d21 6px, #f7f4ee 6px, #f7f4ee 12px)',
              }}
            />
            <div className="relative z-10 w-[clamp(76px,14.5cqi,180px)] rotate-3 bg-white p-[6%] pb-[15%] shadow-xl">
              <span className="font-hand absolute -right-3 -top-3.5 rotate-6 rounded bg-[#f7f4ee] px-1.5 py-0.5 text-[clamp(7px,0.95cqi,12px)] font-bold leading-tight text-[#762222] shadow">
                Favorite person ↘
              </span>
              <img src={SARAH_PHOTOS[0].src} alt="Sarah" className="aspect-square w-full object-cover" />
            </div>
          </div>
          <p className="font-hand mt-[4%] text-[clamp(9px,1.25cqi,16px)]">Bestie energy!</p>
        </div>
      </div>
    ),
  },
  {
    label: 'Favorite Person',
    paper: '#efe8da',
    prints: [
      { src: SARAH_PHOTOS[1].src, x: 7, y: 12, w: 28, rotate: -5, caption: 'favorite person' },
      { src: SARAH_PHOTOS[2].src, x: 63, y: 18, w: 27, rotate: 4, tape: true },
    ],
    notes: [
      {
        x: 34,
        y: 58,
        w: 32,
        rotate: 1,
        title: 'Always us',
        body: 'Random plans, stupid jokes, and quiet moments that became unforgettable.',
      },
    ],
  },
  {
    label: 'Our Memories',
    image: SARAH_PHOTOS[3].src,
    prints: [
      { src: SARAH_PHOTOS[4].src, x: 67, y: 14, w: 24, rotate: 5, caption: 'good times' },
    ],
    notes: [
      {
        x: 7,
        y: 12,
        w: 38,
        style: 'ink',
        title: 'Best memories',
        body: 'So many laughs and spontaneous plans together.',
      },
    ],
  },
  {
    label: 'Little Box of Us',
    paper: '#f6efe4',
    prints: [
      { src: SARAH_PHOTOS[5].src, x: 8, y: 10, w: 25, rotate: -4, caption: 'blurry & perfect' },
      { src: SARAH_PHOTOS[6].src, x: 36, y: 40, w: 23, rotate: 5, caption: 'core memory' },
      { src: SARAH_PHOTOS[7].src, x: 64, y: 12, w: 24, rotate: 3, tape: true },
    ],
    notes: [
      {
        x: 60,
        y: 62,
        w: 31,
        rotate: -2,
        title: 'Chapter 20',
        body: "Here's to every memory we haven't made yet.",
      },
    ],
  },
  {
    label: 'Cheers to You',
    image: SARAH_PHOTOS[8].src,
    prints: [
      { src: SARAH_PHOTOS[9].src, x: 8, y: 46, w: 24, rotate: -5, tape: true },
    ],
    notes: [
      {
        x: 56,
        y: 16,
        w: 35,
        rotate: 2,
        title: 'Happy 20th!',
        body: 'Enjoy being celebrated today — you deserve the best!',
      },
    ],
  },
];

function playBirthdayChime() {
  const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return;
  const ctx = new AudioCtx();
  const notes = [
    [261.63, 0, 0.25],
    [261.63, 0.28, 0.2],
    [293.66, 0.52, 0.45],
    [261.63, 1.0, 0.45],
    [349.23, 1.48, 0.45],
    [329.63, 1.98, 0.8],
  ];
  notes.forEach(([freq, start, dur]) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.001, ctx.currentTime + start);
    gain.gain.exponentialRampToValueAtTime(0.14, ctx.currentTime + start + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + start + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(ctx.currentTime + start);
    osc.stop(ctx.currentTime + start + dur + 0.05);
  });
}

export function ScrapbookSections() {
  const [cassettePlaying, setCassettePlaying] = useState(false);
  const [bookIndex, setBookIndex] = useState(0);
  const [lightboxSrc, setLightboxSrc] = useState<{ src: string; note: string } | null>(null);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('.sticker-float').forEach((st, i) => {
        gsap.to(st, {
          y: i % 2 === 0 ? -14 : 14,
          rotation: i % 2 === 0 ? 6 : -6,
          duration: 2.6 + (i % 3) * 0.6,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        });
      });
    }, el);
    return () => ctx.revert();
  }, []);

  const handleCassetteClick = () => {
    haptic('pop');
    setCassettePlaying(true);
    playBirthdayChime();
    window.setTimeout(() => setCassettePlaying(false), 2900);
  };

  return (
    <div ref={wrapRef} className="relative space-y-16 overflow-hidden bg-gradient-to-b from-[#2b090a] via-[#762222] to-[#762222] pb-20 pt-14 text-[#f5efe6] md:space-y-24">
      {/* Subtle Individual Stickers on Background in Varied Sizes */}
      <img
        src="/assets/stickers/pink_3.png"
        alt=""
        className="sticker-float pointer-events-none absolute left-3 top-14 w-12 -rotate-12 opacity-80 drop-shadow-xl sm:left-6 sm:top-20 sm:w-24"
        draggable={false}
      />
      <img
        src="/assets/stickers/maroon_3.png"
        alt=""
        className="sticker-float pointer-events-none absolute right-4 top-24 w-16 rotate-12 opacity-85 drop-shadow-xl sm:right-6 sm:top-36 sm:w-32 lg:w-36"
        draggable={false}
      />
      <img
        src="/assets/stickers/pink_1.png"
        alt=""
        className="sticker-float pointer-events-none absolute left-[12%] top-8 hidden w-12 rotate-6 opacity-75 drop-shadow-lg md:block"
        draggable={false}
      />
      <img
        src="/assets/stickers/maroon_7.png"
        alt=""
        className="sticker-float pointer-events-none absolute right-[16%] top-16 hidden w-14 -rotate-12 opacity-80 drop-shadow-lg lg:block"
        draggable={false}
      />
      <img
        src="/assets/stickers/pink_15.png"
        alt=""
        className="sticker-float pointer-events-none absolute left-4 top-[32%] w-10 -rotate-6 opacity-85 drop-shadow-lg sm:left-10 sm:w-20"
        draggable={false}
      />
      <img
        src="/assets/stickers/maroon_1.png"
        alt=""
        className="sticker-float pointer-events-none absolute right-4 top-[40%] hidden w-36 rotate-6 opacity-75 drop-shadow-2xl lg:block"
        draggable={false}
      />
      <img
        src="/assets/stickers/pink_8.png"
        alt=""
        className="sticker-float pointer-events-none absolute left-8 top-[48%] hidden w-28 -rotate-12 opacity-85 drop-shadow-xl md:block"
        draggable={false}
      />
      <img
        src="/assets/stickers/maroon_5.png"
        alt=""
        className="sticker-float pointer-events-none absolute right-6 top-[56%] w-14 rotate-6 opacity-85 drop-shadow-lg sm:right-10 sm:w-24"
        draggable={false}
      />
      <img
        src="/assets/stickers/pink_11.png"
        alt=""
        className="sticker-float pointer-events-none absolute left-[18%] top-[64%] hidden w-12 rotate-12 opacity-80 drop-shadow-md lg:block"
        draggable={false}
      />
      <img
        src="/assets/stickers/maroon_9.png"
        alt=""
        className="sticker-float pointer-events-none absolute right-[14%] top-[72%] hidden w-16 -rotate-6 opacity-80 drop-shadow-lg lg:block"
        draggable={false}
      />
      <img
        src="/assets/stickers/pink_14.png"
        alt=""
        className="sticker-float pointer-events-none absolute left-4 top-[78%] hidden w-32 rotate-6 opacity-80 drop-shadow-xl md:block"
        draggable={false}
      />
      <img
        src="/assets/stickers/pink_5.png"
        alt=""
        className="sticker-float pointer-events-none absolute bottom-32 left-4 w-14 -rotate-12 opacity-85 drop-shadow-xl sm:left-8 sm:w-24"
        draggable={false}
      />
      <img
        src="/assets/stickers/maroon_12.png"
        alt=""
        className="sticker-float pointer-events-none absolute bottom-12 left-[22%] hidden w-12 rotate-12 opacity-75 drop-shadow-lg sm:block"
        draggable={false}
      />
      <img
        src="/assets/stickers/maroon_11.png"
        alt=""
        className="sticker-float pointer-events-none absolute bottom-24 right-4 w-16 rotate-6 opacity-90 drop-shadow-xl sm:right-8 sm:w-28"
        draggable={false}
      />
      <img
        src="/assets/stickers/pink_4.png"
        alt=""
        className="sticker-float pointer-events-none absolute bottom-8 right-[20%] hidden w-14 -rotate-12 opacity-80 drop-shadow-lg md:block"
        draggable={false}
      />

      {/* 1. 3D Page-Turning Journal Book */}
      <Reveal>
        <div className="py-6">
          <JournalSpreadCarousel
            minimal
            className="sarah-journal"
            spreads={SARAH_SPREADS}
            height="74svh"
            initialIndex={bookIndex}
            autoPlay={4500}
            onIndexChange={setBookIndex}
          />
          <div className="mt-4 flex items-center justify-center gap-3">
            {SARAH_SPREADS.map((spread, idx) => (
              <button
                key={spread.label}
                type="button"
                onClick={() => setBookIndex(idx)}
                aria-label={`Go to ${spread.label}`}
                className={`h-2 rounded-full transition-all duration-300 ${
                  bookIndex === idx ? 'w-7 bg-[#f6d9d5]' : 'w-2 bg-white/30 hover:bg-white/55'
                }`}
              />
            ))}
          </div>
          <p className="font-hand mt-2 text-center text-sm text-[#f6d9d5]/75">
            {SARAH_SPREADS[bookIndex]?.label} — drag or tap pages to turn
          </p>
        </div>
      </Reveal>

      {/* 2. Scrapbook Notes & Taped Polaroids (Ref Screenshot 3) */}
      <Reveal>
        <section className="mx-auto max-w-[920px] space-y-24 px-6 py-14 md:py-20">
        {/* Row 1 */}
        <div className="grid items-center gap-12 md:grid-cols-2">
          <button
            type="button"
            onClick={() =>
              setLightboxSrc({
                src: SARAH_PHOTOS[2].src,
                note: 'Random plans, stupid jokes, and days that became unforgettable.',
              })
            }
            className="relative mx-auto block w-64 cursor-zoom-in text-left transition duration-300 hover:scale-[1.03] focus:outline-none sm:w-76"
            aria-label="Inspect photo memory"
          >
            {/* Tilted cream open envelope backing */}
            <div className="absolute -inset-4 -top-14 -rotate-12 rounded-sm bg-[#efe5d5] shadow-lg">
              <div
                className="absolute inset-x-0 -top-12 h-14 bg-[#f5efe4]"
                style={{ clipPath: 'polygon(50% 0%, 100% 100%, 0% 100%)' }}
              />
              <span className="font-script absolute left-1/2 -top-3 -translate-x-1/2 text-3xl text-[#8b1e22]">
                ♡
              </span>
            </div>
            <div
              className="relative z-10 p-2.5 shadow-2xl"
              style={{
                backgroundImage:
                  'repeating-linear-gradient(90deg, #f3c6d4 0 7px, #d8e5d0 7px 14px, #f6e7c8 14px 21px, #b8d5e5 21px 28px)',
              }}
            >
              <img
                src={SARAH_PHOTOS[2].src}
                alt="Memory"
                className="aspect-[4/3] w-full object-cover"
              />
            </div>
          </button>

          <WordReveal
            className="font-hand text-[19px] leading-[1.6] text-[#f5efe6]"
            text="It's kind of funny how a whole year can pass without you even realizing it. There have been so many versions of us packed into these past few months random plans, stupid jokes, quiet moments, and days that somehow became unforgettable. I hope today reminds you just how loved you are and how much brighter you make the lives of the people around you."
          />
        </div>

        {/* Row 2 */}
        <div className="grid items-center gap-12 md:grid-cols-2">
          <WordReveal
            className="font-hand order-2 text-[19px] leading-[1.6] text-[#f5efe6] md:order-1"
            text="I could keep a little box of everything from this year, it would probably be filled with blurry pictures, ridiculous conversations, tiny surprises, and all the moments that meant more than they seemed to at the time. For now, I just want you to enjoy being celebrated today because you absolutely deserve it."
          />

          <div className="relative order-1 mx-auto w-64 bg-white p-3.5 pb-6 shadow-2xl sm:w-76 md:order-2">
            {/* Masking tape corners with serrated ends */}
            <div
              className="absolute -right-5 -top-3 h-5 w-16 rotate-45 bg-[#ebe2cc]/90 shadow-sm"
              style={{ clipPath: 'polygon(4% 0, 96% 0, 100% 25%, 94% 50%, 100% 75%, 96% 100%, 4% 100%, 0 75%, 6% 50%, 0 25%)' }}
            />
            <div
              className="absolute -bottom-3 -left-5 h-5 w-16 rotate-45 bg-[#ebe2cc]/90 shadow-sm"
              style={{ clipPath: 'polygon(4% 0, 96% 0, 100% 25%, 94% 50%, 100% 75%, 96% 100%, 4% 100%, 0 75%, 6% 50%, 0 25%)' }}
            />
            {/* Red stitched star */}
            <svg viewBox="0 0 36 36" className="absolute -left-4 -top-4 h-9 w-9 drop-shadow" aria-hidden="true">
              <polygon
                points="18,2 22.8,12.2 34,13.6 25.8,21.2 27.9,32.4 18,26.8 8.1,32.4 10.2,21.2 2,13.6 13.2,12.2"
                fill="#b81d24"
                stroke="#f5efe6"
                strokeWidth="1.2"
                strokeDasharray="2.5 2"
              />
            </svg>
            <img
              src={SARAH_PHOTOS[4].src}
              alt="Sarah memory"
              className="aspect-[4/3] w-full object-cover"
            />
          </div>
        </div>
        </section>
      </Reveal>

      {/* 3. 35mm Film Strip (Ref Screenshot 4) */}
      <Reveal>
        <section className="mx-auto max-w-[920px] px-4 py-14 md:px-6 md:py-20">
        <div className="relative rounded-sm bg-[#101010] px-2.5 py-2.5 shadow-[0_25px_60px_rgba(0,0,0,0.5)] sm:px-4 sm:py-3">
          {/* Ribbon & Star accents */}
          <img
            src="/assets/stickers/maroon_8.png"
            alt=""
            className="pointer-events-none absolute -left-2 -top-5 w-11 -rotate-12 drop-shadow sm:-left-4 sm:-top-6 sm:w-14"
            draggable={false}
          />
          <span className="absolute -right-2 top-1/2 -translate-y-1/2 text-3xl text-[#e7bf52] drop-shadow sm:-right-5 sm:text-4xl" aria-hidden="true">
            ★
          </span>

          {/* Top sprocket holes */}
          <div className="mb-2 flex justify-between px-2">
            {Array.from({ length: 20 }).map((_, i) => (
              <span key={i} className="h-2 w-1.5 rounded-[1px] bg-[#762222] sm:h-2.5 sm:w-2" />
            ))}
          </div>

          <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
            {SARAH_PHOTOS.slice(5, 10).map((photo, idx) => (
              <button
                key={photo.src}
                type="button"
                onClick={() =>
                  setLightboxSrc({
                    src: photo.src,
                    note: `35mm Frame 0${idx + 1} — one of our favorite moments`,
                  })
                }
                className="aspect-square cursor-zoom-in overflow-hidden bg-black transition duration-300 hover:scale-[1.04] focus:outline-none"
                aria-label={`View film frame ${idx + 1}`}
              >
                <img
                  src={photo.src}
                  alt={`Film frame ${idx + 1}`}
                  className={`h-full w-full object-cover ${idx === 4 ? 'grayscale' : ''}`}
                />
              </button>
            ))}
          </div>

          {/* Bottom sprocket holes */}
          <div className="mt-2 flex justify-between px-2">
            {Array.from({ length: 20 }).map((_, i) => (
              <span key={i} className="h-2.5 w-2 rounded-[1px] bg-[#762222]" />
            ))}
          </div>
        </div>
        </section>
      </Reveal>

      {/* 4. Postage-Stamp Card + Polaroid + Cassette (Ref Screenshot 5) */}
      <Reveal>
        <section className="mx-auto max-w-[920px] px-6 py-16 md:px-10 md:py-24">
        <div className="relative flex flex-col items-center gap-8 md:block">
          <div
            className="stamp-paper relative px-8 py-12 text-center text-[#762222] shadow-2xl md:max-w-[490px] md:px-12 md:py-14 lg:max-w-[580px] lg:px-16 lg:py-16"
            style={{
              backgroundImage:
                'radial-gradient(rgba(118,34,34,0.03) 1px, transparent 0)',
              backgroundSize: '8px 8px',
            }}
          >
            {/* Red satin bow SVG */}
            <svg viewBox="0 0 64 48" className="absolute left-7 top-7 h-10 w-12 -rotate-12" aria-hidden="true">
              <path d="M32 22 C16 4, 4 14, 14 24 C20 28, 28 24, 32 22 Z M32 22 C48 4, 60 14, 50 24 C44 28, 36 24, 32 22 Z" fill="none" stroke="#9e1b20" strokeWidth="3.5" />
              <path d="M32 22 Q24 35 16 43 M32 22 Q40 35 48 43" fill="none" stroke="#9e1b20" strokeWidth="3" strokeLinecap="round" />
            </svg>
            {/* Gold stars */}
            <svg viewBox="0 0 24 24" className="absolute left-8 top-24 h-5 w-5 text-[#d4a63a]" fill="currentColor" aria-hidden="true">
              <polygon points="12,2 15,9 22,9.5 16.5,14.2 18.2,21 12,17.2 5.8,21 7.5,14.2 2,9.5 9,9" />
            </svg>
            <svg viewBox="0 0 24 24" className="absolute right-10 top-10 h-5 w-5 text-[#d4a63a]" fill="currentColor" aria-hidden="true">
              <polygon points="12,2 15,9 22,9.5 16.5,14.2 18.2,21 12,17.2 5.8,21 7.5,14.2 2,9.5 9,9" />
            </svg>
            <svg viewBox="0 0 24 24" className="absolute bottom-10 left-32 h-5 w-5 text-[#d4a63a]" fill="currentColor" aria-hidden="true">
              <polygon points="12,2 15,9 22,9.5 16.5,14.2 18.2,21 12,17.2 5.8,21 7.5,14.2 2,9.5 9,9" />
            </svg>

            <WordReveal
              className="font-hand text-[18px] leading-[1.65] text-[#762222]"
              text="And just like that, another little chapter becomes a memory. I hope you always remember how loved you are, not just today, but in all the ordinary moments in between. Here's to late-night conversations, silly pictures, unexpected adventures, and all the memories we haven't made yet. Whatever comes next, I'm really glad I get to be a part of it."
            />
          </div>

          {/* Exact Die-cut Cuddling Bears Sticker */}
          <img
            src="/assets/bears-sticker.png"
            alt=""
            className="hidden w-40 select-none drop-shadow-[0_10px_18px_rgba(0,0,0,0.45)] md:absolute md:-bottom-6 md:-left-8 md:block"
            draggable={false}
          />

          {/* Overlapping Polaroid with Gingham Heart */}
          <div className="relative w-60 rotate-6 bg-white p-3.5 pb-11 shadow-2xl md:absolute md:-right-2 md:top-4 md:w-56 lg:w-72">
            <svg viewBox="0 0 36 34" className="absolute -right-3 -top-3 h-9 w-9 rotate-12 drop-shadow" aria-hidden="true">
              <defs>
                <pattern id="gingham" width="8" height="8" patternUnits="userSpaceOnUse">
                  <rect width="8" height="8" fill="#f7eceb" />
                  <rect width="4" height="8" fill="#dc7a7a" fillOpacity="0.65" />
                  <rect width="8" height="4" fill="#dc7a7a" fillOpacity="0.65" />
                </pattern>
              </defs>
              <path
                d="M18 31 C18 31 3 21 3 11 C3 5.5 7.5 2 12.5 2 C15.5 2 18 4.2 18 4.2 C18 4.2 20.5 2 23.5 2 C28.5 2 33 5.5 33 11 C33 21 18 31 18 31 Z"
                fill="url(#gingham)"
                stroke="#fff"
                strokeWidth="2"
              />
            </svg>
            <img
              src={SARAH_PHOTOS[11].src}
              alt="Sarah polaroid"
              className="aspect-square w-full object-cover"
            />
          </div>

          {/* Interactive Real Cassette Tape Sticker */}
          <button
            type="button"
            onClick={handleCassetteClick}
            className="group relative cursor-pointer transition duration-300 hover:scale-105 focus:outline-none md:absolute md:-bottom-8 md:left-1/2 md:-translate-x-1/4"
            aria-label="Play birthday chime"
          >
            <img
              src="/assets/cassette-sticker.png"
              alt="Retro cassette tape - click me"
              className={`w-56 select-none drop-shadow-[0_18px_28px_rgba(0,0,0,0.5)] ${
                cassettePlaying ? 'scale-105' : ''
              }`}
              draggable={false}
            />
            {cassettePlaying && (
              <span className="font-hand mt-1 block text-center text-sm text-[#f5efe6]">
                ♪ playing for you ♪
              </span>
            )}
          </button>
        </div>
        </section>
      </Reveal>

      {/* Interactive Story Photo Lightbox */}
      {lightboxSrc && (
        <div
          className="animate-page-in fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => setLightboxSrc(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="max-w-md rounded-sm bg-[#f7f4ee] p-4 pb-6 text-center text-[#762222] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <img src={lightboxSrc.src} alt="" className="max-h-[68vh] w-full object-cover" />
            <p className="font-hand mt-4 text-lg">{lightboxSrc.note}</p>
            <button
              type="button"
              onClick={() => setLightboxSrc(null)}
              className="font-hand mt-4 rounded-full bg-[#762222] px-5 py-1.5 text-sm text-[#f7f4ee] transition hover:bg-[#5b1818]"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
