// JWT de test, non signé : le front ne fait que le décoder.
const base64Url = (value: object) =>
  btoa(JSON.stringify(value))
    .replace(/=+$/, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");

interface MakeJwtOptions {
  sub?: string;
  roles?: string[];
  // Secondes avant expiration ; négatif pour un jeton déjà expiré.
  expiresIn?: number;
}

export const makeJwt = ({
  sub = "11111111-1111-1111-1111-111111111111",
  roles = ["ROLE_USER"],
  expiresIn = 3600,
}: MakeJwtOptions = {}) =>
  [
    base64Url({ alg: "RS256", typ: "JWT" }),
    base64Url({ sub, roles, exp: Math.floor(Date.now() / 1000) + expiresIn }),
    "signature",
  ].join(".");
