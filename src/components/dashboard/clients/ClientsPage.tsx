"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  Users,
  UserPlus,
  Search,
  Filter,
  ChevronLeft,
  ChevronRight,
  Eye,
  Edit,
  Mail,
  Phone,
  MapPin,
  CheckCircle,
} from "lucide-react";
import { UserRole } from "@/types/auth-extended";
import KPICard from "../shared/KPICard";
import CreateUserModal from "./CreateUserModal";
import UserDetailModal from "./UserDetailModal";
import ProfileValidationModal from "./ProfileValidationModal";

interface ClientsPageProps {
  userRole: UserRole;
  userId: string;
}

interface User {
  id: string;
  customId: string;
  name: string;
  email: string;
  role: UserRole;
  isActive: boolean;
  phone?: string;
  city?: string;
  department?: string;
  companyName?: string;
  createdAt: string;
  hasCompletedPurchase: boolean;
}

// Roles de clientes
const CLIENT_ROLES: UserRole[] = ["USST", "USPR", "USPL", "USSS"];
// Roles de equipo interno
const TEAM_ROLES: UserRole[] = ["ASIN", "ASEX", "ADM1", "ADM2", "CEO1", "CEO2", "CEO3", "CEOM"];
// Roles administrativos que pueden crear usuarios
const ADMIN_ROLES: UserRole[] = ["ADM1", "ADM2", "CEO1", "CEO2", "CEO3", "CEOM"];

const ROLE_NAMES: Record<UserRole, string> = {
  USST: "Cliente Estándar",
  USPR: "Cliente Pro",
  USPL: "Cliente Plus",
  USSS: "Cliente Servicios",
  ASIN: "Asesor Interno",
  ASEX: "Asesor Externo",
  ADM1: "Administrador",
  ADM2: "Administrador Senior",
  CEO1: "CEO",
  CEO2: "CEO",
  CEO3: "CEO",
  CEOM: "CEO Master",
};

const ROLE_COLORS: Record<UserRole, string> = {
  USST: "bg-blue-100 text-blue-700",
  USPR: "bg-purple-100 text-purple-700",
  USPL: "bg-indigo-100 text-indigo-700",
  USSS: "bg-green-100 text-green-700",
  ASIN: "bg-amber-100 text-amber-700",
  ASEX: "bg-orange-100 text-orange-700",
  ADM1: "bg-red-100 text-red-700",
  ADM2: "bg-red-100 text-red-700",
  CEO1: "bg-gray-100 text-gray-700",
  CEO2: "bg-gray-100 text-gray-700",
  CEO3: "bg-gray-100 text-gray-700",
  CEOM: "bg-gray-100 text-gray-700",
};

export default function ClientsPage({ userRole, userId }: ClientsPageProps) {
  const [activeTab, setActiveTab] = useState<"clients" | "team">("clients");
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("ALL");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isProfileValidationModalOpen, setIsProfileValidationModalOpen] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const itemsPerPage = 10;

  const canCreateUser = ADMIN_ROLES.includes(userRole);
  const currentRoles = activeTab === "clients" ? CLIENT_ROLES : TEAM_ROLES;

  const loadUsers = useCallback(async () => {
    setIsLoading(true);
    try {
      // Cargar todos los usuarios sin filtro de rol (la API solo acepta un rol a la vez)
      // Filtrarlos en el frontend según la pestaña activa
      const params = new URLSearchParams();

      if (roleFilter !== "ALL") {
        params.append("role", roleFilter);
      }

      if (statusFilter !== "ALL") {
        params.append("isActive", statusFilter === "ACTIVE" ? "true" : "false");
      }

      params.append("page", currentPage.toString());
      params.append("limit", "100"); // Cargar más para poder filtrar por pestaña

      if (searchTerm) {
        params.append("search", searchTerm);
      }

      const response = await fetch(`/api/users?${params.toString()}`);
      if (response.ok) {
        const responseData = await response.json();
        const usersData = responseData.data || {};
        const usersArray = usersData.users || [];

        const transformedUsers: User[] = usersArray.map((u: any) => ({
          id: u.id,
          customId: u.customId || u.role,
          name: u.name || "Sin nombre",
          email: u.email || "Sin email",
          role: u.role,
          isActive: u.isActive ?? true,
          phone: u.profile?.phone,
          city: u.profile?.city,
          department: u.profile?.department,
          companyName: u.companyName || u.profile?.companyName,
          createdAt: u.createdAt,
          hasCompletedPurchase: u.hasCompletedPurchase ?? false,
        }));

        // Filtrar por roles según la pestaña activa
        const filteredByTab = transformedUsers.filter((u) => currentRoles.includes(u.role));

        // Aplicar filtro de rol adicional si está seleccionado
        const finalFiltered =
          roleFilter !== "ALL" ? filteredByTab.filter((u) => u.role === roleFilter) : filteredByTab;

        setUsers(finalFiltered);
        setTotalPages(Math.ceil(finalFiltered.length / itemsPerPage));
      }
    } catch (error) {
      console.error("Error loading users:", error);
    } finally {
      setIsLoading(false);
    }
  }, [currentPage, roleFilter, statusFilter, searchTerm, currentRoles]);

  // Cargar usuarios
  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  // Filtrar por búsqueda local
  const filteredUsers = users.filter((u) => {
    const searchLower = searchTerm.toLowerCase();
    return (
      u.name.toLowerCase().includes(searchLower) ||
      u.email.toLowerCase().includes(searchLower) ||
      u.customId.toLowerCase().includes(searchLower) ||
      (u.companyName && u.companyName.toLowerCase().includes(searchLower))
    );
  });

  // Calcular estadísticas
  const stats = {
    total: users.length,
    active: users.filter((u) => u.isActive).length,
    inactive: users.filter((u) => !u.isActive).length,
    withPurchase: users.filter((u) => u.hasCompletedPurchase).length,
  };

  // Formatear fecha
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("es-CO", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

  // Manejar acciones
  const handleViewUser = (user: User) => {
    setSelectedUserId(user.id);
    setIsDetailModalOpen(true);
  };

  const handleEditUser = (user: User) => {
    setSelectedUserId(user.id);
    setIsDetailModalOpen(true);
  };

  const handleValidateProfile = (user: User) => {
    setSelectedUserId(user.id);
    setIsProfileValidationModalOpen(true);
  };

  const handleCreateUser = () => {
    setIsCreateModalOpen(true);
  };

  const handleUserCreated = () => {
    loadUsers();
  };

  const handleUserUpdated = () => {
    loadUsers();
  };

  return (
    <div>
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-4">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Clientes y Usuarios</h1>
          <p className="text-gray-500 text-sm mt-0.5">Gestiona clientes y usuarios del sistema</p>
        </div>
        {canCreateUser && activeTab === "team" && (
          <button
            onClick={handleCreateUser}
            className="flex items-center gap-2 px-4 py-2 bg-[#166099] text-white rounded-lg hover:bg-[#0d4a75] transition-colors text-sm font-medium"
          >
            <UserPlus className="w-4 h-4" />
            Crear Usuario
          </button>
        )}
      </div>

      {/* Cards de KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
        <KPICard
          title="Total"
          value={stats.total}
          icon={Users}
          iconColor="text-blue-600"
          iconBgColor="bg-blue-50"
        />
        <KPICard
          title="Activos"
          value={stats.active}
          icon={Users}
          iconColor="text-green-600"
          iconBgColor="bg-green-50"
        />
        <KPICard
          title="Inactivos"
          value={stats.inactive}
          icon={Users}
          iconColor="text-gray-600"
          iconBgColor="bg-gray-50"
        />
        {activeTab === "clients" && (
          <KPICard
            title="Con Compra"
            value={stats.withPurchase}
            icon={Users}
            iconColor="text-purple-600"
            iconBgColor="bg-purple-50"
          />
        )}
      </div>

      {/* Pestañas */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 mb-4">
        <div className="flex border-b border-gray-200">
          <button
            onClick={() => {
              setActiveTab("clients");
              setCurrentPage(1);
              setRoleFilter("ALL");
            }}
            className={`flex-1 px-6 py-3 text-sm font-medium transition-colors ${
              activeTab === "clients"
                ? "text-[#166099] border-b-2 border-[#166099] bg-blue-50"
                : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
            }`}
          >
            Clientes
          </button>
          <button
            onClick={() => {
              setActiveTab("team");
              setCurrentPage(1);
              setRoleFilter("ALL");
            }}
            className={`flex-1 px-6 py-3 text-sm font-medium transition-colors ${
              activeTab === "team"
                ? "text-[#166099] border-b-2 border-[#166099] bg-blue-50"
                : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
            }`}
          >
            Usuarios
          </button>
        </div>
      </div>

      {/* Filtros y búsqueda */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 mb-4">
        <div className="p-3 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          {/* Búsqueda */}
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Buscar por nombre, email o código..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#166099] focus:border-transparent text-sm"
            />
          </div>

          {/* Filtros */}
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-gray-400" />
            <select
              value={roleFilter}
              onChange={(e) => {
                setRoleFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-[#166099] focus:border-transparent"
            >
              <option value="ALL">Todos los roles</option>
              {currentRoles.map((role) => (
                <option key={role} value={role}>
                  {ROLE_NAMES[role]}
                </option>
              ))}
            </select>
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-[#166099] focus:border-transparent"
            >
              <option value="ALL">Todos los estados</option>
              <option value="ACTIVE">Activos</option>
              <option value="INACTIVE">Inactivos</option>
            </select>
          </div>
        </div>
      </div>

      {/* Tabla de usuarios */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-4 py-2 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Código
                </th>
                <th className="px-4 py-2 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Nombre
                </th>
                <th className="px-4 py-2 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Email
                </th>
                <th className="px-4 py-2 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Rol
                </th>
                <th className="px-4 py-2 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Contacto
                </th>
                <th className="px-4 py-2 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Estado
                </th>
                <th className="px-4 py-2 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Fecha
                </th>
                <th className="px-4 py-2 text-center text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {isLoading ? (
                <tr>
                  <td colSpan={8} className="px-4 py-8 text-center">
                    <div className="flex items-center justify-center">
                      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-[#166099]"></div>
                    </div>
                  </td>
                </tr>
              ) : filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-8 text-center text-gray-500 text-sm">
                    No se encontraron usuarios
                  </td>
                </tr>
              ) : (
                filteredUsers.map((user) => (
                  <tr key={user.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-2">
                      <span className="font-semibold text-sm text-[#166099]">{user.customId}</span>
                    </td>
                    <td className="px-4 py-2">
                      <div>
                        <p className="font-medium text-sm text-gray-900">{user.name}</p>
                        {user.companyName && (
                          <p className="text-xs text-gray-500">{user.companyName}</p>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-2">
                      <div className="flex items-center gap-1">
                        <Mail className="w-3 h-3 text-gray-400" />
                        <span className="text-sm text-gray-700">{user.email}</span>
                      </div>
                    </td>
                    <td className="px-4 py-2">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${ROLE_COLORS[user.role] || "bg-gray-100 text-gray-700"}`}
                      >
                        {ROLE_NAMES[user.role] || user.role}
                      </span>
                    </td>
                    <td className="px-4 py-2">
                      <div className="text-xs text-gray-600">
                        {user.phone && (
                          <div className="flex items-center gap-1">
                            <Phone className="w-3 h-3" />
                            <span>{user.phone}</span>
                          </div>
                        )}
                        {user.city && (
                          <div className="flex items-center gap-1 mt-1">
                            <MapPin className="w-3 h-3" />
                            <span>
                              {user.city}, {user.department}
                            </span>
                          </div>
                        )}
                        {!user.phone && !user.city && (
                          <span className="text-gray-400">Sin información</span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-2">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                          user.isActive ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                        }`}
                      >
                        {user.isActive ? "Activo" : "Inactivo"}
                      </span>
                    </td>
                    <td className="px-4 py-2">
                      <span className="text-sm text-gray-600">{formatDate(user.createdAt)}</span>
                    </td>
                    <td className="px-4 py-2">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          onClick={() => handleViewUser(user)}
                          title="Ver detalle"
                          className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors text-gray-600"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        {canCreateUser && (
                          <>
                            <button
                              onClick={() => handleEditUser(user)}
                              title="Editar"
                              className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors text-blue-600"
                            >
                              <Edit className="w-3.5 h-3.5" />
                            </button>
                            {CLIENT_ROLES.includes(user.role) && (
                              <button
                                onClick={() => handleValidateProfile(user)}
                                title="Validar Perfil"
                                className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors text-green-600"
                              >
                                <CheckCircle className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Paginación */}
        {!isLoading && filteredUsers.length > 0 && (
          <div className="px-4 py-2 bg-gray-50 border-t border-gray-200 flex items-center justify-between">
            <p className="text-xs text-gray-600">
              Mostrando {(currentPage - 1) * itemsPerPage + 1} a{" "}
              {Math.min(currentPage * itemsPerPage, filteredUsers.length)} de {filteredUsers.length}{" "}
              usuarios
            </p>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="p-1.5 rounded-lg border border-gray-200 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <span className="px-3 py-1 text-xs font-medium text-gray-700">
                Página {currentPage} de {totalPages}
              </span>
              <button
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="p-1.5 rounded-lg border border-gray-200 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Modales */}
      <CreateUserModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSuccess={handleUserCreated}
      />
      <UserDetailModal
        isOpen={isDetailModalOpen}
        onClose={() => {
          setIsDetailModalOpen(false);
          setSelectedUserId(null);
        }}
        userId={selectedUserId}
        canEdit={canCreateUser}
        onUpdate={handleUserUpdated}
      />
      {selectedUserId && (
        <ProfileValidationModal
          isOpen={isProfileValidationModalOpen}
          onClose={() => {
            setIsProfileValidationModalOpen(false);
            setSelectedUserId(null);
          }}
          userId={selectedUserId}
          onValidationComplete={() => {
            loadUsers();
            setIsProfileValidationModalOpen(false);
          }}
        />
      )}
    </div>
  );
}
