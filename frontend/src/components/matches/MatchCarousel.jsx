import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, ChevronLeft, ChevronRight, MapPin, Shield, Trophy } from 'lucide-react';

const MatchCarousel = ({ title, matches, emptyText }) => {
  const trackRef = useRef(null);
  const [activeSlide, setActiveSlide] = useState(0);
  const totalDots = Math.max(1, Math.ceil(matches.length / 3));

  const scrollByDirection = (dir) => {
    const el = trackRef.current;
    if (!el) return;
    const step = el.clientWidth * 0.85;
    el.scrollBy({ left: dir * step, behavior: 'smooth' });
  };

  const handleScroll = () => {
    const el = trackRef.current;
    if (!el || el.scrollWidth <= el.clientWidth) return;
    const ratio = el.scrollLeft / (el.scrollWidth - el.clientWidth);
    setActiveSlide(Math.round(ratio * (totalDots - 1)));
  };

  const jumpToDot = (idx) => {
    const el = trackRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    el.scrollTo({
      left: totalDots > 1 ? (maxScroll * idx) / (totalDots - 1) : 0,
      behavior: 'smooth',
    });
  };

  return (
    <section className="rounded-3xl border border-slate-800 bg-slate-900/65 p-6 space-y-5">
      <div className="flex items-center gap-3">
        <h2 className="text-xl font-bold text-white">{title}</h2>
        <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-0.5 text-xs font-semibold text-emerald-400">
          {matches.length}
        </span>
      </div>

      {matches.length === 0 ? (
        <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-8 text-center text-sm text-slate-400">
          {emptyText}
        </div>
      ) : (
        <>
          <div className="flex items-center gap-3">
            {matches.length > 3 && (
              <button
                type="button"
                onClick={() => scrollByDirection(-1)}
                className="hidden sm:flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-slate-700 bg-slate-950 text-white hover:border-emerald-400 cursor-pointer"
                aria-label="Previous matches"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
            )}

            <div
              ref={trackRef}
              onScroll={handleScroll}
              className="no-scrollbar flex-1 flex gap-5 overflow-x-auto scroll-smooth snap-x snap-mandatory py-1"
            >
              {matches.map((m) => (
                <Link
                  key={m._id}
                  to={`/matches/${m._id}`}
                  className="group shrink-0 w-full md:w-[calc(50%-10px)] xl:w-[calc(33.333%-14px)] snap-start min-h-[300px] rounded-2xl border border-slate-800 bg-slate-950/90 p-6 flex flex-col justify-between transition duration-200 hover:-translate-y-1 hover:border-emerald-400/60 hover:shadow-[0_14px_30px_-8px_rgba(190,242,100,0.28)]"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-400">
                        <Trophy className="h-4 w-4 shrink-0" />
                        <span className="truncate max-w-[130px]">{m.tournamentId?.name || 'League'}</span>
                      </span>
                      <span className="rounded-full border border-slate-700 bg-slate-900 px-3 py-1 text-[11px] uppercase font-semibold text-slate-300">
                        {m.status}
                      </span>
                    </div>

                    <p className="text-xs uppercase tracking-wider text-slate-400 font-medium">{m.round}</p>

                    <div className="rounded-2xl border border-slate-800/90 bg-slate-900/75 p-4 text-center space-y-2">
                      <p className="text-base font-bold text-white truncate">{m.teamA?.name}</p>
                      <p className="text-xl font-extrabold text-emerald-400">
                        {m.status === 'completed' ? `${m.score?.teamA} — ${m.score?.teamB}` : 'VS'}
                      </p>
                      <p className="text-base font-bold text-white truncate">{m.teamB?.name}</p>
                    </div>
                  </div>

                  <div className="pt-4 mt-4 border-t border-slate-800/80 space-y-2.5 text-sm text-slate-300">
                    <p className="flex items-center gap-3">
                      <Calendar className="h-4 w-4 text-emerald-400 shrink-0" />
                      <span>{new Date(m.scheduledAt).toLocaleString()}</span>
                    </p>
                    <p className="flex items-center gap-3">
                      <MapPin className="h-4 w-4 text-emerald-400 shrink-0" />
                      <span className="truncate">
                        {m.venueId?.name} ({m.venueId?.city})
                      </span>
                    </p>
                    {m.officialId && (
                      <p className="flex items-center gap-3 text-xs text-slate-400">
                        <Shield className="h-4 w-4 text-emerald-400 shrink-0" />
                        <span>Ref: {m.officialId.name}</span>
                      </p>
                    )}
                  </div>
                </Link>
              ))}
            </div>

            {matches.length > 3 && (
              <button
                type="button"
                onClick={() => scrollByDirection(1)}
                className="hidden sm:flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-slate-700 bg-slate-950 text-white hover:border-emerald-400 cursor-pointer"
                aria-label="Next matches"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            )}
          </div>

          {totalDots > 1 && (
            <div className="flex justify-center gap-2 pt-1">
              {Array.from({ length: totalDots }).map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  data-inline="true"
                  onClick={() => jumpToDot(idx)}
                  className={`h-2.5 rounded-full transition cursor-pointer ${
                    idx === activeSlide ? 'w-7 bg-emerald-400' : 'w-2.5 bg-slate-700 hover:bg-slate-500'
                  }`}
                  aria-label={`Slide ${idx + 1}`}
                />
              ))}
            </div>
          )}
        </>
      )}
    </section>
  );
};

export default MatchCarousel;
