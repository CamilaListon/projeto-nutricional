import { round } from "../utils/nutrition";

type Props = {
  label: string;
  value: number;
  max: number;
  color: string;
  unit: string;
};

export function NutritionBar({ label, value, max, color, unit }: Props) {
  return (
    <div>
      <div className="mb-1 flex justify-between text-xs">
        <span className="text-slate-600">{label}</span>
        <span className="font-semibold">
          {round(value)}
          {unit}
        </span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-slate-100">
        <div
          className={`h-full rounded-full ${color}`}
          style={{ width: `${Math.min(100, (value / max) * 100)}%` }}
        />
      </div>
    </div>
  );
}
