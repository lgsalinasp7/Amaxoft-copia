/**
 * Página de Creación Manual de Tenant
 *
 * Permite a los administradores crear nuevos tenants manualmente,
 * seleccionando el tipo de aplicación y configurando los datos básicos.
 */

"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Building2, Loader2, Search, Package } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { toast } from "sonner";
import { productRegistry, getEnabledProducts } from "@/registry";
import type { ProductConfig } from "@/registry";
import type { TenantPlan } from "@/modules/tenants";

interface UserSearchResult {
  id: string;
  customId: string;
  name: string | null;
  email: string;
  companyName: string | null;
}

export default function NuevaTenantPage() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [products, setProducts] = useState<ProductConfig[]>([]);
  const [userSearch, setUserSearch] = useState("");
  const [searchResults, setSearchResults] = useState<UserSearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  // Form state
  const [formData, setFormData] = useState({
    userId: "",
    selectedUser: null as UserSearchResult | null,
    appType: "gestion-adm",
    name: "",
    email: "",
    phone: "",
    nit: "",
    address: "",
    city: "",
    plan: "PRO" as TenantPlan,
  });

  // Cargar productos disponibles
  useEffect(() => {
    const enabledProducts = getEnabledProducts();
    setProducts(enabledProducts);
  }, []);

  // Buscar usuarios
  const searchUsers = async (query: string) => {
    if (query.length < 3) {
      setSearchResults([]);
      return;
    }

    setIsSearching(true);
    try {
      const response = await fetch(`/api/users/search?q=${encodeURIComponent(query)}`);
      if (response.ok) {
        const data = await response.json();
        setSearchResults(data.data || []);
      }
    } catch (error) {
      console.error("Error buscando usuarios:", error);
    } finally {
      setIsSearching(false);
    }
  };

  // Seleccionar usuario
  const selectUser = (user: UserSearchResult) => {
    setFormData((prev) => ({
      ...prev,
      userId: user.id,
      selectedUser: user,
      name: user.companyName || user.name || "",
      email: user.email,
    }));
    setSearchResults([]);
    setUserSearch("");
  };

  // Manejar cambios en el formulario
  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  // Enviar formulario
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validaciones
    if (!formData.userId) {
      toast.error("Selecciona un usuario propietario");
      return;
    }
    if (!formData.name.trim()) {
      toast.error("El nombre de la empresa es requerido");
      return;
    }
    if (!formData.email.trim()) {
      toast.error("El email es requerido");
      return;
    }

    setIsSubmitting(true);

    try {
      // Obtener la configuración del producto seleccionado
      const productConfig = productRegistry[formData.appType];
      const schemaPath = productConfig?.schemaPath || `prisma/tenant-schemas/${formData.appType}.prisma`;

      const response = await fetch("/api/tenants", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: formData.userId,
          appType: formData.appType,
          schemaPath: schemaPath,
          name: formData.name.trim(),
          email: formData.email.trim(),
          phone: formData.phone.trim() || undefined,
          nit: formData.nit.trim() || undefined,
          address: formData.address.trim() || undefined,
          city: formData.city.trim() || undefined,
          plan: formData.plan,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Error al crear la empresa");
      }

      const data = await response.json();

      toast.success("Empresa creada exitosamente", {
        description: `${formData.name} está pendiente de aprovisionamiento`,
      });

      router.push(`/dashboard/empresas/${data.data.id}`);
    } catch (error) {
      toast.error("Error al crear empresa", {
        description: error instanceof Error ? error.message : "Error desconocido",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Obtener producto seleccionado
  const selectedProduct = products.find((p) => p.id === formData.appType);

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="outline" size="icon" onClick={() => router.back()}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Nueva Empresa</h1>
          <p className="text-gray-500 dark:text-gray-400">
            Crear un nuevo tenant manualmente
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="grid gap-6 lg:grid-cols-3">
        {/* Columna Principal */}
        <div className="space-y-6 lg:col-span-2">
          {/* Selección de Usuario */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Search className="h-5 w-5" />
                Usuario Propietario
              </CardTitle>
              <CardDescription>
                Busca y selecciona el usuario que será propietario de esta empresa
              </CardDescription>
            </CardHeader>
            <CardContent>
              {formData.selectedUser ? (
                <div className="flex items-center justify-between rounded-lg border bg-green-50 p-4 dark:bg-green-900/20">
                  <div>
                    <p className="font-medium">{formData.selectedUser.name || "Sin nombre"}</p>
                    <p className="text-sm text-gray-500">{formData.selectedUser.email}</p>
                    <p className="text-xs text-gray-400">ID: {formData.selectedUser.customId}</p>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      setFormData((prev) => ({
                        ...prev,
                        userId: "",
                        selectedUser: null,
                      }))
                    }
                  >
                    Cambiar
                  </Button>
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                    <Input
                      placeholder="Buscar por nombre, email o código..."
                      value={userSearch}
                      onChange={(e) => {
                        setUserSearch(e.target.value);
                        searchUsers(e.target.value);
                      }}
                      className="pl-10"
                    />
                  </div>
                  {isSearching && (
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Buscando...
                    </div>
                  )}
                  {searchResults.length > 0 && (
                    <div className="rounded-lg border bg-white dark:bg-gray-800">
                      {searchResults.map((user) => (
                        <button
                          key={user.id}
                          type="button"
                          onClick={() => selectUser(user)}
                          className="w-full border-b p-3 text-left hover:bg-gray-50 last:border-b-0 dark:hover:bg-gray-700"
                        >
                          <p className="font-medium">{user.name || "Sin nombre"}</p>
                          <p className="text-sm text-gray-500">{user.email}</p>
                          <p className="text-xs text-gray-400">
                            {user.customId} {user.companyName && `• ${user.companyName}`}
                          </p>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Tipo de Aplicación */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="h-5 w-5" />
                Tipo de Aplicación
              </CardTitle>
              <CardDescription>
                Selecciona el producto/aplicación que usará esta empresa
              </CardDescription>
            </CardHeader>
            <CardContent>
              <RadioGroup
                value={formData.appType}
                onValueChange={(value) => handleChange("appType", value)}
                className="grid gap-4 md:grid-cols-2"
              >
                {products.map((product) => (
                  <div key={product.id}>
                    <RadioGroupItem
                      value={product.id}
                      id={product.id}
                      className="peer sr-only"
                    />
                    <Label
                      htmlFor={product.id}
                      className="flex cursor-pointer flex-col rounded-lg border-2 border-gray-200 p-4 hover:border-gray-300 peer-data-[state=checked]:border-blue-500 peer-data-[state=checked]:bg-blue-50 dark:border-gray-700 dark:peer-data-[state=checked]:border-blue-500 dark:peer-data-[state=checked]:bg-blue-900/20"
                    >
                      <span className="font-semibold">{product.name}</span>
                      <span className="text-sm text-gray-500">{product.description}</span>
                      <span className="mt-2 text-xs text-gray-400">
                        Schema: {product.schemaPath}
                      </span>
                    </Label>
                  </div>
                ))}
              </RadioGroup>
            </CardContent>
          </Card>

          {/* Datos de la Empresa */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="h-5 w-5" />
                Datos de la Empresa
              </CardTitle>
              <CardDescription>Información básica del tenant</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="name">Nombre de la Empresa *</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => handleChange("name", e.target.value)}
                    placeholder="Ej: Restaurante El Buen Sabor"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="nit">NIT</Label>
                  <Input
                    id="nit"
                    value={formData.nit}
                    onChange={(e) => handleChange("nit", e.target.value)}
                    placeholder="Ej: 900.123.456-7"
                  />
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="email">Email de Contacto *</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleChange("email", e.target.value)}
                    placeholder="contacto@empresa.com"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Teléfono</Label>
                  <Input
                    id="phone"
                    value={formData.phone}
                    onChange={(e) => handleChange("phone", e.target.value)}
                    placeholder="300 123 4567"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="address">Dirección</Label>
                <Textarea
                  id="address"
                  value={formData.address}
                  onChange={(e) => handleChange("address", e.target.value)}
                  placeholder="Cra 50 # 60-70, Local 101"
                  rows={2}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="city">Ciudad</Label>
                <Input
                  id="city"
                  value={formData.city}
                  onChange={(e) => handleChange("city", e.target.value)}
                  placeholder="Medellín"
                />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Columna Lateral */}
        <div className="space-y-6">
          {/* Plan */}
          <Card>
            <CardHeader>
              <CardTitle>Plan</CardTitle>
              <CardDescription>Selecciona el plan para esta empresa</CardDescription>
            </CardHeader>
            <CardContent>
              <Select
                value={formData.plan}
                onValueChange={(value) => handleChange("plan", value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="BASIC">
                    <div>
                      <span className="font-medium">Básico</span>
                      <p className="text-xs text-gray-500">5 usuarios, 100 órdenes/mes</p>
                    </div>
                  </SelectItem>
                  <SelectItem value="PRO">
                    <div>
                      <span className="font-medium">Profesional</span>
                      <p className="text-xs text-gray-500">15 usuarios, 500 órdenes/mes</p>
                    </div>
                  </SelectItem>
                  <SelectItem value="ENTERPRISE">
                    <div>
                      <span className="font-medium">Empresarial</span>
                      <p className="text-xs text-gray-500">Ilimitado</p>
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </CardContent>
          </Card>

          {/* Resumen del Producto */}
          {selectedProduct && (
            <Card>
              <CardHeader>
                <CardTitle>Producto Seleccionado</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <p className="font-semibold text-lg">{selectedProduct.name}</p>
                  <p className="text-sm text-gray-500">{selectedProduct.description}</p>
                </div>
                <div className="border-t pt-3">
                  <p className="text-xs font-medium text-gray-500 uppercase">Características</p>
                  <ul className="mt-2 space-y-1">
                    {selectedProduct.features
                      .filter((f) => f.enabled)
                      .slice(0, 5)
                      .map((feature) => (
                        <li key={feature.id} className="text-sm text-gray-600 flex items-center gap-2">
                          <span className="h-1.5 w-1.5 rounded-full bg-green-500" />
                          {feature.name}
                        </li>
                      ))}
                  </ul>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Acciones */}
          <Card>
            <CardContent className="pt-6">
              <Button type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Creando...
                  </>
                ) : (
                  <>
                    <Building2 className="mr-2 h-4 w-4" />
                    Crear Empresa
                  </>
                )}
              </Button>
              <p className="mt-3 text-center text-xs text-gray-500">
                La empresa se creará en estado &quot;Pendiente&quot; y deberá ser aprovisionada manualmente.
              </p>
            </CardContent>
          </Card>
        </div>
      </form>
    </div>
  );
}
