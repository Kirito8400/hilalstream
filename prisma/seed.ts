import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding database...");

  // Create default admin user
  const password = process.env.ADMIN_PASSWORD ?? "admin123";
  const passwordHash = await bcrypt.hash(password, 10);

  const admin = await prisma.adminUser.upsert({
    where: { username: "admin" },
    create: { username: "admin", passwordHash },
    update: { passwordHash },
  });

  console.log(
    `✅ Admin user created: ${admin.username} (password: ${password})`,
  );
  console.log("\n🎬 Database seeded successfully!");
  console.log("   → Login at /admin/login");
}

main()
  .catch((e) => {
    console.error("❌ Seed error:", e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
