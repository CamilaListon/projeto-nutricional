export type IngredientInput = {
  name: string;
  brand?: string | null;
  quantity: number;
  unit: string;
  calories?: number;
  protein?: number;
  fat?: number;
  saturatedFat?: number;
  source?: string;
  sourceId?: string | null;
};

export type RecipeInput = {
  name: string;
  description?: string;
  servings: number;
  ingredients: IngredientInput[];
};
