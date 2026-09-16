export type Ingredient = {
  id?: number;
  name: string;
  brand: string;
  quantity: number;
  unit: string;
  calories: number;
  protein: number;
  fat: number;
  saturatedFat: number;
  source: string;
  sourceId?: string | null;
};

export type Recipe = {
  id?: number;
  name: string;
  description: string;
  servings: number;
  ingredients: Ingredient[];
};

const base = `${import.meta.env.VITE_API_URL ?? "/api"}`.replace(/\/$/, "");
async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const token = localStorage.getItem("nutrireceita_token");
  const headers = new Headers(options?.headers);
  headers.set("Content-Type", "application/json");

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(`${base}${path}`, {
    ...options,
    headers,
  });
  console.info("[API] Resposta recebida", {
    method: options?.method ?? "GET",
    path,
    status: response.status,
    contentType: response.headers.get("content-type"),
  });
  if (!response.ok) {
    const responseText = await response.text();
    console.error("[API] Requisição falhou", {
      method: options?.method ?? "GET",
      path,
      status: response.status,
      response: responseText,
    });
    let message = "Não foi possível concluir a operação.";

    try {
      const payload = JSON.parse(responseText) as { message?: string };
      message = payload.message || message;
    } catch {
      if (responseText.trim()) message = responseText.trim();
    }

    throw new Error(message);
  }
  return response.status === 204 ? (undefined as T) : response.json();
}

export const api = {
  register: (data: { name: string; email: string; password: string }) =>
    request<AuthResponse>("/auth/register", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  login: (data: { email: string; password: string }) =>
    request<AuthResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  recipes: () => request<Recipe[]>("/recipes"),
  saveRecipe: (recipe: Recipe) =>
    request<Recipe>(recipe.id ? `/recipes/${recipe.id}` : "/recipes", {
      method: recipe.id ? "PUT" : "POST",
      body: JSON.stringify(recipe),
    }),
  deleteRecipe: (id: number) =>
    request<void>(`/recipes/${id}`, { method: "DELETE" }),
  search: (query: string, brand: string, signal?: AbortSignal) =>
    request<Ingredient[]>(
      `/nutrition/search?q=${encodeURIComponent(query)}&brand=${encodeURIComponent(brand)}`,
      { signal },
    ),
};

export type AuthResponse = {
  token: string;
  user: { id: number; name: string; email: string };
};
