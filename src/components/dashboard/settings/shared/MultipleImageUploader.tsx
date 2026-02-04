"use client";

import React, { useRef, useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Upload, X, Link as LinkIcon, Loader2, ArrowUp, ArrowDown } from "lucide-react";
import Image from "next/image";
import { toast } from "sonner";

interface MultipleImageUploaderProps {
  label: string;
  value?: string[]; // Array de URLs
  onChange: (value: string[]) => void;
  accept?: string;
  required?: boolean;
  folder?: string;
  maxImages?: number;
}

export function MultipleImageUploader({
  label,
  value = [],
  onChange,
  accept = "image/*",
  required = false,
  folder = "images",
  maxImages = 10,
}: MultipleImageUploaderProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [inputMode, setInputMode] = useState<"url" | "file">("file");
  const [urlInput, setUrlInput] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [images, setImages] = useState<string[]>(value);

  // Sincronizar imágenes cuando cambia el value prop
  useEffect(() => {
    setImages(value || []);
  }, [value]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    // Validar que no exceda el máximo
    if (images.length + files.length > maxImages) {
      toast.error("Demasiadas imágenes", {
        description: `Puedes subir máximo ${maxImages} imágenes. Actualmente tienes ${images.length}.`,
      });
      return;
    }

    // Validar tipos de archivo
    const allowedTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];
    const invalidFiles = files.filter((file) => !allowedTypes.includes(file.type));
    if (invalidFiles.length > 0) {
      toast.error("Tipo de archivo no permitido", {
        description: "Use JPG, PNG, WEBP o GIF.",
      });
      return;
    }

    // Validar tamaño (max 4.5MB por archivo)
    const maxSize = 4.5 * 1024 * 1024;
    const oversizedFiles = files.filter((file) => file.size > maxSize);
    if (oversizedFiles.length > 0) {
      toast.error("Archivo muy grande", {
        description: "El tamaño máximo por archivo es 4.5MB.",
      });
      return;
    }

    setIsUploading(true);

    try {
      const uploadedUrls: string[] = [];

      // Subir cada archivo secuencialmente
      for (const file of files) {
        try {
          const response = await fetch(
            `/api/upload/image?filename=${encodeURIComponent(file.name)}&folder=${folder}`,
            {
              method: "POST",
              body: file,
            }
          );

          const result = await response.json();

          if (result.success) {
            uploadedUrls.push(result.data.url);
          } else {
            toast.error(`Error al subir ${file.name}`, {
              description: result.error || "Intente nuevamente.",
            });
          }
        } catch (error) {
          console.error(`Error uploading ${file.name}:`, error);
          toast.error(`Error al subir ${file.name}`, {
            description: "Error de conexión. Intente nuevamente.",
          });
        }
      }

      if (uploadedUrls.length > 0) {
        const newImages = [...images, ...uploadedUrls];
        setImages(newImages);
        onChange(newImages);
        toast.success(`${uploadedUrls.length} imagen(es) subida(s)`, {
          description: "Las imágenes se subieron correctamente.",
        });
      }
    } catch (error) {
      console.error("Error uploading images:", error);
      toast.error("Error al subir imágenes", {
        description: "Error de conexión. Intente nuevamente.",
      });
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleUrlAdd = () => {
    if (!urlInput.trim()) {
      toast.error("URL vacía", {
        description: "Ingresa una URL válida.",
      });
      return;
    }

    if (images.length >= maxImages) {
      toast.error("Demasiadas imágenes", {
        description: `Puedes agregar máximo ${maxImages} imágenes.`,
      });
      return;
    }

    const newImages = [...images, urlInput.trim()];
    setImages(newImages);
    onChange(newImages);
    setUrlInput("");
    toast.success("Imagen agregada", {
      description: "La URL se agregó correctamente.",
    });
  };

  const handleRemove = (index: number) => {
    const newImages = images.filter((_, i) => i !== index);
    setImages(newImages);
    onChange(newImages);
    toast.success("Imagen eliminada", {
      description: "La imagen se eliminó correctamente.",
    });
  };

  const handleMoveUp = (index: number) => {
    if (index === 0) return;
    const newImages = [...images];
    [newImages[index - 1], newImages[index]] = [newImages[index], newImages[index - 1]];
    setImages(newImages);
    onChange(newImages);
  };

  const handleMoveDown = (index: number) => {
    if (index === images.length - 1) return;
    const newImages = [...images];
    [newImages[index], newImages[index + 1]] = [newImages[index + 1], newImages[index]];
    setImages(newImages);
    onChange(newImages);
  };

  return (
    <div className="space-y-2">
      <Label>
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
        <span className="text-xs text-gray-500 ml-2">
          ({images.length}/{maxImages})
        </span>
      </Label>

      {/* Grid de imágenes existentes */}
      {images.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {images.map((imageUrl, index) => (
            <div key={index} className="relative group">
              <div className="relative w-full aspect-square border-2 border-gray-200 rounded-lg overflow-hidden bg-gray-100">
                <Image
                  src={imageUrl}
                  alt={`${label} ${index + 1}`}
                  fill
                  className="object-cover"
                  onError={() => {
                    console.error("Error loading image:", imageUrl);
                  }}
                />
                {/* Overlay con controles */}
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1">
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => handleMoveUp(index)}
                    disabled={index === 0}
                    className="h-8 w-8 p-0"
                    title="Mover arriba"
                  >
                    <ArrowUp className="w-4 h-4" />
                  </Button>
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    onClick={() => handleRemove(index)}
                    className="h-8 w-8 p-0"
                    title="Eliminar"
                  >
                    <X className="w-4 h-4" />
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => handleMoveDown(index)}
                    disabled={index === images.length - 1}
                    className="h-8 w-8 p-0"
                    title="Mover abajo"
                  >
                    <ArrowDown className="w-4 h-4" />
                  </Button>
                </div>
              </div>
              <p className="text-xs text-gray-500 mt-1 text-center truncate" title={imageUrl}>
                Imagen {index + 1}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Modo de entrada: URL o Archivo */}
      {images.length < maxImages && (
        <div className="space-y-2">
          <div className="flex gap-2 mb-2">
            <Button
              type="button"
              variant={inputMode === "url" ? "default" : "outline"}
              size="sm"
              onClick={() => setInputMode("url")}
            >
              <LinkIcon className="w-4 h-4 mr-2" />
              Ingresar URL
            </Button>
            <Button
              type="button"
              variant={inputMode === "file" ? "default" : "outline"}
              size="sm"
              onClick={() => setInputMode("file")}
            >
              <Upload className="w-4 h-4 mr-2" />
              Subir archivo(s)
            </Button>
          </div>

          {inputMode === "url" ? (
            <div className="flex gap-2">
              <Input
                type="text"
                placeholder="/ruta/a/imagen.png o https://ejemplo.com/imagen.png"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleUrlAdd();
                  }
                }}
              />
              <Button type="button" onClick={handleUrlAdd} disabled={!urlInput.trim()}>
                Agregar
              </Button>
            </div>
          ) : (
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6">
              <div className="flex flex-col items-center justify-center space-y-4">
                {isUploading ? (
                  <>
                    <Loader2 className="w-12 h-12 text-blue-500 animate-spin" />
                    <p className="text-sm text-gray-600">Subiendo imágenes...</p>
                  </>
                ) : (
                  <>
                    <Upload className="w-12 h-12 text-gray-400" />
                    <div className="text-center">
                      <p className="text-sm text-gray-600">
                        Haz clic para seleccionar una o más imágenes
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        PNG, JPG, WEBP hasta 4.5MB cada una
                      </p>
                      <p className="text-xs text-gray-400 mt-1">
                        Puedes seleccionar múltiples archivos a la vez
                      </p>
                    </div>
                    <Input
                      ref={fileInputRef}
                      type="file"
                      accept={accept}
                      onChange={handleFileChange}
                      className="hidden"
                      id={`multiple-image-upload-${label}`}
                      multiple
                    />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={isUploading}
                    >
                      Seleccionar archivo(s)
                    </Button>
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {images.length >= maxImages && (
        <p className="text-xs text-amber-600">
          Has alcanzado el límite de {maxImages} imágenes. Elimina alguna para agregar más.
        </p>
      )}

      <p className="text-xs text-gray-500">
        Puedes ingresar rutas relativas (ej: /imagen.png) o URLs completas. Las imágenes se
        mostrarán en el orden que las agregues.
      </p>
    </div>
  );
}
