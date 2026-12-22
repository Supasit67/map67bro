import { useCallback, useEffect, useRef, useState } from 'react';
import { Eye, EyeOff, RotateCcw, Tag } from 'lucide-react';
import { MAP_LOCATIONS, MapLocation, ZONES } from './data/locations';
import { createCampusScene, CampusSceneController } from './scene/createScene';
import { LocationSidebar } from './components/LocationSidebar';
import { TimeControlPanel } from './components/TimeControlPanel';
import { LocationDetailCard } from './components/LocationDetailCard';

type LabelsMode = 'primary' | 'all' | 'hidden';

export default function App() {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const controllerRef = useRef<CampusSceneController | null>(null);
  const labelElsRef = useRef<Map<string, HTMLButtonElement>>(new Map());

  const [selectedLoc, setSelectedLoc] = useState<MapLocation | null>(null);
  const [hour, setHour] = useState<number>(10.2);
  const [autoPlay, setAutoPlay] = useState<boolean>(false);
  const [labelsMode, setLabelsMode] = useState<LabelsMode>('primary');
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 900 : true,
  );
  const [timeOpen, setTimeOpen] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 900 : true,
  );
  const [contextLost, setContextLost] = useState<boolean>(false);

  // Sync Tailwind dark mode smoothly with dusk/night hours
  const isNight = hour >= 18.2 || hour < 5.5;
  useEffect(() => {
    const root = document.documentElement;
    if (isNight) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [isNight]);

  // Mount Three.js scene ONCE in an isolated container div
  useEffect(() => {
    const mountEl = canvasMountRef.current;
    if (!mountEl) return;

    const controller = createCampusScene(mountEl, {
      onSelectLocation: (loc) => setSelectedLoc(loc),
      onContextLost: () => setContextLost(true),
      onContextRestored: () => setContextLost(false),
    });
    controllerRef.current = controller;

    // Register all label DOM buttons that mounted before this effect ran
    labelElsRef.current.forEach((el, id) => {
      controller.registerLabelEl(id, el);
    });

    return () => {
      controller.dispose();
      controllerRef.current = null;
    };
  }, []);

  // Push time updates to Three.js without recreating scene
  useEffect(() => {
    controllerRef.current?.setTimeOfDay(hour);
  }, [hour]);

  // Push label mode updates
  useEffect(() => {
    controllerRef.current?.setLabelsMode(labelsMode);
  }, [labelsMode]);

  // Auto day/night cycle loop
  useEffect(() => {
    if (!autoPlay) return;
    let raf = 0;
    let prev = performance.now();
    const step = (now: number) => {
      const dt = (now - prev) / 1000;
      prev = now;
      setHour((h) => (h + dt * 0.9) % 24);
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [autoPlay]);

  const handleSelectLocation = useCallback((loc: MapLocation) => {
    controllerRef.current?.focusLocation(loc.id);
    if (window.innerWidth < 768) {
      setSidebarOpen(false);
    }
  }, []);

  const handleResetOverview = useCallback(() => {
    controllerRef.current?.resetOverview();
  }, []);

  const handlePrevLocation = useCallback(() => {
    if (!selectedLoc) return;
    const idx = MAP_LOCATIONS.findIndex((l) => l.id === selectedLoc.id);
    const nextIdx = (idx - 1 + MAP_LOCATIONS.length) % MAP_LOCATIONS.length;
    controllerRef.current?.focusLocation(MAP_LOCATIONS[nextIdx].id);
  }, [selectedLoc]);

  const handleNextLocation = useCallback(() => {
    if (!selectedLoc) return;
    const idx = MAP_LOCATIONS.findIndex((l) => l.id === selectedLoc.id);
    const nextIdx = (idx + 1) % MAP_LOCATIONS.length;
    controllerRef.current?.focusLocation(MAP_LOCATIONS[nextIdx].id);
  }, [selectedLoc]);

  const cycleLabelsMode = useCallback(() => {
    setLabelsMode((m) =>
      m === 'primary' ? 'all' : m === 'all' ? 'hidden' : 'primary',
    );
  }, []);

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-sky-200 dark:bg-slate-950">
      {/* Isolated Full-Viewport WebGL Container */}
      <div
        ref={canvasMountRef}
        className="w-full h-full cursor-grab active:cursor-grabbing"
      />

      {/* WebGL Context Lost Graceful Banner */}
      {contextLost && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/85 text-white p-6">
          <div className="text-center max-w-sm">
            <h2 className="font-display text-lg font-bold">
              การแสดงผล 3 มิติถูกพักชั่วคราว
            </h2>
            <p className="mt-2 text-sm text-slate-300">
              กรุณารีเฟรชหน้าเว็บเพื่อโหลดแผนที่วิทยาลัยเกษตรและเทคโนโลยีพะเยาใหม่อีกครั้ง
            </p>
          </div>
        </div>
      )}

      {/* Floating Thai Building Labels (projected directly via DOM transform for 60fps) */}
      <div
        aria-label="ป้ายชื่ออาคารบนแผนที่"
        className="pointer-events-none fixed inset-0 z-10 overflow-hidden"
      >
        {MAP_LOCATIONS.map((loc) => {
          const isSelected = selectedLoc?.id === loc.id;
          const zoneDot = ZONES.find((z) => z.id === loc.zone)?.dotColor ?? '#22c55e';
          return (
            <button
              key={loc.id}
              type="button"
              ref={(el) => {
                if (el) {
                  labelElsRef.current.set(loc.id, el);
                } else {
                  labelElsRef.current.delete(loc.id);
                }
                controllerRef.current?.registerLabelEl(loc.id, el);
              }}
              onClick={() => handleSelectLocation(loc)}
              style={{
                opacity: 0,
                left: 0,
                top: 0,
                willChange: 'transform, opacity',
              }}
              className={`absolute flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium whitespace-nowrap border shadow-md transition-colors duration-150 cursor-pointer
                ${
                  isSelected
                    ? 'bg-emerald-700 text-white border-white font-semibold shadow-lg scale-105'
                    : 'bg-white/95 text-slate-800 border-emerald-900/15 hover:bg-emerald-50 hover:border-emerald-500 dark:bg-slate-900/92 dark:text-slate-100 dark:border-slate-600/80 dark:hover:bg-slate-800 dark:hover:border-amber-400'
                }`}
            >
              <span
                className="w-1.5 h-1.5 rounded-full shrink-0"
                style={{ backgroundColor: isSelected ? '#bef264' : zoneDot }}
                aria-hidden="true"
              />
              <span>{loc.name}</span>
            </button>
          );
        })}
      </div>

      {/* Compact Top-Center Title & Quick Actions Bar */}
      <header className="fixed top-3 left-1/2 -translate-x-1/2 z-20 pointer-events-auto flex items-center gap-2 sm:gap-3 px-4 py-2 rounded-2xl border shadow-md bg-white/95 text-slate-900 border-emerald-900/12 dark:bg-slate-900/95 dark:text-slate-100 dark:border-slate-700/80 max-w-[92vw]">
        <div className="min-w-0">
          <h1 className="font-display text-xs sm:text-sm font-bold text-emerald-900 dark:text-emerald-300 whitespace-nowrap truncate">
            วิทยาลัยเกษตรและเทคโนโลยีพะเยา
          </h1>
          <p className="hidden sm:block text-[11px] text-slate-500 dark:text-slate-400 whitespace-nowrap truncate">
            แผนที่ชีววิถี 3 มิติ · ศูนย์การเรียนรู้เศรษฐกิจพอเพียง
          </p>
        </div>
        <div className="w-px h-6 bg-slate-200 dark:bg-slate-700 shrink-0" />
        <button
          type="button"
          onClick={cycleLabelsMode}
          title="สลับการแสดงป้ายชื่อ"
          className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-medium border border-slate-200 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          {labelsMode === 'hidden' ? (
            <>
              <EyeOff className="w-3.5 h-3.5" />
              <span className="hidden md:inline">ซ่อนป้าย</span>
            </>
          ) : labelsMode === 'all' ? (
            <>
              <Tag className="w-3.5 h-3.5" />
              <span className="hidden md:inline">ป้ายทั้งหมด</span>
            </>
          ) : (
            <>
              <Eye className="w-3.5 h-3.5" />
              <span className="hidden md:inline">ป้ายหลัก</span>
            </>
          )}
        </button>
        <button
          type="button"
          onClick={handleResetOverview}
          title="รีเซ็ตมุมกล้อง"
          className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-medium bg-emerald-700 text-white hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span className="hidden md:inline">มุมมองรวม</span>
        </button>
      </header>

      {/* Left Location Menu */}
      <LocationSidebar
        selectedId={selectedLoc?.id ?? null}
        onSelectLocation={handleSelectLocation}
        onResetOverview={handleResetOverview}
        open={sidebarOpen}
        onToggleOpen={() => setSidebarOpen((v) => !v)}
      />

      {/* Right Day/Night Time Control Panel */}
      <TimeControlPanel
        hour={hour}
        onChangeHour={(h) => {
          setAutoPlay(false);
          setHour(h);
        }}
        autoPlay={autoPlay}
        onToggleAutoPlay={() => setAutoPlay((v) => !v)}
        open={timeOpen}
        onToggleOpen={() => setTimeOpen((v) => !v)}
      />

      {/* Compact Selected Location Detail Card (bottom center) */}
      {selectedLoc ? (
        <LocationDetailCard
          location={selectedLoc}
          onPrev={handlePrevLocation}
          onNext={handleNextLocation}
          onResetOverview={handleResetOverview}
          onClose={() => setSelectedLoc(null)}
        />
      ) : (
        <div className="fixed bottom-3 left-1/2 -translate-x-1/2 z-20 pointer-events-none hidden sm:block">
          <div className="px-3.5 py-1.5 rounded-full text-[11px] border bg-white/88 text-slate-600 border-emerald-900/10 dark:bg-slate-900/88 dark:text-slate-300 dark:border-slate-700/70 whitespace-nowrap">
            ลากเมาส์เพื่อหมุน 360° · เลื่อนลูกกลิ้งเพื่อซูม · คลิกขวาเพื่อเลื่อนแผนที่ · คลิกป้ายชื่อเพื่อเจาะดูสถานที่
          </div>
        </div>
      )}
    </div>
  );
}
