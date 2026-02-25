const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const stat = await prisma.siteStat.findUnique({ where: { id: 'main' } });
  console.log('📊 Visitas actuales:', stat ? stat.visits : 0);
  if (stat) {
    console.log('📅 Última actualización:', stat.updatedAt);
    console.log('👥 Para usuarios normales (x17):', stat.visits * 17);
  }
}

main().catch(console.error).finally(() => prisma.$disconnect());
