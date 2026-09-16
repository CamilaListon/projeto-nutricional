import { ChefHat, Plus } from "lucide-react";

export function EmptyRecipeState({ onCreate }: { onCreate: () => void }) {
  return (
    <div className="flex min-h-[520px] flex-col items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-white/60 p-8 text-center">
      <div className="mb-5 rounded-3xl bg-mint p-5 text-leaf">
        <ChefHat size={38} />
      </div>
      <h1 className="text-2xl font-bold">Comece pela sua próxima receita</h1>
      <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
        Adicione os ingredientes e quantidades. Nós calculamos automaticamente
        calorias, proteínas e gorduras.
      </p>
      <button className="btn-primary mt-7" onClick={onCreate}>
        <Plus size={18} /> Criar receita
      </button>
    </div>
  );
}
