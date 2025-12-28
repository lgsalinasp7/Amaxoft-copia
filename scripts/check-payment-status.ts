import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function checkPaymentStatus() {
  try {
    // Buscar usuario por email
    const user = await prisma.user.findUnique({
      where: { email: "lgsalinasp@gmail.com" },
      select: {
        id: true,
        email: true,
        name: true,
        hasCompletedPurchase: true,
        purchaseDate: true,
        membershipId: true,
        currentMembershipId: true,
      },
    });

    console.log("=== USUARIO ===");
    console.log(JSON.stringify(user, null, 2));

    if (user) {
      // Buscar cotizaciones del usuario
      const quotations = await prisma.quotation.findMany({
        where: { userId: user.id },
        select: {
          id: true,
          consecutiveNumber: true,
          status: true,
          grandTotal: true,
          paidAt: true,
          createdAt: true,
        },
        orderBy: { createdAt: "desc" },
      });
      console.log("\n=== COTIZACIONES ===");
      console.log(JSON.stringify(quotations, null, 2));

      // Buscar historial de membresias
      const membershipHistory = await prisma.membershipHistory.findMany({
        where: { userId: user.id },
        orderBy: { createdAt: "desc" },
      });
      console.log("\n=== HISTORIAL MEMBRESIAS ===");
      console.log(JSON.stringify(membershipHistory, null, 2));
    }
  } catch (error) {
    console.error("Error:", error);
  } finally {
    await prisma.$disconnect();
  }
}

checkPaymentStatus();

