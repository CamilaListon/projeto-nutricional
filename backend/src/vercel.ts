import type { Request, Response } from "express";
import { app } from "./app";
import { initializeDatabase } from "./db";

let databaseReady: Promise<void> | undefined;

function ensureDatabase() {
  databaseReady ??= initializeDatabase();
  return databaseReady;
}

export default async function handler(req: Request, res: Response) {
  try {
    await ensureDatabase();
    return app(req, res);
  } catch (error) {
    console.error("Falha ao inicializar o backend na Vercel:", error);
    return res.status(500).json({
      message:
        error instanceof Error
          ? error.message
          : "Não foi possível conectar ao banco de dados.",
    });
  }
}
