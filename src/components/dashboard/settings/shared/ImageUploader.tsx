"use client";

import React, { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Upload, X, Link as LinkIcon, Loader2 } from "lucide-react";
import Image from "next/image";
import { toast } from "sonner";

interface ImageUploaderProps {
  label: string;
  value?: string;
  onChange: (value: string) => void;
  accept?: string;
  required?: boolean;
  folder?: string;
}

export function ImageUploader({
  label,
  value,
  onChange,
  accept = "image/*",
  required = false,
  folder = "images",
}: ImageUploaderProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [inputMode, setInputMode] = useState<"url" | "file">(value ? "url" : "file");
  const [urlInput, setUrlInput] = useState(value || "");
  const [isUploading, setIsUploading] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validar tipo de archivo
    const allowedTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];
    if (!allowedTypes.includes(file.type)) {
      toast.error("Tipo de archivo no permitido", {
        description: "Use JPG, PNG, WEBP o GIF.",
      });
      return;
    }

    // Validar tamaño (max 4.5MB - límite de Vercel Blob para server uploads)
    const maxSize = 4.5 * 1024 * 1024;
    if (file.size > maxSize) {
      toast.error("Archivo muy grande", {
        description: "El tamaño máximo es 4.5MB.",
      });
      return;
    }

    setIsUploading(true);

    try {
      // Patrón recomendado por Vercel: enviar file como body, filename como query param
      const response = await fetch(
        `/api/upload/image?filename=${encodeURIComponent(file.name)}&folder=${folder}`,
        {
          method: "POST",
          body: file,
        }
      );

      const result = await response.json();

      if (result.success) {
        onChange(result.data.url);
        toast.success("Imagen subida", {
          description: "La imagen se subió correctamente.",
        });
      } else {
        toast.error("Error al subir imagen", {
          description: result.error || "Intente nuevamente.",
        });
      }
    } catch (error) {
      console.error("Error uploading image:", error);
      toast.error("Error al subir imagen", {
        description: "Error de conexión. Intente nuevamente.",
      });
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleUrlChange = (url: string) => {
    setUrlInput(url);
    onChange(url);
  };

  const handleRemove = () => {
    onChange("");
    setUrlInput("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <div className="space-y-2">
      <Label>
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </Label>

      {/* Vista previa de imagen */}
      {value && (
        <div className="relative">
          <div className="relative w-full h-48 border-2 border-gray-200 rounded-lg overflow-hidden bg-gray-100">
            <Image
              src={value}
              alt={label}
              fill
              className="object-cover"
              onError={() => {
                console.error("Error loading image:", value);
              }}
            />
          </div>
          <div className="flex gap-2 mt-2">
            <Button type="button" variant="destructive" size="sm" onClick={handleRemove}>
              <X className="w-4 h-4 mr-2" />
              Eliminar imagen
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setInputMode(inputMode === "url" ? "file" : "url")}
            >
              {inputMode === "url" ? (
                <>
                  <Upload className="w-4 h-4 mr-2" />
                  Cambiar a archivo
                </>
              ) : (
                <>
                  <LinkIcon className="w-4 h-4 mr-2" />
                  Cambiar a URL
                </>
              )}
            </Button>
          </div>
        </div>
      )}

      {/* Modo de entrada: URL o Archivo */}
      {!value && (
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
              Subir archivo
            </Button>
          </div>

          {inputMode === "url" ? (
            <Input
              type="text"
              placeholder="/ruta/a/imagen.png o https://ejemplo.com/imagen.png"
              value={urlInput}
              onChange={(e) => handleUrlChange(e.target.value)}
            />
          ) : (
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6">
              <div className="flex flex-col items-center justify-center space-y-4">
                {isUploading ? (
                  <>
                    <Loader2 className="w-12 h-12 text-blue-500 animate-spin" />
                    <p className="text-sm text-gray-600">Subiendo imagen...</p>
                  </>
                ) : (
                  <>
                    <Upload className="w-12 h-12 text-gray-400" />
                    <div className="text-center">
                      <p className="text-sm text-gray-600">Haz clic para seleccionar una imagen</p>
                      <p className="text-xs text-gray-500 mt-1">PNG, JPG, WEBP hasta 4.5MB</p>
                    </div>
                    <Input
                      ref={fileInputRef}
                      type="file"
                      accept={accept}
                      onChange={handleFileChange}
                      className="hidden"
                      id={`image-upload-${label}`}
                    />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={isUploading}
                    >
                      Seleccionar archivo
                    </Button>
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      <p className="text-xs text-gray-500">
        Puedes ingresar una ruta relativa (ej: /memPro.png) o una URL completa
      </p>
    </div>
  );
}
