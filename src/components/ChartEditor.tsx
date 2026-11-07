import {
  BarChart3,
  TrendingUp,
  Activity,
  PieChart as PieChartIcon,
  Plus,
  Trash2,
} from 'lucide-react';
import { useSlideStore, type SlideChartType } from '@/store/slideStore';
import { SAMPLE_CHART_DATA } from '@/lib/copilotEngine';
import { themes } from './slides/SlideTheme';

interface ChartEditorProps {
  slideId: number;
  data?: { label: string; value: number }[];
  chartType?: SlideChartType;
  gradientClass?: string;
}

const PIE_COLORS = ['#FA541C', '#FFA940', '#FF6584', '#1C1917', '#78716C', '#F59E0B'];

export function ChartEditor({
  slideId,
  data = [],
  chartType = 'bar',
}: ChartEditorProps) {
  const { updateChartData, updateChartType, selectedTemplate } = useSlideStore();
  const theme = themes[selectedTemplate] || themes.aesthetics;
  const activeMode: SlideChartType = chartType || 'bar';

  const safeData =
    data.length > 0
      ? data
      : SAMPLE_CHART_DATA.map((d) => ({ ...d }));

  const isSampleData = safeData.some((d) =>
    String(d.label || '').toLowerCase().includes('sample data - edit me')
  );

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
      { label: `Sample data - edit me (${nextIdx})`, value: Math.round(maxVal * 0.65) },
    ];
    updateChartData(slideId, newData);
  };

  const removeDataPoint = (index: number) => {
    if (safeData.length <= 2) return;
    const newData = safeData.filter((_, idx) => idx !== index);
    updateChartData(slideId, newData);
  };

  return (
    <div
      data-chart-root="true"
      style={{ flex: 1, minHeight: 0 }}
      className="w-full h-full flex-1 min-h-0 flex flex-col justify-between select-none overflow-visible"
    >
      {/* Top Legend & 4-Mode Chart Switcher Header (Bar, Line, Area, Pie/Donut) */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 mb-2 border-b border-current/10 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex items-center gap-1.5">
            <span
              className={`w-2.5 h-2.5 rounded-full bg-gradient-to-r ${theme.accentGradient} shrink-0`}
            />
            <span
              className={`text-[11px] font-mono uppercase tracking-wider font-bold ${theme.titleColor}`}
            >
              Live Telemetry Chart
            </span>
          </div>
          {isSampleData && (
            <span
              data-testid="chart-sample-badge"
              data-export-ignore="true"
              className="px-2 py-0.5 rounded-md bg-amber-500/15 border border-amber-500/30 text-amber-600 text-[10px] font-mono font-semibold"
            >
              Sample data - edit me
            </span>
          )}
          <span
            className={`text-[11px] font-mono tabular-nums ${theme.mutedColor} hidden sm:inline`}
          >
            · Peak: <strong className={theme.titleColor}>{maxVal.toLocaleString()}</strong> · Total:{' '}
            <strong className={theme.titleColor}>{totalVal.toLocaleString()}</strong>
          </span>
        </div>

        <div data-export-ignore="true" className="flex items-center gap-1.5 shrink-0">
          <div
            data-export-ignore="true"
            className={`inline-flex items-center p-0.5 rounded-xl border ${
              theme.isDark
                ? 'bg-slate-950/60 border-white/15'
                : 'bg-slate-100/90 border-slate-300/80'
            }`}
          >
            {[
              { id: 'bar' as const, label: 'Bar', icon: BarChart3 },
              { id: 'line' as const, label: 'Line', icon: TrendingUp },
              { id: 'area' as const, label: 'Area', icon: Activity },
              { id: 'pie' as const, label: 'Donut', icon: PieChartIcon },
            ].map((mode) => {
              const Icon = mode.icon;
              const active = activeMode === mode.id;
              return (
                <button
                  key={mode.id}
                  type="button"
                  data-export-ignore="true"
                  onClick={() => updateChartType(slideId, mode.id)}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-mono font-semibold flex items-center gap-1 transition-all cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#2563EB] text-white shadow-2xs'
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
              data-export-ignore="true"
              onClick={addDataPoint}
              className={`p-1.5 rounded-xl border transition-colors cursor-pointer ${
                theme.isDark
                  ? 'bg-white/10 hover:bg-white/20 border-white/20 text-white'
                  : 'bg-white hover:bg-slate-100 border-slate-300 text-slate-800'
              }`}
              title="Add data point"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* 1. BAR CHART MODE */}
      {activeMode === 'bar' && (
        <div
          data-chart-container="true"
          style={{ flex: 1, minHeight: 0, marginBottom: '24px' }}
          className="relative flex-1 min-h-0 mb-6 flex flex-col justify-between pt-2 pb-2 px-2 overflow-visible"
        >
          <div className="absolute inset-x-2 top-8 bottom-11 pointer-events-none flex flex-col justify-between z-0">
            {[100, 50, 0].map((pct) => (
              <div
                key={pct}
                className={`w-full border-b border-dashed ${
                  theme.isDark ? 'border-white/10' : 'border-slate-300/70'
                }`}
              />
            ))}
          </div>

          <div className="relative z-10 flex items-end justify-around gap-3 sm:gap-5 flex-1 min-h-0 w-full px-2">
            {safeData.map((point, i) => {
              const val = Number(point.value) || 0;
              const pct = Math.round((val / totalVal) * 100);
              const barHeightPx = Math.max(Math.round((val / maxVal) * 90), 14);

              return (
                <div
                  key={i}
                  className="flex-1 min-w-0 max-w-[180px] flex flex-col items-center justify-end h-full group/bar relative overflow-visible"
                >
                  <div className="flex items-center gap-1 mb-1.5 shrink-0">
                    <input
                      type="number"
                      data-chart-value-input="true"
                      value={point.value}
                      onChange={(e) => updateValue(i, parseInt(e.target.value, 10) || 0)}
                      className={`w-14 text-center outline-none text-xs font-mono font-bold tabular-nums leading-normal rounded-lg py-1 px-1 transition-colors duration-150 border ${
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

                  <div className="w-full flex justify-center items-end">
                    <div
                      className="w-full max-w-[52px] bg-[#FA541C] rounded-t-xl transition-colors duration-150 group-hover/bar:bg-[#E04310] shadow-xs relative overflow-hidden"
                      style={{ height: `${barHeightPx}px` }}
                    />
                  </div>

                  <div className="w-full mt-2.5 pt-0.5 pb-1 flex items-center justify-center gap-0.5 min-w-0 shrink-0 overflow-visible">
                    <input
                      value={point.label}
                      title={point.label}
                      data-chart-label-input="true"
                      onChange={(e) => updateLabel(i, e.target.value)}
                      className={`w-full min-w-0 bg-transparent text-center outline-none text-xs font-semibold leading-normal rounded-md px-1.5 py-1 border border-transparent transition-colors overflow-visible ${
                        theme.isDark
                          ? 'text-slate-100 hover:bg-white/10 focus:bg-slate-900 focus:border-white/30'
                          : 'text-[#0F172A] hover:bg-slate-200/60 focus:bg-white focus:border-slate-300'
                      }`}
                    />
                    {safeData.length > 2 && (
                      <button
                        type="button"
                        data-export-ignore="true"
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

      {/* 2. LINE OR AREA CHART MODE (with live inline data point editing strip) */}
      {(activeMode === 'line' || activeMode === 'area') && (
        <div
          data-chart-container="true"
          style={{ flex: 1, minHeight: 0, marginBottom: '24px' }}
          className="relative flex-1 min-h-0 mb-6 flex flex-col justify-between pt-1 pb-2 px-2 overflow-visible"
        >
          <svg
            viewBox="0 0 680 120"
            className="w-full h-[115px] overflow-visible"
            preserveAspectRatio="none"
          >
            {[20, 58, 96].map((y, idx) => (
              <line
                key={idx}
                x1={48}
                y1={y}
                x2={632}
                y2={y}
                stroke={theme.isDark ? 'rgba(255,255,255,0.14)' : 'rgba(15,23,42,0.12)'}
                strokeDasharray="4 4"
                strokeWidth="1"
              />
            ))}

            {(() => {
              const count = safeData.length;
              const spanX = 584;
              const startX = 48;
              const baseY = 98;
              const maxH = 74;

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
                      <stop
                        offset="0%"
                        stopColor={theme.accent}
                        stopOpacity={activeMode === 'area' ? '0.58' : '0.22'}
                      />
                      <stop
                        offset="100%"
                        stopColor={theme.accent}
                        stopOpacity={activeMode === 'area' ? '0.08' : '0.0'}
                      />
                    </linearGradient>
                  </defs>
                  <path d={areaPath} fill={`url(#line-grad-${slideId})`} />
                  <path
                    d={linePath}
                    fill="none"
                    stroke={theme.accent}
                    strokeWidth={activeMode === 'area' ? '4' : '3'}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  {pts.map((p, idx) => (
                    <g key={idx}>
                      <circle
                        cx={p.x}
                        cy={p.y}
                        r="5.5"
                        fill={theme.accent}
                        stroke={theme.isDark ? '#0F172A' : '#FFFFFF'}
                        strokeWidth="2.5"
                      />
                      <text
                        x={p.x}
                        y={Math.max(13, p.y - 10)}
                        textAnchor="middle"
                        fill={theme.isDark ? '#F8FAFC' : '#0F172A'}
                        fontSize="11"
                        fontFamily="JetBrains Mono, monospace"
                        fontWeight="700"
                      >
                        {p.value.toLocaleString()}
                      </text>
                    </g>
                  ))}
                </>
              );
            })()}
          </svg>

          {/* Editable Data Row Strip below Line/Area SVG */}
          <div className="grid grid-cols-2 sm:grid-cols-6 gap-2 pt-2 pb-1 overflow-visible">
            {safeData.map((point, i) => (
              <div
                key={i}
                className={`flex items-center justify-between gap-1 px-2.5 py-1.5 rounded-lg border ${
                  theme.isDark
                    ? 'bg-slate-950/60 border-white/15'
                    : 'bg-white/90 border-slate-200/90'
                }`}
              >
                <input
                  value={point.label}
                  data-chart-label-input="true"
                  onChange={(e) => updateLabel(i, e.target.value)}
                  className={`w-full min-w-0 bg-transparent text-[11px] font-semibold leading-normal outline-none ${theme.titleColor}`}
                />
                <input
                  type="number"
                  value={point.value}
                  data-chart-value-input="true"
                  onChange={(e) => updateValue(i, parseInt(e.target.value, 10) || 0)}
                  className={`w-12 text-right bg-transparent text-[11px] font-mono font-bold leading-normal outline-none ${theme.bodyColor}`}
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3. PIE / DONUT CHART MODE (with live interactive segments & editable table) */}
      {activeMode === 'pie' && (
        <div
          data-chart-container="true"
          style={{ flex: 1, minHeight: 0, marginBottom: '24px' }}
          className="relative flex-1 min-h-0 mb-6 flex flex-col sm:flex-row items-center justify-between gap-6 pt-1 pb-2 px-3 overflow-visible"
        >
          {/* SVG Donut Chart */}
          <div className="relative w-36 h-36 shrink-0 flex items-center justify-center">
            <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90">
              {(() => {
                const radius = 44;
                const circumference = 2 * Math.PI * radius;
                let cumulativeFraction = 0;

                return safeData.map((d, idx) => {
                  const val = Math.max(0, Number(d.value) || 0);
                  const fraction = val / totalVal;
                  const dashLength = fraction * circumference;
                  const dashOffset = -cumulativeFraction * circumference;
                  cumulativeFraction += fraction;

                  return (
                    <circle
                      key={idx}
                      cx="60"
                      cy="60"
                      r={radius}
                      fill="transparent"
                      stroke={PIE_COLORS[idx % PIE_COLORS.length]}
                      strokeWidth="16"
                      strokeDasharray={`${dashLength} ${circumference}`}
                      strokeDashoffset={dashOffset}
                    />
                  );
                });
              })()}
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
              <span className={`text-[10px] font-mono uppercase ${theme.mutedColor}`}>Total</span>
              <span className={`text-sm font-mono font-black ${theme.titleColor}`}>
                {totalVal.toLocaleString()}
              </span>
            </div>
          </div>

          {/* Interactive Editable Legend Grid */}
          <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-2 w-full">
            {safeData.map((point, i) => {
              const val = Number(point.value) || 0;
              const share = Math.round((val / totalVal) * 100);
              const color = PIE_COLORS[i % PIE_COLORS.length];

              return (
                <div
                  key={i}
                  className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl border group/pie ${
                    theme.isDark
                      ? 'bg-slate-950/60 border-white/15'
                      : 'bg-white/90 border-slate-200/90 shadow-2xs'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0 flex-1">
                    <span
                      className="w-3 h-3 rounded-full shrink-0"
                      style={{ backgroundColor: color }}
                    />
                    <input
                      value={point.label}
                      data-chart-label-input="true"
                      onChange={(e) => updateLabel(i, e.target.value)}
                      className={`w-full min-w-0 bg-transparent text-xs font-semibold leading-normal outline-none ${theme.titleColor}`}
                    />
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <input
                      type="number"
                      value={point.value}
                      data-chart-value-input="true"
                      onChange={(e) => updateValue(i, parseInt(e.target.value, 10) || 0)}
                      className={`w-14 text-right text-xs font-mono font-bold leading-normal rounded px-1 py-0.5 border outline-none ${
                        theme.isDark
                          ? 'bg-slate-900 border-white/20 text-white'
                          : 'bg-slate-50 border-slate-200 text-[#152036]'
                      }`}
                    />
                    <span className={`text-[10px] font-mono font-bold w-8 text-right ${theme.mutedColor}`}>
                      {share}%
                    </span>
                    {safeData.length > 2 && (
                      <button
                        type="button"
                        data-export-ignore="true"
                        onClick={() => removeDataPoint(i)}
                        className="opacity-0 group-hover/pie:opacity-100 text-red-400 hover:text-red-500 cursor-pointer"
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
    </div>
  );
}
