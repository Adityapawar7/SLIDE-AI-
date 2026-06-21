import { useSlideStore } from '@/store/slideStore';

interface ChartEditorProps {
  slideId: number;
  data?: { label: string, value: number }[];
  gradientClass: string;
}

export function ChartEditor({ slideId, data = [], gradientClass }: ChartEditorProps) {
  const { updateChartData } = useSlideStore();
  const heights = data.map(d => d.value);
  const maxVal = Math.max(...heights, 100);

  const updateLabel = (index: number, label: string) => {
    const newData = [...data];
    newData[index].label = label;
    updateChartData(slideId, newData);
  };

  const updateValue = (index: number, value: number) => {
    const newData = [...data];
    newData[index].value = value;
    updateChartData(slideId, newData);
  };

  if (data.length === 0) {
    return (
        <div className="flex items-center justify-center h-64 bg-white/5 rounded-lg border border-dashed border-white/20 text-muted-foreground">
            No chart data available
        </div>
    );
  }

  return (
    <div className="relative flex items-end justify-around h-64 gap-4 px-2 pt-10">
      {data.map((point, i) => (
        <div key={i} className="flex flex-col items-center gap-2 group w-full relative">
          {/* Editable Value */}
          <input
            type="number"
            value={point.value}
            onChange={(e) => updateValue(i, parseInt(e.target.value) || 0)}
            className="w-14 bg-black/60 text-center outline-none text-xs text-white opacity-0 group-hover:opacity-100 transition-all duration-300 focus:opacity-100 border border-white/10 rounded absolute -top-8 backdrop-blur z-20 hover:scale-110"
          />
          <div
            className={`w-full max-w-[48px] bg-gradient-to-t ${gradientClass} rounded-t-lg transition-all duration-500 group-hover:brightness-125 shadow-lg relative overflow-hidden`}
            style={{ height: `${Math.max((point.value / maxVal) * 200, 6)}px` }}
          >
             <div className="absolute inset-0 bg-white/10 w-full h-full opacity-0 group-hover:opacity-100 transition-opacity" />
          </div>
          {/* Editable Label */}
          <input
            value={point.label}
            onChange={(e) => updateLabel(i, e.target.value)}
            className="w-full bg-transparent text-center outline-none text-xs text-muted-foreground hover:bg-white/5 focus:bg-white/5 rounded px-1 border border-transparent focus:border-violet-500/30 line-clamp-1 transition-colors"
          />
        </div>
      ))}
    </div>
  );
}
