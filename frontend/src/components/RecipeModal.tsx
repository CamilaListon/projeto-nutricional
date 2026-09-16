import { useRef, useState } from "react";
import { Check, Pencil, Plus, Search, Trash2, X } from "lucide-react";
import { api, Ingredient, Recipe } from "../api";
import { blankIngredient } from "../constants/recipe";
import { gramsFor, round, totals } from "../utils/nutrition";

type Props = {
  recipe: Recipe;
  onClose: () => void;
  onSave: (recipe: Recipe) => void;
};

export function RecipeModal({ recipe: initial, onClose, onSave }: Props) {
  const [recipe, setRecipe] = useState(initial);
  const [ingredient, setIngredient] = useState(blankIngredient);
  const [query, setQuery] = useState("");
  const [brand, setBrand] = useState("");
  const [results, setResults] = useState<Ingredient[]>([]);
  const [searching, setSearching] = useState(false);
  const [editingIngredientIndex, setEditingIngredientIndex] = useState<
    number | null
  >(null);
  const searchSequence = useRef(0);
  const searchController = useRef<AbortController | null>(null);
  const total = totals(recipe);

  async function search() {
    const trimmedQuery = query.trim();
    if (trimmedQuery.length < 2) {
      setResults([]);
      return;
    }

    searchController.current?.abort();
    const controller = new AbortController();
    searchController.current = controller;
    const sequence = ++searchSequence.current;
    setSearching(true);

    try {
      const nextResults = await api.search(
        trimmedQuery,
        brand,
        controller.signal,
      );
      if (sequence === searchSequence.current) setResults(nextResults);
    } catch (error) {
      if (
        (error as Error).name !== "AbortError" &&
        sequence === searchSequence.current
      ) {
        setResults([]);
      }
    } finally {
      if (sequence === searchSequence.current) setSearching(false);
    }
  }

  function selectIngredient(item: Ingredient) {
    setIngredient({
      ...item,
      quantity: ingredient.quantity || 100,
      unit: "g",
    });
    setResults([]);
    setQuery(item.name);
  }

  function changeQuery(value: string) {
    setQuery(value);
    setResults([]);
    if (value !== ingredient.name) {
      setIngredient({
        ...blankIngredient,
        quantity: ingredient.quantity || 100,
        unit: ingredient.unit,
      });
    }
  }

  function addIngredient() {
    if (!ingredient.name || ingredient.quantity <= 0) return;
    setRecipe({
      ...recipe,
      ingredients: [...recipe.ingredients, { ...ingredient }],
    });
    setIngredient({ ...blankIngredient });
    setQuery("");
  }

  function removeIngredient(index: number) {
    setRecipe({
      ...recipe,
      ingredients: recipe.ingredients.filter(
        (_, itemIndex) => itemIndex !== index,
      ),
    });
    if (editingIngredientIndex === index) {
      setEditingIngredientIndex(null);
    }
  }

  function updateIngredient(
    index: number,
    changes: Partial<Pick<Ingredient, "quantity" | "unit">>,
  ) {
    setRecipe({
      ...recipe,
      ingredients: recipe.ingredients.map((item, itemIndex) =>
        itemIndex === index ? { ...item, ...changes } : item,
      ),
    });
  }

  return (
    <div className="fixed inset-0 z-20 flex items-end justify-center bg-ink/40 p-0 backdrop-blur-sm sm:items-center sm:p-6">
      <div className="scrollbar-hidden max-h-[92vh] w-full max-w-3xl overflow-auto rounded-t-3xl bg-cream p-6 shadow-2xl sm:rounded-3xl">
        <header className="mb-6 flex items-start justify-between">
          <div>
            <h2 className="text-2xl font-bold">
              {recipe.id ? "Editar receita" : "Nova receita"}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Monte sua receita e acompanhe o resultado em tempo real.
            </p>
          </div>
          <button className="icon-button" onClick={onClose}>
            <X size={19} />
          </button>
        </header>

        <div className="grid gap-4">
          <label className="field">
            <span>Nome da receita</span>
            <input
              className="w-full"
              value={recipe.name}
              onChange={(event) =>
                setRecipe({ ...recipe, name: event.target.value })
              }
              placeholder="Ex.: Macarronada da família"
            />
          </label>
          <label className="field">
            <span>Porções</span>
            <input
              className="w-full"
              type="number"
              min="1"
              value={recipe.servings}
              onChange={(event) =>
                setRecipe({
                  ...recipe,
                  servings: Number(event.target.value),
                })
              }
            />
          </label>
        </div>

        <label className="field mt-4">
          <span>
            Descrição <small>(opcional)</small>
          </span>
          <input
            className="w-full"
            value={recipe.description}
            onChange={(event) =>
              setRecipe({ ...recipe, description: event.target.value })
            }
            placeholder="Uma breve descrição da receita"
          />
        </label>

        <section className="mt-7 rounded-2xl bg-white p-4">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="font-semibold">Adicionar ingrediente</h3>
              <p className="text-xs text-slate-500">
                Busque na base aberta ou preencha manualmente.
              </p>
            </div>
            <Search size={19} className="text-leaf" />
          </div>

          <div className="grid gap-3 ">
            <div className="relative">
              <div className="flex gap-2">
                <input
                  className="input flex-1"
                  value={query}
                  onChange={(event) => changeQuery(event.target.value)}
                  onKeyDown={(event) => event.key === "Enter" && search()}
                  placeholder="Ex.: macarrão parafuso"
                />
                <button className="btn-secondary px-3" onClick={search}>
                  {searching ? "..." : <Search size={16} />}
                </button>
              </div>

              {searching && (
                <div className="absolute left-0 right-0 top-12 z-10 rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-500 shadow-xl">
                  Buscando alimentos...
                </div>
              )}

              {!searching && results.length > 0 && (
                <div className="absolute left-0 right-0 top-12 z-10 max-h-52 overflow-auto rounded-xl border border-slate-200 bg-white p-1 shadow-xl">
                  {results.map((item) => (
                    <button
                      key={item.sourceId ?? `${item.source}-${item.name}`}
                      className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm hover:bg-mint"
                      onClick={() => selectIngredient(item)}
                    >
                      <span className="truncate">
                        {item.name}
                        <small className="ml-2 text-slate-400">
                          {item.brand || item.source}
                        </small>
                      </span>
                      <span className="ml-3 whitespace-nowrap text-xs text-slate-500">
                        {item.calories} kcal
                      </span>
                    </button>
                  ))}
                </div>
              )}

              <input
                className="input mt-2 w-full"
                value={brand}
                onChange={(event) => {
                  setBrand(event.target.value);
                  setResults([]);
                }}
                onKeyDown={(event) => event.key === "Enter" && search()}
                placeholder="Filtrar por marca (opcional)"
              />
            </div>

            <div className="flex gap-2">
              <input
                className="input w-full"
                type="number"
                min="0.1"
                value={ingredient.quantity}
                onChange={(event) =>
                  setIngredient({
                    ...ingredient,
                    quantity: Number(event.target.value),
                  })
                }
              />
              <select
                className="input w-20"
                value={ingredient.unit}
                onChange={(event) =>
                  setIngredient({ ...ingredient, unit: event.target.value })
                }
              >
                <option>g</option>
                <option>ml</option>
                <option>un</option>
                <option>colher</option>
              </select>
            </div>
          </div>

          {ingredient.name && (
            <div className="mt-3 rounded-lg bg-mint px-3 py-2 text-xs text-slate-600">
              Selecionado: <strong>{ingredient.name}</strong> ·{" "}
              {ingredient.calories} kcal/100g
            </div>
          )}

          <button
            className="btn-primary mt-4 w-full justify-center"
            onClick={addIngredient}
          >
            <Plus size={17} /> Adicionar ingrediente
          </button>
          <p className="mt-2 text-[11px] text-slate-400">
            Conversões estimadas: 1 colher = 13,5 g · 1 unidade = 10 g. Para
            máxima precisão, prefira informar em gramas.
          </p>
        </section>

        <section className="mt-6">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-semibold">
              Ingredientes adicionados ({recipe.ingredients.length})
            </h3>
            <span className="text-sm font-semibold text-leaf">
              {round(total.calories)} kcal
            </span>
          </div>

          {recipe.ingredients.length === 0 ? (
            <p className="rounded-xl border border-dashed border-slate-300 p-4 text-center text-sm text-slate-500">
              Nenhum ingrediente adicionado.
            </p>
          ) : (
            <div className="space-y-2">
              {recipe.ingredients.map((item, index) => (
                <div
                  key={`${item.name}-${index}`}
                  className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white px-3 py-3 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium">{item.name}</p>
                    <p className="text-xs text-slate-500">
                      {item.quantity} {item.unit} ·{" "}
                      {round((item.calories * gramsFor(item)) / 100)} kcal
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {editingIngredientIndex === index && (
                      <>
                        <label
                          className="sr-only"
                          htmlFor={`quantity-${index}`}
                        >
                          Quantidade de {item.name}
                        </label>
                        <input
                          id={`quantity-${index}`}
                          className="input w-24"
                          type="number"
                          min="0.1"
                          step="0.1"
                          value={item.quantity}
                          onChange={(event) =>
                            updateIngredient(index, {
                              quantity: Number(event.target.value),
                            })
                          }
                        />
                        <label className="sr-only" htmlFor={`unit-${index}`}>
                          Unidade de medida de {item.name}
                        </label>
                        <select
                          id={`unit-${index}`}
                          className="input w-24"
                          value={item.unit}
                          onChange={(event) =>
                            updateIngredient(index, {
                              unit: event.target.value,
                            })
                          }
                        >
                          <option>g</option>
                          <option>ml</option>
                          <option>un</option>
                          <option>colher</option>
                        </select>
                        <button
                          className="icon-button text-leaf"
                          aria-label={`Concluir edição de ${item.name}`}
                          onClick={() => setEditingIngredientIndex(null)}
                        >
                          <Check size={16} />
                        </button>
                      </>
                    )}
                    {editingIngredientIndex !== index && (
                      <button
                        className="icon-button text-slate-400 hover:text-leaf"
                        aria-label={`Editar ${item.name}`}
                        onClick={() => setEditingIngredientIndex(index)}
                      >
                        <Pencil size={16} />
                      </button>
                    )}
                    <button
                      className="icon-button text-slate-400 hover:text-red-500"
                      aria-label={`Excluir ${item.name}`}
                      onClick={() => removeIngredient(index)}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <footer className="mt-7 flex justify-end gap-3 border-t border-slate-200 pt-5">
          <button className="btn-secondary" onClick={onClose}>
            Cancelar
          </button>
          <button
            className="btn-primary"
            disabled={!recipe.name || recipe.ingredients.length === 0}
            onClick={() => onSave(recipe)}
          >
            Salvar receita
          </button>
        </footer>
      </div>
    </div>
  );
}
