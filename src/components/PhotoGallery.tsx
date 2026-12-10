import { useEffect, useState } from 'react';
import { SARAH_PHOTOS } from '../data/photos';

export function PhotoGallery() {
  const [showAll, setShowAll] = useState(false);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const visiblePhotos = showAll ? SARAH_PHOTOS : SARAH_PHOTOS.slice(0, 12);

  useEffect(() => {
    if (activeIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveIndex(null);
      if (e.key === 'ArrowRight') setActiveIndex((i) => (i === null ? null : (i + 1) % SARAH_PHOTOS.length));
      if (e.key === 'ArrowLeft') setActiveIndex((i) => (i === null ? null : (i - 1 + SARAH_PHOTOS.length) % SARAH_PHOTOS.length));
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeIndex]);

  return (
    <section id="gallery" className="bg-gradient-to-b from-[#762222] to-[#5a1618] px-6 py-28 md:px-12">
      <div className="mx-auto max-w-5xl">
        <div className="mb-10 flex flex-col items-start justify-between gap-5 md:flex-row md:items-end">
          <div>
            <p className="font-hand text-lg text-[#f6d9d5]">little polaroids of us</p>
            <h2 className="font-serif-display mt-1 text-4xl font-bold text-[#f9f3ea] md:text-5xl">
              Our Photo Gallery
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setShowAll((v) => !v)}
            className="font-hand rounded-full border border-[#f7f4ee]/40 bg-[#f7f4ee] px-6 py-2 text-lg text-[#6e1d1f] shadow transition hover:bg-[#f6d9d5]"
          >
            {showAll ? 'Show Less (12)' : `See All ${SARAH_PHOTOS.length} Photos`}
          </button>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {visiblePhotos.map((photo, idx) => (
            <button
              key={photo.src}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={`group bg-[#f7f4ee] p-2.5 pb-7 text-left shadow-xl transition duration-300 hover:z-10 hover:scale-105 hover:rotate-0 focus:outline-none ${
                idx % 2 === 0 ? '-rotate-1' : 'rotate-1'
              }`}
            >
              <div className="aspect-square overflow-hidden bg-[#2b090a]">
                <img
                  src={photo.src}
                  alt={photo.caption}
                  loading="lazy"
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
              </div>
              <span className="font-hand mt-2 block text-center text-base text-[#6e1d1f]">
                {photo.caption} ♥
              </span>
            </button>
          ))}
        </div>
      </div>

      {activeIndex !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
          onClick={() => setActiveIndex(null)}
          role="dialog"
          aria-modal="true"
          aria-label="Photo preview"
        >
          <div
            className="relative flex max-h-[90vh] max-w-3xl flex-col items-center gap-4 rounded-sm bg-[#f7f4ee] p-4 pb-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={SARAH_PHOTOS[activeIndex].src}
              alt={SARAH_PHOTOS[activeIndex].caption}
              className="max-h-[72vh] w-auto object-contain"
            />
            <div className="font-hand flex items-center gap-5 text-lg text-[#6e1d1f]">
              <button
                type="button"
                onClick={() => setActiveIndex((activeIndex - 1 + SARAH_PHOTOS.length) % SARAH_PHOTOS.length)}
                className="rounded-full border border-[#6e1d1f]/30 px-4 py-1 hover:bg-[#6e1d1f]/10"
              >
                ← Prev
              </button>
              <span>
                {activeIndex + 1} / {SARAH_PHOTOS.length}
              </span>
              <button
                type="button"
                onClick={() => setActiveIndex((activeIndex + 1) % SARAH_PHOTOS.length)}
                className="rounded-full border border-[#6e1d1f]/30 px-4 py-1 hover:bg-[#6e1d1f]/10"
              >
                Next →
              </button>
              <button
                type="button"
                onClick={() => setActiveIndex(null)}
                className="rounded-full bg-[#6e1d1f] px-4 py-1 text-[#f7f4ee] hover:bg-[#531517]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
