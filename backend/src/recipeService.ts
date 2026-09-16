import { pool } from "./db";
import { RecipeInput } from "./types";

export function normalizeRecipe(row: any, ingredients: any[]) {
  return {
    id: row.id,
    name: row.name,
    description: row.description ?? "",
    servings: row.servings,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    ingredients: ingredients.map((item) => ({
      id: item.id,
      name: item.name,
      brand: item.brand ?? "",
      quantity: Number(item.quantity),
      unit: item.unit,
      calories: Number(item.calories),
      protein: Number(item.protein),
      fat: Number(item.fat),
      saturatedFat: Number(item.saturated_fat),
      source: item.source,
      sourceId: item.source_id,
    })),
  };
}

export async function getRecipe(id: number, userId: number) {
  const recipe = await pool.query(
    "SELECT * FROM recipes WHERE id = $1 AND user_id = $2",
    [id, userId],
  );
  if (!recipe.rows[0]) return null;
  const ingredients = await pool.query(
    "SELECT * FROM recipe_ingredients WHERE recipe_id = $1 ORDER BY id",
    [id],
  );
  return normalizeRecipe(recipe.rows[0], ingredients.rows);
}

async function insertIngredients(
  client: any,
  recipeId: number,
  ingredients: RecipeInput["ingredients"],
) {
  for (const item of ingredients) {
    await client.query(
      `INSERT INTO recipe_ingredients
      (recipe_id, name, brand, quantity, unit, calories, protein, fat, saturated_fat, source, source_id)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)`,
      [
        recipeId,
        item.name,
        item.brand ?? null,
        item.quantity,
        item.unit,
        item.calories ?? 0,
        item.protein ?? 0,
        item.fat ?? 0,
        item.saturatedFat ?? 0,
        item.source ?? "Open Food Facts",
        item.sourceId ?? null,
      ],
    );
  }
}

export async function createRecipe(input: RecipeInput, userId: number) {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const recipe = await client.query(
      "INSERT INTO recipes (name, description, servings, user_id) VALUES ($1, $2, $3, $4) RETURNING id",
      [input.name.trim(), input.description ?? "", input.servings, userId],
    );
    await insertIngredients(client, recipe.rows[0].id, input.ingredients);
    await client.query("COMMIT");
    return getRecipe(recipe.rows[0].id, userId);
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

export async function updateRecipe(
  id: number,
  input: RecipeInput,
  userId: number,
) {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const updated = await client.query(
      "UPDATE recipes SET name=$1, description=$2, servings=$3, updated_at=NOW() WHERE id=$4 AND user_id=$5 RETURNING id",
      [input.name.trim(), input.description ?? "", input.servings, id, userId],
    );
    if (!updated.rows[0]) {
      await client.query("ROLLBACK");
      return null;
    }
    await client.query("DELETE FROM recipe_ingredients WHERE recipe_id=$1", [
      id,
    ]);
    await insertIngredients(client, id, input.ingredients);
    await client.query("COMMIT");
    return getRecipe(id, userId);
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}
