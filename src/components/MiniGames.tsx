import { useEffect, useState } from 'react';
import { SARAH_PHOTOS } from '../data/photos';
import { fireConfetti, haptic } from '../utils/celebrate';

interface Card {
  id: number;
  pairId: number;
  src: string;
}

function buildDeck(): Card[] {
  const picks = SARAH_PHOTOS.slice(0, 6);
  const doubled = [...picks, ...picks].map((photo, index) => ({
    id: index,
    pairId: index % picks.length,
    src: photo.src,
  }));
  for (let i = doubled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [doubled[i], doubled[j]] = [doubled[j], doubled[i]];
  }
  return doubled;
}

function MemoryMatch() {
  const [deck, setDeck] = useState<Card[]>(() => buildDeck());
  const [flipped, setFlipped] = useState<number[]>([]);
  const [matched, setMatched] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);

  const reset = () => {
    setDeck(buildDeck());
    setFlipped([]);
    setMatched([]);
    setMoves(0);
  };

  const handleFlip = (index: number) => {
    if (flipped.length === 2 || flipped.includes(index) || matched.includes(deck[index].pairId)) {
      return;
    }
    const next = [...flipped, index];
    setFlipped(next);

    if (next.length === 2) {
      setMoves((m) => m + 1);
      const [first, second] = next;
      if (deck[first].pairId === deck[second].pairId) {
        haptic('pop');
        setMatched((prev) => {
          const updated = [...prev, deck[first].pairId];
          if (updated.length === 6) {
            haptic('celebrate');
            fireConfetti('wish');
          }
          return updated;
        });
        setFlipped([]);
      } else {
        haptic('tap');
        window.setTimeout(() => setFlipped([]), 650);
      }
    } else {
      haptic('tap');
    }
  };

  const won = matched.length === 6;

  return (
    <div className="flex flex-col justify-between rounded-xl bg-[#f7f4ee] p-6 text-[#6e1d1f] shadow-2xl md:p-8">
      <div>
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="font-hand text-base text-[#9c3236]">mini game 01</p>
            <h3 className="font-serif-display text-3xl font-bold">Match Our Moments</h3>
          </div>
          <div className="font-hand text-right text-base text-[#7b2326]">
            <div>Moves: {moves}</div>
            <div>{matched.length} / 6 Pairs</div>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-4 gap-2.5 sm:gap-3">
          {deck.map((card, i) => {
            const isOpen = flipped.includes(i) || matched.includes(card.pairId);
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => handleFlip(i)}
                className="relative aspect-square overflow-hidden rounded-lg border-2 border-[#6e1d1f]/20 bg-[#6e1d1f] transition hover:border-[#6e1d1f]"
                aria-label={isOpen ? 'Revealed memory card' : 'Hidden memory card'}
              >
                {isOpen ? (
                  <img src={card.src} alt="" className="h-full w-full object-cover" />
                ) : (
                  <span className="flex h-full w-full items-center justify-center text-xl text-[#f6d9d5]">
                    ✦
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="font-hand mt-6 flex items-center justify-between gap-4 border-t border-[#6e1d1f]/15 pt-4 text-lg">
        <p>
          {won ? `Matched every memory in ${moves} moves — certified bestie!` : 'Find all 6 matching photo pairs.'}
        </p>
        <button
          type="button"
          onClick={reset}
          className="shrink-0 rounded-full bg-[#6e1d1f] px-4 py-1 text-base text-[#f7f4ee] transition hover:bg-[#531517]"
        >
          Reset
        </button>
      </div>
    </div>
  );
}

interface HeartTarget {
  id: number;
  x: number;
  y: number;
}

function HeartCatcher() {
  const [playing, setPlaying] = useState(false);
  const [timeLeft, setTimeLeft] = useState(20);
  const [score, setScore] = useState(0);
  const [target, setTarget] = useState<HeartTarget>({ id: 1, x: 50, y: 50 });

  useEffect(() => {
    if (!playing) return;
    if (timeLeft <= 0) {
      setPlaying(false);
      return;
    }
    const timer = window.setInterval(() => setTimeLeft((t) => t - 1), 1000);
    return () => window.clearInterval(timer);
  }, [playing, timeLeft]);

  const startGame = () => {
    setScore(0);
    setTimeLeft(20);
    setTarget({ id: Date.now(), x: 20 + Math.random() * 60, y: 20 + Math.random() * 60 });
    setPlaying(true);
  };

  const catchHeart = () => {
    if (!playing) return;
    haptic('pop');
    setScore((s) => s + 1);
    setTarget({
      id: Date.now(),
      x: 15 + Math.random() * 70,
      y: 18 + Math.random() * 64,
    });
  };

  const finished = !playing && timeLeft === 0;

  return (
    <div className="flex flex-col justify-between rounded-xl bg-[#f7f4ee] p-6 text-[#6e1d1f] shadow-2xl md:p-8">
      <div>
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="font-hand text-base text-[#9c3236]">mini game 02</p>
            <h3 className="font-serif-display text-3xl font-bold">Catch the Stars</h3>
          </div>
          <div className="font-hand text-right text-base text-[#7b2326]">
            <div>Score: {score}</div>
            <div>Time: {timeLeft}s</div>
          </div>
        </div>

        <div className="relative mt-5 h-64 w-full overflow-hidden rounded-lg border-2 border-[#6e1d1f]/15 bg-[#6e1d1f]">
          {playing ? (
            <button
              key={target.id}
              type="button"
              onClick={catchHeart}
              style={{ left: `${target.x}%`, top: `${target.y}%` }}
              className="absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer touch-manipulation select-none p-2 text-4xl text-[#ffd875] drop-shadow-[0_0_12px_rgba(255,216,117,0.8)] transition-transform active:scale-125"
              aria-label="Catch star"
            >
              ★
            </button>
          ) : (
            <div className="flex h-full flex-col items-center justify-center px-6 text-center text-[#f9f3ea]">
              <p className="font-hand text-2xl">
                {finished
                  ? `You caught ${score} stars — wishing you ${score}x the happiness this year!`
                  : 'Tap as many stars as you can in 20 seconds.'}
              </p>
              <button
                type="button"
                onClick={startGame}
                className="font-hand mt-4 rounded-full bg-[#f7f4ee] px-6 py-1.5 text-lg text-[#6e1d1f] shadow transition hover:bg-[#f6d9d5]"
              >
                {finished ? 'Play Again' : 'Start Game'}
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="font-hand mt-6 border-t border-[#6e1d1f]/15 pt-4 text-lg">
        {playing ? 'Quick! Tap the glowing stars before time runs out.' : 'A tiny birthday challenge made for our favorite person.'}
      </div>
    </div>
  );
}

export function MiniGames() {
  return (
    <section
      id="games"
      className="relative overflow-hidden px-6 py-28 md:px-12"
      style={{
        backgroundImage: "url('/assets/gingham-bg.jpg')",
        backgroundSize: '340px',
        backgroundRepeat: 'repeat',
      }}
    >
      {/* Burgundy tint + top/bottom smooth blend */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#762222] via-[#5a1618]/80 to-[#050505]" />
      <img
        src="/assets/stickers/pink_2.png"
        alt=""
        className="pointer-events-none absolute right-8 top-16 z-10 hidden w-24 rotate-12 opacity-90 drop-shadow-xl lg:block"
        draggable={false}
      />
      <img
        src="/assets/stickers/pink_16.png"
        alt=""
        className="pointer-events-none absolute bottom-16 left-8 z-10 hidden w-24 -rotate-6 opacity-90 drop-shadow-xl lg:block"
        draggable={false}
      />
      <div className="relative z-10 mx-auto max-w-5xl">
        <div className="mb-10">
          <h2 className="font-serif-display text-4xl font-bold text-[#f9f3ea] md:text-5xl">
            Birthday Mini Games
          </h2>
        </div>

        <div className="grid gap-8 lg:grid-cols-2">
          <MemoryMatch />
          <HeartCatcher />
        </div>
      </div>
    </section>
  );
}
