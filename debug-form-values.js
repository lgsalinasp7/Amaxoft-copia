// Script para debuggear los valores del formulario
console.log("🔍 [DEBUG-FORM-VALUES] Analizando valores del formulario...");

// Simular el estado inicial del formulario
const initialState = {
  email: "",
  password: "",
  confirmPassword: "",
  phone: "",
  address: "",
  city: "",
  department: "",
  fullName: "",
  documentType: "CEDULA_CIUDADANIA",
  documentNumber: "",
  taxRegime: "SIMPLIFICADO",
  rutNumber: "",
  acceptDataPolicy: false,
  acceptTerms: false,
  acceptMarketing: false,
};

console.log("📝 [DEBUG-FORM-VALUES] Estado inicial del formulario:");
console.log(JSON.stringify(initialState, null, 2));

// Simular los valores que se están enviando desde el formulario
const formValues = {
  email: "test.cotizacion@amaxoft.com",
  password: "Test123456!",
  confirmPassword: "Test123456!",
  phone: "+57 300 123 4567",
  address: "Calle 123 #45-67",
  city: "Bogotá",
  department: "Cundinamarca",
  fullName: "Juan Pérez González",
  documentType: "CEDULA_CIUDADANIA",
  documentNumber: "1234567890",
  taxRegime: "SIMPLIFICADO",
  rutNumber: "123456789-0",
  acceptDataPolicy: true,
  acceptTerms: true,
  acceptMarketing: false,
};

console.log("\n📝 [DEBUG-FORM-VALUES] Valores del formulario:");
console.log(JSON.stringify(formValues, null, 2));

// Verificar si hay campos vacíos o undefined
console.log("\n🔍 [DEBUG-FORM-VALUES] Verificando campos vacíos:");
Object.entries(formValues).forEach(([key, value]) => {
  const isEmpty = value === "" || value === null || value === undefined;
  const isBoolean = typeof value === "boolean";
  const isValid = !isEmpty || isBoolean;

  console.log(
    `  ${isValid ? "✅" : "❌"} ${key}: ${value} ${isValid ? "(válido)" : "(vacío/inválido)"}`
  );
});

// Verificar campos requeridos específicamente
const requiredFields = [
  "email",
  "password",
  "confirmPassword",
  "phone",
  "address",
  "city",
  "department",
  "fullName",
  "documentNumber",
  "acceptDataPolicy",
  "acceptTerms",
];

console.log("\n🔍 [DEBUG-FORM-VALUES] Verificando campos requeridos:");
requiredFields.forEach((field) => {
  const value = formValues[field];
  const isValid = value !== "" && value !== null && value !== undefined;

  console.log(
    `  ${isValid ? "✅" : "❌"} ${field}: ${value} ${isValid ? "(válido)" : "(faltante)"}`
  );
});

console.log("\n🎯 [DEBUG-FORM-VALUES] Análisis completado");
