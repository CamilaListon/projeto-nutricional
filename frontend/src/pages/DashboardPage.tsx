import { useEffect, useState } from "react";
import {
  ChefHat,
  ChevronRight,
  CirclePlus,
  Clock3,
  Flame,
  Leaf,
  LogOut,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
} from "lucide-react";
import { api, Ingredient, Recipe } from "../api";
import { blankRecipe } from "../constants/recipe";
import { RecipeModal } from "../components/RecipeModal";
import { NutritionBar } from "../components/NutritionBar";
import { NutritionMetric } from "../components/NutritionMetric";
import { EmptyRecipeState } from "../components/EmptyRecipeState";
import { gramsFor, round, totals } from "../utils/nutrition";
export default function DashboardPage({ onLogout }: { onLogout: () => void }) {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [selected, setSelected] = useState<Recipe | null>(null);
  const [editing, setEditing] = useState<Recipe | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .recipes()
      .then(setRecipes)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);
  const current = selected ?? recipes[0];

  async function save(recipe: Recipe) {
    try {
      const saved = await api.saveRecipe(recipe);
      setRecipes((items) =>
        recipe.id
          ? items.map((item) => (item.id === saved.id ? saved : item))
          : [saved, ...items],
      );
      setSelected(saved);
      setEditing(null);
      setError("");
    } catch (e) {
      setError((e as Error).message);
    }
  }
  async function remove(recipe: Recipe) {
    if (!recipe.id || !window.confirm(`Excluir a receita "${recipe.name}"?`))
      return;
    try {
      await api.deleteRecipe(recipe.id);
      setRecipes((items) => items.filter((item) => item.id !== recipe.id));
      setSelected(null);
    } catch (e) {
      setError((e as Error).message);
    }
  }

  return (
    <div className="min-h-screen bg-cream text-ink">
      <header className="border-b border-[#e8e9e2] bg-cream/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">

          {/* Logo e descrição - esquerda */}
          <div className="flex items-center gap-3">
            <div className="rounded-2xl bg-leaf p-2.5 text-white">
              <Leaf size={21} />
            </div>

            <div>
              <div className="text-xl font-bold tracking-tight">
                Nutri<span className="text-leaf">Receita</span>
              </div>

              <div className="text-xs text-slate-500">
                Sua cozinha, mais consciente.
              </div>
            </div>
          </div>

          {/* Botões - direita */}
          <div className="flex items-center gap-3">
            <button
              className="btn-primary hidden sm:flex"
              onClick={() => setEditing({ ...blankRecipe })}
            >
              <CirclePlus size={18} /> Nova receita
            </button>

            <button
              className="btn-secondary"
              onClick={onLogout}
            >
              <LogOut size={16} /> Sair
            </button>
          </div>

        </div>
      </header>
      {error && (
        <div className="mx-auto mt-4 max-w-7xl rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}
      <main className="mx-auto grid max-w-7xl gap-8 px-6 py-8 lg:grid-cols-[280px_1fr]">
        <aside>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-semibold">Minhas receitas</h2>
            <button
              className="text-leaf sm:hidden"
              onClick={() => setEditing({ ...blankRecipe })}
            >
              <Plus />
            </button>
          </div>
          {loading ? (
            <div className="text-sm text-slate-500">Carregando receitas...</div>
          ) : recipes.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 p-5 text-sm text-slate-500">
              Crie sua primeira receita para acompanhar os nutrientes.
            </div>
          ) : (
            <div className="space-y-2">
              {recipes.map((recipe) => (
                <button
                  key={recipe.id}
                  onClick={() => setSelected(recipe)}
                  className={`recipe-link ${current?.id === recipe.id ? "recipe-link-active" : ""}`}
                >
                  <span>
                    <span className="block font-medium">{recipe.name}</span>
                    <span className="mt-1 block text-xs text-slate-500">
                      {recipe.ingredients.length} ingredientes ·{" "}
                      {recipe.servings}
                    </span>
                  </span>
                  <ChevronRight size={17} />
                </button>
              ))}
            </div>
          )}
          <div className="mt-8 rounded-2xl bg-mint p-5">
            <Sparkles className="mb-3 text-leaf" size={20} />
            <p className="text-sm font-semibold">Dados confiáveis</p>
            <p className="mt-1 text-xs leading-5 text-slate-600">
              Informações nutricionais consultadas no{" "}
              <span className="hover:bg-[oklch(87.1%_0.15_154.449)]">
                <a
                  href="https://br.openfoodfacts.org/"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Open Food Facts
                </a>
              </span>
              , uma base aberta e colaborativa. Também utilizado a{" "}
              <span>
                Tabela Brasileira de Composicao de Alimentos -{" "}
                <a
                  href="https://www.gov.br/agricultura/pt-br/assuntos/inspecao/produtos-vegetal/legislacao-programas-nacionais-e-seguranca-dos-alimentos-1/legislacao/legislacao-vinhos-e-bebidas/tabela-brasileira-de-composicao-de-alimentos_taco_2011.pdf/view"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:bg-[oklch(87.1%_0.15_154.449)]"
                >
                  TACO
                </a>
              </span>
            </p>
          </div>
        </aside>
        <section>
          {!current ? (
            <EmptyRecipeState onCreate={() => setEditing({ ...blankRecipe })} />
          ) : (
            <RecipeView
              recipe={current}
              onEdit={() =>
                setEditing({
                  ...current,
                  ingredients: [...current.ingredients],
                })
              }
              onDelete={() => remove(current)}
            />
          )}
        </section>
      </main>
      {editing && (
        <RecipeModal
          recipe={editing}
          onClose={() => setEditing(null)}
          onSave={save}
        />
      )}
    </div>
  );
}

function RecipeView({
  recipe,
  onEdit,
  onDelete,
}: {
  recipe: Recipe;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const total = totals(recipe);
  return (
    <div>
      <div className="mb-7 flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-leaf">
            <ChefHat size={15} /> Receita calculada
          </div>
          <h1 className="text-4xl font-bold tracking-tight">{recipe.name}</h1>
          <p className="mt-2 max-w-2xl text-slate-500">
            {recipe.description || "Uma receita feita sob medida para você."}
          </p>
        </div>
        <div className="flex gap-2">
          <button className="btn-secondary" onClick={onEdit}>
            <Pencil size={16} /> Editar
          </button>
          <button
            className="icon-button text-red-500"
            aria-label="Excluir receita"
            onClick={onDelete}
          >
            <Trash2 size={17} />
          </button>
        </div>
      </div>
      <div className="mb-6 grid gap-3 sm:grid-cols-4">
        <NutritionMetric
          icon={<Flame size={18} />}
          label="Calorias totais"
          value={`${round(total.calories)} kcal`}
          accent="orange"
        />
        <NutritionMetric
          icon={<Leaf size={18} />}
          label="Proteínas"
          value={`${round(total.protein)} g`}
          accent="green"
        />
        <NutritionMetric
          icon={<Sparkles size={18} />}
          label="Gorduras totais"
          value={`${round(total.fat)} g`}
          accent="purple"
        />
        <NutritionMetric
          icon={<Clock3 size={18} />}
          label="Por porção"
          value={`${round(total.calories / recipe.servings)} kcal`}
          accent="blue"
        />
      </div>
      <div className="grid gap-6 xl:grid-cols-[1fr_280px]">
        <div className="card overflow-hidden">
          <div className="border-b border-slate-100 px-5 py-4">
            <h2 className="font-semibold">Ingredientes</h2>
            <p className="mt-1 text-xs text-slate-500">
              Valores nutricionais por 100 g/ml do ingrediente
            </p>
          </div>
          <div className="divide-y divide-slate-100">
            {recipe.ingredients.map((item) => (
              <div
                key={item.id ?? item.name}
                className="flex items-center justify-between gap-4 px-5 py-4"
              >
                <div className="min-w-0">
                  <p className="truncate font-medium">{item.name}</p>
                  <p className="mt-1 text-xs text-slate-500">
                    {item.brand || item.source} · {item.quantity} {item.unit}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-semibold">
                    {round((item.calories * gramsFor(item)) / 100)} kcal
                  </p>
                  <p className="text-xs text-slate-500">
                    {round((item.protein * gramsFor(item)) / 100)}g proteína
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="card p-5">
          <h2 className="font-semibold">Resumo nutricional</h2>
          <p className="mt-1 text-xs text-slate-500">
            Receita completa · {recipe.servings} porções
          </p>
          <div className="mt-6 space-y-4">
            <NutritionBar
              label="Proteínas"
              value={total.protein}
              max={total.protein + total.fat}
              color="bg-leaf"
              unit="g"
            />
            <NutritionBar
              label="Gorduras totais"
              value={total.fat}
              max={total.protein + total.fat}
              color="bg-coral"
              unit="g"
            />
            <NutritionBar
              label="Gorduras saturadas"
              value={total.saturatedFat}
              max={total.fat || 1}
              color="bg-amber-400"
              unit="g"
            />
          </div>
          <div className="mt-6 rounded-xl bg-mint p-4">
            <p className="text-xs font-semibold text-leaf">Por porção</p>
            <p className="mt-1 text-2xl font-bold">
              {round(total.calories / recipe.servings)}{" "}
              <span className="text-sm font-medium">kcal</span>
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {round(total.protein / recipe.servings)}g proteína ·{" "}
              {round(total.fat / recipe.servings)}g gordura
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
