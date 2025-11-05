const fetch = (...args) => import('node-fetch').then(({default: fetch}) => fetch(...args));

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

async function testEndpoints() {
  console.log('🧪 Iniciando pruebas de endpoints...\n');

  const tests = [
    {
      name: 'GET /api/users',
      endpoint: '/users',
      method: 'GET'
    },
    {
      name: 'GET /api/users con filtros',
      endpoint: '/users?page=1&limit=5&role=USST',
      method: 'GET'
    },
    {
      name: 'GET /api/quotations',
      endpoint: '/quotations',
      method: 'GET'
    },
    {
      name: 'GET /api/payments/methods',
      endpoint: '/payments/methods',
      method: 'GET'
    },
    {
      name: 'GET /api/payments/bank-accounts',
      endpoint: '/payments/bank-accounts',
      method: 'GET'
    },
    {
      name: 'GET /api/discount-codes',
      endpoint: '/discount-codes',
      method: 'GET'
    },
    {
      name: 'GET /api/accounts-receivable',
      endpoint: '/accounts-receivable',
      method: 'GET'
    },
    {
      name: 'GET /api/invoices',
      endpoint: '/invoices',
      method: 'GET'
    },
    {
      name: 'GET /api/advisors',
      endpoint: '/advisors',
      method: 'GET'
    },
    {
      name: 'GET /api/projects',
      endpoint: '/projects',
      method: 'GET'
    },
    {
      name: 'GET /api/notifications',
      endpoint: '/notifications',
      method: 'GET'
    },
    {
      name: 'GET /api/stats',
      endpoint: '/stats',
      method: 'GET'
    }
  ];

  let passed = 0;
  let failed = 0;

  for (const test of tests) {
    console.log(`Testing: ${test.name}`);
    
    const result = await makeRequest(test.endpoint, {
      method: test.method
    });

    if (result.success) {
      console.log(`✅ PASSED - Status: ${result.status}`);
      passed++;
    } else {
      console.log(`❌ FAILED - Status: ${result.status}`);
      if (result.data && result.data.error) {
        console.log(`   Error: ${result.data.error}`);
      } else if (result.error) {
        console.log(`   Error: ${result.error}`);
      }
      failed++;
    }
    console.log('');
  }

  console.log(`\n📊 Resultados de las pruebas:`);
  console.log(`✅ Pasaron: ${passed}`);
  console.log(`❌ Fallaron: ${failed}`);
  console.log(`📈 Tasa de éxito: ${((passed / (passed + failed)) * 100).toFixed(1)}%`);

  if (failed > 0) {
    console.log('\n⚠️  Algunas pruebas fallaron. Verifica que el servidor esté ejecutándose y que la base de datos esté configurada correctamente.');
    process.exit(1);
  } else {
    console.log('\n🎉 Todas las pruebas de endpoints pasaron exitosamente!');
  }
}

// Ejecutar pruebas
testEndpoints();
