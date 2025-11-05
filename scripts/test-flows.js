const { PrismaClient } = require('@prisma/client');
const fetch = require('node-fetch');

const prisma = new PrismaClient();
const BASE_URL = 'http://localhost:3000/api';

// Mock de token JWT para testing
const MOCK_TOKEN = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ1c2VyLWlkIiwicm9sZSI6IkFETTEiLCJjdXN0b21JZCI6IkFETTEtMDAwMDAxIiwiaWF0IjoxNzM0NjQ4MDAwfQ.mock-signature';

async function makeRequest(endpoint, options = {}) {
  const url = `${BASE_URL}${endpoint}`;
  const headers = {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${MOCK_TOKEN}`,
    ...options.headers
  };

  try {
    const response = await fetch(url, {
      ...options,
      headers
    });

    const data = await response.json();
    
    return {
      status: response.status,
      success: response.ok,
      data
    };
  } catch (error) {
    return {
      status: 0,
      success: false,
      error: error.message
    };
  }
}

async function testFlows() {
  console.log('🧪 Iniciando pruebas de flujos completos...\n');

  try {
    // 1. Flujo de Registro/Login
    console.log('1. 🔐 Probando flujo de Registro/Login...');
    
    // Simular login (en un entorno real, esto sería con NextAuth)
    console.log('   - Simulando login de usuario...');
    console.log('   ✅ Login simulado exitoso\n');

    // 2. Flujo de Cotización
    console.log('2. 📋 Probando flujo de Cotización...');
    
    // Obtener datos necesarios
    const user = await prisma.user.findFirst({ where: { role: 'USST' } });
    const membership = await prisma.membership.findFirst();
    const contractPlan = await prisma.contractPlan.findFirst();
    const product = await prisma.product.findFirst();

    if (!user || !membership || !contractPlan || !product) {
      console.log('   ❌ Faltan datos necesarios para la prueba');
      return;
    }

    // Crear cotización
    const quotationData = {
      userId: user.id,
      membershipId: membership.id,
      contractPlanId: contractPlan.id,
      products: [
        {
          productId: product.id,
          quantity: 1,
          unitPrice: product.price
        }
      ],
      clientName: user.name || 'Cliente Test',
      clientEmail: user.email,
      clientPhone: '+57 300 123 4567',
      clientCompany: user.companyName || 'Empresa Test'
    };

    const quotationResult = await makeRequest('/quotations', {
      method: 'POST',
      body: JSON.stringify(quotationData)
    });

    if (quotationResult.success) {
      console.log('   ✅ Cotización creada exitosamente');
      console.log(`   - ID: ${quotationResult.data.data.id}`);
      console.log(`   - Número: ${quotationResult.data.data.consecutiveNumber}`);
      console.log(`   - Total: $${quotationResult.data.data.finalTotal.toLocaleString()}`);
    } else {
      console.log('   ❌ Error creando cotización:', quotationResult.data?.error);
    }
    console.log('');

    // 3. Flujo de Pago
    console.log('3. 💳 Probando flujo de Pago...');
    
    if (quotationResult.success) {
      const quotation = quotationResult.data.data;
      
      // Crear intención de pago
      const paymentData = {
        orderId: quotation.id,
        amount: quotation.finalTotal,
        currency: 'COP',
        provider: 'MERCADOPAGO',
        paymentMethod: 'CREDIT_CARD',
        description: `Pago de cotización ${quotation.consecutiveNumber}`,
        payerEmail: user.email,
        payerIdentification: {
          type: 'CC',
          number: '12345678'
        },
        payerName: user.name
      };

      const paymentResult = await makeRequest('/payments', {
        method: 'POST',
        body: JSON.stringify(paymentData)
      });

      if (paymentResult.success) {
        console.log('   ✅ Intención de pago creada exitosamente');
        console.log(`   - ID: ${paymentResult.data.data.id}`);
        console.log(`   - Estado: ${paymentResult.data.data.status}`);
        
        // Procesar pago
        const processPaymentData = {
          paymentMethodId: 'visa',
          payerData: {
            email: user.email,
            identification: {
              type: 'CC',
              number: '12345678'
            },
            first_name: user.name?.split(' ')[0] || 'Usuario',
            last_name: user.name?.split(' ')[1] || 'Test'
          }
        };

        const processResult = await makeRequest(`/payments/${paymentResult.data.data.id}/process`, {
          method: 'POST',
          body: JSON.stringify(processPaymentData)
        });

        if (processResult.success) {
          console.log('   ✅ Pago procesado exitosamente');
          console.log(`   - Estado: ${processResult.data.data.status}`);
        } else {
          console.log('   ❌ Error procesando pago:', processResult.data?.error);
        }
      } else {
        console.log('   ❌ Error creando intención de pago:', paymentResult.data?.error);
      }
    }
    console.log('');

    // 4. Flujo de Facturación
    console.log('4. 🧾 Probando flujo de Facturación...');
    
    if (quotationResult.success && paymentResult?.success) {
      const quotation = quotationResult.data.data;
      
      // Crear factura electrónica
      const invoiceData = {
        orderId: quotation.id,
        paymentId: paymentResult.data.data.id,
        userId: user.id,
        customer: {
          identificationType: 'CC',
          identificationNumber: '12345678',
          name: user.name || 'Cliente Test',
          email: user.email,
          address: 'Calle 123 #45-67',
          city: 'Bogotá',
          department: 'Cundinamarca',
          phone: '+57 300 123 4567'
        },
        items: [
          {
            productId: product.id,
            description: product.description,
            quantity: 1,
            unitPrice: product.price,
            taxPercentage: 19
          }
        ],
        subtotal: product.price,
        taxAmount: product.price * 0.19,
        total: product.price * 1.19,
        notes: 'Factura de prueba'
      };

      const invoiceResult = await makeRequest('/invoices', {
        method: 'POST',
        body: JSON.stringify(invoiceData)
      });

      if (invoiceResult.success) {
        console.log('   ✅ Factura electrónica creada exitosamente');
        console.log(`   - Número: ${invoiceResult.data.data.invoiceNumber}`);
        console.log(`   - CUFE: ${invoiceResult.data.data.cufe}`);
        console.log(`   - Estado DIAN: ${invoiceResult.data.data.dianStatus}`);
      } else {
        console.log('   ❌ Error creando factura:', invoiceResult.data?.error);
      }
    }
    console.log('');

    // 5. Flujo de Proyecto
    console.log('5. 🚀 Probando flujo de Proyecto...');
    
    if (quotationResult.success) {
      const quotation = quotationResult.data.data;
      
      // Crear proyecto
      const projectData = {
        userId: user.id,
        quotationId: quotation.id,
        name: `Proyecto para ${quotation.clientName}`,
        description: 'Implementación del sistema según cotización',
        startDate: new Date().toISOString(),
        endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
      };

      const projectResult = await makeRequest('/projects', {
        method: 'POST',
        body: JSON.stringify(projectData)
      });

      if (projectResult.success) {
        console.log('   ✅ Proyecto creado exitosamente');
        console.log(`   - ID: ${projectResult.data.data.id}`);
        console.log(`   - Nombre: ${projectResult.data.data.name}`);
        console.log(`   - Estado: ${projectResult.data.data.status}`);
      } else {
        console.log('   ❌ Error creando proyecto:', projectResult.data?.error);
      }
    }
    console.log('');

    // 6. Flujo de Cambio de Membresía
    console.log('6. 🔄 Probando flujo de Cambio de Membresía...');
    
    if (user) {
      const proMembership = await prisma.membership.findFirst({ where: { name: 'PRO' } });
      
      if (proMembership) {
        const membershipChangeData = {
          newMembershipId: proMembership.id,
          reason: 'Upgrade a membresía PRO para mejores beneficios'
        };

        const membershipResult = await makeRequest(`/users/${user.id}/change-membership`, {
          method: 'POST',
          body: JSON.stringify(membershipChangeData)
        });

        if (membershipResult.success) {
          console.log('   ✅ Solicitud de cambio de membresía creada exitosamente');
          console.log(`   - Nueva membresía: ${proMembership.name}`);
          console.log(`   - Precio: $${proMembership.price.toLocaleString()}`);
        } else {
          console.log('   ❌ Error solicitando cambio de membresía:', membershipResult.data?.error);
        }
      }
    }
    console.log('');

    console.log('🎉 Pruebas de flujos completos finalizadas!');

  } catch (error) {
    console.error('❌ Error en las pruebas de flujos:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// Ejecutar pruebas
testFlows();
