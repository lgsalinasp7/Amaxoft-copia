/**
 * Panel de Debug para el Sistema de Almacenamiento Híbrido
 * 
 * Características:
 * - Mostrar estadísticas de almacenamiento
 * - Ver datos guardados por membresía
 * - Limpiar datos manualmente
 * - Exportar datos para debugging
 */

'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Database, 
  Trash2, 
  Download, 
  RefreshCw, 
  Eye, 
  Clock,
  HardDrive
} from 'lucide-react';
import { hybridStorageService } from '@/services/hybridStorageService';

interface StorageStats {
  totalMemberships: number;
  expiredMemberships: number;
  totalSize: number;
}

export default function StorageDebugPanel() {
  const [stats, setStats] = useState<StorageStats>({ totalMemberships: 0, expiredMemberships: 0, totalSize: 0 });
  const [allData, setAllData] = useState<any>({});
  const [isVisible, setIsVisible] = useState(false);

  const refreshStats = () => {
    const newStats = hybridStorageService.getStorageStats();
    setStats(newStats);
    
    const exportedData = hybridStorageService.exportAllData();
    setAllData(exportedData);
  };

  useEffect(() => {
    refreshStats();
  }, []);

  const handleCleanup = () => {
    hybridStorageService.cleanupExpiredData();
    refreshStats();
  };

  const handleClearAll = () => {
    if (confirm('¿Estás seguro de que quieres eliminar todos los datos de cotizaciones?')) {
      hybridStorageService.clearAllQuotationData();
      refreshStats();
    }
  };

  const handleExport = () => {
    const dataStr = JSON.stringify(allData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'quotation-data-export.json';
    link.click();
    URL.revokeObjectURL(url);
  };

  if (!isVisible) {
    return (
      <motion.button
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => setIsVisible(true)}
        className="fixed bottom-4 right-4 bg-blue-600 text-white p-3 rounded-full shadow-lg hover:shadow-xl transition-all z-50"
        title="Debug Storage"
      >
        <Database className="w-5 h-5" />
      </motion.button>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="fixed bottom-4 right-4 bg-white border border-gray-200 rounded-lg shadow-xl p-4 w-80 max-h-96 overflow-y-auto z-50"
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-800 flex items-center">
          <Database className="w-5 h-5 mr-2" />
          Storage Debug
        </h3>
        <button
          onClick={() => setIsVisible(false)}
          className="text-gray-400 hover:text-gray-600"
        >
          ×
        </button>
      </div>

      {/* Estadísticas */}
      <div className="space-y-3 mb-4">
        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-600">Membresías:</span>
          <span className="font-semibold">{stats.totalMemberships}</span>
        </div>
        
        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-600">Expiradas:</span>
          <span className="font-semibold text-red-600">{stats.expiredMemberships}</span>
        </div>
        
        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-600">Tamaño:</span>
          <span className="font-semibold">{stats.totalSize} KB</span>
        </div>
      </div>

      {/* Datos por membresía */}
      {Object.keys(allData).length > 0 && (
        <div className="mb-4">
          <h4 className="text-sm font-semibold text-gray-700 mb-2">Datos Guardados:</h4>
          <div className="space-y-2 max-h-32 overflow-y-auto">
            {Object.entries(allData).map(([membershipId, data]: [string, any]) => (
              <div key={membershipId} className="text-xs bg-gray-50 p-2 rounded">
                <div className="font-medium text-gray-800">{membershipId}</div>
                <div className="text-gray-600">
                  Productos: {data.selectedProducts?.length || 0} | 
                  Plan: {data.selectedContractPlan ? 'Sí' : 'No'} | 
                  Cliente: {data.clientData ? 'Sí' : 'No'}
                </div>
                <div className="text-gray-500">
                  <Clock className="w-3 h-3 inline mr-1" />
                  {new Date(data.timestamp).toLocaleString()}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Botones de acción */}
      <div className="flex flex-wrap gap-2">
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={refreshStats}
          className="flex items-center px-3 py-1.5 bg-blue-100 text-blue-700 rounded text-xs hover:bg-blue-200 transition-colors"
        >
          <RefreshCw className="w-3 h-3 mr-1" />
          Actualizar
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleCleanup}
          className="flex items-center px-3 py-1.5 bg-yellow-100 text-yellow-700 rounded text-xs hover:bg-yellow-200 transition-colors"
        >
          <Trash2 className="w-3 h-3 mr-1" />
          Limpiar
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleExport}
          className="flex items-center px-3 py-1.5 bg-green-100 text-green-700 rounded text-xs hover:bg-green-200 transition-colors"
        >
          <Download className="w-3 h-3 mr-1" />
          Exportar
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleClearAll}
          className="flex items-center px-3 py-1.5 bg-red-100 text-red-700 rounded text-xs hover:bg-red-200 transition-colors"
        >
          <Trash2 className="w-3 h-3 mr-1" />
          Limpiar Todo
        </motion.button>
      </div>

      {/* Información adicional */}
      <div className="mt-3 pt-3 border-t border-gray-200">
        <div className="text-xs text-gray-500">
          <div className="flex items-center mb-1">
            <HardDrive className="w-3 h-3 mr-1" />
            Almacenamiento Híbrido
          </div>
          <div>Auto-limpieza: 24h</div>
          <div>Persistencia: LocalStorage</div>
        </div>
      </div>
    </motion.div>
  );
}
