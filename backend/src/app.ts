import express from "express";
import { config } from "./config";
import { apiRouter } from "./routes";

export const app = express();

app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (origin && (origin === config.frontendUrl || config.frontendUrl === "*")) {
    res.setHeader("Access-Control-Allow-Origin", origin);
  }
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,PUT,DELETE,OPTIONS");

  if (req.method === "OPTIONS") {
    return res.sendStatus(204);
  }

  next();
});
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
