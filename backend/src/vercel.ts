import type { Request, Response } from "express";
import { app } from "./app";
import { initializeDatabase } from "./db";

const databaseReady = initializeDatabase();

export default async function handler(req: Request, res: Response) {
  await databaseReady;
  return app(req, res);
}
