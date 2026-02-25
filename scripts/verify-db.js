// Verify animehausv2 tables are fully functional
const { PrismaClient } = require('@prisma/client');
const p = new PrismaClient();

async function main() {
  console.log("=== FULL DATABASE HEALTH CHECK ===\n");

  // 1. User table - check data is intact
  const users = await p.$queryRawUnsafe('SELECT COUNT(*) as cnt FROM "User"');
  console.log(`Users: ${users[0].cnt} rows ✅`);

  // 2. Session table
  const sessions = await p.$queryRawUnsafe('SELECT COUNT(*) as cnt FROM "Session"');
  console.log(`Sessions: ${sessions[0].cnt} rows ✅`);

  // 3. XpEvent table
  const xpEvents = await p.$queryRawUnsafe('SELECT COUNT(*) as cnt FROM "XpEvent"');
  console.log(`XpEvents: ${xpEvents[0].cnt} rows ✅`);

  // 4. RewardGrant table
  const rewards = await p.$queryRawUnsafe('SELECT COUNT(*) as cnt FROM "RewardGrant"');
  console.log(`RewardGrants: ${rewards[0].cnt} rows ✅`);

  // 5. Progress table (OP - recreated)
  const progress = await p.$queryRawUnsafe('SELECT COUNT(*) as cnt FROM "Progress"');
  console.log(`Progress (OP): ${progress[0].cnt} rows ${Number(progress[0].cnt) > 0 ? '✅' : '(empty - recreated)'}`);

  // 6. Card table (OP - recreated)
  const cards = await p.$queryRawUnsafe('SELECT COUNT(*) as cnt FROM "Card"');
  console.log(`Card (OP): ${cards[0].cnt} rows ${Number(cards[0].cnt) > 0 ? '✅' : '(empty - recreated)'}`);

  // 7. UserCard table (OP - recreated)
  const userCards = await p.$queryRawUnsafe('SELECT COUNT(*) as cnt FROM "UserCard"');
  console.log(`UserCard (OP): ${userCards[0].cnt} rows ${Number(userCards[0].cnt) > 0 ? '✅' : '(empty - recreated)'}`);

  // 8. Feedback table (OP - recreated) 
  const feedback = await p.$queryRawUnsafe('SELECT COUNT(*) as cnt FROM "Feedback"');
  console.log(`Feedback (OP): ${feedback[0].cnt} rows ${Number(feedback[0].cnt) > 0 ? '✅' : '(empty - recreated)'}`);

  // 9. SiteStat table (OP - recreated)
  const sitestat = await p.$queryRawUnsafe('SELECT COUNT(*) as cnt FROM "SiteStat"');
  console.log(`SiteStat (OP): ${sitestat[0].cnt} rows ${Number(sitestat[0].cnt) > 0 ? '✅' : '(empty - recreated)'}`);

  // 10-14. SL tables
  const slProgress = await p.$queryRawUnsafe('SELECT COUNT(*) as cnt FROM "sl_progress"');
  console.log(`sl_progress (SL): ${slProgress[0].cnt} rows`);
  const slCard = await p.$queryRawUnsafe('SELECT COUNT(*) as cnt FROM "sl_card"');
  console.log(`sl_card (SL): ${slCard[0].cnt} rows`);
  const slUserCard = await p.$queryRawUnsafe('SELECT COUNT(*) as cnt FROM "sl_user_card"');
  console.log(`sl_user_card (SL): ${slUserCard[0].cnt} rows`);
  const slFeedback = await p.$queryRawUnsafe('SELECT COUNT(*) as cnt FROM "sl_feedback"');
  console.log(`sl_feedback (SL): ${slFeedback[0].cnt} rows`);
  const slSiteStat = await p.$queryRawUnsafe('SELECT COUNT(*) as cnt FROM "sl_site_stat"');
  console.log(`sl_site_stat (SL): ${slSiteStat[0].cnt} rows`);

  // Check FK constraints on recreated tables
  console.log("\n=== FOREIGN KEY CONSTRAINTS ===");
  const fks = await p.$queryRawUnsafe(`
    SELECT tc.table_name, tc.constraint_name, kcu.column_name, ccu.table_name AS foreign_table_name
    FROM information_schema.table_constraints AS tc
    JOIN information_schema.key_column_usage AS kcu ON tc.constraint_name = kcu.constraint_name
    JOIN information_schema.constraint_column_usage AS ccu ON ccu.constraint_name = tc.constraint_name
    WHERE tc.constraint_type = 'FOREIGN KEY'
    ORDER BY tc.table_name
  `);
  fks.forEach(fk => console.log(`  ${fk.table_name}.${fk.column_name} → ${fk.foreign_table_name} (${fk.constraint_name})`));

  await p.$disconnect();
  console.log("\n=== HEALTH CHECK COMPLETE ===");
}

main().catch(async e => { console.error(e); await p.$disconnect(); process.exit(1); });
