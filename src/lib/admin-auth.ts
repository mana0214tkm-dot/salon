import { createHmac } from "node:crypto";

export const ADMIN_SESSION_COOKIE = "salon_admin_session";

export function getConfiguredAdminPassword() {
  return process.env.ADMIN_PASSWORD || process.env.ADMIN_SECRET || "";
}

export function signAdminToken() {
  const value = "admin";
  const signature = createHmac("sha256", getConfiguredAdminPassword())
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
    const actualSignature = createHmac("sha256", getConfiguredAdminPassword())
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
  const configuredPassword = getConfiguredAdminPassword();
  if (!configuredPassword) return false;

  const headers = request.headers;

  if (headers instanceof Headers) {
    const cookieValue = getCookieValue(headers.get("cookie") || undefined, ADMIN_SESSION_COOKIE);
    if (verifyAdminToken(cookieValue)) return true;

    const provided = headers.get("x-admin-secret");
    return provided === configuredPassword;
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

  return provided === configuredPassword;
}
