import { ReactNode } from "react";

type Props = {
  icon: ReactNode;
  label: string;
  value: string;
  accent: "orange" | "green" | "purple" | "blue";
};

const styles = {
  orange: "bg-orange-50 text-orange-500",
  green: "bg-green-50 text-green-500",
  purple: "bg-purple-50 text-purple-500",
  blue: "bg-blue-50 text-blue-500",
};

export function NutritionMetric({ icon, label, value, accent }: Props) {
  return (
    <div className="card p-4">
      <div
        className={`mb-3 flex h-8 w-8 items-center justify-center rounded-lg ${styles[accent]}`}
      >
        {icon}
      </div>
      <p className="text-xs text-slate-500">{label}</p>
      <p className="mt-1 text-lg font-bold">{value}</p>
    </div>
  );
}
