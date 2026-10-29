import { useState } from 'react';
import { BarChart3, TrendingUp, Share2, Plus, Trash2 } from 'lucide-react';
import { useSlideStore } from '@/store/slideStore';
import { themes } from './slides/SlideTheme';

interface ChartEditorProps {
  slideId: number;
  data?: { label: string; value: number }[];
  gradientClass?: string;
}

type ChartMode = 'bar' | 'line' | 'node';

export function ChartEditor({ slideId, data = [] }: ChartEditorProps) {
  const { updateChartData, selectedTemplate } = useSlideStore();
  const [chartMode, setChartMode] = useState<ChartMode>('bar');
  const theme = themes[selectedTemplate] || themes.aurora;

  const safeData =
    data.length > 0
      ? data
      : [
          { label: 'Q1 Baseline', value: 120 },
          { label: 'Q2 Expansion', value: 260 },
          { label: 'Q3 Velocity', value: 540 },
          { label: 'Q4 Scale', value: 980 },
        ];

  const values = safeData.map((d) => Number(d.value) || 0);
  const maxVal = Math.max(...values, 1);
  const totalVal = values.reduce((acc, v) => acc + v, 0) || 1;

  const updateLabel = (index: number, label: string) => {
    const newData = safeData.map((item, idx) => (idx === index ? { ...item, label } : item));
    updateChartData(slideId, newData);
  };

  const updateValue = (index: number, value: number) => {
    const newData = safeData.map((item, idx) => (idx === index ? { ...item, value } : item));
    updateChartData(slideId, newData);
  };

  const addDataPoint = () => {
    if (safeData.length >= 6) return;
    const nextIdx = safeData.length + 1;
    const newData = [
      ...safeData,
      { label: `Segment ${nextIdx}`, value: Math.round(maxVal * 0.65) },
    ];
    updateChartData(slideId, newData);
  };

  const removeDataPoint = (index: number) => {
    if (safeData.length <= 2) return;
    const newData = safeData.filter((_, idx) => idx !== index);
    updateChartData(slideId, newData);
  };

  return (
    <div className="w-full h-full flex flex-col justify-between min-h-[210px] select-none">
      {/* Top Legend & Mode Switcher Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 mb-2 border-b border-current/10 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex items-center gap-1.5">
            <span className={`w-2.5 h-2.5 rounded-full bg-gradient-to-r ${theme.accentGradient} shrink-0`} />
            <span className={`text-[11px] font-mono uppercase tracking-wider font-bold ${theme.titleColor}`}>
               Verified Telemetry
            </span>
          </div>
          <span className={`text-[11px] font-mono tabular-nums ${theme.mutedColor} hidden sm:inline`}>
            · Peak: <strong className={theme.titleColor}>{maxVal.toLocaleString()}</strong> · Total:{' '}
            <strong className={theme.titleColor}>{totalVal.toLocaleString()}</strong>
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <div
            className={`inline-flex items-center p-0.5 rounded-xl border ${
              theme.isDark
                ? 'bg-slate-950/60 border-white/15'
                : 'bg-slate-100/90 border-slate-300/80'
            }`}
          >
            {[
              { id: 'bar' as const, label: 'Bar', icon: BarChart3 },
              { id: 'line' as const, label: 'Line', icon: TrendingUp },
              { id: 'node' as const, label: 'Radar', icon: Share2 },
            ].map((mode) => {
              const Icon = mode.icon;
              const active = chartMode === mode.id;
              return (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => setChartMode(mode.id)}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-mono font-semibold flex items-center gap-1 transition-all cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#2563EB] text-white shadow-xs'
                      : theme.isDark
                      ? 'text-slate-300 hover:text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Icon className="w-3 h-3 shrink-0" />
                  <span>{mode.label}</span>
                </button>
              );
            })}
          </div>

          {safeData.length < 6 && (
            <button
              type="button"
              onClick={addDataPoint}
              className={`p-1.5 rounded-xl border transition-colors cursor-pointer ${
                theme.isDark
                  ? 'bg-white/10 hover:bg-white/20 border-white/20 text-white'
                  : 'bg-white hover:bg-slate-100 border-slate-300 text-slate-800'
              }`}
              title="Add data column"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Main Visualization Area — Strictly Contained */}
      {chartMode === 'bar' && (
        <div className="relative flex-1 flex flex-col justify-between pt-2 pb-1 px-2 min-h-[170px]">
          {/* Horizontal Reference Grid Lines */}
          <div className="absolute inset-x-2 top-8 bottom-9 pointer-events-none flex flex-col justify-between z-0">
            {[100, 50, 0].map((pct) => (
              <div
                key={pct}
                className={`w-full border-b border-dashed ${
                  theme.isDark ? 'border-white/10' : 'border-slate-300/70'
                }`}
              />
            ))}
          </div>

          {/* Columns Row */}
          <div className="relative z-10 flex items-end justify-around gap-3 sm:gap-5 flex-1 w-full px-2">
            {safeData.map((point, i) => {
              const val = Number(point.value) || 0;
              const pct = Math.round((val / totalVal) * 100);
              const barHeightPx = Math.max(Math.round((val / maxVal) * 96), 14);

              return (
                <div
                  key={i}
                  className="flex-1 min-w-0 max-w-[150px] flex flex-col items-center justify-end h-full group/bar relative"
                >
                  {/* Value + Percentage Share Pill (Never clips at top) */}
                  <div className="flex items-center gap-1 mb-1.5 shrink-0">
                    <input
                      type="number"
                      value={point.value}
                      onChange={(e) => updateValue(i, parseInt(e.target.value, 10) || 0)}
                      className={`w-14 text-center outline-none text-xs font-mono font-bold tabular-nums rounded-lg py-0.5 px-1 transition-all border ${
                        theme.isDark
                          ? 'bg-slate-950/85 text-white border-white/25 focus:border-[#00A3FF]'
                          : 'bg-white text-[#0F172A] border-slate-300 focus:border-[#2563EB] shadow-2xs'
                      }`}
                    />
                    <span
                      className={`text-[10px] font-mono font-semibold tabular-nums px-1.5 py-0.5 rounded-md hidden sm:inline-block ${
                        theme.isDark
                          ? 'bg-white/10 text-slate-200'
                          : 'bg-slate-200/80 text-slate-700'
                      }`}
                    >
                      {pct}%
                    </span>
                  </div>

                  {/* Proportional Bar */}
                  <div className="w-full flex justify-center items-end">
                    <div
                      className={`w-full max-w-[48px] bg-gradient-to-t ${theme.accentGradient} rounded-t-xl transition-all duration-300 group-hover/bar:brightness-110 shadow-md relative overflow-hidden`}
                      style={{ height: `${barHeightPx}px` }}
                    >
                      <div className="absolute inset-x-0 top-0 h-1.5 bg-white/30" />
                    </div>
                  </div>

                  {/* Category Label Input + Delete Button (Never clips at bottom) */}
                  <div className="w-full mt-2 flex items-center justify-center gap-0.5 min-w-0 shrink-0">
                    <input
                      value={point.label}
                      title={point.label}
                      onChange={(e) => updateLabel(i, e.target.value)}
                      className={`w-full min-w-0 bg-transparent text-center outline-none text-xs font-semibold truncate rounded-md px-1.5 py-0.5 border border-transparent transition-colors ${
                        theme.isDark
                          ? 'text-slate-100 hover:bg-white/10 focus:bg-slate-900 focus:border-white/30'
                          : 'text-[#0F172A] hover:bg-slate-200/60 focus:bg-white focus:border-slate-300'
                      }`}
                    />
                    {safeData.length > 2 && (
                      <button
                        type="button"
                        onClick={() => removeDataPoint(i)}
                        className="opacity-0 group-hover/bar:opacity-100 p-0.5 rounded text-red-400 hover:text-red-500 transition-opacity shrink-0 cursor-pointer"
                        title="Remove column"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {chartMode === 'line' && (
        <div className="relative flex-1 flex flex-col justify-between pt-1 pb-1 px-2 min-h-[170px]">
          <svg
            viewBox="0 0 680 155"
            className="w-full h-[145px] overflow-visible"
            preserveAspectRatio="none"
          >
            {/* Horizontal grid lines */}
            {[28, 72, 116].map((y, idx) => (
              <line
                key={idx}
                x1={56}
                y1={y}
                x2={624}
                y2={y}
                stroke={theme.isDark ? 'rgba(255,255,255,0.14)' : 'rgba(15,23,42,0.12)'}
                strokeDasharray="4 4"
                strokeWidth="1"
              />
            ))}

            {/* Polyline and Area */}
            {(() => {
              const count = safeData.length;
              const spanX = 568;
              const startX = 56;
              const baseY = 116;
              const maxH = 82;

              const pts = safeData.map((d, i) => {
                const x = count === 1 ? 340 : startX + (i / (count - 1)) * spanX;
                const y = baseY - ((Number(d.value) || 0) / maxVal) * maxH;
                return { x, y, label: d.label, value: Number(d.value) || 0 };
              });

              const linePath = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
              const areaPath = `${linePath} L ${pts[pts.length - 1].x} ${baseY} L ${pts[0].x} ${baseY} Z`;

              return (
                <>
                  <defs>
                    <linearGradient id={`line-grad-${slideId}`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={theme.accent} stopOpacity="0.38" />
                      <stop offset="100%" stopColor={theme.accent} stopOpacity="0.0" />
                    </linearGradient>
                  </defs>
                  <path d={areaPath} fill={`url(#line-grad-${slideId})`} />
                  <path
                    d={linePath}
                    fill="none"
                    stroke={theme.accent}
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  {pts.map((p, idx) => (
                    <g key={idx}>
                      <circle
                        cx={p.x}
                        cy={p.y}
                        r="6"
                        fill={theme.accent}
                        stroke={theme.isDark ? '#0F172A' : '#FFFFFF'}
                        strokeWidth="2.5"
                      />
                      <text
                        x={p.x}
                        y={Math.max(15, p.y - 12)}
                        textAnchor="middle"
                        fill={theme.isDark ? '#F8FAFC' : '#0F172A'}
                        fontSize="11"
                        fontFamily="JetBrains Mono, monospace"
                        fontWeight="700"
                      >
                        {p.value.toLocaleString()}
                      </text>
                      <text
                        x={p.x}
                        y={142}
                        textAnchor="middle"
                        fill={theme.isDark ? '#CBD5E1' : '#334155'}
                        fontSize="11"
                        fontWeight="600"
                      >
                        {p.label.length > 14 ? `${p.label.slice(0, 13)}…` : p.label}
                      </text>
                    </g>
                  ))}
                </>
              );
            })()}
          </svg>
        </div>
      )}

      {chartMode === 'node' && (
        <div className="relative flex-1 grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 pb-1 px-1 items-stretch">
          {safeData.map((point, i) => {
            const val = Number(point.value) || 0;
            const share = Math.round((val / totalVal) * 100);
            return (
              <div
                key={i}
                className={`rounded-2xl border p-3 flex flex-col justify-between min-w-0 ${
                  theme.isDark
                    ? 'bg-slate-950/60 border-white/15'
                    : 'bg-white/90 border-slate-300/90 shadow-2xs'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded-md ${
                      theme.isDark
                        ? 'bg-white/10 text-slate-200'
                        : 'bg-blue-50 text-[#2563EB]'
                    }`}
                  >
                    Node 0{i + 1}
                  </span>
                  <span className={`text-xs font-mono font-bold tabular-nums ${theme.titleColor}`}>
                    {share}%
                  </span>
                </div>

                <div className="my-2">
                  <div className={`text-xl font-black font-mono tabular-nums truncate ${theme.titleColor}`}>
                    {val.toLocaleString()}
                  </div>
                  <div className={`text-xs font-semibold truncate mt-0.5 ${theme.bodyColor}`} title={point.label}>
                    {point.label}
                  </div>
                </div>

                <div
                  className={`w-full h-1.5 rounded-full overflow-hidden ${
                    theme.isDark ? 'bg-white/10' : 'bg-slate-200'
                  }`}
                >
                  <div
                    className={`h-full rounded-full bg-gradient-to-r ${theme.accentGradient}`}
                    style={{ width: `${Math.max(8, share)}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
