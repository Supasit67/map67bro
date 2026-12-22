import React from 'react';
import { ArrowLeft, ArrowRight, RotateCcw, X } from 'lucide-react';
import { MapLocation, ZONES } from '../data/locations';

interface LocationDetailCardProps {
  location: MapLocation;
  onPrev: () => void;
  onNext: () => void;
  onResetOverview: () => void;
  onClose: () => void;
}

export const LocationDetailCard: React.FC<LocationDetailCardProps> = ({
  location,
  onPrev,
  onNext,
  onResetOverview,
  onClose,
}) => {
  const zoneMeta = ZONES.find((z) => z.id === location.zone);

  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-30 w-[min(460px,90vw)] pointer-events-auto">
      <div className="rounded-2xl border p-4 shadow-xl bg-white/95 text-slate-900 border-emerald-900/15 dark:bg-slate-900/95 dark:text-slate-100 dark:border-slate-700/80">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-[11px] font-medium text-slate-500 dark:text-slate-400">
              <span>{zoneMeta?.label}</span>
            </div>
            <h3 className="font-display text-base font-bold text-emerald-900 dark:text-emerald-300 mt-0.5 truncate">
              {location.name}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดรายละเอียด"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:hover:text-slate-200 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          {location.description}
        </p>

        <div className="mt-3 pt-2.5 border-t border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onPrev}
              className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              ก่อนหน้า
            </button>
            <button
              type="button"
              onClick={onNext}
              className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
            >
              ถัดไป
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <button
            type="button"
            onClick={onResetOverview}
            className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg bg-emerald-700 text-white hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 transition-colors cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            มุมมองรวม
          </button>
        </div>
      </div>
    </div>
  );
};
