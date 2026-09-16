import { ArrowRight, ChefHat, Leaf, Sparkles } from "lucide-react";

export function HomePage({
  onLogin,
  onRegister,
}: {
  onLogin: () => void;
  onRegister: () => void;
}) {
  return (
    <div className="min-h-screen bg-cream text-ink">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <Brand />
        <div className="flex gap-2">
          <button className="btn-secondary" onClick={onLogin}>
            Entrar
          </button>
          <button className="btn-primary" onClick={onRegister}>
            Criar conta
          </button>
        </div>
      </header>
      <main className="mx-auto grid max-w-6xl items-center gap-12 px-6 py-16 lg:grid-cols-2">
        <div>
          <span className="eyebrow">
            <Sparkles size={15} /> Nutrição sem complicação
          </span>
          <h1 className="mt-5 text-5xl font-bold leading-tight tracking-tight sm:text-6xl">
            Entenda o que existe em cada receita.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-8 text-slate-500">
            Crie receitas, adicione ingredientes e veja calorias, proteínas e
            gorduras calculadas com bases nutricionais confiáveis.
          </p>
          <button className="btn-primary mt-8 px-5 py-3" onClick={onRegister}>
            Começar agora <ArrowRight size={18} />
          </button>
        </div>
        <div className="rounded-[2rem] bg-mint p-8 shadow-soft">
          <div className="rounded-3xl bg-white p-7">
            <div className="mb-8 flex items-center gap-3">
              <div className="rounded-2xl bg-leaf p-3 text-white">
                <ChefHat />
              </div>
              <div>
                <p className="font-bold">Macarronada da família</p>
                <p className="text-xs text-slate-500">
                  4 porções · receita calculada
                </p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-orange-50 p-4">
                <p className="text-xs text-slate-500">Calorias totais</p>
                <p className="mt-1 text-2xl font-bold">
                  2.480 <small className="text-sm">kcal</small>
                </p>
              </div>
              <div className="rounded-2xl bg-green-50 p-4">
                <p className="text-xs text-slate-500">Proteínas</p>
                <p className="mt-1 text-2xl font-bold">
                  128 <small className="text-sm">g</small>
                </p>
              </div>
            </div>
            <div className="mt-4 h-3 rounded-full bg-slate-100">
              <div className="h-full w-3/4 rounded-full bg-leaf" />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function Brand() {
  return (
    <div className="flex items-center gap-3">
      <div className="rounded-2xl bg-leaf p-2.5 text-white">
        <Leaf size={21} />
      </div>
      <div className="text-xl font-bold tracking-tight">
        Nutri<span className="text-leaf">Receita</span>
      </div>
    </div>
  );
}
