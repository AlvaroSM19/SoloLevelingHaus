const { PrismaClient } = require('@prisma/client');
const p = new PrismaClient();

async function main() {
  const tables = await p.$queryRawUnsafe("SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' ORDER BY table_name");
  console.log("=== ALL TABLES IN DATABASE ===");
  tables.forEach(t => console.log("  " + t.table_name));
  console.log("=== TOTAL:", tables.length, "tables ===");
  
  // Check specific OP tables that should still exist
  const opTables = ['progress', 'card', 'user_card', 'feedback', 'site_stat'];
  console.log("\n=== CHECKING ORIGINAL OP TABLES ===");
  for (const name of opTables) {
    const found = tables.some(t => t.table_name === name);
    console.log(`  ${name}: ${found ? 'EXISTS ✅' : 'MISSING ❌'}`);
  }
  
  // Check shared tables
  const sharedTables = ['User', 'Session', 'XpEvent', 'RewardGrant'];
  console.log("\n=== CHECKING SHARED TABLES ===");
  for (const name of sharedTables) {
    const found = tables.some(t => t.table_name === name);
    console.log(`  ${name}: ${found ? 'EXISTS ✅' : 'MISSING ❌'}`);
  }
  
  // Check new SL tables
  const slTables = ['sl_progress', 'sl_card', 'sl_user_card', 'sl_feedback', 'sl_site_stat'];
  console.log("\n=== CHECKING NEW SL TABLES ===");
  for (const name of slTables) {
    const found = tables.some(t => t.table_name === name);
    console.log(`  ${name}: ${found ? 'EXISTS ✅' : 'MISSING ❌'}`);
  }
  
  // Count rows in User table
  const userCount = await p.$queryRawUnsafe("SELECT COUNT(*) as cnt FROM \"User\"");
  console.log("\n=== USER TABLE ROW COUNT ===");
  console.log("  Users:", userCount[0].cnt.toString());
  
  await p.$disconnect();
}

main().catch(e => { console.error(e); process.exit(1); });
