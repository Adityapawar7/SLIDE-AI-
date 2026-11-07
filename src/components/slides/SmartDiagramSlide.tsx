import {
  Target,
  Compass,
  Wrench,
  SearchCheck,
  RefreshCw,
  Layers,
  Columns,
  LayoutGrid,
  Sparkles,
} from 'lucide-react';
import { useSlideStore, type Slide } from '@/store/slideStore';
import { EditableText } from '../EditableText';
import { BackgroundDecor } from './BackgroundDecor';
import { themes } from './SlideTheme';
import { getFontPairConfig } from '@/lib/slideFormatUtils';
import {
  SMART_DIAGRAM_LAYOUTS,
  parseCycleLoopSteps,
  parseLayeredStackTiers,
  parseMultiPillarCards,
  parseBentoMetricsCards,
  type SmartDiagramLayoutId,
} from '@/lib/smartDiagramUtils';

interface SmartDiagramSlideProps {
  slide: Slide;
  layoutId: SmartDiagramLayoutId;
}

const LOOP_ICONS = {
  Target,
  Compass,
  Wrench,
  SearchCheck,
  RefreshCw,
};

export function SmartDiagramSlide({ slide, layoutId }: SmartDiagramSlideProps) {
  const {
    topic,
    selectedTemplate,
    brandKit,
    updateSlideTitle,
    updateSlideContentItem,
    updateSlideFormatting,
    updateSlideFields,
  } = useSlideStore();

  const theme = themes[selectedTemplate] || themes.editorial;
  const isLight = !theme.isDark;
  const fontPair = getFontPairConfig(slide.fontPair, selectedTemplate);

  const headingFont =
    brandKit?.enabled && brandKit?.headingFont ? brandKit.headingFont : fontPair.headingFontCss;
  const bodyFont =
    brandKit?.enabled && brandKit?.bodyFont ? brandKit.bodyFont : fontPair.bodyFontCss;
  const accentHex =
    brandKit?.enabled && brandKit?.accentColor ? brandKit.accentColor : '#2563EB';

  const kicker =
    slide.kicker ||
    (layoutId === 'CYCLE_LOOP'
      ? 'AGENTIC WORKFLOW LOOP'
      : layoutId === 'LAYERED_STACK'
      ? 'SYSTEM ARCHITECTURE STACK'
      : layoutId === 'MULTI_PILLAR_PASTEL'
      ? 'STRATEGIC PILLARS'
      : 'BENTO TELEMETRY GRID');

  const handleSwitchDiagram = (target: SmartDiagramLayoutId) => {
    const meta = SMART_DIAGRAM_LAYOUTS.find((l) => l.id === target);
    if (!meta) return;
    updateSlideFields(
      slide.id,
      {
        type: meta.slideType,
        layout: meta.slug,
      },
      `Switched diagram to ${meta.shortLabel}`,
      'layout'
    );
  };

  const handleUpdateStepText = (idx: number, newTitle: string, newBody: string) => {
    const cleanTitle = newTitle.replace(/<[^>]*>?/gm, '').trim();
    const cleanBody = newBody.replace(/<[^>]*>?/gm, '').trim();
    const formatted = `${cleanTitle}: ${cleanBody}`;
    updateSlideContentItem(slide.id, idx, formatted);
  };

  return (
    <div
      data-smart-diagram={layoutId}
      style={{ fontFamily: bodyFont }}
      className="h-full w-full flex flex-col justify-between px-8 py-6 sm:px-11 sm:py-7 relative overflow-hidden"
    >
      <BackgroundDecor selectedTemplate={selectedTemplate} slideId={slide.id} />

      {/* Top Header Row: Kicker + Title + Quick Smart Diagram Switcher */}
      <div className="flex flex-col gap-1.5 z-10 shrink-0">
        <div className="flex items-center justify-between gap-3">
          <div className="inline-flex items-center gap-2">
            <span
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: accentHex }}
            />
            <span
              style={{ color: isLight ? accentHex : '#38BDF8' }}
              className="text-[11px] font-mono uppercase tracking-[0.18em] font-bold"
            >
              {kicker}
            </span>
          </div>

          {/* Editor-Only Smart Diagram Switcher Bar (excluded from PDF export) */}
          <div
            data-export-ignore="true"
            className="hidden sm:inline-flex items-center gap-1 p-1 rounded-xl border backdrop-blur-md"
            style={{
              backgroundColor: isLight ? 'rgba(255,255,255,0.86)' : 'rgba(15,23,42,0.82)',
              borderColor: isLight ? 'rgba(203,213,225,0.85)' : 'rgba(51,65,85,0.85)',
            }}
          >
            {SMART_DIAGRAM_LAYOUTS.map((item) => {
              const active = item.id === layoutId;
              const IconComp =
                item.id === 'CYCLE_LOOP'
                  ? RefreshCw
                  : item.id === 'LAYERED_STACK'
                  ? Layers
                  : item.id === 'MULTI_PILLAR_PASTEL'
                  ? Columns
                  : LayoutGrid;
              return (
                <button
                  key={item.id}
                  type="button"
                  data-export-ignore="true"
                  onClick={() => handleSwitchDiagram(item.id)}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-mono font-semibold inline-flex items-center gap-1.5 transition-all cursor-pointer ${
                    active
                      ? 'bg-[#2563EB] text-white shadow-xs'
                      : isLight
                      ? 'text-slate-600 hover:bg-slate-100'
                      : 'text-slate-300 hover:bg-slate-800'
                  }`}
                  title={item.description}
                >
                  <IconComp className="w-3 h-3" />
                  <span>{item.shortLabel}</span>
                </button>
              );
            })}
          </div>
        </div>

        <EditableText
          as="h3"
          initialValue={slide.title}
          onSave={(val) => updateSlideTitle(slide.id, val)}
          style={{
            fontFamily: headingFont,
            color: isLight ? '#0F172A' : '#F8FAFC',
          }}
          className="text-2xl sm:text-3xl font-bold tracking-tight leading-tight line-clamp-2"
        />
      </div>

      {/* Main Diagram Stage */}
      <div className="flex-1 min-h-0 my-3 flex items-center justify-center relative z-10">
        {layoutId === 'CYCLE_LOOP' && (
          <CycleLoopCanvas
            slide={slide}
            topic={topic}
            isLight={isLight}
            headingFont={headingFont}
            onUpdateStep={handleUpdateStepText}
          />
        )}

        {layoutId === 'LAYERED_STACK' && (
          <LayeredStackCanvas
            slide={slide}
            topic={topic}
            isLight={isLight}
            headingFont={headingFont}
            onUpdateStep={handleUpdateStepText}
          />
        )}

        {layoutId === 'MULTI_PILLAR_PASTEL' && (
          <MultiPillarPastelCanvas
            slide={slide}
            topic={topic}
            isLight={isLight}
            headingFont={headingFont}
            onUpdateStep={handleUpdateStepText}
          />
        )}

        {layoutId === 'BENTO_METRICS' && (
          <BentoMetricsCanvas
            slide={slide}
            topic={topic}
            isLight={isLight}
            headingFont={headingFont}
            onUpdateStep={handleUpdateStepText}
          />
        )}
      </div>

      {/* Optional Footer Takeaway Banner */}
      {slide.callout && (
        <div
          className="shrink-0 rounded-xl px-4 py-2.5 border flex items-center justify-between gap-3 z-10"
          style={{
            backgroundColor: isLight ? 'rgba(255,255,255,0.9)' : 'rgba(15,23,42,0.85)',
            borderColor: isLight ? 'rgba(37,99,235,0.22)' : 'rgba(56,189,248,0.28)',
          }}
        >
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            <Sparkles className="w-4 h-4 shrink-0 text-[#2563EB]" />
            <EditableText
              as="p"
              initialValue={slide.callout}
              onSave={(val) => updateSlideFormatting(slide.id, { callout: val })}
              style={{ color: isLight ? '#1E293B' : '#E2E8F0' }}
              className="text-xs font-medium truncate"
            />
          </div>
          <span className="text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded bg-blue-500/10 text-[#2563EB] font-semibold shrink-0">
            KEY TAKEAWAY
          </span>
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 1. CYCLE_LOOP: Circular 4-to-5 step workflow diagram with custom SVG loop  */
/* -------------------------------------------------------------------------- */
function CycleLoopCanvas({
  slide,
  topic,
  isLight,
  headingFont,
  onUpdateStep,
}: {
  slide: Slide;
  topic: string;
  isLight: boolean;
  headingFont: string;
  onUpdateStep: (idx: number, title: string, body: string) => void;
}) {
  const nodes = parseCycleLoopSteps(slide, topic);

  return (
    <div className="w-full h-full grid grid-cols-12 gap-4 items-center">
      {/* Left/Center Interactive SVG Circular Loop Diagram (5 cols) */}
      <div className="col-span-5 h-full flex items-center justify-center relative">
        <svg
          viewBox="0 0 420 360"
          className="w-full h-full max-h-[330px] overflow-visible"
          role="img"
          aria-label="Circular workflow loop diagram"
        >
          <defs>
            <linearGradient id="cycleRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#2563EB" />
              <stop offset="50%" stopColor="#0EA5E9" />
              <stop offset="100%" stopColor="#10B981" />
            </linearGradient>
            <filter id="nodeGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="4" stdDeviation="6" floodColor="#0F172A" floodOpacity="0.18" />
            </filter>
          </defs>

          {/* Outer Ambient Orbit */}
          <circle
            cx="210"
            cy="180"
            r="134"
            fill="none"
            stroke={isLight ? 'rgba(37,99,235,0.16)' : 'rgba(56,189,248,0.18)'}
            strokeWidth="1.5"
            strokeDasharray="5 5"
          />

          {/* Primary Continuous Loop Track */}
          <circle
            cx="210"
            cy="180"
            r="112"
            fill="none"
            stroke="url(#cycleRingGrad)"
            strokeWidth="5"
            strokeOpacity={isLight ? 0.85 : 0.92}
          />

          {/* Directional Flow Arcs & Arrowheads between steps */}
          {nodes.map((node, idx) => {
            const rad = (node.angleDeg * Math.PI) / 180;
            const nx = 210 + 112 * Math.cos(rad);
            const ny = 180 + 112 * Math.sin(rad);

            const nextAngle = nodes[(idx + 1) % nodes.length].angleDeg;
            const span = ((nextAngle - node.angleDeg + 360) % 360) || 72;
            const midDeg = node.angleDeg + span * 0.5;
            const midRad = (midDeg * Math.PI) / 180;
            const mx = 210 + 112 * Math.cos(midRad);
            const my = 180 + 112 * Math.sin(midRad);
            const tangentDeg = midDeg + 90;

            return (
              <g key={node.stepNumber}>
                <line
                  x1="210"
                  y1="180"
                  x2={nx}
                  y2={ny}
                  stroke={node.accentHex}
                  strokeOpacity={isLight ? 0.25 : 0.35}
                  strokeWidth="1.5"
                  strokeDasharray="3 3"
                />

                <g transform={`translate(${mx}, ${my}) rotate(${tangentDeg})`}>
                  <polygon points="-6,-5 7,0 -6,5" fill={node.accentHex} />
                </g>

                <g filter="url(#nodeGlow)">
                  <circle
                    cx={nx}
                    cy={ny}
                    r="28"
                    fill={isLight ? '#FFFFFF' : '#0F172A'}
                    stroke={node.accentHex}
                    strokeWidth="3"
                  />
                  <circle
                    cx={nx}
                    cy={ny}
                    r="21"
                    fill={node.accentHex}
                    fillOpacity={isLight ? 0.12 : 0.24}
                  />
                  <text
                    x={nx}
                    y={ny - 3}
                    textAnchor="middle"
                    fill={node.accentHex}
                    fontSize="10"
                    fontWeight="800"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {node.stepNumber}
                  </text>
                  <text
                    x={nx}
                    y={ny + 10}
                    textAnchor="middle"
                    fill={isLight ? '#0F172A' : '#F8FAFC'}
                    fontSize="8.5"
                    fontWeight="700"
                  >
                    {node.title.split(/\s+/)[0].slice(0, 9).toUpperCase()}
                  </text>
                </g>
              </g>
            );
          })}

          {/* Center Core Hub */}
          <circle
            cx="210"
            cy="180"
            r="46"
            fill={isLight ? '#FFFFFF' : '#111C35'}
            stroke="#2563EB"
            strokeWidth="2.5"
            filter="url(#nodeGlow)"
          />
          <text
            x="210"
            y="174"
            textAnchor="middle"
            fill="#2563EB"
            fontSize="9"
            fontWeight="800"
            fontFamily="JetBrains Mono, monospace"
          >
            CONTINUOUS
          </text>
          <text
            x="210"
            y="189"
            textAnchor="middle"
            fill={isLight ? '#0F172A' : '#F8FAFC'}
            fontSize="11"
            fontWeight="800"
          >
            AGENT LOOP
          </text>
        </svg>
      </div>

      {/* Right Column: Structured Callout Step Cards (7 cols) */}
      <div className="col-span-7 flex flex-col justify-center gap-2.5 h-full">
        {nodes.map((node, idx) => {
          const IconComp = LOOP_ICONS[node.iconName] || Target;
          return (
            <div
              key={node.stepNumber}
              className="rounded-xl px-4 py-2.5 border flex items-start gap-3.5 transition-all"
              style={{
                backgroundColor: isLight ? 'rgba(255,255,255,0.92)' : 'rgba(15,23,42,0.84)',
                borderColor: isLight ? 'rgba(203,213,225,0.85)' : 'rgba(51,65,85,0.85)',
                borderLeftWidth: '4px',
                borderLeftColor: node.accentHex,
              }}
            >
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5"
                style={{
                  backgroundColor: `${node.accentHex}1A`,
                  color: node.accentHex,
                }}
              >
                <IconComp className="w-4 h-4" />
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span
                    className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded shrink-0"
                    style={{
                      backgroundColor: `${node.accentHex}18`,
                      color: node.accentHex,
                    }}
                  >
                    STEP {node.stepNumber}
                  </span>
                  <EditableText
                    as="h4"
                    initialValue={node.title}
                    onSave={(val) => onUpdateStep(idx, val, node.description)}
                    style={{
                      fontFamily: headingFont,
                      color: isLight ? '#0F172A' : '#F8FAFC',
                    }}
                    className="text-sm font-bold tracking-tight truncate"
                  />
                </div>
                <EditableText
                  as="p"
                  initialValue={node.description}
                  onSave={(val) => onUpdateStep(idx, node.title, val)}
                  style={{ color: isLight ? '#475569' : '#CBD5E1' }}
                  className="text-xs leading-snug line-clamp-2 mt-0.5"
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 2. LAYERED_STACK: 4-tier horizontal architecture stack                     */
/* -------------------------------------------------------------------------- */
function LayeredStackCanvas({
  slide,
  topic,
  isLight,
  headingFont,
  onUpdateStep,
}: {
  slide: Slide;
  topic: string;
  isLight: boolean;
  headingFont: string;
  onUpdateStep: (idx: number, title: string, body: string) => void;
}) {
  const tiers = parseLayeredStackTiers(slide, topic);

  return (
    <div className="w-full h-full flex flex-col justify-between gap-2.5">
      {tiers.map((tier, idx) => (
        <div
          key={tier.tierNumber}
          className="flex-1 rounded-2xl px-5 py-3 border flex items-center justify-between gap-4 relative overflow-hidden"
          style={{
            backgroundColor: isLight ? tier.bgTintLight : tier.bgTintDark,
            borderColor: isLight ? `${tier.accentHex}40` : `${tier.accentHex}55`,
            borderLeftWidth: '6px',
            borderLeftColor: tier.accentHex,
          }}
        >
          {/* Left Tier Badge */}
          <div className="w-52 shrink-0 flex flex-col">
            <span
              className="text-[10px] font-mono font-extrabold uppercase tracking-wider"
              style={{ color: tier.accentHex }}
            >
              TIER {tier.tierNumber} · {tier.tierLabel}
            </span>
            <EditableText
              as="h4"
              initialValue={tier.title}
              onSave={(val) => onUpdateStep(idx, val, tier.description)}
              style={{
                fontFamily: headingFont,
                color: isLight ? '#0F172A' : '#F8FAFC',
              }}
              className="text-sm sm:text-base font-bold leading-snug mt-0.5 line-clamp-1"
            />
          </div>

          {/* Middle Description */}
          <div className="flex-1 min-w-0 border-l pl-4 border-slate-300/40 dark:border-slate-700/50">
            <EditableText
              as="p"
              initialValue={tier.description}
              onSave={(val) => onUpdateStep(idx, tier.title, val)}
              style={{ color: isLight ? '#334155' : '#CBD5E1' }}
              className="text-xs sm:text-sm leading-snug line-clamp-2"
            />
          </div>

          {/* Right Architecture Module Chips */}
          <div className="hidden md:flex items-center gap-1.5 shrink-0">
            {tier.chips.map((chip) => (
              <span
                key={chip}
                className="px-2.5 py-1 rounded-lg text-[10px] font-mono font-semibold border whitespace-nowrap"
                style={{
                  backgroundColor: isLight ? 'rgba(255,255,255,0.9)' : 'rgba(15,23,42,0.85)',
                  borderColor: `${tier.accentHex}45`,
                  color: isLight ? '#1E293B' : '#E2E8F0',
                }}
              >
                {chip}
              </span>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 3. MULTI_PILLAR_PASTEL: 4-to-5 column numbered vertical pastel/glass cards */
/* -------------------------------------------------------------------------- */
function MultiPillarPastelCanvas({
  slide,
  topic,
  isLight,
  headingFont,
  onUpdateStep,
}: {
  slide: Slide;
  topic: string;
  isLight: boolean;
  headingFont: string;
  onUpdateStep: (idx: number, title: string, body: string) => void;
}) {
  const pillars = parseMultiPillarCards(slide, topic);
  const gridColsClass = pillars.length === 5 ? 'grid-cols-5' : 'grid-cols-4';

  return (
    <div className={`w-full h-full grid ${gridColsClass} gap-3.5 items-stretch`}>
      {pillars.map((card, idx) => (
        <div
          key={card.number}
          className="rounded-2xl p-4 sm:p-5 border flex flex-col justify-between relative overflow-hidden"
          style={{
            backgroundColor: isLight ? card.pastelBgHex : card.darkBgHex,
            borderColor: isLight ? `${card.accentHex}38` : `${card.accentHex}55`,
          }}
        >
          {/* Top Accent Divider */}
          <div
            className="w-full h-1.5 rounded-full mb-3 shrink-0"
            style={{ backgroundColor: card.accentHex }}
          />

          {/* Large Number & Pillar Tag */}
          <div className="flex items-baseline justify-between gap-2 mb-2 shrink-0">
            <span
              style={{ fontFamily: headingFont, color: card.accentHex }}
              className="text-3xl sm:text-4xl font-black tracking-tight leading-none"
            >
              {card.number}
            </span>
            <span
              className="text-[9px] font-mono uppercase tracking-widest font-bold px-2 py-0.5 rounded"
              style={{
                backgroundColor: `${card.accentHex}18`,
                color: card.accentHex,
              }}
            >
              {card.tag}
            </span>
          </div>

          {/* Divider */}
          <div
            className="w-full h-px my-2 shrink-0"
            style={{ backgroundColor: `${card.accentHex}30` }}
          />

          {/* Editable Title & Description */}
          <div className="flex-1 flex flex-col justify-start gap-2 min-h-0">
            <EditableText
              as="h4"
              initialValue={card.title}
              onSave={(val) => onUpdateStep(idx, val, card.description)}
              style={{
                fontFamily: headingFont,
                color: isLight ? '#0F172A' : '#F8FAFC',
              }}
              className="text-sm sm:text-base font-bold leading-snug line-clamp-2"
            />
            <EditableText
              as="p"
              initialValue={card.description}
              onSave={(val) => onUpdateStep(idx, card.title, val)}
              style={{ color: isLight ? '#334155' : '#CBD5E1' }}
              className="text-xs leading-relaxed line-clamp-4"
            />
          </div>
        </div>
      ))}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 4. BENTO_METRICS: Asymmetric 4-card Bento grid with KPI numbers & sparkline*/
/* -------------------------------------------------------------------------- */
function BentoMetricsCanvas({
  slide,
  topic,
  isLight,
  headingFont,
  onUpdateStep,
}: {
  slide: Slide;
  topic: string;
  isLight: boolean;
  headingFont: string;
  onUpdateStep: (idx: number, title: string, body: string) => void;
}) {
  const cards = parseBentoMetricsCards(slide, topic);

  return (
    <div className="w-full h-full grid grid-cols-12 grid-rows-2 gap-3.5">
      {cards.map((card, idx) => {
        const colSpanClass = card.colSpan === 7 ? 'col-span-7' : 'col-span-5';
        const pts = card.sparklinePoints;
        const maxVal = Math.max(...pts, 1);
        const minVal = Math.min(...pts, 0);
        const range = Math.max(maxVal - minVal, 1);
        const svgW = 200;
        const svgH = 58;
        const coords = pts.map((v, i) => {
          const x = (i / Math.max(pts.length - 1, 1)) * (svgW - 12) + 6;
          const y = svgH - 8 - ((v - minVal) / range) * (svgH - 18);
          return `${Math.round(x)},${Math.round(y)}`;
        });
        const polylineStr = coords.join(' ');
        const areaStr = `6,${svgH - 4} ${polylineStr} ${svgW - 6},${svgH - 4}`;

        return (
          <div
            key={card.id}
            className={`${colSpanClass} rounded-2xl p-4 sm:p-5 border flex flex-col justify-between relative overflow-hidden`}
            style={{
              backgroundColor: isLight ? 'rgba(255,255,255,0.94)' : 'rgba(15,23,42,0.88)',
              borderColor: isLight ? 'rgba(203,213,225,0.9)' : 'rgba(51,65,85,0.88)',
            }}
          >
            {/* Top Row: Label + Delta Badge */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: card.accentHex }}
                />
                <EditableText
                  as="span"
                  initialValue={card.metricLabel}
                  onSave={(val) =>
                    onUpdateStep(idx, `${card.metricValue} · ${val}`, card.annotation)
                  }
                  style={{ color: isLight ? '#475569' : '#94A3B8' }}
                  className="text-xs font-mono uppercase tracking-wider font-bold truncate"
                />
              </div>
              <span
                className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-md shrink-0"
                style={{
                  backgroundColor: `${card.accentHex}18`,
                  color: card.accentHex,
                }}
              >
                {card.deltaBadge}
              </span>
            </div>

            {/* Middle Row: Big KPI Value + Vector Sparkline */}
            <div className="flex items-end justify-between gap-4 my-1">
              <div
                style={{
                  fontFamily: headingFont,
                  color: isLight ? '#0F172A' : '#F8FAFC',
                }}
                className="text-3xl sm:text-4xl font-black tracking-tight leading-none shrink-0"
              >
                {card.metricValue}
              </div>

              <svg
                viewBox={`0 0 ${svgW} ${svgH}`}
                className="w-36 sm:w-44 h-12 shrink-0 overflow-visible"
                aria-label={`Sparkline trend for ${card.metricLabel}`}
              >
                <polygon
                  points={areaStr}
                  fill={card.accentHex}
                  fillOpacity={isLight ? 0.14 : 0.22}
                />
                <polyline
                  fill="none"
                  stroke={card.accentHex}
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={polylineStr}
                />
              </svg>
            </div>

            {/* Bottom Annotation */}
            <EditableText
              as="p"
              initialValue={card.annotation}
              onSave={(val) =>
                onUpdateStep(idx, `${card.metricValue} · ${card.metricLabel}`, val)
              }
              style={{ color: isLight ? '#334155' : '#CBD5E1' }}
              className="text-xs leading-snug line-clamp-2"
            />
          </div>
        );
      })}
    </div>
  );
}
