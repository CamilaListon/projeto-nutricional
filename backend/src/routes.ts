import { Router } from "express";
import { pool } from "./db";
import { searchNutrition } from "./nutrition";
import { createRecipe, getRecipe, updateRecipe } from "./recipeService";
import { RecipeInput } from "./types";
import { loginUser, registerUser } from "./authService";
import { requireAuth } from "./authMiddleware";

export const apiRouter = Router();

apiRouter.get("/health", async (_req, res, next) => {
  try {
    await pool.query("SELECT 1");
    res.json({ ok: true, database: "connected" });
  } catch (error) {
    next(error);
  }
});

apiRouter.post("/auth/register", async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    if (!name?.trim() || !email?.trim() || !password || password.length < 6) {
      return res.status(400).json({
        message:
          "Informe nome, e-mail e uma senha com pelo menos 6 caracteres.",
      });
    }
    res.status(201).json(await registerUser(name, email, password));
  } catch (error) {
    next(error);
  }
});

apiRouter.post("/auth/login", async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email?.trim() || !password) {
      return res.status(400).json({ message: "Informe e-mail e senha." });
    }
    res.json(await loginUser(email, password));
  } catch (error) {
    next(error);
  }
});

apiRouter.get("/nutrition/search", async (req, res, next) => {
  try {
    const query = String(req.query.q ?? "").trim();
    if (query.length < 2) {
      return res
        .status(400)
        .json({ message: "Informe ao menos 2 caracteres." });
    }
    res.json(
      await searchNutrition(query, String(req.query.brand ?? "").trim()),
    );
  } catch (error) {
    next(error);
  }
});

apiRouter.get("/recipes", requireAuth, async (_req, res, next) => {
  try {
    const recipes = await pool.query(
      "SELECT * FROM recipes WHERE user_id = $1 ORDER BY updated_at DESC",
      [_req.user!.id],
    );
    res.json(
      await Promise.all(
        recipes.rows.map((row) => getRecipe(row.id, _req.user!.id)),
      ),
    );
  } catch (error) {
    next(error);
  }
});

apiRouter.get("/recipes/:id", requireAuth, async (req, res, next) => {
  try {
    const recipe = await getRecipe(Number(req.params.id), req.user!.id);
    if (!recipe) {
      return res.status(404).json({ message: "Receita não encontrada." });
    }
    res.json(recipe);
  } catch (error) {
    next(error);
  }
});

apiRouter.post("/recipes", requireAuth, async (req, res, next) => {
  try {
    const input = req.body as RecipeInput;
    if (!input.name?.trim() || !input.servings || !input.ingredients?.length) {
      return res
        .status(400)
        .json({ message: "Nome, porções e ingredientes são obrigatórios." });
    }
    res.status(201).json(await createRecipe(input, req.user!.id));
  } catch (error) {
    next(error);
  }
});

apiRouter.put("/recipes/:id", requireAuth, async (req, res, next) => {
  try {
    const recipe = await updateRecipe(
      Number(req.params.id),
      req.body as RecipeInput,
      req.user!.id,
    );
    if (!recipe) {
      return res.status(404).json({ message: "Receita não encontrada." });
    }
    res.json(recipe);
  } catch (error) {
    next(error);
  }
});

apiRouter.delete("/recipes/:id", requireAuth, async (req, res, next) => {
  try {
    const result = await pool.query(
      "DELETE FROM recipes WHERE id=$1 AND user_id=$2",
      [req.params.id, req.user!.id],
    );
    if (!result.rowCount) {
      return res.status(404).json({ message: "Receita não encontrada." });
    }
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});
