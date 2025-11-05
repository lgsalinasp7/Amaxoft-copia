-- Limpiar datos existentes
DELETE FROM profiles;
DELETE FROM users;
DELETE FROM user_id_sequences;

-- Recrear secuencias de IDs
INSERT INTO user_id_sequences (role_prefix, last_number) VALUES ('USST', 0);
INSERT INTO user_id_sequences (role_prefix, last_number) VALUES ('USPR', 0);
INSERT INTO user_id_sequences (role_prefix, last_number) VALUES ('USPL', 0);
INSERT INTO user_id_sequences (role_prefix, last_number) VALUES ('ASIN', 0);
INSERT INTO user_id_sequences (role_prefix, last_number) VALUES ('ASEX', 0);
INSERT INTO user_id_sequences (role_prefix, last_number) VALUES ('ADM1', 0);
INSERT INTO user_id_sequences (role_prefix, last_number) VALUES ('ADM2', 0);
INSERT INTO user_id_sequences (role_prefix, last_number) VALUES ('CEO1', 0);
INSERT INTO user_id_sequences (role_prefix, last_number) VALUES ('CEO2', 0);
INSERT INTO user_id_sequences (role_prefix, last_number) VALUES ('CEO3', 0);
INSERT INTO user_id_sequences (role_prefix, last_number) VALUES ('CEOM', 0);

-- Crear usuarios y perfiles
INSERT INTO users (email, name, role, custom_id, is_active, created_at, updated_at) VALUES ('juan.perez@email.com', 'Juan Pérez', 'USST', 'USST-000001', true, NOW(), NOW());
INSERT INTO profiles (user_id, user_type, email, phone, address, city, department, full_name, document_type, document_number, tax_regime, rut_number, company_name, nit, company_tax_regime, legal_representative_name, legal_representative_document, created_at, updated_at) VALUES ((SELECT id FROM users WHERE email = 'juan.perez@email.com'), 'NATURAL', 'juan.perez@email.com', '+57 300 123 4567', 'Calle 123 #45-67', 'Bogotá', 'Cundinamarca', 'Juan Carlos Pérez García', 'CEDULA_CIUDADANIA', '12345678', 'SIMPLIFICADO', '12345678-9', 'NULL', 'NULL', 'NULL', 'NULL', 'NULL', NOW(), NOW());

INSERT INTO users (email, name, role, custom_id, is_active, created_at, updated_at) VALUES ('maria.gonzalez@email.com', 'María González', 'USST', 'USST-000002', true, NOW(), NOW());
INSERT INTO profiles (user_id, user_type, email, phone, address, city, department, full_name, document_type, document_number, tax_regime, rut_number, company_name, nit, company_tax_regime, legal_representative_name, legal_representative_document, created_at, updated_at) VALUES ((SELECT id FROM users WHERE email = 'maria.gonzalez@email.com'), 'NATURAL', 'maria.gonzalez@email.com', '+57 300 234 5678', 'Carrera 45 #78-90', 'Medellín', 'Antioquia', 'María Elena González López', 'CEDULA_CIUDADANIA', '87654321', 'COMUN', '87654321-2', 'NULL', 'NULL', 'NULL', 'NULL', 'NULL', NOW(), NOW());

INSERT INTO users (email, name, role, custom_id, is_active, created_at, updated_at) VALUES ('carlos.rodriguez@email.com', 'Carlos Rodríguez', 'USST', 'USST-000003', true, NOW(), NOW());
INSERT INTO profiles (user_id, user_type, email, phone, address, city, department, full_name, document_type, document_number, tax_regime, rut_number, company_name, nit, company_tax_regime, legal_representative_name, legal_representative_document, created_at, updated_at) VALUES ((SELECT id FROM users WHERE email = 'carlos.rodriguez@email.com'), 'NATURAL', 'carlos.rodriguez@email.com', '+57 300 345 6789', 'Avenida 80 #12-34', 'Cali', 'Valle del Cauca', 'Carlos Alberto Rodríguez Martínez', 'CEDULA_CIUDADANIA', '11223344', 'SIMPLIFICADO', '11223344-5', 'NULL', 'NULL', 'NULL', 'NULL', 'NULL', NOW(), NOW());

INSERT INTO users (email, name, role, custom_id, is_active, created_at, updated_at) VALUES ('ana.martinez@email.com', 'Ana Martínez', 'USPR', 'USPR-000001', true, NOW(), NOW());
INSERT INTO profiles (user_id, user_type, email, phone, address, city, department, full_name, document_type, document_number, tax_regime, rut_number, company_name, nit, company_tax_regime, legal_representative_name, legal_representative_document, created_at, updated_at) VALUES ((SELECT id FROM users WHERE email = 'ana.martinez@email.com'), 'JURIDICA', 'ana.martinez@email.com', '+57 300 456 7890', 'Calle 100 #15-30', 'Bogotá', 'Cundinamarca', 'Ana María Martínez', 'CEDULA_CIUDADANIA', '55667788', 'COMUN', 'NULL', 'Martínez & Asociados', '900123456-1', 'RESPONSABLE_IVA', 'Ana María Martínez', '55667788', NOW(), NOW());

INSERT INTO users (email, name, role, custom_id, is_active, created_at, updated_at) VALUES ('luis.fernandez@email.com', 'Luis Fernández', 'USPL', 'USPL-000001', true, NOW(), NOW());
INSERT INTO profiles (user_id, user_type, email, phone, address, city, department, full_name, document_type, document_number, tax_regime, rut_number, company_name, nit, company_tax_regime, legal_representative_name, legal_representative_document, created_at, updated_at) VALUES ((SELECT id FROM users WHERE email = 'luis.fernandez@email.com'), 'JURIDICA', 'luis.fernandez@email.com', '+57 300 567 8901', 'Carrera 7 #32-10', 'Bogotá', 'Cundinamarca', 'Luis Eduardo Fernández', 'CEDULA_CIUDADANIA', '99887766', 'COMUN', 'NULL', 'Fernández Solutions', '900234567-2', 'GRAN_CONTRIBUYENTE', 'Luis Eduardo Fernández', '99887766', NOW(), NOW());

INSERT INTO users (email, name, role, custom_id, is_active, created_at, updated_at) VALUES ('pedro.silva@amaxoft.com', 'Pedro Silva', 'ASIN', 'ASIN-000001', true, NOW(), NOW());
INSERT INTO profiles (user_id, user_type, email, phone, address, city, department, full_name, document_type, document_number, tax_regime, rut_number, company_name, nit, company_tax_regime, legal_representative_name, legal_representative_document, created_at, updated_at) VALUES ((SELECT id FROM users WHERE email = 'pedro.silva@amaxoft.com'), 'NATURAL', 'pedro.silva@amaxoft.com', '+57 300 678 9012', 'Calle 80 #50-25', 'Bogotá', 'Cundinamarca', 'Pedro Antonio Silva', 'CEDULA_CIUDADANIA', '44556677', 'COMUN', 'NULL', 'NULL', 'NULL', 'NULL', 'NULL', 'NULL', NOW(), NOW());

INSERT INTO users (email, name, role, custom_id, is_active, created_at, updated_at) VALUES ('lucia.morales@amaxoft.com', 'Lucía Morales', 'ASEX', 'ASEX-000001', true, NOW(), NOW());
INSERT INTO profiles (user_id, user_type, email, phone, address, city, department, full_name, document_type, document_number, tax_regime, rut_number, company_name, nit, company_tax_regime, legal_representative_name, legal_representative_document, created_at, updated_at) VALUES ((SELECT id FROM users WHERE email = 'lucia.morales@amaxoft.com'), 'NATURAL', 'lucia.morales@amaxoft.com', '+57 300 789 0123', 'Carrera 50 #25-40', 'Medellín', 'Antioquia', 'Lucía Patricia Morales', 'CEDULA_CIUDADANIA', '33445566', 'COMUN', 'NULL', 'NULL', 'NULL', 'NULL', 'NULL', 'NULL', NOW(), NOW());

INSERT INTO users (email, name, role, custom_id, is_active, created_at, updated_at) VALUES ('admin1@amaxoft.com', 'Admin Nivel 1', 'ADM1', 'ADM1-000001', true, NOW(), NOW());
INSERT INTO profiles (user_id, user_type, email, phone, address, city, department, full_name, document_type, document_number, tax_regime, rut_number, company_name, nit, company_tax_regime, legal_representative_name, legal_representative_document, created_at, updated_at) VALUES ((SELECT id FROM users WHERE email = 'admin1@amaxoft.com'), 'NATURAL', 'admin1@amaxoft.com', '+57 300 890 1234', 'Calle 26 #68-35', 'Bogotá', 'Cundinamarca', 'Administrador Principal', 'CEDULA_CIUDADANIA', '22334455', 'COMUN', 'NULL', 'NULL', 'NULL', 'NULL', 'NULL', 'NULL', NOW(), NOW());

INSERT INTO users (email, name, role, custom_id, is_active, created_at, updated_at) VALUES ('admin2@amaxoft.com', 'Admin Nivel 2', 'ADM2', 'ADM2-000001', true, NOW(), NOW());
INSERT INTO profiles (user_id, user_type, email, phone, address, city, department, full_name, document_type, document_number, tax_regime, rut_number, company_name, nit, company_tax_regime, legal_representative_name, legal_representative_document, created_at, updated_at) VALUES ((SELECT id FROM users WHERE email = 'admin2@amaxoft.com'), 'NATURAL', 'admin2@amaxoft.com', '+57 300 901 2345', 'Carrera 15 #93-07', 'Bogotá', 'Cundinamarca', 'Administrador Secundario', 'CEDULA_CIUDADANIA', '11223344', 'COMUN', 'NULL', 'NULL', 'NULL', 'NULL', 'NULL', 'NULL', NOW(), NOW());

INSERT INTO users (email, name, role, custom_id, is_active, created_at, updated_at) VALUES ('ceo1@amaxoft.com', 'CEO Principal', 'CEO1', 'CEO1-000001', true, NOW(), NOW());
INSERT INTO profiles (user_id, user_type, email, phone, address, city, department, full_name, document_type, document_number, tax_regime, rut_number, company_name, nit, company_tax_regime, legal_representative_name, legal_representative_document, created_at, updated_at) VALUES ((SELECT id FROM users WHERE email = 'ceo1@amaxoft.com'), 'NATURAL', 'ceo1@amaxoft.com', '+57 300 012 3456', 'Calle 93 #15-20', 'Bogotá', 'Cundinamarca', 'Director General', 'CEDULA_CIUDADANIA', '00112233', 'COMUN', 'NULL', 'NULL', 'NULL', 'NULL', 'NULL', 'NULL', NOW(), NOW());

INSERT INTO users (email, name, role, custom_id, is_active, created_at, updated_at) VALUES ('ceo2@amaxoft.com', 'CEO Financiero', 'CEO2', 'CEO2-000001', true, NOW(), NOW());
INSERT INTO profiles (user_id, user_type, email, phone, address, city, department, full_name, document_type, document_number, tax_regime, rut_number, company_name, nit, company_tax_regime, legal_representative_name, legal_representative_document, created_at, updated_at) VALUES ((SELECT id FROM users WHERE email = 'ceo2@amaxoft.com'), 'NATURAL', 'ceo2@amaxoft.com', '+57 300 123 4567', 'Carrera 7 #32-10', 'Bogotá', 'Cundinamarca', 'Director Financiero', 'CEDULA_CIUDADANIA', '00998877', 'COMUN', 'NULL', 'NULL', 'NULL', 'NULL', 'NULL', 'NULL', NOW(), NOW());

INSERT INTO users (email, name, role, custom_id, is_active, created_at, updated_at) VALUES ('ceo3@amaxoft.com', 'CEO Comercial', 'CEO3', 'CEO3-000001', true, NOW(), NOW());
INSERT INTO profiles (user_id, user_type, email, phone, address, city, department, full_name, document_type, document_number, tax_regime, rut_number, company_name, nit, company_tax_regime, legal_representative_name, legal_representative_document, created_at, updated_at) VALUES ((SELECT id FROM users WHERE email = 'ceo3@amaxoft.com'), 'NATURAL', 'ceo3@amaxoft.com', '+57 300 234 5678', 'Calle 100 #15-30', 'Bogotá', 'Cundinamarca', 'Director Comercial', 'CEDULA_CIUDADANIA', '00887766', 'COMUN', 'NULL', 'NULL', 'NULL', 'NULL', 'NULL', 'NULL', NOW(), NOW());

INSERT INTO users (email, name, role, custom_id, is_active, created_at, updated_at) VALUES ('ceom@amaxoft.com', 'Gerente General', 'CEOM', 'CEOM-000001', true, NOW(), NOW());
INSERT INTO profiles (user_id, user_type, email, phone, address, city, department, full_name, document_type, document_number, tax_regime, rut_number, company_name, nit, company_tax_regime, legal_representative_name, legal_representative_document, created_at, updated_at) VALUES ((SELECT id FROM users WHERE email = 'ceom@amaxoft.com'), 'NATURAL', 'ceom@amaxoft.com', '+57 300 345 6789', 'Carrera 50 #25-40', 'Bogotá', 'Cundinamarca', 'Gerente General', 'CEDULA_CIUDADANIA', '00776655', 'COMUN', 'NULL', 'NULL', 'NULL', 'NULL', 'NULL', 'NULL', NOW(), NOW());

