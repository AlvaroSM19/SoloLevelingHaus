// Recreate the original animehausv2 tables that were dropped
// Based exactly on c:\Users\papua\animehausv2\prisma\schema.prisma

const { PrismaClient } = require('@prisma/client');
const p = new PrismaClient();

async function main() {
  console.log("=== Recreating missing animehausv2 tables ===\n");

  // 1. Progress table
  console.log("Creating Progress table...");
  await p.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS "Progress" (
      "id" TEXT NOT NULL,
      "userId" TEXT NOT NULL,
      "data" TEXT NOT NULL,
      "updatedAt" TIMESTAMP(3) NOT NULL,
      "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT "Progress_pkey" PRIMARY KEY ("id"),
      CONSTRAINT "Progress_userId_key" UNIQUE ("userId"),
      CONSTRAINT "Progress_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE
    );
  `);
  console.log("  Progress ✅");

  // 2. Card table
  console.log("Creating Card table...");
  await p.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS "Card" (
      "id" TEXT NOT NULL,
      "title" TEXT NOT NULL,
      "subtitle" TEXT,
      "description" TEXT NOT NULL,
      "imageUrl" TEXT NOT NULL,
      "rarity" TEXT NOT NULL,
      "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "updatedAt" TIMESTAMP(3) NOT NULL,
      CONSTRAINT "Card_pkey" PRIMARY KEY ("id")
    );
  `);
  console.log("  Card ✅");

  // 3. UserCard table
  console.log("Creating UserCard table...");
  await p.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS "UserCard" (
      "id" TEXT NOT NULL,
      "userId" TEXT NOT NULL,
      "cardId" TEXT NOT NULL,
      "awardedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "source" TEXT NOT NULL,
      "meta" JSONB,
      CONSTRAINT "UserCard_pkey" PRIMARY KEY ("id"),
      CONSTRAINT "UserCard_userId_cardId_key" UNIQUE ("userId", "cardId"),
      CONSTRAINT "UserCard_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
      CONSTRAINT "UserCard_cardId_fkey" FOREIGN KEY ("cardId") REFERENCES "Card"("id") ON DELETE RESTRICT ON UPDATE CASCADE
    );
  `);
  console.log("  UserCard ✅");

  // 4. Feedback table
  console.log("Creating Feedback table...");
  await p.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS "Feedback" (
      "id" TEXT NOT NULL,
      "content" TEXT NOT NULL,
      "email" TEXT,
      "username" TEXT,
      "category" TEXT NOT NULL DEFAULT 'suggestion',
      "status" TEXT NOT NULL DEFAULT 'pending',
      "ipHash" TEXT,
      "userAgent" TEXT,
      "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "updatedAt" TIMESTAMP(3) NOT NULL,
      CONSTRAINT "Feedback_pkey" PRIMARY KEY ("id")
    );
  `);
  // Create index for Feedback
  await p.$executeRawUnsafe(`
    CREATE INDEX IF NOT EXISTS "Feedback_status_createdAt_idx" ON "Feedback"("status", "createdAt");
  `);
  console.log("  Feedback ✅");

  // 5. SiteStat table
  console.log("Creating SiteStat table...");
  await p.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS "SiteStat" (
      "id" TEXT NOT NULL DEFAULT 'main',
      "visits" INTEGER NOT NULL DEFAULT 0,
      "displayVisits" INTEGER NOT NULL DEFAULT 0,
      "updatedAt" TIMESTAMP(3) NOT NULL,
      CONSTRAINT "SiteStat_pkey" PRIMARY KEY ("id")
    );
  `);
  console.log("  SiteStat ✅");

  // Verify all tables now exist
  console.log("\n=== Verifying all tables ===");
  const tables = await p.$queryRawUnsafe("SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' ORDER BY table_name");
  tables.forEach(t => console.log("  " + t.table_name));
  console.log("Total:", tables.length, "tables");

  // Check OP tables specifically
  const opTables = ['Progress', 'Card', 'UserCard', 'Feedback', 'SiteStat'];
  console.log("\n=== OP Tables Status ===");
  for (const name of opTables) {
    const found = tables.some(t => t.table_name === name);
    console.log(`  ${name}: ${found ? 'EXISTS ✅' : 'STILL MISSING ❌'}`);
  }

  await p.$disconnect();
  console.log("\nDone! All tables recreated successfully.");
}

main().catch(async e => { console.error(e); await p.$disconnect(); process.exit(1); });
