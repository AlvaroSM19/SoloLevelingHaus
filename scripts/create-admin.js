const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const prisma = new PrismaClient();

async function main() {
  // Borrar admin si existe
  await prisma.user.deleteMany({ where: { username: 'admin' } }).catch(() => {});
  
  // Crear nuevo admin
  const hash = bcrypt.hashSync('Admin123!', 10);
  const user = await prisma.user.create({
    data: {
      email: 'admin@onepiecehaus.com',
      username: 'admin',
      password: hash,
      role: 'admin',
      xpTotal: 0,
      level: 1,
    }
  });
  console.log('Admin creado:', user.id, user.username, user.role);
}

main().catch(console.error).finally(() => prisma.$disconnect());
