import cors from "cors";
import express from "express";
import { config } from "./config";
import { apiRouter } from "./routes";

export const app = express();

app.use(cors({ origin: config.frontendUrl }));
app.use(express.json());
app.use("/api", apiRouter);

app.use(
  (
    error: Error,
    _req: express.Request,
    res: express.Response,
    _next: express.NextFunction,
  ) => {
    console.error(error);
    res
      .status(500)
      .json({ message: error.message || "Erro interno do servidor." });
  },
);
