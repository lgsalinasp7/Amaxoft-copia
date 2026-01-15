# Guía de Implementación - Vercel Blob Storage

## Descripción

Este proyecto utiliza [Vercel Blob Storage](https://vercel.com/docs/storage/vercel-blob) para almacenar imágenes y archivos de manera segura y escalable.

## Configuración Inicial

### 1. Crear Blob Store en Vercel

1. Ve a tu proyecto en [Vercel Dashboard](https://vercel.com/dashboard)
2. Settings → Storage → Connect Store → Blob
3. Sigue las instrucciones para crear el store
4. La variable `BLOB_READ_WRITE_TOKEN` se agregará automáticamente

### 2. Configurar Variables Locales

```bash
# Vincular proyecto local con Vercel
vercel link

# Descargar variables de entorno (incluye BLOB_READ_WRITE_TOKEN)
vercel env pull
```

### 3. Configurar Next.js para Imágenes Remotas

En `next.config.mjs`, agregar el dominio de Vercel Blob:

```javascript
images: {
  // ... otras configuraciones
  remotePatterns: [
    {
      protocol: "https",
      hostname: "**.public.blob.vercel-storage.com",
    },
  ],
},
```

## API de Upload

### Endpoint: `POST /api/upload/image`

Sube una imagen a Vercel Blob Storage.

#### Request

```
POST /api/upload/image?filename=imagen.png&folder=memberships
Content-Type: application/octet-stream
Body: [archivo binario]
```

#### Parámetros Query

| Parámetro | Tipo   | Requerido | Descripción                         |
| --------- | ------ | --------- | ----------------------------------- |
| filename  | string | Sí        | Nombre del archivo (ej: "logo.png") |
| folder    | string | No        | Carpeta destino (default: "images") |

#### Response (éxito)

```json
{
  "success": true,
  "data": {
    "url": "https://xxx.public.blob.vercel-storage.com/images/123-logo.png",
    "pathname": "images/123-logo.png"
  }
}
```

#### Response (error)

```json
{
  "success": false,
  "error": "Tipo de archivo no permitido. Use JPG, PNG, WEBP o GIF."
}
```

#### Límites

- **Tamaño máximo**: 4.5 MB (límite de server uploads en Vercel)
- **Tipos permitidos**: JPG, JPEG, PNG, WEBP, GIF

## Componentes Reutilizables

### ImageUploader

Componente para subir imágenes con preview y validación.

```tsx
import { ImageUploader } from "@/components/dashboard/settings/shared/ImageUploader";

// Uso básico
<ImageUploader
  label="Imagen del producto"
  value={formData.image}
  onChange={(url) => setFormData({ ...formData, image: url })}
/>

// Con carpeta personalizada
<ImageUploader
  label="Avatar"
  value={user.avatar}
  onChange={(url) => updateAvatar(url)}
  folder="avatars"
  required
/>
```

#### Props

| Prop     | Tipo                  | Requerido | Default    | Descripción                      |
| -------- | --------------------- | --------- | ---------- | -------------------------------- |
| label    | string                | Sí        | -          | Etiqueta del campo               |
| value    | string                | No        | ""         | URL actual de la imagen          |
| onChange | (url: string) => void | Sí        | -          | Callback cuando cambia la imagen |
| folder   | string                | No        | "images"   | Carpeta en Blob Storage          |
| accept   | string                | No        | "image/\*" | Tipos de archivo aceptados       |
| required | boolean               | No        | false      | Si el campo es requerido         |

## Hook Personalizado (useImageUpload)

Para mayor control, usa el hook `useImageUpload`:

```tsx
import { useImageUpload } from "@/hooks/useImageUpload";

function MyComponent() {
  const { uploadImage, isUploading, error } = useImageUpload();

  const handleFileSelect = async (file: File) => {
    const result = await uploadImage(file, "products");
    if (result.success) {
      console.log("URL:", result.url);
    }
  };

  return (
    <div>
      <input
        type="file"
        onChange={(e) => e.target.files?.[0] && handleFileSelect(e.target.files[0])}
        disabled={isUploading}
      />
      {isUploading && <span>Subiendo...</span>}
      {error && <span className="text-red-500">{error}</span>}
    </div>
  );
}
```

## Ejemplos de Uso

### 1. Formulario de Membresía

```tsx
// src/components/dashboard/settings/memberships/MembershipFormModal.tsx
<ImageUploader
  label="Imagen de la Tarjeta"
  value={formData.imageThumbnail}
  onChange={(value) => setFormData({ ...formData, imageThumbnail: value })}
  folder="memberships"
/>
```

### 2. Formulario de Producto

```tsx
// Ejemplo para productos
<ImageUploader
  label="Imagen del Producto"
  value={formData.imageThumbnail}
  onChange={(value) => setFormData({ ...formData, imageThumbnail: value })}
  folder="products"
/>
```

### 3. Avatar de Usuario

```tsx
// Ejemplo para avatares
<ImageUploader
  label="Foto de Perfil"
  value={user.avatar}
  onChange={handleAvatarChange}
  folder="avatars"
/>
```

### 4. Upload Programático (sin componente)

```tsx
async function uploadFile(file: File, folder: string = "images") {
  const response = await fetch(
    `/api/upload/image?filename=${encodeURIComponent(file.name)}&folder=${folder}`,
    {
      method: "POST",
      body: file,
    }
  );

  const result = await response.json();

  if (result.success) {
    return result.data.url;
  } else {
    throw new Error(result.error);
  }
}

// Uso
const imageUrl = await uploadFile(myFile, "products");
```

## Estructura de Carpetas en Blob Storage

```
blob-storage/
├── images/          # Imágenes generales
├── memberships/     # Imágenes de membresías
├── products/        # Imágenes de productos
├── services/        # Imágenes de servicios
├── avatars/         # Avatares de usuarios
└── documents/       # Documentos (PDFs, etc.)
```

## Troubleshooting

### Error: "hostname is not configured"

**Causa**: El dominio de Vercel Blob no está en `next.config.mjs`

**Solución**: Agregar `remotePatterns` en la configuración de `images`:

```javascript
remotePatterns: [
  {
    protocol: "https",
    hostname: "**.public.blob.vercel-storage.com",
  },
],
```

### Error: "BLOB_READ_WRITE_TOKEN not found"

**Causa**: Variable de entorno no configurada

**Solución**:

```bash
vercel link
vercel env pull
```

### Error: "File too large"

**Causa**: Archivo excede 4.5 MB (límite de server uploads)

**Solución**: Comprimir imagen antes de subir o usar client uploads para archivos grandes.

### Imagen no se muestra después de subir

**Causa**: Cache del navegador o Next.js Image Optimization

**Solución**:

1. Hacer hard refresh (Ctrl+Shift+R)
2. Verificar que la URL sea correcta en la BD
3. Verificar `remotePatterns` en config

## Referencias

- [Vercel Blob Documentation](https://vercel.com/docs/storage/vercel-blob)
- [Next.js Image Optimization](https://nextjs.org/docs/app/building-your-application/optimizing/images)
- [Next.js Remote Patterns](https://nextjs.org/docs/app/api-reference/components/image#remotepatterns)
