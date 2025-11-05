async function testLogin() {
  try {
    console.log('🔐 Probando login con admin@amaxoft.com...\n');
    
    const response = await fetch('http://localhost:3000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'admin@amaxoft.com',
        password: 'password123'
      })
    });

    const data = await response.json();
    
    console.log('Status:', response.status);
    console.log('Response:', JSON.stringify(data, null, 2));
    
    if (response.ok && data.success) {
      console.log('\n✅ Login exitoso!');
      console.log('🔑 Token:', data.data.accessToken.substring(0, 50) + '...');
      console.log('👤 Usuario:', data.data.user.email);
      console.log('👤 Rol:', data.data.user.role);
    } else {
      console.log('\n❌ Login falló');
    }
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

testLogin();

