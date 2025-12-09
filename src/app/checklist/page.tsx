"use client";

import { useState, useEffect } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { CheckCircle2, XCircle, Download, RotateCcw, Home } from "lucide-react";
import Link from "next/link";

// Clave para localStorage
const STORAGE_KEY = "amaxoft-checklist-progress";

interface ChecklistItem {
  id: string;
  text: string;
  section: string;
  subsection: string;
}

interface ChecklistProgress {
  [key: string]: boolean;
}

export default function ChecklistPage() {
  const [items, setItems] = useState<ChecklistItem[]>([]);
  const [progress, setProgress] = useState<ChecklistProgress>({});
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set());

  // Cargar progreso desde localStorage
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        setProgress(JSON.parse(saved));
      } catch (e) {
        console.error("Error loading progress:", e);
      }
    }
  }, []);

  // Parsear el markdown y extraer items del checklist
  useEffect(() => {
    // Intentar cargar desde la ruta API
    fetch("/api/checklist-content")
      .then((res) => res.text())
      .then((text) => {
        const parsed = parseChecklistMarkdown(text);
        setItems(parsed);
        // Expandir todas las secciones por defecto
        const sections = new Set(parsed.map((item) => item.section));
        setExpandedSections(sections);
      })
      .catch((err) => {
        console.error("Error loading checklist:", err);
        // Si no se puede cargar el archivo, usar datos hardcodeados básicos
        setItems([]);
      });
  }, []);

  // Guardar progreso en localStorage
  const saveProgress = (newProgress: ChecklistProgress) => {
    setProgress(newProgress);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newProgress));
  };

  // Toggle de item
  const toggleItem = (id: string) => {
    const newProgress = {
      ...progress,
      [id]: !progress[id],
    };
    saveProgress(newProgress);
  };

  // Toggle de sección expandida
  const toggleSection = (section: string) => {
    const newExpanded = new Set(expandedSections);
    if (newExpanded.has(section)) {
      newExpanded.delete(section);
    } else {
      newExpanded.add(section);
    }
    setExpandedSections(newExpanded);
  };

  // Calcular progreso
  const totalItems = items.length;
  const completedItems = Object.values(progress).filter(Boolean).length;
  const percentage = totalItems > 0 ? Math.round((completedItems / totalItems) * 100) : 0;

  // Agrupar items por sección y subsección
  const groupedItems = items.reduce(
    (acc, item) => {
      if (!acc[item.section]) {
        acc[item.section] = {};
      }
      if (!acc[item.section][item.subsection]) {
        acc[item.section][item.subsection] = [];
      }
      acc[item.section][item.subsection].push(item);
      return acc;
    },
    {} as Record<string, Record<string, ChecklistItem[]>>
  );

  // Resetear progreso
  const resetProgress = () => {
    if (confirm("¿Estás seguro de que quieres resetear todo el progreso?")) {
      saveProgress({});
    }
  };

  // Exportar progreso
  const exportProgress = () => {
    const data = {
      fecha: new Date().toISOString(),
      totalItems,
      completedItems,
      percentage,
      progress,
      items: items.map((item) => ({
        ...item,
        completed: progress[item.id] || false,
      })),
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `checklist-progress-${new Date().toISOString().split("T")[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4 max-w-6xl">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                Checklist de Pruebas - AMAXOFT Admin
              </h1>
              <p className="text-gray-600">
                Marca los items que ya has probado. Tu progreso se guarda automáticamente.
              </p>
            </div>
            <Link href="/">
              <Button variant="outline" className="flex items-center gap-2">
                <Home className="h-4 w-4" />
                Inicio
              </Button>
            </Link>
          </div>

          {/* Barra de progreso */}
          <Card className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-4">
                <div className="text-2xl font-bold text-gray-900">
                  {completedItems} / {totalItems}
                </div>
                <div className="text-lg text-gray-600">{percentage}% completado</div>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  onClick={exportProgress}
                  className="flex items-center gap-2"
                >
                  <Download className="h-4 w-4" />
                  Exportar
                </Button>
                <Button
                  variant="outline"
                  onClick={resetProgress}
                  className="flex items-center gap-2"
                >
                  <RotateCcw className="h-4 w-4" />
                  Resetear
                </Button>
              </div>
            </div>
            <Progress value={percentage} className="h-3" />
          </Card>
        </div>

        {/* Checklist */}
        <div className="space-y-4">
          {Object.entries(groupedItems).map(([section, subsections]) => {
            const sectionItems = Object.values(subsections).flat();
            const sectionCompleted = sectionItems.filter((item) => progress[item.id]).length;
            const sectionTotal = sectionItems.length;
            const sectionPercentage =
              sectionTotal > 0 ? Math.round((sectionCompleted / sectionTotal) * 100) : 0;

            return (
              <Card key={section} className="overflow-hidden">
                <button
                  onClick={() => toggleSection(section)}
                  className="w-full p-4 bg-gray-100 hover:bg-gray-200 transition-colors flex items-center justify-between"
                >
                  <div className="flex items-center gap-4">
                    <div className="text-xl font-semibold text-gray-900">{section}</div>
                    <div className="text-sm text-gray-600">
                      {sectionCompleted} / {sectionTotal} completados ({sectionPercentage}%)
                    </div>
                  </div>
                  <div className="text-gray-600">{expandedSections.has(section) ? "▼" : "▶"}</div>
                </button>

                {expandedSections.has(section) && (
                  <div className="p-4 space-y-6">
                    {Object.entries(subsections).map(([subsection, subsectionItems]) => (
                      <div key={subsection} className="border-l-2 border-blue-200 pl-4">
                        <h3 className="text-lg font-semibold text-gray-800 mb-3">{subsection}</h3>
                        <div className="space-y-2">
                          {subsectionItems.map((item) => (
                            <div
                              key={item.id}
                              className="flex items-start gap-3 p-2 rounded hover:bg-gray-50 transition-colors"
                            >
                              <Checkbox
                                id={item.id}
                                checked={progress[item.id] || false}
                                onCheckedChange={() => toggleItem(item.id)}
                                className="mt-1"
                              />
                              <label
                                htmlFor={item.id}
                                className={`flex-1 cursor-pointer ${
                                  progress[item.id] ? "text-gray-500 line-through" : "text-gray-900"
                                }`}
                              >
                                {item.text}
                              </label>
                              {progress[item.id] && (
                                <CheckCircle2 className="h-5 w-5 text-green-500 flex-shrink-0" />
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            );
          })}
        </div>

        {/* Footer */}
        <div className="mt-8 text-center text-sm text-gray-500">
          <p>
            Este checklist es solo para pruebas. Puedes eliminar esta página cuando termines sin
            afectar el proyecto.
          </p>
          <p className="mt-2">
            Ruta: <code className="bg-gray-200 px-2 py-1 rounded">/checklist</code>
          </p>
        </div>
      </div>
    </div>
  );
}

// Función para parsear el markdown y extraer items del checklist
function parseChecklistMarkdown(markdown: string): ChecklistItem[] {
  const items: ChecklistItem[] = [];
  const lines = markdown.split("\n");

  let currentSection = "";
  let currentSubsection = "";
  let itemCounter = 0;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();

    // Detectar sección principal (##) pero no el índice
    if (line.startsWith("## ") && !line.startsWith("###") && !line.includes("ÍNDICE")) {
      currentSection = line.replace("## ", "").trim();
      continue;
    }

    // Detectar subsección (###)
    if (line.startsWith("### ")) {
      currentSubsection = line.replace("### ", "").trim();
      continue;
    }

    // Detectar items del checklist (- [ ])
    // Formato: - [ ] **Texto** - Descripción
    const checklistMatch = line.match(/^-\s*\[\s*\]\s*\*\*(.+?)\*\*\s*-\s*(.+)$/);
    if (checklistMatch) {
      const title = checklistMatch[1].trim();
      const description = checklistMatch[2].trim();
      itemCounter++;
      items.push({
        id: `item-${itemCounter}`,
        text: `${title} - ${description}`,
        section: currentSection || "Sin sección",
        subsection: currentSubsection || "Sin subsección",
      });
    }
  }

  return items;
}
