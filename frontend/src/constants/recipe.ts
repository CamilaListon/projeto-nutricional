import { Ingredient, Recipe } from "../api";

export const blankRecipe: Recipe = {
  name: "",
  description: "",
  servings: 4,
  ingredients: [],
};

export const blankIngredient: Ingredient = {
  name: "",
  brand: "",
  quantity: 100,
  unit: "g",
  calories: 0,
  protein: 0,
  fat: 0,
  saturatedFat: 0,
  source: "Manual",
};
