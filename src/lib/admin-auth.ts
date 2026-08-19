import { createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

export const ADMIN_SESSION_COOKIE = "salon_admin_session";
const passwordFilePath = path.join(process.cwd(), "data", "admin-password.json");
const resetTokenFilePath = path.join(process.cwd(), "data", "admin-reset-token.json");

type StoredPassword = { salt: string; hash: string };

function readStoredResetToken() {
  if (!existsSync(resetTokenFilePath)) return null;

  try {
    const parsed = JSON.parse(readFileSync(resetTokenFilePath, "utf8")) as { token?: unknown };
    return typeof parsed.token === "string" ? parsed.token : null;
  } catch {
    return null;
  }
}

function readStoredPassword(): StoredPassword | null {
  if (!existsSync(passwordFilePath)) return null;

  try {
    const parsed = JSON.parse(readFileSync(passwordFilePath, "utf8")) as Partial<StoredPassword>;
    if (typeof parsed.salt === "string" && typeof parsed.hash === "string") return parsed as StoredPassword;
  } catch {
    return null;
  }

  return null;
}

function hashPassword(password: string, salt: string) {
  return scryptSync(password, salt, 64).toString("hex");
}

export function getConfiguredAdminPassword() {
  return process.env.ADMIN_PASSWORD || process.env.ADMIN_SECRET || "";
}

export function isAdminPassword(password: string) {
  const stored = readStoredPassword();
  if (!stored) return Boolean(getConfiguredAdminPassword()) && password === getConfiguredAdminPassword();

  const actual = Buffer.from(hashPassword(password, stored.salt), "hex");
  const expected = Buffer.from(stored.hash, "hex");
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

export function changeAdminPassword(currentPassword: string, nextPassword: string) {
  if (!isAdminPassword(currentPassword)) return false;

  const salt = randomBytes(16).toString("hex");
  writeFileSync(
    passwordFilePath,
    JSON.stringify({ salt, hash: hashPassword(nextPassword, salt) }, null, 2),
    "utf8",
  );
  return true;
}

export function resetAdminPassword(resetToken: string, nextPassword: string) {
  const configuredToken = readStoredResetToken() || process.env.ADMIN_RESET_TOKEN || "";
  const actual = Buffer.from(resetToken);
  const expected = Buffer.from(configuredToken);
  if (!configuredToken || actual.length !== expected.length || !timingSafeEqual(actual, expected)) return false;

  const salt = randomBytes(16).toString("hex");
  writeFileSync(
    passwordFilePath,
    JSON.stringify({ salt, hash: hashPassword(nextPassword, salt) }, null, 2),
    "utf8",
  );
  return true;
}

export function generateAdminResetToken() {
  const token = randomBytes(32).toString("hex");
  writeFileSync(resetTokenFilePath, JSON.stringify({ token }, null, 2), "utf8");
  return token;
}

function getTokenSecret() {
  const stored = readStoredPassword();
  return stored ? `${stored.salt}:${stored.hash}` : getConfiguredAdminPassword();
}

export function signAdminToken() {
  const value = "admin";
  const signature = createHmac("sha256", getTokenSecret())
    .update(value)
    .digest("hex");
  return `${Buffer.from(value).toString("base64url")}.${signature}`;
}

export function verifyAdminToken(token: string | undefined | null) {
  if (!token) return false;

  const [payload, expectedSignature] = token.split(".");
  if (!payload || !expectedSignature) return false;

  try {
    const decoded = Buffer.from(payload, "base64url").toString("utf8");
    const actualSignature = createHmac("sha256", getTokenSecret())
      .update(decoded)
      .digest("hex");
    return decoded === "admin" && actualSignature === expectedSignature;
  } catch {
    return false;
  }
}

function getCookieValue(cookieHeader: string | undefined, name: string) {
  if (!cookieHeader) return undefined;

  const cookie = cookieHeader
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${name}=`));

  if (!cookie) return undefined;
  return decodeURIComponent(cookie.slice(name.length + 1));
}

export function isRequestAuthorized(request: Request | { headers: Record<string, string | string[] | undefined> }) {
  if (!getConfiguredAdminPassword() && !readStoredPassword()) return false;

  const headers = request.headers;

  if (headers instanceof Headers) {
    const cookieValue = getCookieValue(headers.get("cookie") || undefined, ADMIN_SESSION_COOKIE);
    if (verifyAdminToken(cookieValue)) return true;

    const provided = headers.get("x-admin-secret");
    return provided !== null && isAdminPassword(provided);
  }

  const cookieHeader = typeof headers.cookie === "string"
    ? headers.cookie
    : Array.isArray(headers.cookie)
      ? headers.cookie[0]
      : undefined;

  const cookieValue = getCookieValue(cookieHeader, ADMIN_SESSION_COOKIE);
  if (verifyAdminToken(cookieValue)) return true;

  const provided = typeof headers["x-admin-secret"] === "string"
    ? headers["x-admin-secret"]
    : Array.isArray(headers["x-admin-secret"])
      ? headers["x-admin-secret"][0]
      : undefined;

  return provided !== undefined && isAdminPassword(provided);
}
