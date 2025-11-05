import { z } from 'zod'

// Esquema de validación para login
export const loginSchema = z.object({
  email: z
    .string()
    .min(1, 'El email es requerido')
    .email('El email no es válido'),
  password: z
    .string()
    .min(1, 'La contraseña es requerida')
    .min(6, 'La contraseña debe tener al menos 6 caracteres'),
})

// Esquema de validación para registro
export const registerSchema = z
  .object({
    name: z
      .string()
      .min(1, 'El nombre es requerido')
      .min(2, 'El nombre debe tener al menos 2 caracteres'),
    email: z
      .string()
      .min(1, 'El email es requerido')
      .email('El email no es válido'),
    password: z
      .string()
      .min(1, 'La contraseña es requerida')
      .min(6, 'La contraseña debe tener al menos 6 caracteres')
      .regex(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
        'La contraseña debe contener al menos una mayúscula, una minúscula y un número'
      ),
    confirmPassword: z.string().min(1, 'Confirma tu contraseña'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Las contraseñas no coinciden',
    path: ['confirmPassword'],
  })

// Esquema de validación para dirección
export const addressSchema = z.object({
  street: z
    .string()
    .min(1, 'La calle es requerida')
    .min(5, 'La dirección debe tener al menos 5 caracteres'),
  city: z
    .string()
    .min(1, 'La ciudad es requerida')
    .min(2, 'La ciudad debe tener al menos 2 caracteres'),
  state: z
    .string()
    .min(1, 'El estado es requerido')
    .min(2, 'El estado debe tener al menos 2 caracteres'),
  postalCode: z
    .string()
    .min(1, 'El código postal es requerido')
    .regex(/^\d{5}$/, 'El código postal debe tener 5 dígitos'),
  country: z.string().default('México'),
  isDefault: z.boolean().default(false),
})

// Esquema de validación para producto
export const productSchema = z.object({
  name: z
    .string()
    .min(1, 'El nombre del producto es requerido')
    .min(3, 'El nombre debe tener al menos 3 caracteres'),
  description: z
    .string()
    .min(1, 'La descripción es requerida')
    .min(10, 'La descripción debe tener al menos 10 caracteres'),
  price: z
    .number()
    .min(0, 'El precio debe ser mayor o igual a 0')
    .positive('El precio debe ser positivo'),
  stock: z
    .number()
    .int('El stock debe ser un número entero')
    .min(0, 'El stock debe ser mayor o igual a 0'),
  sku: z
    .string()
    .min(1, 'El SKU es requerido')
    .min(3, 'El SKU debe tener al menos 3 caracteres'),
  categoryId: z.string().min(1, 'La categoría es requerida'),
  images: z.array(z.string().url('La imagen debe ser una URL válida')).min(1, 'Al menos una imagen es requerida'),
})

// Esquema de validación para categoría
export const categorySchema = z.object({
  name: z
    .string()
    .min(1, 'El nombre de la categoría es requerido')
    .min(2, 'El nombre debe tener al menos 2 caracteres'),
  description: z.string().optional(),
  image: z.string().url('La imagen debe ser una URL válida').optional(),
})

// Esquema de validación para review
export const reviewSchema = z.object({
  rating: z
    .number()
    .min(1, 'La calificación es requerida')
    .max(5, 'La calificación debe ser entre 1 y 5'),
  comment: z
    .string()
    .min(1, 'El comentario es requerido')
    .min(10, 'El comentario debe tener al menos 10 caracteres')
    .max(500, 'El comentario no puede exceder 500 caracteres'),
})

// Esquema de validación para orden
export const orderSchema = z.object({
  addressId: z.string().min(1, 'La dirección es requerida'),
  paymentMethod: z.enum(['CREDIT_CARD', 'DEBIT_CARD', 'PAYPAL', 'BANK_TRANSFER', 'CASH']),
  notes: z.string().optional(),
})

// Esquema de validación para búsqueda
export const searchSchema = z.object({
  query: z.string().optional(),
  category: z.string().optional(),
  minPrice: z.number().min(0).optional(),
  maxPrice: z.number().min(0).optional(),
  sortBy: z.enum(['name', 'price', 'createdAt']).optional(),
  sortOrder: z.enum(['asc', 'desc']).optional(),
})

// Tipos inferidos de los esquemas
export type LoginFormData = z.infer<typeof loginSchema>
export type RegisterFormData = z.infer<typeof registerSchema>
export type AddressFormData = z.infer<typeof addressSchema>
export type ProductFormData = z.infer<typeof productSchema>
export type CategoryFormData = z.infer<typeof categorySchema>
export type ReviewFormData = z.infer<typeof reviewSchema>
export type OrderFormData = z.infer<typeof orderSchema>
export type SearchFormData = z.infer<typeof searchSchema>
