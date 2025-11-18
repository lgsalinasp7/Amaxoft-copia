// Mock de autenticación para pruebas sin Supabase
import {
  AuthUser,
  LoginCredentials,
  RegisterCredentials,
  AuthResponse,
  UserType,
} from "@/types/auth";
import { UserRole } from "@prisma/client";

// Usuarios de prueba en memoria
const mockUsers: AuthUser[] = [
  {
    id: "1",
    email: "visitante@amaxoft.com",
    role: UserRole.USST, // Usuario Estándar
    profile: {
      id: "1",
      userId: "1",
      userType: "NATURAL" as any,
      email: "visitante@amaxoft.com",
      phone: "+57 300 123 4567",
      address: "Calle 123 #45-67",
      city: "Bogotá",
      department: "Cundinamarca",
      fullName: "Juan Pérez",
      documentType: "CEDULA_CIUDADANIA" as any,
      documentNumber: "12345678",
      taxRegime: "SIMPLIFICADO" as any,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  },
  {
    id: "2",
    email: "usuario@amaxoft.com",
    role: UserRole.USPR, // Usuario Premium
    profile: {
      id: "2",
      userId: "2",
      userType: "NATURAL" as any,
      email: "usuario@amaxoft.com",
      phone: "+57 300 234 5678",
      address: "Carrera 45 #78-90",
      city: "Medellín",
      department: "Antioquia",
      fullName: "María González",
      documentType: "CEDULA_CIUDADANIA" as any,
      documentNumber: "87654321",
      taxRegime: "COMUN" as any,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  },
  {
    id: "3",
    email: "asesor@amaxoft.com",
    role: UserRole.ASIN, // Asesor Interno
    profile: {
      id: "3",
      userId: "3",
      userType: "NATURAL" as any,
      email: "asesor@amaxoft.com",
      phone: "+57 300 345 6789",
      address: "Avenida 80 #12-34",
      city: "Cali",
      department: "Valle del Cauca",
      fullName: "Carlos Rodríguez",
      documentType: "CEDULA_CIUDADANIA" as any,
      documentNumber: "11223344",
      taxRegime: "COMUN" as any,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  },
  {
    id: "4",
    email: "admin@amaxoft.com",
    role: UserRole.ADM1, // Administrador Nivel 1
    profile: {
      id: "4",
      userId: "4",
      userType: "JURIDICA" as any,
      email: "admin@amaxoft.com",
      phone: "+57 300 456 7890",
      address: "Calle 100 #15-30",
      city: "Bogotá",
      department: "Cundinamarca",
      companyName: "Empresa Administradora S.A.S",
      nit: "900123456-7",
      companyTaxRegime: "RESPONSABLE_IVA" as any,
      legalRepresentativeName: "Ana Martínez",
      legalRepresentativeDocument: "98765432",
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  },
];

export class MockAuthService {
  // Obtener usuario actual
  static async getCurrentUser(): Promise<AuthUser | null> {
    try {
      // Simular verificación de sesión
      const sessionUser = localStorage.getItem("mock-session");
      if (!sessionUser) return null;

      const user = JSON.parse(sessionUser);
      return user;
    } catch (error) {
      console.error("Error getting current user:", error);
      return null;
    }
  }

  // Iniciar sesión
  static async login(credentials: LoginCredentials): Promise<AuthResponse> {
    try {
      // Buscar usuario
      const user = mockUsers.find((u) => u.email === credentials.email);

      if (!user) {
        return { user: null as any, session: null, error: "Usuario no encontrado" };
      }

      // Simular validación de contraseña (en producción sería real)
      if (credentials.password !== "amaxoft2025") {
        return { user: null as any, session: null, error: "Contraseña incorrecta" };
      }

      // Guardar sesión
      localStorage.setItem("mock-session", JSON.stringify(user));

      return { user, session: { user } };
    } catch (error) {
      return {
        user: null as any,
        session: null,
        error: error instanceof Error ? error.message : "Error desconocido",
      };
    }
  }

  // Registro
  static async register(credentials: RegisterCredentials): Promise<AuthResponse> {
    try {
      // Verificar si el usuario ya existe
      const existingUser = mockUsers.find((u) => u.email === credentials.email);
      if (existingUser) {
        return { user: null as any, session: null, error: "El usuario ya existe" };
      }

      // Crear nuevo usuario
      const newUser: AuthUser = {
        id: (mockUsers.length + 1).toString(),
        email: credentials.email,
        role: UserRole.USST,
        profile: {
          id: (mockUsers.length + 1).toString(),
          userId: (mockUsers.length + 1).toString(),
          userType: credentials.userType || UserType.NATURAL,
          email: credentials.email,
          phone: credentials.phone,
          address: credentials.address || "",
          city: credentials.city || "",
          department: credentials.department || "",
          fullName: credentials.fullName,
          documentType: credentials.documentType,
          documentNumber: credentials.documentNumber,
          taxRegime: credentials.taxRegime,
          rutNumber: credentials.rutNumber,
          companyName: credentials.companyName,
          nit: credentials.nit,
          companyTaxRegime: credentials.companyTaxRegime,
          legalRepresentativeName: credentials.legalRepresentativeName,
          legalRepresentativeDocument: credentials.legalRepresentativeDocument,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      };

      // Agregar a la lista de usuarios
      mockUsers.push(newUser);

      // Guardar sesión
      localStorage.setItem("mock-session", JSON.stringify(newUser));

      return { user: newUser, session: { user: newUser } };
    } catch (error) {
      return {
        user: null as any,
        session: null,
        error: error instanceof Error ? error.message : "Error desconocido",
      };
    }
  }

  // Cerrar sesión
  static async logout(): Promise<{ error?: string }> {
    try {
      localStorage.removeItem("mock-session");
      return {};
    } catch (error) {
      return { error: error instanceof Error ? error.message : "Error desconocido" };
    }
  }

  // Verificar si el usuario está autenticado
  static async isAuthenticated(): Promise<boolean> {
    try {
      const sessionUser = localStorage.getItem("mock-session");
      return !!sessionUser;
    } catch (error) {
      return false;
    }
  }

  // Obtener sesión actual
  static async getSession() {
    try {
      const sessionUser = localStorage.getItem("mock-session");
      return sessionUser ? JSON.parse(sessionUser) : null;
    } catch (error) {
      return null;
    }
  }
}
