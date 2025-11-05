#!/usr/bin/env node

/**
 * Script para ejecutar el seed completo usando MCP Supabase
 * Crea usuarios y roles mock directamente en la base de datos
 */

const fs = require('fs');
const path = require('path');

// Datos de usuarios mock basados en seed-complete.ts
const mockUsers = [
  // Usuarios Estándar (USST)
  {
    email: 'juan.perez@email.com',
    name: 'Juan Pérez',
    role: 'USST',
    customId: 'USST-000001',
    profile: {
      userType: 'NATURAL',
      email: 'juan.perez@email.com',
      phone: '+57 300 123 4567',
      address: 'Calle 123 #45-67',
      city: 'Bogotá',
      department: 'Cundinamarca',
      fullName: 'Juan Carlos Pérez García',
      documentType: 'CEDULA_CIUDADANIA',
      documentNumber: '12345678',
      taxRegime: 'SIMPLIFICADO',
      rutNumber: '12345678-9'
    }
  },
  {
    email: 'maria.gonzalez@email.com',
    name: 'María González',
    role: 'USST',
    customId: 'USST-000002',
    profile: {
      userType: 'NATURAL',
      email: 'maria.gonzalez@email.com',
      phone: '+57 300 234 5678',
      address: 'Carrera 45 #78-90',
      city: 'Medellín',
      department: 'Antioquia',
      fullName: 'María Elena González López',
      documentType: 'CEDULA_CIUDADANIA',
      documentNumber: '87654321',
      taxRegime: 'COMUN',
      rutNumber: '87654321-2'
    }
  },
  {
    email: 'carlos.rodriguez@email.com',
    name: 'Carlos Rodríguez',
    role: 'USST',
    customId: 'USST-000003',
    profile: {
      userType: 'NATURAL',
      email: 'carlos.rodriguez@email.com',
      phone: '+57 300 345 6789',
      address: 'Avenida 80 #12-34',
      city: 'Cali',
      department: 'Valle del Cauca',
      fullName: 'Carlos Alberto Rodríguez Martínez',
      documentType: 'CEDULA_CIUDADANIA',
      documentNumber: '11223344',
      taxRegime: 'SIMPLIFICADO',
      rutNumber: '11223344-5'
    }
  },
  
  // Usuarios Pro (USPR)
  {
    email: 'ana.martinez@email.com',
    name: 'Ana Martínez',
    role: 'USPR',
    customId: 'USPR-000001',
    profile: {
      userType: 'JURIDICA',
      email: 'ana.martinez@email.com',
      phone: '+57 300 456 7890',
      address: 'Calle 100 #15-30',
      city: 'Bogotá',
      department: 'Cundinamarca',
      fullName: 'Ana María Martínez',
      documentType: 'CEDULA_CIUDADANIA',
      documentNumber: '55667788',
      taxRegime: 'COMUN',
      companyName: 'Martínez & Asociados',
      nit: '900123456-1',
      companyTaxRegime: 'RESPONSABLE_IVA',
      legalRepresentativeName: 'Ana María Martínez',
      legalRepresentativeDocument: '55667788'
    }
  },
  
  // Usuarios Plus (USPL)
  {
    email: 'luis.fernandez@email.com',
    name: 'Luis Fernández',
    role: 'USPL',
    customId: 'USPL-000001',
    profile: {
      userType: 'JURIDICA',
      email: 'luis.fernandez@email.com',
      phone: '+57 300 567 8901',
      address: 'Carrera 7 #32-10',
      city: 'Bogotá',
      department: 'Cundinamarca',
      fullName: 'Luis Eduardo Fernández',
      documentType: 'CEDULA_CIUDADANIA',
      documentNumber: '99887766',
      taxRegime: 'COMUN',
      companyName: 'Fernández Solutions',
      nit: '900234567-2',
      companyTaxRegime: 'GRAN_CONTRIBUYENTE',
      legalRepresentativeName: 'Luis Eduardo Fernández',
      legalRepresentativeDocument: '99887766'
    }
  },
  
  // Asesores Internos (ASIN)
  {
    email: 'pedro.silva@amaxoft.com',
    name: 'Pedro Silva',
    role: 'ASIN',
    customId: 'ASIN-000001',
    profile: {
      userType: 'NATURAL',
      email: 'pedro.silva@amaxoft.com',
      phone: '+57 300 678 9012',
      address: 'Calle 80 #50-25',
      city: 'Bogotá',
      department: 'Cundinamarca',
      fullName: 'Pedro Antonio Silva',
      documentType: 'CEDULA_CIUDADANIA',
      documentNumber: '44556677',
      taxRegime: 'COMUN'
    }
  },
  
  // Asesores Externos (ASEX)
  {
    email: 'lucia.morales@amaxoft.com',
    name: 'Lucía Morales',
    role: 'ASEX',
    customId: 'ASEX-000001',
    profile: {
      userType: 'NATURAL',
      email: 'lucia.morales@amaxoft.com',
      phone: '+57 300 789 0123',
      address: 'Carrera 50 #25-40',
      city: 'Medellín',
      department: 'Antioquia',
      fullName: 'Lucía Patricia Morales',
      documentType: 'CEDULA_CIUDADANIA',
      documentNumber: '33445566',
      taxRegime: 'COMUN'
    }
  },
  
  // Administradores (ADM1, ADM2)
  {
    email: 'admin1@amaxoft.com',
    name: 'Admin Nivel 1',
    role: 'ADM1',
    customId: 'ADM1-000001',
    profile: {
      userType: 'NATURAL',
      email: 'admin1@amaxoft.com',
      phone: '+57 300 890 1234',
      address: 'Calle 26 #68-35',
      city: 'Bogotá',
      department: 'Cundinamarca',
      fullName: 'Administrador Principal',
      documentType: 'CEDULA_CIUDADANIA',
      documentNumber: '22334455',
      taxRegime: 'COMUN'
    }
  },
  {
    email: 'admin2@amaxoft.com',
    name: 'Admin Nivel 2',
    role: 'ADM2',
    customId: 'ADM2-000001',
    profile: {
      userType: 'NATURAL',
      email: 'admin2@amaxoft.com',
      phone: '+57 300 901 2345',
      address: 'Carrera 15 #93-07',
      city: 'Bogotá',
      department: 'Cundinamarca',
      fullName: 'Administrador Secundario',
      documentType: 'CEDULA_CIUDADANIA',
      documentNumber: '11223344',
      taxRegime: 'COMUN'
    }
  },
  
  // CEOs (CEO1, CEO2, CEO3, CEOM)
  {
    email: 'ceo1@amaxoft.com',
    name: 'CEO Principal',
    role: 'CEO1',
    customId: 'CEO1-000001',
    profile: {
      userType: 'NATURAL',
      email: 'ceo1@amaxoft.com',
      phone: '+57 300 012 3456',
      address: 'Calle 93 #15-20',
      city: 'Bogotá',
      department: 'Cundinamarca',
      fullName: 'Director General',
      documentType: 'CEDULA_CIUDADANIA',
      documentNumber: '00112233',
      taxRegime: 'COMUN'
    }
  },
  {
    email: 'ceo2@amaxoft.com',
    name: 'CEO Financiero',
    role: 'CEO2',
    customId: 'CEO2-000001',
    profile: {
      userType: 'NATURAL',
      email: 'ceo2@amaxoft.com',
      phone: '+57 300 123 4567',
      address: 'Carrera 7 #32-10',
      city: 'Bogotá',
      department: 'Cundinamarca',
      fullName: 'Director Financiero',
      documentType: 'CEDULA_CIUDADANIA',
      documentNumber: '00998877',
      taxRegime: 'COMUN'
    }
  },
  {
    email: 'ceo3@amaxoft.com',
    name: 'CEO Comercial',
    role: 'CEO3',
    customId: 'CEO3-000001',
    profile: {
      userType: 'NATURAL',
      email: 'ceo3@amaxoft.com',
      phone: '+57 300 234 5678',
      address: 'Calle 100 #15-30',
      city: 'Bogotá',
      department: 'Cundinamarca',
      fullName: 'Director Comercial',
      documentType: 'CEDULA_CIUDADANIA',
      documentNumber: '00887766',
      taxRegime: 'COMUN'
    }
  },
  {
    email: 'ceom@amaxoft.com',
    name: 'Gerente General',
    role: 'CEOM',
    customId: 'CEOM-000001',
    profile: {
      userType: 'NATURAL',
      email: 'ceom@amaxoft.com',
      phone: '+57 300 345 6789',
      address: 'Carrera 50 #25-40',
      city: 'Bogotá',
      department: 'Cundinamarca',
      fullName: 'Gerente General',
      documentType: 'CEDULA_CIUDADANIA',
      documentNumber: '00776655',
      taxRegime: 'COMUN'
    }
  }
];

function generateInsertSQL() {
  let sql = '';
  
  // Limpiar datos existentes
  sql += '-- Limpiar datos existentes\n';
  sql += 'DELETE FROM profiles;\n';
  sql += 'DELETE FROM users;\n';
  sql += 'DELETE FROM user_id_sequences;\n\n';
  
  // Recrear secuencias
  sql += '-- Recrear secuencias de IDs\n';
  const sequences = [
    { rolePrefix: 'USST', lastNumber: 0 },
    { rolePrefix: 'USPR', lastNumber: 0 },
    { rolePrefix: 'USPL', lastNumber: 0 },
    { rolePrefix: 'ASIN', lastNumber: 0 },
    { rolePrefix: 'ASEX', lastNumber: 0 },
    { rolePrefix: 'ADM1', lastNumber: 0 },
    { rolePrefix: 'ADM2', lastNumber: 0 },
    { rolePrefix: 'CEO1', lastNumber: 0 },
    { rolePrefix: 'CEO2', lastNumber: 0 },
    { rolePrefix: 'CEO3', lastNumber: 0 },
    { rolePrefix: 'CEOM', lastNumber: 0 },
  ];
  
  sequences.forEach(seq => {
    sql += `INSERT INTO user_id_sequences (role_prefix, last_number) VALUES ('${seq.rolePrefix}', ${seq.lastNumber});\n`;
  });
  
  sql += '\n-- Crear usuarios y perfiles\n';
  
  mockUsers.forEach(user => {
    // Insertar usuario
    sql += `INSERT INTO users (email, name, role, custom_id, is_active, created_at, updated_at) VALUES `;
    sql += `('${user.email}', '${user.name}', '${user.role}', '${user.customId}', true, NOW(), NOW());\n`;
    
    // Insertar perfil
    const profile = user.profile;
    sql += `INSERT INTO profiles (user_id, user_type, email, phone, address, city, department, full_name, document_type, document_number, tax_regime, rut_number, company_name, nit, company_tax_regime, legal_representative_name, legal_representative_document, created_at, updated_at) VALUES `;
    sql += `((SELECT id FROM users WHERE email = '${user.email}'), `;
    sql += `'${profile.userType}', '${profile.email}', '${profile.phone}', '${profile.address}', `;
    sql += `'${profile.city}', '${profile.department}', '${profile.fullName}', `;
    sql += `'${profile.documentType}', '${profile.documentNumber}', '${profile.taxRegime}', `;
    sql += `'${profile.rutNumber || 'NULL'}', `;
    sql += `'${profile.companyName || 'NULL'}', '${profile.nit || 'NULL'}', `;
    sql += `'${profile.companyTaxRegime || 'NULL'}', '${profile.legalRepresentativeName || 'NULL'}', `;
    sql += `'${profile.legalRepresentativeDocument || 'NULL'}', NOW(), NOW());\n\n`;
  });
  
  return sql;
}

function showUsersSummary() {
  console.log('\n📊 Resumen de usuarios a crear:');
  
  const roleCounts = {};
  mockUsers.forEach(user => {
    roleCounts[user.role] = (roleCounts[user.role] || 0) + 1;
  });
  
  Object.entries(roleCounts).forEach(([role, count]) => {
    const roleNames = {
      'USST': 'Usuarios Estándar',
      'USPR': 'Usuarios Pro',
      'USPL': 'Usuarios Plus',
      'ASIN': 'Asesores Internos',
      'ASEX': 'Asesores Externos',
      'ADM1': 'Administradores Nivel 1',
      'ADM2': 'Administradores Nivel 2',
      'CEO1': 'CEO Principal',
      'CEO2': 'CEO Financiero',
      'CEO3': 'CEO Comercial',
      'CEOM': 'Gerente General'
    };
    
    console.log(`   ${roleNames[role] || role}: ${count} usuario(s)`);
  });
  
  console.log(`\n   📈 Total: ${mockUsers.length} usuarios`);
}

async function main() {
  console.log('🌱 Ejecutando seed completo de usuarios mock...\n');
  
  try {
    showUsersSummary();
    
    const sql = generateInsertSQL();
    
    // Guardar SQL en archivo para referencia
    const sqlPath = path.join(process.cwd(), 'scripts', 'seed-mock-users.sql');
    fs.writeFileSync(sqlPath, sql);
    console.log(`\n📝 SQL generado y guardado en: ${sqlPath}`);
    
    console.log('\n🚀 Para ejecutar el seed, usa MCP Supabase con el SQL generado');
    console.log('💡 El archivo contiene todos los usuarios y roles mock del plan original');
    
    console.log('\n📋 Usuarios incluidos:');
    mockUsers.forEach((user, index) => {
      console.log(`   ${index + 1}. ${user.name} (${user.email}) - ${user.role}`);
    });
    
  } catch (error) {
    console.error('❌ Error generando seed:', error.message);
    process.exit(1);
  }
}

// Ejecutar solo si es llamado directamente
if (require.main === module) {
  main();
}

module.exports = { mockUsers, generateInsertSQL, showUsersSummary };
