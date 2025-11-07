-- ============================================
-- Script de Consultas SQL para Pruebas
-- Sistema Amaxoft - Noviembre 2025
-- ============================================

-- ============================================
-- PARTE 1: VERIFICAR USUARIOS DE PRUEBA
-- ============================================

-- Todos los usuarios con sus roles
SELECT 
    customId,
    email,
    name,
    role,
    hasCompletedPurchase,
    purchaseDate,
    membershipId,
    isActive,
    createdAt
FROM "User"
ORDER BY role, customId;

-- Usuarios sin compra completada (deben poder hacer login pero no acceder al dashboard)
SELECT 
    customId,
    email,
    name,
    role,
    hasCompletedPurchase
FROM "User"
WHERE hasCompletedPurchase = false
ORDER BY customId;

-- Usuarios CON compra completada (pueden acceder al dashboard)
SELECT 
    customId,
    email,
    name,
    role,
    hasCompletedPurchase,
    purchaseDate
FROM "User"
WHERE hasCompletedPurchase = true
ORDER BY role, customId;

-- ============================================
-- PARTE 2: VERIFICAR COTIZACIONES
-- ============================================

-- Todas las cotizaciones con detalles
SELECT 
    q.id,
    q.customId,
    q.status,
    q.totalAmount,
    q.membershipId,
    q.contractPlanId,
    u.email as clientEmail,
    u.name as clientName,
    q.createdAt,
    q.expiresAt
FROM "Quotation" q
LEFT JOIN "User" u ON q.userId = u.id
ORDER BY q.createdAt DESC;

-- Cotizaciones SIN membresía (solo servicios)
SELECT 
    q.id,
    q.customId,
    q.totalAmount,
    u.email as clientEmail,
    q.createdAt
FROM "Quotation" q
LEFT JOIN "User" u ON q.userId = u.id
WHERE q.membershipId IS NULL
ORDER BY q.createdAt DESC;

-- Cotizaciones CON membresía
SELECT 
    q.id,
    q.customId,
    q.totalAmount,
    m.name as membershipName,
    cp.name as contractPlanName,
    u.email as clientEmail,
    q.createdAt
FROM "Quotation" q
LEFT JOIN "User" u ON q.userId = u.id
LEFT JOIN "Membership" m ON q.membershipId = m.id
LEFT JOIN "ContractPlan" cp ON q.contractPlanId = cp.id
WHERE q.membershipId IS NOT NULL
ORDER BY q.createdAt DESC;

-- ============================================
-- PARTE 3: ITEMS DE COTIZACIONES
-- ============================================

-- Todos los items de la última cotización
SELECT 
    qi.id,
    qi.quotationId,
    p.name as productName,
    p.sku,
    qi.quantity,
    qi.unitPrice,
    qi.subtotal
FROM "QuotationItem" qi
LEFT JOIN "Product" p ON qi.productId = p.id
WHERE qi.quotationId = (
    SELECT id FROM "Quotation" ORDER BY createdAt DESC LIMIT 1
);

-- Contar items por cotización
SELECT 
    q.id as quotationId,
    q.customId,
    COUNT(qi.id) as itemCount,
    SUM(qi.subtotal) as itemsTotal
FROM "Quotation" q
LEFT JOIN "QuotationItem" qi ON q.id = qi.quotationId
GROUP BY q.id, q.customId
ORDER BY q.createdAt DESC;

-- ============================================
-- PARTE 4: AUDITORÍA DE ACCIONES
-- ============================================

-- Últimas 10 acciones registradas
SELECT 
    al.id,
    al.action,
    u.email as userEmail,
    u.customId,
    al.details,
    al.createdAt
FROM "AuditLog" al
LEFT JOIN "User" u ON al.userId = u.id
ORDER BY al.createdAt DESC
LIMIT 10;

-- Acciones de LOGIN
SELECT 
    al.id,
    u.email,
    u.name,
    al.ipAddress,
    al.createdAt
FROM "AuditLog" al
LEFT JOIN "User" u ON al.userId = u.id
WHERE al.action = 'LOGIN'
ORDER BY al.createdAt DESC
LIMIT 10;

-- Acciones de REGISTER
SELECT 
    al.id,
    u.email,
    u.name,
    u.role,
    u.customId,
    al.createdAt
FROM "AuditLog" al
LEFT JOIN "User" u ON al.userId = u.id
WHERE al.action = 'REGISTER'
ORDER BY al.createdAt DESC;

-- ============================================
-- PARTE 5: MEMBRESÍAS Y PRODUCTOS
-- ============================================

-- Todas las membresías disponibles
SELECT 
    id,
    name,
    price,
    discount,
    color,
    bgGradient,
    isActive
FROM "Membership"
ORDER BY price;

-- Todos los productos disponibles
SELECT 
    id,
    name,
    sku,
    basePrice,
    category,
    isActive
FROM "Product"
WHERE isActive = true
ORDER BY category, name;

-- Planes de contrato disponibles
SELECT 
    id,
    name,
    months,
    discount,
    isActive
FROM "ContractPlan"
WHERE isActive = true
ORDER BY months;

-- ============================================
-- PARTE 6: CONSULTAS ESPECÍFICAS PARA DEBUGGING
-- ============================================

-- Usuario específico con todos sus datos
SELECT 
    u.*,
    p.fullName,
    p.documentType,
    p.documentNumber,
    p.phone,
    p.address,
    p.city,
    p.department
FROM "User" u
LEFT JOIN "Profile" p ON u.id = p.userId
WHERE u.email = 'juan.perez@email.com';

-- Cotizaciones de un usuario específico con sus items
SELECT 
    q.id as quotationId,
    q.customId as quotationCustomId,
    q.status,
    q.totalAmount,
    q.createdAt,
    COUNT(qi.id) as itemsCount
FROM "Quotation" q
LEFT JOIN "QuotationItem" qi ON q.id = qi.quotationId
WHERE q.userId = (SELECT id FROM "User" WHERE email = 'juan.perez@email.com')
GROUP BY q.id
ORDER BY q.createdAt DESC;

-- ============================================
-- COMANDOS ÚTILES PARA MODIFICAR DATOS
-- ============================================

-- Activar acceso al dashboard de un usuario
-- UPDATE "User" 
-- SET "hasCompletedPurchase" = true, 
--     "purchaseDate" = NOW(),
--     "membershipId" = 'ID_DE_MEMBRESIA'
-- WHERE email = 'juan.perez@email.com';

-- Desactivar acceso al dashboard (para volver a probar)
-- UPDATE "User" 
-- SET "hasCompletedPurchase" = false, 
--     "purchaseDate" = NULL,
--     "membershipId" = NULL
-- WHERE email = 'juan.perez@email.com';

-- Cambiar estado de una cotización
-- UPDATE "Quotation" 
-- SET status = 'AUTHORIZED'
-- WHERE id = '[ID_DE_COTIZACION]';

-- Ver último registro de AuditLog
SELECT * FROM "AuditLog" 
ORDER BY createdAt DESC 
LIMIT 1;

