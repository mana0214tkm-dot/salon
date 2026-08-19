import { randomBytes } from "node:crypto";
import { existsSync, readFileSync, unlinkSync, writeFileSync } from "node:fs";
import path from "node:path";

const envPath = path.join(process.cwd(), ".env.local");
const storedTokenPath = path.join(process.cwd(), "data", "admin-reset-token.json");
const token = randomBytes(32).toString("hex");
const current = existsSync(envPath) ? readFileSync(envPath, "utf8") : "";
const line = `ADMIN_RESET_TOKEN=${token}`;
const updated = /^ADMIN_RESET_TOKEN=.*$/m.test(current)
  ? current.replace(/^ADMIN_RESET_TOKEN=.*$/m, line)
  : `${current}${current.endsWith("\n") || !current ? "" : "\n"}${line}\n`;

writeFileSync(envPath, updated, "utf8");
if (existsSync(storedTokenPath)) unlinkSync(storedTokenPath);
console.log("ADMIN_RESET_TOKENを生成して.env.localに保存しました。");
console.log(`リセットトークン: ${token}`);
console.log("開発サーバーを再起動してください。");
