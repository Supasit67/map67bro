import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, MapPin, RotateCcw, Search } from 'lucide-react';
import { MAP_LOCATIONS, MapLocation, ZoneId, ZONES } from '../data/locations';

interface LocationSidebarProps {
  selectedId: string | null;
  onSelectLocation: (loc: MapLocation) => void;
  onResetOverview: () => void;
  open: boolean;
  onToggleOpen: () => void;
}

export const LocationSidebar: React.FC<LocationSidebarProps> = ({
  selectedId,
  onSelectLocation,
  onResetOverview,
  open,
  onToggleOpen,
}) => {
  const [query, setQuery] = useState('');
  const [activeZone, setActiveZone] = useState<ZoneId | 'all'>('all');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return MAP_LOCATIONS.filter((loc) => {
      if (activeZone !== 'all' && loc.zone !== activeZone) return false;
      if (!q) return true;
      return (
        loc.name.toLowerCase().includes(q) ||
        loc.description.toLowerCase().includes(q)
      );
    });
  }, [query, activeZone]);

  const grouped = useMemo(() => {
    return ZONES.map((z) => ({
      zone: z,
      items: filtered.filter((loc) => loc.zone === z.id),
    })).filter((g) => g.items.length > 0);
  }, [filtered]);

  return (
    <div className="fixed left-3 top-3 bottom-3 z-30 flex items-start pointer-events-none">
      {/* Main Sidebar Panel */}
      <aside
        aria-label="เมนูเลือกสถานที่"
        className={`pointer-events-auto flex flex-col h-full w-[260px] max-w-[82vw] rounded-2xl border shadow-lg transition-transform duration-200 ease-out
          bg-white/95 text-slate-900 border-emerald-900/12
          dark:bg-slate-900/95 dark:text-slate-100 dark:border-slate-700/80
          ${open ? 'translate-x-0' : '-translate-x-[276px]'}`}
      >
        {/* Header */}
        <div className="px-4 pt-4 pb-3 border-b border-slate-200/80 dark:border-slate-800">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-sm font-semibold text-emerald-900 dark:text-emerald-300 truncate">
              จุดเรียนรู้และอาคาร
            </h2>
            <button
              type="button"
              onClick={onResetOverview}
              title="กลับสู่มุมมองทั้งหมด"
              className="flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-lg border border-slate-200 text-slate-700 hover:bg-emerald-50 hover:text-emerald-800 hover:border-emerald-300 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-emerald-300 transition-colors cursor-pointer shrink-0 whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              ทั้งหมด
            </button>
          </div>

          {/* Search input */}
          <div className="relative mt-2.5">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="ค้นหาชื่อสถานที่..."
              className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg border border-slate-200 bg-slate-50 text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500"
            />
          </div>

          {/* Zone filter tabs */}
          <div className="mt-2.5 flex items-center gap-1 overflow-x-auto pb-0.5">
            <button
              type="button"
              onClick={() => setActiveZone('all')}
              className={`px-2 py-1 text-[11px] font-medium rounded-md whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                activeZone === 'all'
                  ? 'bg-emerald-700 text-white dark:bg-emerald-600'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
              }`}
            >
              ทุกโซน
            </button>
            {ZONES.map((z) => (
              <button
                key={z.id}
                type="button"
                onClick={() => setActiveZone(z.id)}
                className={`px-2 py-1 text-[11px] font-medium rounded-md whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  activeZone === z.id
                    ? 'bg-emerald-700 text-white dark:bg-emerald-600'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                }`}
              >
                {z.id === 'front'
                  ? 'ด้านหน้า'
                  : z.id === 'center'
                    ? 'กลาง'
                    : z.id === 'left'
                      ? 'ซ้าย'
                      : 'ขวา'}
              </button>
            ))}
          </div>
        </div>

        {/* Scrollable Location List */}
        <div className="flex-1 overflow-y-auto map-scroll px-2.5 py-2.5 space-y-3">
          {grouped.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400 text-center py-6">
              ไม่พบสถานที่ที่ค้นหา
            </p>
          ) : (
            grouped.map(({ zone, items }) => (
              <section key={zone.id}>
                <div className="flex items-center gap-1.5 px-2 mb-1">
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: zone.dotColor }}
                    aria-hidden="true"
                  />
                  <h3 className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 tracking-wide">
                    {zone.label}
                  </h3>
                  <span className="text-[11px] text-slate-400 dark:text-slate-500 tabular-nums ml-auto">
                    {items.length}
                  </span>
                </div>
                <div className="space-y-0.5">
                  {items.map((loc) => {
                    const active = selectedId === loc.id;
                    return (
                      <button
                        key={loc.id}
                        type="button"
                        onClick={() => onSelectLocation(loc)}
                        className={`w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-left text-xs transition-colors cursor-pointer ${
                          active
                            ? 'bg-emerald-700 text-white font-semibold shadow-sm dark:bg-emerald-600'
                            : 'text-slate-700 hover:bg-emerald-50 hover:text-emerald-900 dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:text-emerald-300'
                        }`}
                      >
                        <MapPin
                          className={`w-3.5 h-3.5 shrink-0 ${
                            active ? 'text-emerald-100' : 'text-slate-400 dark:text-slate-500'
                          }`}
                        />
                        <span className="truncate">{loc.name}</span>
                      </button>
                    );
                  })}
                </div>
              </section>
            ))
          )}
        </div>

        {/* Footer tip */}
        <div className="px-4 py-2.5 border-t border-slate-200/80 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400">
          คลิกป้ายชื่อหรือตัวอาคารเพื่อซูมเข้าไปชม
        </div>
      </aside>

      {/* Collapse / Expand toggle button attached right outside panel */}
      <button
        type="button"
        onClick={onToggleOpen}
        aria-label={open ? 'ซ่อนเมนูสถานที่' : 'แสดงเมนูสถานที่'}
        className={`pointer-events-auto mt-3 flex items-center justify-center w-9 h-10 border shadow-md transition-transform duration-200 ease-out cursor-pointer
          bg-white/95 text-slate-700 border-emerald-900/12 hover:bg-emerald-50 hover:text-emerald-800
          dark:bg-slate-900/95 dark:text-slate-200 dark:border-slate-700/80 dark:hover:bg-slate-800
          ${open ? 'translate-x-0 rounded-r-xl border-l-0' : '-translate-x-[260px] rounded-xl'}`}
      >
        {open ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
      </button>
    </div>
  );
};
