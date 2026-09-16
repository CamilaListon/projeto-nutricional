import dotenv from "dotenv";
import path from "node:path";
import { Pool } from "pg";
import { tacoFoods } from "./tacoData";

dotenv.config({ path: path.resolve(__dirname, "../.env") });

const databaseUrl = process.env.DATABASE_URL;

export const pool = new Pool({
  connectionString:
    databaseUrl ?? "postgresql://invalid:invalid@localhost:1/invalid",
  ssl:
    process.env.DATABASE_SSL === "false"
      ? undefined
      : { rejectUnauthorized: false },
  max: Number(process.env.DATABASE_POOL_MAX ?? 5),
  connectionTimeoutMillis: Number(
    process.env.DATABASE_CONNECTION_TIMEOUT ?? 15000,
  ),
  idleTimeoutMillis: 10000,
});

export function normalizeFoodName(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export async function initializeDatabase() {
  if (!databaseUrl) {
    throw new Error("DATABASE_URL não foi configurada no ambiente do backend.");
  }

  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      name VARCHAR(120) NOT NULL,
      email VARCHAR(180) NOT NULL UNIQUE,
      password_hash VARCHAR(255) NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS recipes (
      id SERIAL PRIMARY KEY,
      name VARCHAR(160) NOT NULL,
      description TEXT,
      servings INTEGER NOT NULL DEFAULT 1 CHECK (servings > 0),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    ALTER TABLE recipes
      ADD COLUMN IF NOT EXISTS user_id INTEGER REFERENCES users(id) ON DELETE CASCADE;
    CREATE INDEX IF NOT EXISTS recipes_user_id_idx ON recipes (user_id);
    CREATE TABLE IF NOT EXISTS recipe_ingredients (
      id SERIAL PRIMARY KEY,
      recipe_id INTEGER NOT NULL REFERENCES recipes(id) ON DELETE CASCADE,
      name VARCHAR(180) NOT NULL,
      brand VARCHAR(180),
      quantity NUMERIC(10, 2) NOT NULL CHECK (quantity > 0),
      unit VARCHAR(20) NOT NULL DEFAULT 'g',
      calories NUMERIC(10, 2) NOT NULL DEFAULT 0,
      protein NUMERIC(10, 2) NOT NULL DEFAULT 0,
      fat NUMERIC(10, 2) NOT NULL DEFAULT 0,
      saturated_fat NUMERIC(10, 2) NOT NULL DEFAULT 0,
      source VARCHAR(40) NOT NULL DEFAULT 'Open Food Facts',
      source_id VARCHAR(120),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS taco_foods (
      id SERIAL PRIMARY KEY,
      name VARCHAR(220) NOT NULL,
      normalized_name VARCHAR(220) NOT NULL UNIQUE,
      calories NUMERIC(10, 2) NOT NULL DEFAULT 0,
      protein NUMERIC(10, 2) NOT NULL DEFAULT 0,
      fat NUMERIC(10, 2) NOT NULL DEFAULT 0,
      saturated_fat NUMERIC(10, 2) NOT NULL DEFAULT 0,
      source VARCHAR(40) NOT NULL DEFAULT 'TACO'
    );
    CREATE INDEX IF NOT EXISTS taco_foods_normalized_name_idx
      ON taco_foods (normalized_name);
  `);

  for (const food of tacoFoods) {
    await pool.query(
      `INSERT INTO taco_foods
        (name, normalized_name, calories, protein, fat, source)
       VALUES ($1, $2, $3, $4, $5, 'TACO')
       ON CONFLICT (normalized_name) DO UPDATE SET
         name = EXCLUDED.name,
         calories = EXCLUDED.calories,
         protein = EXCLUDED.protein,
         fat = EXCLUDED.fat`,
      [
        food.name,
        normalizeFoodName(food.name),
        food.calories,
        food.protein,
        food.fat,
      ],
    );
  }
}
