// Script para debuggear los campos del formulario de registro
console.log("🔍 [DEBUG-FORM] Analizando campos del formulario de registro...");

// Simular los datos que se están enviando desde el formulario
const formData = {
  email: "test.cotizacion@amaxoft.com",
  password: "Test123456!",
  confirmPassword: "Test123456!",
  userType: "NATURAL",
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

console.log("📝 [DEBUG-FORM] Datos del formulario:");
console.log(JSON.stringify(formData, null, 2));

// Verificar campos requeridos según el schema
const requiredFields = [
  "email",
  "password",
  "confirmPassword",
  "userType",
  "phone",
  "address",
  "city",
  "department",
  "acceptDataPolicy",
  "acceptTerms",
];

console.log("\n🔍 [DEBUG-FORM] Verificando campos requeridos:");
requiredFields.forEach((field) => {
  const hasField = formData.hasOwnProperty(field);
  const value = formData[field];
  const isValid = hasField && value !== "" && value !== null && value !== undefined;

  console.log(
    `  ${hasField ? "✅" : "❌"} ${field}: ${value} ${isValid ? "(válido)" : "(inválido)"}`
  );
});

// Verificar campos específicos para persona natural
if (formData.userType === "NATURAL") {
  console.log("\n👤 [DEBUG-FORM] Verificando campos de persona natural:");
  const naturalFields = ["fullName", "documentType", "documentNumber"];
  naturalFields.forEach((field) => {
    const hasField = formData.hasOwnProperty(field);
    const value = formData[field];
    const isValid = hasField && value !== "" && value !== null && value !== undefined;

    console.log(
      `  ${hasField ? "✅" : "❌"} ${field}: ${value} ${isValid ? "(válido)" : "(inválido)"}`
    );
  });
}

console.log("\n🎯 [DEBUG-FORM] Análisis completado");
