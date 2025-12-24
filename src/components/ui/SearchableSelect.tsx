"use client";

import * as React from "react";
import { Check, ChevronsUpDown, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";

interface SearchableSelectOption {
  value: string;
  label: string;
  searchText?: string;
}

interface SearchableSelectProps {
  options: SearchableSelectOption[];
  value?: string;
  onValueChange: (value: string) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  disabled?: boolean;
  className?: string;
  emptyMessage?: string;
  renderOption?: (option: SearchableSelectOption) => React.ReactNode;
}

export function SearchableSelect({
  options,
  value,
  onValueChange,
  placeholder = "Seleccione una opción",
  searchPlaceholder = "Buscar...",
  disabled = false,
  className,
  emptyMessage = "No se encontraron resultados",
  renderOption,
}: SearchableSelectProps) {
  const [searchQuery, setSearchQuery] = React.useState("");
  const [isOpen, setIsOpen] = React.useState(false);

  // Filtrar opciones basándose en la búsqueda
  const filteredOptions = React.useMemo(() => {
    if (!searchQuery) return options;

    const query = searchQuery.toLowerCase();
    return options.filter((option) => {
      const searchText = option.searchText || option.label;
      return (
        option.value.toLowerCase().includes(query) ||
        searchText.toLowerCase().includes(query)
      );
    });
  }, [options, searchQuery]);

  // Encontrar la opción seleccionada
  const selectedOption = options.find((opt) => opt.value === value);

  // Resetear búsqueda cuando se cierra
  React.useEffect(() => {
    if (!isOpen) {
      setSearchQuery("");
    }
  }, [isOpen]);

  return (
    <Select
      value={value}
      onValueChange={onValueChange}
      disabled={disabled}
      open={isOpen}
      onOpenChange={setIsOpen}
    >
      <SelectTrigger className={cn("min-h-[44px] h-auto py-2", className)}>
        <SelectValue placeholder={placeholder}>
          {selectedOption && (
            <span className="block truncate text-left w-full pr-6">
              {renderOption ? renderOption(selectedOption) : selectedOption.label}
            </span>
          )}
        </SelectValue>
      </SelectTrigger>
      <SelectContent className="min-w-[calc(100vw-2rem)] sm:min-w-[450px] max-w-[550px]">
        {/* Input de búsqueda */}
        <div className="sticky top-0 z-10 bg-white border-b px-2 py-2">
          <div className="relative">
            <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder={searchPlaceholder}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-8 h-9"
              onKeyDown={(e) => {
                // Prevenir que el Select se cierre al escribir
                e.stopPropagation();
              }}
            />
          </div>
        </div>

        {/* Lista de opciones filtradas */}
        <div className="max-h-[300px] overflow-y-auto">
          {filteredOptions.length === 0 ? (
            <div className="py-6 text-center text-sm text-gray-500">{emptyMessage}</div>
          ) : (
            filteredOptions.map((option) => (
              <SelectItem
                key={option.value}
                value={option.value}
                textValue={option.label}
                className="py-3"
              >
                {renderOption ? renderOption(option) : option.label}
              </SelectItem>
            ))
          )}
        </div>
      </SelectContent>
    </Select>
  );
}

