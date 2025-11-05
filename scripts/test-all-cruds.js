#!/usr/bin/env node

/**
 * Script de Pruebas Automatizadas para CRUDs
 * Prueba todos los endpoints CRUD implementados
 */

const https = require('https');
const http = require('http');

// Configuración
const BASE_URL = 'http://localhost:3000';
const TEST_USER = {
  email: 'admin@amaxoft.com',
  password: 'admin123'
};

// Variables globales
let authToken = '';
let testResults = [];

// Utilidades
function makeRequest(method, url, data = null, headers = {}) {
  return new Promise((resolve, reject) => {
    const urlObj = new URL(BASE_URL + url);
    const options = {
      hostname: urlObj.hostname,
      port: urlObj.port,
      path: urlObj.pathname + urlObj.search,
      method: method,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': authToken ? `Bearer ${authToken}` : '',
        ...headers
      }
    };

    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => body += chunk);
      res.on('end', () => {
        try {
          const parsedBody = body ? JSON.parse(body) : {};
          resolve({
            status: res.statusCode,
            headers: res.headers,
            body: parsedBody
          });
        } catch (e) {
          resolve({
            status: res.statusCode,
            headers: res.headers,
            body: body
          });
        }
      });
    });

    req.on('error', reject);
    
    if (data) {
      req.write(JSON.stringify(data));
    }
    
    req.end();
  });
}

// Funciones de prueba
async function testLogin() {
  console.log('🔐 Probando autenticación...');
  try {
    const response = await makeRequest('POST', '/api/auth/login', TEST_USER);
    if (response.status === 200 && response.body.success) {
      authToken = response.body.token;
      console.log('✅ Autenticación exitosa');
      return true;
    } else {
      console.log('❌ Error en autenticación:', response.body);
      return false;
    }
  } catch (error) {
    console.log('❌ Error de conexión:', error.message);
    return false;
  }
}

async function testCRUD(endpoint, name, testData) {
  console.log(`\n🧪 Probando CRUD de ${name}...`);
  const results = {
    endpoint: name,
    tests: {}
  };

  try {
    // GET List
    console.log(`  📋 GET ${endpoint} (listar)`);
    const listResponse = await makeRequest('GET', endpoint);
    results.tests.list = {
      status: listResponse.status,
      success: listResponse.status === 200
    };
    console.log(`    ${listResponse.status === 200 ? '✅' : '❌'} Status: ${listResponse.status}`);

    // POST Create
    console.log(`  ➕ POST ${endpoint} (crear)`);
    const createResponse = await makeRequest('POST', endpoint, testData);
    results.tests.create = {
      status: createResponse.status,
      success: createResponse.status === 201,
      data: createResponse.body.data
    };
    console.log(`    ${createResponse.status === 201 ? '✅' : '❌'} Status: ${createResponse.status}`);
    
    if (createResponse.body.data?.id) {
      const createdId = createResponse.body.data.id;
      
      // GET By ID
      console.log(`  🔍 GET ${endpoint}/${createdId} (obtener por ID)`);
      const getResponse = await makeRequest('GET', `${endpoint}/${createdId}`);
      results.tests.getById = {
        status: getResponse.status,
        success: getResponse.status === 200
      };
      console.log(`    ${getResponse.status === 200 ? '✅' : '❌'} Status: ${getResponse.status}`);

      // PUT Update
      console.log(`  ✏️ PUT ${endpoint}/${createdId} (actualizar)`);
      const updateData = { ...testData, name: testData.name + ' - Actualizado' };
      const updateResponse = await makeRequest('PUT', `${endpoint}/${createdId}`, updateData);
      results.tests.update = {
        status: updateResponse.status,
        success: updateResponse.status === 200
      };
      console.log(`    ${updateResponse.status === 200 ? '✅' : '❌'} Status: ${updateResponse.status}`);

      // DELETE
      console.log(`  🗑️ DELETE ${endpoint}/${createdId} (eliminar)`);
      const deleteResponse = await makeRequest('DELETE', `${endpoint}/${createdId}`);
      results.tests.delete = {
        status: deleteResponse.status,
        success: deleteResponse.status === 200
      };
      console.log(`    ${deleteResponse.status === 200 ? '✅' : '❌'} Status: ${deleteResponse.status}`);
    }

  } catch (error) {
    console.log(`  ❌ Error en pruebas de ${name}:`, error.message);
    results.error = error.message;
  }

  testResults.push(results);
  return results;
}

// Datos de prueba
const testDataSets = {
  users: {
    name: 'Usuario Test CRUD',
    email: 'test-crud@example.com',
    password: 'test123',
    role: 'USST',
    membershipId: 'mem-basic'
  },
  quotations: {
    userId: 'user-test-id',
    customer: {
      name: 'Cliente Test',
      email: 'cliente@test.com',
      phone: '3001234567'
    },
    items: [{
      description: 'Servicio Test',
      quantity: 1,
      unitPrice: 100000,
      taxPercentage: 19
    }],
    subtotal: 100000,
    taxAmount: 19000,
    total: 119000
  },
  discountCodes: {
    code: 'TEST-CRUD-2024',
    description: 'Código de prueba CRUD',
    discountType: 'PERCENTAGE',
    discountValue: 10,
    maxUses: 100,
    validFrom: new Date().toISOString(),
    validTo: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
  },
  payments: {
    orderId: 'order-test-crud',
    amount: 119000,
    paymentMethod: 'CARD',
    status: 'PENDING'
  },
  invoices: {
    userId: 'user-test-id',
    customer: {
      identificationType: 'CC',
      identificationNumber: '12345678',
      name: 'Cliente Test',
      email: 'cliente@test.com',
      address: 'Calle Test 123',
      city: 'Cartagena',
      department: 'Bolívar'
    },
    items: [{
      description: 'Servicio Test',
      quantity: 1,
      unitPrice: 100000,
      taxPercentage: 19
    }],
    subtotal: 100000,
    taxAmount: 19000,
    total: 119000
  },
  advisors: {
    userId: 'user-test-id',
    advisorType: 'INTERNAL',
    specialization: ['Software'],
    territory: ['Cartagena'],
    commissionRate: 10,
    hireDate: new Date().toISOString()
  },
  projects: {
    userId: 'user-test-id',
    name: 'Proyecto Test CRUD',
    description: 'Descripción del proyecto de prueba',
    startDate: new Date().toISOString()
  },
  accountsReceivable: {
    userId: 'user-test-id',
    membershipId: 'mem-basic',
    amount: 50000,
    dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
  },
  notifications: {
    userId: 'user-test-id',
    title: 'Notificación Test CRUD',
    message: 'Mensaje de prueba para CRUD',
    type: 'INFO'
  },
  auditLogs: {
    userId: 'user-test-id',
    action: 'TEST',
    entityType: 'TestEntity',
    entityId: 'test-entity-id',
    notes: 'Log de prueba CRUD'
  }
};

// Función principal
async function runTests() {
  console.log('🚀 Iniciando pruebas automatizadas de CRUDs...\n');
  
  // Verificar servidor
  try {
    const healthResponse = await makeRequest('GET', '/api/health');
    if (healthResponse.status !== 200) {
      console.log('❌ Servidor no disponible');
      return;
    }
    console.log('✅ Servidor disponible\n');
  } catch (error) {
    console.log('❌ Error conectando al servidor:', error.message);
    return;
  }

  // Autenticación
  const authSuccess = await testLogin();
  if (!authSuccess) {
    console.log('❌ No se puede continuar sin autenticación');
    return;
  }

  // Ejecutar pruebas CRUD
  const endpoints = [
    { endpoint: '/api/users', name: 'Usuarios', data: testDataSets.users },
    { endpoint: '/api/quotations', name: 'Cotizaciones', data: testDataSets.quotations },
    { endpoint: '/api/discount-codes', name: 'Códigos de Descuento', data: testDataSets.discountCodes },
    { endpoint: '/api/payments', name: 'Pagos', data: testDataSets.payments },
    { endpoint: '/api/invoices', name: 'Facturas', data: testDataSets.invoices },
    { endpoint: '/api/advisors', name: 'Asesores', data: testDataSets.advisors },
    { endpoint: '/api/projects', name: 'Proyectos', data: testDataSets.projects },
    { endpoint: '/api/accounts-receivable', name: 'Cuentas por Cobrar', data: testDataSets.accountsReceivable },
    { endpoint: '/api/notifications', name: 'Notificaciones', data: testDataSets.notifications },
    { endpoint: '/api/audit-logs', name: 'Auditoría', data: testDataSets.auditLogs }
  ];

  for (const test of endpoints) {
    await testCRUD(test.endpoint, test.name, test.data);
  }

  // Generar reporte
  console.log('\n📊 REPORTE FINAL DE PRUEBAS');
  console.log('='.repeat(50));
  
  let totalTests = 0;
  let passedTests = 0;
  
  testResults.forEach(result => {
    console.log(`\n${result.endpoint}:`);
    Object.entries(result.tests).forEach(([test, data]) => {
      totalTests++;
      if (data.success) passedTests++;
      console.log(`  ${test}: ${data.success ? '✅' : '❌'} (${data.status})`);
    });
  });

  console.log(`\n📈 RESUMEN:`);
  console.log(`  Total de pruebas: ${totalTests}`);
  console.log(`  Exitosas: ${passedTests}`);
  console.log(`  Fallidas: ${totalTests - passedTests}`);
  console.log(`  Porcentaje de éxito: ${((passedTests / totalTests) * 100).toFixed(1)}%`);
}

// Ejecutar si es llamado directamente
if (require.main === module) {
  runTests().catch(console.error);
}

module.exports = { runTests, testCRUD, makeRequest };
