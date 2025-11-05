const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function testDatabase() {
  console.log('🧪 Iniciando pruebas de base de datos...\n');

  try {
    // 1. Probar conexión
    console.log('1. Probando conexión a la base de datos...');
    await prisma.$connect();
    console.log('✅ Conexión exitosa\n');

    // 2. Probar secuencias de IDs
    console.log('2. Probando secuencias de IDs alfanuméricos...');
    const sequences = await prisma.userIdSequence.findMany();
    console.log(`✅ Encontradas ${sequences.length} secuencias:`);
    sequences.forEach(seq => {
      console.log(`   - ${seq.rolePrefix}: ${seq.lastNumber}`);
    });
    console.log('');

    // 3. Probar usuarios
    console.log('3. Probando usuarios...');
    const users = await prisma.user.findMany({
      include: {
        profile: true,
        advisor: true
      }
    });
    console.log(`✅ Encontrados ${users.length} usuarios:`);
    users.forEach(user => {
      console.log(`   - ${user.customId}: ${user.name} (${user.role})`);
    });
    console.log('');

    // 4. Probar membresías
    console.log('4. Probando membresías...');
    const memberships = await prisma.membership.findMany();
    console.log(`✅ Encontradas ${memberships.length} membresías:`);
    memberships.forEach(membership => {
      console.log(`   - ${membership.name}: $${membership.price.toLocaleString()}`);
    });
    console.log('');

    // 5. Probar cotizaciones
    console.log('5. Probando cotizaciones...');
    const quotations = await prisma.quotation.findMany({
      include: {
        user: {
          select: {
            name: true,
            customId: true
          }
        },
        quotationItems: {
          include: {
            product: true
          }
        }
      }
    });
    console.log(`✅ Encontradas ${quotations.length} cotizaciones:`);
    quotations.forEach(quotation => {
      console.log(`   - ${quotation.consecutiveNumber}: ${quotation.clientName} - $${quotation.finalTotal.toLocaleString()}`);
    });
    console.log('');

    // 6. Probar códigos de descuento
    console.log('6. Probando códigos de descuento...');
    const discountCodes = await prisma.discountCode.findMany();
    console.log(`✅ Encontrados ${discountCodes.length} códigos de descuento:`);
    discountCodes.forEach(code => {
      console.log(`   - ${code.code}: ${code.discountType} ${code.discountValue}%`);
    });
    console.log('');

    // 7. Probar Cuentas por Cobrar
    console.log('7. Probando Cuentas por Cobrar...');
    const cxCs = await prisma.accountReceivable.findMany({
      include: {
        user: {
          select: {
            name: true,
            customId: true
          }
        },
        membership: true
      }
    });
    console.log(`✅ Encontradas ${cxCs.length} Cuentas por Cobrar:`);
    cxCs.forEach(cxC => {
      console.log(`   - ${cxC.consecutiveNumber}: ${cxC.user.name} - $${cxC.amount.toLocaleString()}`);
    });
    console.log('');

    // 8. Probar asesores
    console.log('8. Probando asesores...');
    const advisors = await prisma.advisor.findMany({
      include: {
        user: {
          select: {
            name: true,
            customId: true
          }
        }
      }
    });
    console.log(`✅ Encontrados ${advisors.length} asesores:`);
    advisors.forEach(advisor => {
      console.log(`   - ${advisor.customId}: ${advisor.user.name} (${advisor.advisorType})`);
    });
    console.log('');

    // 9. Probar proyectos
    console.log('9. Probando proyectos...');
    const projects = await prisma.project.findMany({
      include: {
        user: {
          select: {
            name: true,
            customId: true
          }
        }
      }
    });
    console.log(`✅ Encontrados ${projects.length} proyectos:`);
    projects.forEach(project => {
      console.log(`   - ${project.name}: ${project.user.name} (${project.status})`);
    });
    console.log('');

    // 10. Probar notificaciones
    console.log('10. Probando notificaciones...');
    const notifications = await prisma.notification.findMany();
    console.log(`✅ Encontradas ${notifications.length} notificaciones:`);
    notifications.forEach(notification => {
      console.log(`   - ${notification.type}: ${notification.title}`);
    });
    console.log('');

    // 11. Probar logs de auditoría
    console.log('11. Probando logs de auditoría...');
    const auditLogs = await prisma.auditLog.findMany({
      take: 5,
      orderBy: { timestamp: 'desc' }
    });
    console.log(`✅ Encontrados ${auditLogs.length} logs de auditoría (últimos 5):`);
    auditLogs.forEach(log => {
      console.log(`   - ${log.action} ${log.entityType}: ${log.timestamp.toISOString()}`);
    });
    console.log('');

    // 12. Probar relaciones complejas
    console.log('12. Probando relaciones complejas...');
    
    // Usuario con historial de membresías
    const userWithMemberships = await prisma.user.findFirst({
      include: {
        membershipHistory: {
          include: {
            membership: true
          }
        }
      }
    });
    
    if (userWithMemberships) {
      console.log(`✅ Usuario ${userWithMemberships.customId} tiene ${userWithMemberships.membershipHistory.length} historiales de membresía`);
    }

    // Cotización con items y productos
    const quotationWithItems = await prisma.quotation.findFirst({
      include: {
        quotationItems: {
          include: {
            product: true
          }
        }
      }
    });
    
    if (quotationWithItems) {
      console.log(`✅ Cotización ${quotationWithItems.consecutiveNumber} tiene ${quotationWithItems.quotationItems.length} items`);
    }

    console.log('\n🎉 Todas las pruebas de base de datos pasaron exitosamente!');

  } catch (error) {
    console.error('❌ Error en las pruebas de base de datos:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

// Ejecutar pruebas
testDatabase();
