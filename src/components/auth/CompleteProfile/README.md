# CompleteProfile - Estructura Refactorizada

Este módulo contiene la implementación refactorizada del componente `CompleteProfileModal` siguiendo los principios de **Clean Code**.

## 📁 Estructura del Proyecto

```
CompleteProfile/
├── components/          # Componentes UI reutilizables
│   ├── AdditionalInfoFields.tsx
│   ├── DocumentsTab.tsx
│   ├── EmailSelection.tsx
│   ├── LegalPersonFields.tsx
│   ├── LocationFields.tsx
│   ├── NaturalPersonFields.tsx
│   ├── TaxDataFields.tsx
│   └── index.ts
├── hooks/              # Hooks personalizados para lógica de negocio
│   ├── useDocuments.ts
│   ├── useEmailVerification.ts
│   ├── useLocations.ts
│   ├── useLogoUpload.ts
│   ├── useTaxData.ts
│   ├── useVerificationDigit.ts
│   └── index.ts
├── types/              # Definiciones de tipos TypeScript
│   └── index.ts
└── utils/              # Funciones utilitarias
    └── parseClientName.ts
```

## 🎯 Componentes

### EmailSelection

Maneja la selección de email para autenticación (persona natural vs jurídica).

**Props:**

- `userType`: Tipo de usuario (NATURAL | JURIDICA)
- `quotationEmail`: Email de la cotización
- `useQuotationEmail`: Boolean para indicar si usa el email de cotización
- `form`, `formData`, `handleInputChange`: Gestión del formulario
- `checkEmailExists`, `checkingEmail`, `isNewUser`: Verificación de email

### LocationFields

Campos de ubicación (país, estado/departamento, ciudad, dirección).

**Props:**

- `form`, `formData`, `handleInputChange`: Gestión del formulario
- `countries`, `states`, `cities`: Datos de ubicación
- `loadingCountries`, `loadingStates`, `loadingCities`: Estados de carga

### NaturalPersonFields

Campos específicos para personas naturales (nombres, apellidos, documento, RUT).

**Props:**

- `formData`, `handleInputChange`: Gestión del formulario
- `rutDv`: Dígito verificador del RUT calculado automáticamente

### LegalPersonFields

Campos específicos para personas jurídicas (razón social, NIT, representante legal).

**Props:**

- `formData`, `handleInputChange`: Gestión del formulario
- `nitDv`: Dígito verificador del NIT calculado automáticamente

### TaxDataFields

Campos de información tributaria (CIIU, obligaciones tributarias).

**Props:**

- `form`, `formData`: Gestión del formulario
- `ciiuSections`, `ciiuCodes`, `taxObligations`: Datos fiscales
- Estados de carga correspondientes

### AdditionalInfoFields

Campos adicionales (nombre comercial, logo).

**Props:**

- `formData`, `handleInputChange`: Gestión del formulario
- `handleLogoUpload`, `photoLogoUploading`: Gestión del logo

### DocumentsTab

Pestaña de documentos (obligatorios y opcionales).

**Props:**

- `documents`: Array de documentos
- `requiredDocuments`, `optionalDocuments`: Tipos de documentos
- `DOCUMENT_LABELS`: Etiquetas de documentos
- `handleDocumentChange`: Manejador de cambios

## 🪝 Hooks Personalizados

### useLocations

Gestiona la carga de países, estados y ciudades.

**Returns:**

- `countries`, `states`, `cities`: Datos de ubicación
- `loadingCountries`, `loadingStates`, `loadingCities`: Estados de carga

### useTaxData

Gestiona la carga de secciones CIIU, códigos CIIU y obligaciones tributarias.

**Returns:**

- `ciiuSections`, `ciiuCodes`, `taxObligations`: Datos fiscales
- Estados de carga correspondientes

### useDocuments

Gestiona la subida y validación de documentos.

**Returns:**

- `documents`: Array de documentos
- `handleDocumentChange`: Función para manejar cambios
- `validateRequiredDocuments`: Validación de documentos obligatorios
- `requiredDocuments`, `optionalDocuments`: Tipos de documentos
- `DOCUMENT_LABELS`: Etiquetas de documentos

### useVerificationDigit

Calcula automáticamente los dígitos verificadores de NIT y RUT según el algoritmo de la DIAN.

**Parameters:**

- `form`: Formulario de react-hook-form
- `userType`: Tipo de usuario

**Returns:**

- `nitDv`: Dígito verificador del NIT
- `rutDv`: Dígito verificador del RUT

### useEmailVerification

Verifica si un email ya existe en el sistema.

**Parameters:**

- `quotationEmail`: Email de la cotización (opcional)

**Returns:**

- `isNewUser`: Boolean indicando si es nuevo usuario
- `checkingEmail`: Boolean indicando si está verificando
- `checkEmailExists`: Función para verificar email
- `setIsNewUser`: Setter para isNewUser

### useLogoUpload

Gestiona la subida del logo a Vercel Blob.

**Parameters:**

- `form`: Formulario de react-hook-form

**Returns:**

- `photoLogoFile`: Archivo del logo
- `photoLogoUploading`: Estado de carga
- `handleLogoUpload`: Función para subir logo

## 🔧 Utilidades

### parseClientName

Parsea un nombre completo en nombres y apellidos según las convenciones colombianas.

**Casos:**

- 2 palabras: primera = nombres, segunda = apellidos
- 3 palabras: primeras 2 = nombres, tercera = apellidos
- 4 palabras: primeras 2 = nombres, últimas 2 = apellidos
- 5+ palabras: primeras 2 = nombres, resto = apellidos

## 📝 Tipos

Todos los tipos están centralizados en `types/index.ts`:

- `CompleteProfileModalProps`
- `DocumentUpload`
- `Country`, `State`, `City`
- `CiiuSection`, `CiiuCode`
- `TaxObligation`

## ✅ Ventajas de esta Refactorización

1. **Separación de Responsabilidades**: Cada hook y componente tiene una única responsabilidad.
2. **Reutilización**: Los hooks y componentes son reutilizables.
3. **Mantenibilidad**: Es más fácil encontrar y modificar código específico.
4. **Testabilidad**: Cada pieza puede ser testeada independientemente.
5. **Legibilidad**: El componente principal es mucho más limpio y fácil de entender.
6. **Principios SOLID**: Se respetan los principios de diseño de software.

## 🔄 Migración

El archivo original se respaldó como `CompleteProfileModal.backup.tsx`.

Para revertir los cambios si es necesario:

```bash
cp CompleteProfileModal.backup.tsx CompleteProfileModal.tsx
```

## 📊 Métricas de Mejora

- **Líneas de código del componente principal**: Reducido de ~1716 a ~434 líneas (75% de reducción)
- **Número de componentes**: De 1 monolítico a 7 componentes modulares
- **Número de hooks**: 6 hooks personalizados extraídos
- **Complejidad ciclomática**: Significativamente reducida
