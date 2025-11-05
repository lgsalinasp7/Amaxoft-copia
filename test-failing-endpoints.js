// Node 18+ tiene fetch nativo, pero usamos import dinámico para node-fetch si es necesario
let fetch;
(async () => {
  // Intentar usar fetch nativo primero
  if (typeof global.fetch !== 'undefined') {
    fetch = global.fetch;
  } else {
    // Fallback a node-fetch
    const nodeFetch = await import('node-fetch');
    fetch = nodeFetch.default;
  }
})();

const API_URL = 'http://localhost:3001/api';

// Colores para la consola
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m'
};

function log(message, color = colors.reset) {
  console.log(`${color}${message}${colors.reset}`);
}

let authToken = null;

async function login() {
  log('\n=== AUTENTICACIÓN ===', colors.bright + colors.blue);

  const response = await fetch(`${API_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'admin@amaxoft.com',
      password: 'Admin123!'
    })
  });

  const data = await response.json();

  if (data.success && data.token) {
    authToken = data.token;
    log(`✅ Login exitoso`, colors.green);
    log(`   Token: ${authToken.substring(0, 30)}...`, colors.blue);
    return true;
  } else {
    log(`❌ Login fallido: ${data.error}`, colors.red);
    return false;
  }
}

async function getUsers() {
  log('\n=== OBTENER USUARIOS ===', colors.bright + colors.blue);

  const response = await fetch(`${API_URL}/users`, {
    headers: {
      'Authorization': `Bearer ${authToken}`
    }
  });

  const data = await response.json();

  if (data.success && data.data && data.data.users) {
    log(`✅ Usuarios obtenidos: ${data.data.users.length}`, colors.green);
    return data.data.users;
  } else {
    log(`❌ Error obteniendo usuarios: ${data.error}`, colors.red);
    return [];
  }
}

async function testUpdateUser(userId) {
  log('\n=== TEST PUT /api/users/[id] ===', colors.bright + colors.blue);
  log(`Probando actualización del usuario: ${userId}`, colors.yellow);

  const updateData = {
    name: 'Usuario Actualizado Test',
    profile: {
      phone: '+57 300 999 9999',
      city: 'Bogotá'
    }
  };

  log(`📝 Datos a enviar: ${JSON.stringify(updateData, null, 2)}`, colors.blue);

  const response = await fetch(`${API_URL}/users/${userId}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${authToken}`
    },
    body: JSON.stringify(updateData)
  });

  const data = await response.json();

  log(`📊 Status: ${response.status}`, response.status === 200 ? colors.green : colors.red);
  log(`📊 Response: ${JSON.stringify(data, null, 2)}`, response.status === 200 ? colors.green : colors.red);

  if (response.status === 200 && data.success) {
    log(`✅ PUT /api/users/[id] - FUNCIONANDO`, colors.green);
    return true;
  } else {
    log(`❌ PUT /api/users/[id] - ERROR 500`, colors.red);
    return false;
  }
}

async function getMemberships() {
  log('\n=== OBTENER MEMBRESÍAS ===', colors.bright + colors.blue);

  const response = await fetch(`${API_URL}/memberships`, {
    headers: {
      'Authorization': `Bearer ${authToken}`
    }
  });

  const data = await response.json();

  if (data.success && data.data) {
    log(`✅ Membresías obtenidas: ${data.data.length}`, colors.green);
    return data.data;
  } else {
    log(`❌ Error obteniendo membresías: ${data.error}`, colors.red);
    return [];
  }
}

async function getContractPlans() {
  log('\n=== OBTENER PLANES DE CONTRATO ===', colors.bright + colors.blue);

  const response = await fetch(`${API_URL}/contract-plans`, {
    headers: {
      'Authorization': `Bearer ${authToken}`
    }
  });

  const data = await response.json();

  if (data.success && data.data) {
    log(`✅ Planes obtenidos: ${data.data.length}`, colors.green);
    return data.data;
  } else {
    log(`❌ Error obteniendo planes: ${data.error}`, colors.red);
    return [];
  }
}

async function getProducts() {
  log('\n=== OBTENER PRODUCTOS ===', colors.bright + colors.blue);

  const response = await fetch(`${API_URL}/products`, {
    headers: {
      'Authorization': `Bearer ${authToken}`
    }
  });

  const data = await response.json();

  if (data.success && data.data) {
    log(`✅ Productos obtenidos: ${data.data.products ? data.data.products.length : data.data.length}`, colors.green);
    return data.data.products || data.data;
  } else {
    log(`❌ Error obteniendo productos: ${data.error}`, colors.red);
    return [];
  }
}

async function testCreateQuotation(userId, membershipId, contractPlanId, productId) {
  log('\n=== TEST POST /api/quotations ===', colors.bright + colors.blue);

  const quotationData = {
    userId,
    membershipId,
    contractPlanId,
    products: [
      {
        productId,
        quantity: 2,
        unitPrice: 100000
      }
    ],
    clientName: 'Cliente Test',
    clientEmail: 'cliente@test.com',
    clientPhone: '+57 300 123 4567',
    clientCompany: 'Test Company'
  };

  log(`📝 Datos a enviar: ${JSON.stringify(quotationData, null, 2)}`, colors.blue);

  const response = await fetch(`${API_URL}/quotations`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${authToken}`
    },
    body: JSON.stringify(quotationData)
  });

  const data = await response.json();

  log(`📊 Status: ${response.status}`, response.status === 201 ? colors.green : colors.red);
  log(`📊 Response: ${JSON.stringify(data, null, 2)}`, response.status === 201 ? colors.green : colors.red);

  if (response.status === 201 && data.success) {
    log(`✅ POST /api/quotations - FUNCIONANDO`, colors.green);
    return true;
  } else {
    log(`❌ POST /api/quotations - ERROR 500`, colors.red);
    return false;
  }
}

async function main() {
  log('╔════════════════════════════════════════════════════════════╗', colors.bright + colors.blue);
  log('║   TEST DE ENDPOINTS FALLIDOS - AMAXOFT ADMIN              ║', colors.bright + colors.blue);
  log('╚════════════════════════════════════════════════════════════╝', colors.bright + colors.blue);

  try {
    // 1. Login
    const loginSuccess = await login();
    if (!loginSuccess) {
      log('\n❌ No se pudo autenticar. Abortando tests.', colors.red);
      return;
    }

    // 2. Obtener usuarios
    const users = await getUsers();
    if (users.length === 0) {
      log('\n⚠️  No hay usuarios en la base de datos', colors.yellow);
      return;
    }

    const testUserId = users[0].id;
    log(`\n📝 Usuario de prueba seleccionado: ${users[0].name} (${testUserId})`, colors.blue);

    // 3. Test PUT /api/users/[id]
    const updateUserSuccess = await testUpdateUser(testUserId);

    // 4. Obtener datos de referencia para cotización
    const memberships = await getMemberships();
    const contractPlans = await getContractPlans();
    const products = await getProducts();

    if (memberships.length === 0 || contractPlans.length === 0 || products.length === 0) {
      log('\n⚠️  No hay suficientes datos de referencia para probar cotizaciones', colors.yellow);
      log(`   Membresías: ${memberships.length}`, colors.yellow);
      log(`   Planes: ${contractPlans.length}`, colors.yellow);
      log(`   Productos: ${products.length}`, colors.yellow);
    } else {
      // 5. Test POST /api/quotations
      const createQuotationSuccess = await testCreateQuotation(
        testUserId,
        memberships[0].id,
        contractPlans[0].id,
        products[0].id
      );

      // Resumen final
      log('\n╔════════════════════════════════════════════════════════════╗', colors.bright + colors.blue);
      log('║   RESUMEN DE TESTS                                         ║', colors.bright + colors.blue);
      log('╚════════════════════════════════════════════════════════════╝', colors.bright + colors.blue);

      log(`\nPUT /api/users/[id]: ${updateUserSuccess ? '✅ FUNCIONANDO' : '❌ ERROR'}`, updateUserSuccess ? colors.green : colors.red);
      log(`POST /api/quotations: ${createQuotationSuccess ? '✅ FUNCIONANDO' : '❌ ERROR'}`, createQuotationSuccess ? colors.green : colors.red);
    }

  } catch (error) {
    log(`\n❌ Error fatal en tests: ${error.message}`, colors.red);
    console.error(error);
  }
}

main();
