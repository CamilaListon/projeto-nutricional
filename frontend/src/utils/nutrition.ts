import { Ingredient, Recipe } from "../api";

export const round = (value: number) => Math.round(value * 10) / 10;

export const gramsFor = (item: Ingredient) =>
  item.quantity * ({ g: 1, ml: 1, colher: 13.5, un: 10 }[item.unit] ?? 1);

export function totals(recipe: Recipe) {
  return recipe.ingredients.reduce(
    (sum, item) => ({
      calories: sum.calories + (item.calories * gramsFor(item)) / 100,
      protein: sum.protein + (item.protein * gramsFor(item)) / 100,
      fat: sum.fat + (item.fat * gramsFor(item)) / 100,
      saturatedFat:
        sum.saturatedFat + (item.saturatedFat * gramsFor(item)) / 100,
    }),
    { calories: 0, protein: 0, fat: 0, saturatedFat: 0 },
  );
}
