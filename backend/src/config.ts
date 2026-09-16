import dotenv from "dotenv";
import path from "node:path";

dotenv.config({ path: path.resolve(__dirname, "../.env") });

export const config = {
  port: Number(process.env.PORT ?? 3333),
  frontendUrl: process.env.FRONTEND_URL ?? "http://localhost:5173",
  databaseUrl: process.env.DATABASE_URL,
  jwtSecret: process.env.JWT_SECRET ?? "nutrireceita-development-secret",
};

if (!config.databaseUrl) {
  throw new Error(
    "DATABASE_URL não foi configurada. Crie backend/.env usando backend/.env.example.",
  );
}
