import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isBirthday: boolean;
}

function getTimeLeft(): TimeLeft {
  const now = new Date();
  const year = now.getFullYear();
  const isToday = now.getMonth() === 11 && now.getDate() === 14;
  if (isToday) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isBirthday: true };
  }

  let target = new Date(year, 11, 14, 0, 0, 0, 0);
  if (now.getTime() > target.getTime()) {
    target = new Date(year + 1, 11, 14, 0, 0, 0, 0);
  }

  const diff = Math.max(0, target.getTime() - now.getTime());
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
    isBirthday: false,
  };
}

export function CountdownSection() {
  const [time, setTime] = useState<TimeLeft>(() => getTimeLeft());
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const id = window.setInterval(() => setTime(getTimeLeft()), 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.cd-card',
        { y: 28, scale: 0.9, opacity: 0 },
        {
          y: 0,
          scale: 1,
          opacity: 1,
          duration: 0.65,
          stagger: 0.08,
          ease: 'back.out(1.5)',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: el,
            start: 'top 92%',
            once: true,
          },
        },
      );
    }, el);
    return () => ctx.revert();
  }, []);

  const units = [
    { label: 'Days', value: time.days },
    { label: 'Hours', value: time.hours },
    { label: 'Minutes', value: time.minutes },
    { label: 'Seconds', value: time.seconds },
  ];

  return (
    <section
      ref={sectionRef}
      id="countdown"
      className="relative overflow-hidden bg-gradient-to-b from-[#2b090a] via-[#4d1215] to-[#2b090a] px-6 py-24 text-center text-[#f5efe6]"
    >
      <img
        src="/assets/stickers/maroon_10.png"
        alt=""
        className="pointer-events-none absolute left-6 top-12 hidden w-20 opacity-75 drop-shadow-xl md:block"
        draggable={false}
      />
      <img
        src="/assets/stickers/pink_9.png"
        alt=""
        className="pointer-events-none absolute bottom-12 right-6 hidden w-20 rotate-12 opacity-80 drop-shadow-xl md:block"
        draggable={false}
      />

      <div className="relative z-10 mx-auto max-w-3xl">
        <h2 className="font-serif-display text-4xl font-bold text-[#f9f3ea] sm:text-5xl">
          {time.isBirthday ? "It's December 14 — Happy Birthday!" : 'Counting Down to December 14'}
        </h2>

        {time.isBirthday ? (
          <p className="font-hand mt-6 text-2xl text-[#f6d9d5]">
            The wait is over. Today is all yours, Sarah!
          </p>
        ) : (
          <div className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-4 sm:gap-6">
            {units.map((u) => (
              <div
                key={u.label}
                className="cd-card rounded-2xl border border-white/15 bg-[#f7f4ee] px-4 py-6 text-[#762222] shadow-[0_20px_50px_rgba(0,0,0,0.35)] transition duration-300 hover:-translate-y-1.5"
              >
                <div className="font-serif-display text-5xl font-bold tabular-nums sm:text-6xl">
                  {String(u.value).padStart(2, '0')}
                </div>
                <div className="font-hand mt-2 text-base uppercase tracking-widest text-[#762222]/80">
                  {u.label}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
