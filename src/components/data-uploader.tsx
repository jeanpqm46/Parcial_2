"use client";

import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Upload, FileText, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { ClinicalRecord } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';

interface DataUploaderProps {
  onDataLoaded: (data: ClinicalRecord[]) => void;
}

const REQUIRED_COLUMNS = [
  'atencion_id', 'paciente_id', 'fecha_cita', 'mes', 'trimestre', 'sexo', 'edad',
  'provincia', 'canton', 'especialidad', 'medico', 'tipo_consulta',
  'diagnostico_principal', 'aseguradora', 'estado_cita', 'dias_espera',
  'duracion_minutos', 'costo_consulta', 'copago', 'monto_facturado',
  'satisfaccion_1_5', 'requiere_seguimiento', 'hospitalizacion',
  'examen_laboratorio', 'examen_imagen', 'control_cronico'
];

export default function DataUploader({ onDataLoaded }: DataUploaderProps) {
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const parseCSV = (text: string): any[] => {
    const lines = text.split(/\r?\n/);
    if (lines.length === 0) return [];
    
    const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));
    
    // Simple check for headers
    const missing = REQUIRED_COLUMNS.filter(col => !headers.includes(col));
    if (missing.length > 0) {
      throw new Error(`Faltan las siguientes columnas: ${missing.join(', ')}`);
    }

    const results = [];
    for (let i = 1; i < lines.length; i++) {
      if (!lines[i].trim()) continue;
      
      const values = lines[i].split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/).map(v => v.trim().replace(/"/g, ''));
      const obj: any = {};
      
      headers.forEach((header, index) => {
        let val: any = values[index];
        
        // Convert numbers
        if (['edad', 'dias_espera', 'duracion_minutos', 'costo_consulta', 'copago', 'monto_facturado', 'satisfaccion_1_5'].includes(header)) {
          val = parseFloat(val) || 0;
        }
        
        // Convert booleans
        if (['requiere_seguimiento', 'hospitalizacion', 'examen_laboratorio', 'examen_imagen', 'control_cronico'].includes(header)) {
          val = val?.toLowerCase() === 'true' || val === '1' || val?.toLowerCase() === 'si' || val?.toLowerCase() === 'sí';
        }
        
        obj[header] = val;
      });
      results.push(obj as ClinicalRecord);
    }
    return results;
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.name.endsWith('.csv')) {
      toast({
        title: "Archivo inválido",
        description: "Por favor cargue un archivo CSV.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const text = e.target?.result as string;
        const parsedData = parseCSV(text);
        
        if (parsedData.length === 0) {
          throw new Error("El archivo está vacío.");
        }

        onDataLoaded(parsedData);
        toast({
          title: "¡Éxito!",
          description: `Se han cargado ${parsedData.length} registros correctamente.`,
        });
      } catch (error: any) {
        toast({
          title: "Error de carga",
          description: error.message || "Hubo un problema al procesar el archivo.",
          variant: "destructive",
        });
      } finally {
        setIsLoading(false);
      }
    };

    reader.onerror = () => {
      toast({
        title: "Error de lectura",
        description: "No se pudo leer el archivo correctamente.",
        variant: "destructive",
      });
      setIsLoading(false);
    };

    reader.readAsText(file);
  };

  return (
    <Card className="border-2 border-dashed border-primary/20 bg-card/50">
      <CardHeader className="text-center">
        <CardTitle className="text-2xl font-bold flex items-center justify-center gap-2">
          <Upload className="text-primary" />
          Importar Datos Clínicos
        </CardTitle>
        <CardDescription>
          Seleccione su archivo CSV de atenciones clínicas para iniciar el análisis interactivo.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col items-center gap-6 py-8">
        <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center text-primary animate-pulse">
          <FileText size={40} />
        </div>
        
        <div className="space-y-4 w-full max-w-md">
          <div className="grid grid-cols-2 gap-2 text-sm text-muted-foreground">
            <div className="flex items-center gap-2"><CheckCircle2 size={14} className="text-green-500" /> Validación de columnas</div>
            <div className="flex items-center gap-2"><CheckCircle2 size={14} className="text-green-500" /> Formato de fechas</div>
            <div className="flex items-center gap-2"><CheckCircle2 size={14} className="text-green-500" /> Limpieza automática</div>
            <div className="flex items-center gap-2"><CheckCircle2 size={14} className="text-green-500" /> Análisis IA listo</div>
          </div>
          
          <div className="relative group">
            <input
              type="file"
              accept=".csv"
              onChange={handleFileUpload}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
              disabled={isLoading}
            />
            <Button className="w-full py-6 text-lg" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Procesando Datos...
                </>
              ) : (
                "Seleccionar Archivo .CSV"
              )}
            </Button>
          </div>
          
          <p className="text-xs text-center text-muted-foreground">
            Requerido: <strong>examen_info113_atenciones_clinicas_2025.csv</strong>
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
