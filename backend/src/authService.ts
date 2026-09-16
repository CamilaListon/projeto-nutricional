import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { pool } from "./db";
import { config } from "./config";

export type AuthUser = { id: number; name: string; email: string };

function tokenFor(user: AuthUser) {
  return jwt.sign(user, config.jwtSecret, { expiresIn: "7d" });
}

export async function registerUser(
  name: string,
  email: string,
  password: string,
) {
  const normalizedEmail = email.trim().toLowerCase();
  const existing = await pool.query("SELECT id FROM users WHERE email = $1", [
    normalizedEmail,
  ]);
  if (existing.rows[0]) throw new Error("Este e-mail já está cadastrado.");

  const passwordHash = await bcrypt.hash(password, 12);
  const result = await pool.query(
    "INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3) RETURNING id, name, email",
    [name.trim(), normalizedEmail, passwordHash],
  );
  const user = result.rows[0] as AuthUser;
  return { token: tokenFor(user), user };
}

export async function loginUser(email: string, password: string) {
  const result = await pool.query("SELECT * FROM users WHERE email = $1", [
    email.trim().toLowerCase(),
  ]);
  const record = result.rows[0];
  if (!record || !(await bcrypt.compare(password, record.password_hash))) {
    throw new Error("E-mail ou senha inválidos.");
  }
  const user: AuthUser = {
    id: record.id,
    name: record.name,
    email: record.email,
  };
  return { token: tokenFor(user), user };
}
