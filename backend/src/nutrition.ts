import { normalizeFoodName, pool } from "./db";

type OpenFoodFactsProduct = {
  code?: string;
  product_name?: string;
  brands?: string;
  nutriments?: Record<string, number | undefined>;
};

export type NutritionProduct = {
  id: string;
  name: string;
  brand: string;
  image: string | null;
  calories: number;
  protein: number;
  fat: number;
  saturatedFat: number;
  source: string;
};

const api = "https://world.openfoodfacts.org/cgi/search.pl";
const searchCache = new Map<
  string,
  { expiresAt: number; results: NutritionProduct[] }
>();

function nutrient(
  nutrients: Record<string, number | undefined>,
  ...keys: string[]
) {
  for (const key of keys) {
    const value = nutrients[key];
    if (typeof value === "number") return value;
  }
  return 0;
}

const processedTerms = [
  "massa",
  "macarrao",
  "biscoito",
  "bolacha",
  "bolo",
  "molho",
  "pizza",
  "recheado",
  "congelado",
  "instantaneo",
  "salgadinho",
  "suco",
  "bebida",
  "barra",
  "cereal",
  "tempero",
  "conserva",
  "enlatado",
  "farinha",
];

export async function searchNutrition(query: string, brand?: string) {
  const normalizedQuery = normalizeFoodName(query);
  const normalizedBrand = normalizeFoodName(brand ?? "");
  const cacheKey = `${normalizedQuery}|${normalizedBrand}`;
  const cached = searchCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.results;
  }

  const queryWords = normalizedQuery.split(" ").filter(Boolean);
  const isNaturalSearch = !normalizedBrand && queryWords.length <= 3;
  const tacoRowsPromise = normalizedBrand
    ? Promise.resolve({ rows: [] as any[] })
    : pool.query(
        `SELECT id, name, calories, protein, fat, saturated_fat, source
         FROM taco_foods
         WHERE normalized_name = $1
            OR normalized_name LIKE $2
            OR normalized_name LIKE $3
         ORDER BY
           CASE
             WHEN normalized_name = $1 THEN 0
             WHEN normalized_name LIKE $2 THEN 1
             ELSE 2
           END,
           length(normalized_name)
         LIMIT 20`,
        [normalizedQuery, `${normalizedQuery} %`, `% ${normalizedQuery} %`],
      );
  const params = new URLSearchParams({
    search_terms: query,
    lc: "pt",
    fields: "code,product_name,brands,image_front_small_url,nutriments",
    page_size: "100",
    sort_by: "unique_scans_n",
    json: "1",
  });
  const response = await fetch(`${api}?${params.toString()}`, {
    headers: { "User-Agent": "ValorNutricional/1.0 (educational project)" },
  });
  if (!response.ok)
    throw new Error("Não foi possível consultar a base nutricional.");
  const data = (await response.json()) as {
    products?: (OpenFoodFactsProduct & { image_front_small_url?: string })[];
  };
  const products = (data.products ?? [])
    .filter((product) => product.product_name)
    .map((product) => {
      const n = product.nutriments ?? {};
      const name = product.product_name ?? query;
      const normalizedName = normalizeFoodName(name);
      const nameWords = normalizedName.split(" ");
      const exactPhrase = normalizedName === normalizedQuery;
      const startsWithQuery = normalizedName.startsWith(normalizedQuery);
      const containsAllWords = queryWords.every((word) =>
        nameWords.includes(word),
      );
      const hasProcessedTerm = processedTerms.some((term) =>
        nameWords.includes(term),
      );
      const brandMatches = normalizedBrand
        ? normalizeFoodName(product.brands ?? "").includes(normalizedBrand)
        : !product.brands;
      const relevance =
        (exactPhrase ? 100 : 0) +
        (startsWithQuery ? 35 : 0) +
        (containsAllWords ? 25 : 0) +
        (brandMatches ? 30 : 0) -
        (isNaturalSearch && hasProcessedTerm ? 45 : 0);
      return {
        id: product.code ?? crypto.randomUUID(),
        name,
        brand: product.brands ?? "",
        image: product.image_front_small_url ?? null,
        calories: nutrient(n, "energy-kcal_100g", "energy-kcal"),
        protein: nutrient(n, "proteins_100g", "proteins"),
        fat: nutrient(n, "fat_100g", "fat"),
        saturatedFat: nutrient(n, "saturated-fat_100g", "saturated-fat"),
        source: "Open Food Facts",
        relevance,
      };
    })
    .filter(
      (product) =>
        !normalizedBrand ||
        normalizeFoodName(product.brand).includes(normalizedBrand),
    )
    .sort((a, b) => b.relevance - a.relevance)
    .slice(0, 20);

  const tacoResults = (await tacoRowsPromise).rows.map(
    (food) =>
      ({
        id: `taco-${food.id}`,
        name: food.name,
        brand: "",
        image: null,
        calories: Number(food.calories),
        protein: Number(food.protein),
        fat: Number(food.fat),
        saturatedFat: Number(food.saturated_fat),
        source: food.source,
      }) satisfies NutritionProduct,
  );

  const results = [
    ...tacoResults,
    ...products.map(
      ({ relevance: _relevance, ...product }) =>
        product satisfies NutritionProduct,
    ),
  ];
  searchCache.set(cacheKey, { expiresAt: Date.now() + 5 * 60 * 1000, results });
  return results;
}
