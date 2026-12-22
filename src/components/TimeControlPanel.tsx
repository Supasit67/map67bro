import React from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Moon,
  Pause,
  Play,
  Sun,
  Sunrise,
  Sunset,
} from 'lucide-react';

interface TimeControlPanelProps {
  hour: number;
  onChangeHour: (h: number) => void;
  autoPlay: boolean;
  onToggleAutoPlay: () => void;
  open: boolean;
  onToggleOpen: () => void;
}

function formatTime(h: number): string {
  const normalized = ((h % 24) + 24) % 24;
  const hrs = Math.floor(normalized);
  const mins = Math.floor((normalized - hrs) * 60);
  return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
}

function getTimePhase(h: number): { label: string; isNight: boolean } {
  const x = ((h % 24) + 24) % 24;
  if (x >= 5 && x < 8) return { label: 'ยามเช้าตรู่', isNight: false };
  if (x >= 8 && x < 11.5) return { label: 'ช่วงสายแดดอุ่น', isNight: false };
  if (x >= 11.5 && x < 15.5) return { label: 'กลางวันสดใส', isNight: false };
  if (x >= 15.5 && x < 18.2) return { label: 'ยามเย็นอาทิตย์อัสดง', isNight: false };
  if (x >= 18.2 && x < 19.8) return { label: 'พลบค่ำ · เปิดไฟ', isNight: true };
  return { label: 'กลางคืน · เปิดไฟ', isNight: true };
}

const PRESETS = [
  { label: 'เช้า', hour: 7.0, icon: Sunrise },
  { label: 'เที่ยง', hour: 12.5, icon: Sun },
  { label: 'เย็น', hour: 17.2, icon: Sunset },
  { label: 'กลางคืน', hour: 21.0, icon: Moon },
];

export const TimeControlPanel: React.FC<TimeControlPanelProps> = ({
  hour,
  onChangeHour,
  autoPlay,
  onToggleAutoPlay,
  open,
  onToggleOpen,
}) => {
  const phase = getTimePhase(hour);

  return (
    <div className="fixed right-3 top-3 z-30 flex items-start pointer-events-none">
      {/* Toggle tab attached to left edge of right panel */}
      <button
        type="button"
        onClick={onToggleOpen}
        aria-label={open ? 'ซ่อนแถบปรับเวลา' : 'แสดงแถบปรับเวลา'}
        className={`pointer-events-auto mt-3 flex items-center justify-center w-9 h-10 border shadow-md transition-transform duration-200 ease-out cursor-pointer
          bg-white/95 text-slate-700 border-emerald-900/12 hover:bg-amber-50 hover:text-amber-700
          dark:bg-slate-900/95 dark:text-slate-200 dark:border-slate-700/80 dark:hover:bg-slate-800
          ${open ? 'translate-x-0 rounded-l-xl border-r-0' : 'translate-x-[232px] rounded-xl'}`}
      >
        {open ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
      </button>

      {/* Right Day/Night Control Panel */}
      <aside
        aria-label="แถบปรับเวลากลางวันและกลางคืน"
        className={`pointer-events-auto w-[232px] max-w-[76vw] rounded-2xl border p-4 shadow-lg transition-transform duration-200 ease-out
          bg-white/95 text-slate-900 border-emerald-900/12
          dark:bg-slate-900/95 dark:text-slate-100 dark:border-slate-700/80
          ${open ? 'translate-x-0' : 'translate-x-[248px]'}`}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="font-display text-xs font-semibold text-slate-700 dark:text-slate-200">
            เวลา กลางวัน / กลางคืน
          </span>
          {phase.isNight ? (
            <Moon className="w-4 h-4 text-amber-400 shrink-0" />
          ) : (
            <Sun className="w-4 h-4 text-amber-500 shrink-0" />
          )}
        </div>

        {/* Big tabular clock readout */}
        <div className="mt-2.5 flex items-baseline justify-between">
          <span className="font-display text-2xl font-bold tabular-nums tracking-tight text-slate-900 dark:text-amber-100">
            {formatTime(hour)}
          </span>
          <span className="text-[11px] font-medium text-slate-500 dark:text-amber-300/90">
            {phase.label}
          </span>
        </div>

        {/* Day/Night Gradient Slider */}
        <div className="mt-3">
          <div className="relative h-2 rounded-full time-track-gradient">
            <input
              type="range"
              min={0}
              max={24}
              step={0.05}
              value={hour}
              onChange={(e) => onChangeHour(parseFloat(e.target.value))}
              aria-label="เลื่อนปรับเวลาในหนึ่งวัน"
              className="time-slider absolute inset-0 w-full h-2 m-0"
            />
          </div>
          <div className="mt-1.5 flex justify-between text-[10px] text-slate-400 dark:text-slate-500 tabular-nums">
            <span>00:00</span>
            <span>12:00</span>
            <span>24:00</span>
          </div>
        </div>

        {/* Quick Time Presets */}
        <div className="mt-3.5 grid grid-cols-2 gap-1.5">
          {PRESETS.map((preset) => {
            const Icon = preset.icon;
            const active = Math.abs(hour - preset.hour) < 0.7;
            return (
              <button
                key={preset.label}
                type="button"
                onClick={() => onChangeHour(preset.hour)}
                className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-amber-500 text-white border-amber-500 dark:bg-amber-500 dark:text-slate-950'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-amber-50 hover:border-amber-300 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700 dark:hover:bg-slate-700'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                {preset.label}
              </button>
            );
          })}
        </div>

        {/* Auto Day/Night Cycle Toggle */}
        <button
          type="button"
          onClick={onToggleAutoPlay}
          className={`mt-2.5 w-full flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
            autoPlay
              ? 'bg-emerald-700 text-white border-emerald-700 dark:bg-emerald-600 dark:border-emerald-600'
              : 'bg-transparent text-slate-700 border-slate-200 hover:bg-slate-100 dark:text-slate-200 dark:border-slate-700 dark:hover:bg-slate-800'
          }`}
        >
          {autoPlay ? (
            <>
              <Pause className="w-3.5 h-3.5" />
              หยุดหมุนเวลาอัตโนมัติ
            </>
          ) : (
            <>
              <Play className="w-3.5 h-3.5" />
              เล่นเวลาอัตโนมัติ
            </>
          )}
        </button>
      </aside>
    </div>
  );
};
