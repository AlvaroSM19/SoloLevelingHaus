const { Client } = require('pg');

async function main() {
  const c = new Client({
    connectionString: 'postgresql://postgres:7cb9ufdcgt4jsfz9@72.62.237.156:5432/postgres'
  });
  
  await c.connect();
  
  // List all tables
  const tables = await c.query(`
    SELECT table_name 
    FROM information_schema.tables 
    WHERE table_schema = 'public' 
    ORDER BY table_name
  `);
  
  console.log('=== ALL TABLES IN DATABASE ===');
  tables.rows.forEach(row => console.log('  -', row.table_name));
  console.log('Total:', tables.rows.length);
  
  // Get row counts for each table
  console.log('\n=== ROW COUNTS ===');
  for (const row of tables.rows) {
    const count = await c.query(`SELECT COUNT(*) as cnt FROM "${row.table_name}"`);
    console.log(`  ${row.table_name}: ${count.rows[0].cnt} rows`);
  }
  
  // Check migration history to see what was there before
  console.log('\n=== MIGRATION HISTORY ===');
  try {
    const migrations = await c.query(`
      SELECT migration_name, finished_at 
      FROM _prisma_migrations 
      ORDER BY finished_at
    `);
    migrations.rows.forEach(row => {
      console.log(`  ${row.finished_at} - ${row.migration_name}`);
    });
  } catch(e) {
    console.log('  No migration table found');
  }
  
  await c.end();
}

main().catch(console.error);
