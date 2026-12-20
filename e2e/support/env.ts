import { existsSync } from "node:fs";

// Comptes de test et réglages locaux, hors dépôt (modèle : .env.e2e.dist).
// Lu ici et non dans la config : les tests tournent dans des processus
// (workers) qui rechargent ce module.
if (existsSync(".env.e2e")) process.loadEnvFile(".env.e2e");

export const PORT = Number(process.env.E2E_PORT ?? 4300);
export const BASE_URL = `http://localhost:${PORT}`;

export type Role = "member" | "moderator";

// Sessions enregistrées par auth.setup.ts, réutilisées par les tests.
export const STORAGE_STATE: Record<Role, string> = {
  member: "e2e/.auth/member.json",
  moderator: "e2e/.auth/moderator.json",
};

export interface Account {
  email: string;
  password: string;
}

const required = (name: string): string => {
  const value = process.env[name];
  if (!value) {
    throw new Error(
      `${name} manquante : copier .env.e2e.dist en .env.e2e et la remplir.`
    );
  }
  return value;
};

// Lu à l'usage : un test qui ne se connecte pas tourne sans comptes.
export const account = (role: Role): Account => {
  const prefix = `E2E_${role.toUpperCase()}`;
  return {
    email: required(`${prefix}_EMAIL`),
    password: required(`${prefix}_PASSWORD`),
  };
};
