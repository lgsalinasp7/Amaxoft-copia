// Test completo de endpoints de autenticación y usuarios

const BASE_URL = 'http://localhost:3000';
let authToken = null;
let testUserId = null;

async function testEndpoint(method, path, body = null, useAuth = false) {
  try {
    const options = {
      method,
      headers: { 'Content-Type': 'application/json' }
    };
    
    if (useAuth && authToken) {
      options.headers['Authorization'] = `Bearer ${authToken}`;
    }
    
    if (body) {
      options.body = JSON.stringify(body);
    }
    
    const response = await fetch(`${BASE_URL}${path}`, options);
    const data = await response.json();
    
    return { status: response.status, data, ok: response.ok };
  } catch (error) {
    return { status: 0, error: error.message, ok: false };
  }
}

async function runTests() {
  console.log('========================================');
  console.log('🧪 TEST COMPLETO DE AUTENTICACIÓN Y USUARIOS');
  console.log('========================================\n');
  
  // Test 1: Login
  console.log('[1/7] 🔐 POST /api/auth/login - Login');
  const login = await testEndpoint('POST', '/api/auth/login', {
    email: 'admin@amaxoft.com',
    password: 'password123'
  });
  
  if (login.ok && login.data.success) {
    authToken = login.data.data.accessToken;
    console.log('      ✅ Status:', login.status);
    console.log('      ✅ Token obtenido:', authToken.substring(0, 30) + '...');
    console.log('      ✅ Usuario:', login.data.data.user.email, '-', login.data.data.user.role);
  } else {
    console.log('      ❌ FALLÓ:', login.status, login.data);
    process.exit(1);
  }
  
  // Test 2: Get Me (perfil del usuario)
  console.log('\n[2/7] 👤 GET /api/auth/me - Obtener perfil');
  const me = await testEndpoint('GET', '/api/auth/me', null, true);
  
  if (me.ok) {
    console.log('      ✅ Status:', me.status);
    console.log('      ✅ Perfil:', me.data.data?.user?.email || 'OK');
  } else {
    console.log('      ❌ FALLÓ:', me.status, me.data);
  }
  
  // Test 3: Crear usuario nuevo
  console.log('\n[3/7] ➕ POST /api/users - Crear usuario');
  const newUser = await testEndpoint('POST', '/api/users', {
    email: `test${Date.now()}@amaxoft.com`,
    name: 'Usuario Test',
    role: 'USST',
    userType: 'NATURAL',
    fullName: 'Usuario de Prueba Test',
    documentType: 'CEDULA_CIUDADANIA',
    documentNumber: '99999999',
    taxRegime: 'SIMPLIFICADO',
    phone: '+57 300 999 9999',
    address: 'Calle Test 123',
    city: 'Bogotá',
    department: 'Cundinamarca'
  }, true);
  
  if (newUser.ok && newUser.data.success) {
    testUserId = newUser.data.data.id;
    console.log('      ✅ Status:', newUser.status);
    console.log('      ✅ Usuario creado:', newUser.data.data.email);
    console.log('      ✅ ID:', testUserId);
  } else {
    console.log('      ⚠️  FALLÓ:', newUser.status, newUser.data);
  }
  
  // Test 4: Obtener usuario por ID
  if (testUserId) {
    console.log('\n[4/7] 🔍 GET /api/users/{id} - Obtener usuario');
    const getUser = await testEndpoint('GET', `/api/users/${testUserId}`, null, true);
    
    if (getUser.ok) {
      console.log('      ✅ Status:', getUser.status);
      console.log('      ✅ Usuario obtenido:', getUser.data.data?.email || 'OK');
    } else {
      console.log('      ⚠️  FALLÓ:', getUser.status, getUser.data);
    }
  } else {
    console.log('\n[4/7] ⏭️  SKIP - GET /api/users/{id} (no hay usuario de prueba)');
  }
  
  // Test 5: Actualizar usuario
  if (testUserId) {
    console.log('\n[5/7] ✏️  PUT /api/users/{id} - Actualizar usuario');
    const updateUser = await testEndpoint('PUT', `/api/users/${testUserId}`, {
      name: 'Usuario Test ACTUALIZADO'
    }, true);
    
    if (updateUser.ok || updateUser.status === 200) {
      console.log('      ✅ Status:', updateUser.status);
      console.log('      ✅ Usuario actualizado');
    } else {
      console.log('      ⚠️  FALLÓ:', updateUser.status, updateUser.data);
    }
  } else {
    console.log('\n[5/7] ⏭️  SKIP - PUT /api/users/{id}');
  }
  
  // Test 6: Eliminar usuario
  if (testUserId) {
    console.log('\n[6/7] 🗑️  DELETE /api/users/{id} - Eliminar usuario');
    const deleteUser = await testEndpoint('DELETE', `/api/users/${testUserId}`, null, true);
    
    if (deleteUser.ok || deleteUser.status === 200) {
      console.log('      ✅ Status:', deleteUser.status);
      console.log('      ✅ Usuario eliminado');
    } else {
      console.log('      ⚠️  FALLÓ:', deleteUser.status, deleteUser.data);
    }
  } else {
    console.log('\n[6/7] ⏭️  SKIP - DELETE /api/users/{id}');
  }
  
  // Test 7: Logout
  console.log('\n[7/7] 🚪 POST /api/auth/logout - Logout');
  const logout = await testEndpoint('POST', '/api/auth/logout', null, true);
  
  if (logout.ok || logout.status === 200) {
    console.log('      ✅ Status:', logout.status);
    console.log('      ✅ Logout exitoso');
  } else {
    console.log('      ⚠️  FALLÓ:', logout.status, logout.data);
  }
  
  console.log('\n========================================');
  console.log('✅ TESTS COMPLETADOS');
  console.log('========================================\n');
}

runTests();

