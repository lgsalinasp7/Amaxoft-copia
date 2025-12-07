"use client";

import React, { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Upload, X, Link as LinkIcon } from "lucide-react";
import Image from "next/image";

interface ImageUploaderProps {
  label: string;
  value?: string;
  onChange: (value: string) => void;
  accept?: string;
  required?: boolean;
}

export function ImageUploader({
  label,
  value,
  onChange,
  accept = "image/*",
  required = false,
}: ImageUploaderProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [inputMode, setInputMode] = useState<"url" | "file">(value ? "url" : "file");
  const [urlInput, setUrlInput] = useState(value || "");

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Para simplificar, solo guardamos el nombre del archivo
      // En producción, deberías subir el archivo a un servicio de almacenamiento
      const reader = new FileReader();
      reader.onloadend = () => {
        // Por ahora, solo guardamos la ruta relativa
        // En producción, esto debería ser la URL del archivo subido
        onChange(`/${file.name}`);
      };
      reader.readAsDataURL(file);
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
            <Button
              type="button"
              variant="destructive"
              size="sm"
              onClick={handleRemove}
            >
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
                <Upload className="w-12 h-12 text-gray-400" />
                <div className="text-center">
                  <p className="text-sm text-gray-600">Haz clic para seleccionar una imagen</p>
                  <p className="text-xs text-gray-500 mt-1">PNG, JPG, WEBP hasta 10MB</p>
                </div>
                <Input
                  ref={fileInputRef}
                  type="file"
                  accept={accept}
                  onChange={handleFileChange}
                  className="hidden"
                  id={`image-upload-${label}`}
                />
                <Button type="button" variant="outline" onClick={() => fileInputRef.current?.click()}>
                  Seleccionar archivo
                </Button>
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
