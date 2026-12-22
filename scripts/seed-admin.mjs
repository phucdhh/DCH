// Seed tài khoản quản trị đầu tiên.
// Cách chạy: ADMIN_EMAIL=... ADMIN_PASSWORD=*** node scripts/seed-admin.mjs
// (định dạng hash khớp src/lib/password.ts — script .mjs nên không import TS)
import { randomBytes, scryptSync } from "node:crypto";
import { PrismaClient } from "@prisma/client";

const email = (process.env.ADMIN_EMAIL ?? "admin@dch.pedu.vn").toLowerCase();
const password = process.env.ADMIN_PASSWORD;
if (!password || password.length < 12) {
  console.error("Cần ADMIN_PASSWORD (≥ 12 ký tự) trong môi trường.");
  process.exit(1);
}

const salt = randomBytes(16).toString("hex");
const hash = scryptSync(password, salt, 64).toString("hex");
const passwordHash = `scrypt:${salt}:${hash}`;

const prisma = new PrismaClient();
const user = await prisma.user.upsert({
  where: { email },
  update: { passwordHash, role: "admin" },
  create: { email, passwordHash, role: "admin", displayName: "Quản trị DCH" },
});
console.log(`Đã seed admin: ${user.email} (id=${user.id})`);
await prisma.$disconnect();
