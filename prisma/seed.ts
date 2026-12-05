import "dotenv/config";
import bcrypt from "bcryptjs";
import { db } from "../lib/db";
import { seedBlogs } from "./seed-blogs";

async function seedAdmin() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;

  if (!email && !password) return;
  if (!email || !password || password.length < 12 || Buffer.byteLength(password) > 72) {
    throw new Error("Set ADMIN_EMAIL and an ADMIN_PASSWORD of at least 12 characters and at most 72 bytes.");
  }

  const existing = await db.user.findUnique({ where: { email } });
  if (existing) {
    if (existing.role !== "ADMIN") throw new Error("ADMIN_EMAIL belongs to a non-admin user.");
    return;
  }

  await db.user.upsert({
    where: { email },
    update: {},
    create: {
      email,
      name: "Admin",
      role: "ADMIN",
      passwordHash: await bcrypt.hash(password, 12),
      emailVerified: new Date(),
    },
  });
  console.log("Created the configured admin account.");
}

async function main() {
  await seedAdmin();
  await seedBlogs(process.argv.includes("--replace-suraksha-blogs"));
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
