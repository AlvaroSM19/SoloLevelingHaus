const { PrismaClient } = require('@prisma/client');
const fs = require('fs');

const prisma = new PrismaClient();

async function exportUsers() {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        username: true,
        role: true,
        xpTotal: true,
        level: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'desc' }
    });

    console.log(`\n=== Total usuarios: ${users.length} ===\n`);
    
    // Mostrar en consola
    users.forEach((user, i) => {
      console.log(`${i + 1}. ${user.username} | ${user.email} | Nivel ${user.level} | ${user.role}`);
    });

    // Guardar en CSV
    const csvHeader = 'id,username,email,role,xpTotal,level,createdAt\n';
    const csvRows = users.map(u => 
      `${u.id},${u.username},${u.email},${u.role},${u.xpTotal},${u.level},${u.createdAt.toISOString()}`
    ).join('\n');
    
    fs.writeFileSync('users-export.csv', csvHeader + csvRows);
    console.log('\n✅ Archivo guardado: users-export.csv');

    // Guardar en JSON
    fs.writeFileSync('users-export.json', JSON.stringify(users, null, 2));
    console.log('✅ Archivo guardado: users-export.json');

  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

exportUsers();
