"use client";

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Sparkles, Loader2 } from 'lucide-react';
import { generateAutomatedInsights } from '@/ai/flows/automated-data-insights-flow';
import { ClinicalRecord, FilterState } from '@/lib/types';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { ScrollArea } from '@/components/ui/scroll-area';

interface AIInsightsProps {
  data: ClinicalRecord[];
  filters: FilterState;
}

export default function AIInsights({ data, filters }: AIInsightsProps) {
  const [insight, setInsight] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleGenerate = async () => {
    if (!data.length) return;
    
    setIsLoading(true);
    try {
      // Aggregate data for the flow
      const attentionsByMonth = data.reduce((acc: any, curr) => {
        acc[curr.mes] = (acc[curr.mes] || 0) + 1;
        return acc;
      }, {});
      
      const attentionsByQuarter = data.reduce((acc: any, curr) => {
        acc[curr.trimestre] = (acc[curr.trimestre] || 0) + 1;
        return acc;
      }, {});

      const attentionsBySpecialty = data.reduce((acc: any, curr) => {
        acc[curr.especialidad] = (acc[curr.especialidad] || 0) + 1;
        return acc;
      }, {});

      const appointmentStatusDistribution = data.reduce((acc: any, curr) => {
        acc[curr.estado_cita] = (acc[curr.estado_cita] || 0) + 1;
        return acc;
      }, {});

      const invoicingByMonth = data.reduce((acc: any, curr) => {
        acc[curr.mes] = (acc[curr.mes] || 0) + curr.monto_facturado;
        return acc;
      }, {});

      const waitBySpecRaw = data.reduce((acc: any, curr) => {
        if (!acc[curr.especialidad]) acc[curr.especialidad] = { total: 0, count: 0 };
        acc[curr.especialidad].total += curr.dias_espera;
        acc[curr.especialidad].count += 1;
        return acc;
      }, {});
      
      const averageWaitDaysBySpecialty = Object.keys(waitBySpecRaw).reduce((acc: any, k) => {
        acc[k] = parseFloat((waitBySpecRaw[k].total / waitBySpecRaw[k].count).toFixed(1));
        return acc;
      }, {});

      const satisfactionBySpecRaw = data.reduce((acc: any, curr) => {
        if (!acc[curr.especialidad]) acc[curr.especialidad] = { total: 0, count: 0 };
        acc[curr.especialidad].total += curr.satisfaccion_1_5;
        acc[curr.especialidad].count += 1;
        return acc;
      }, {});

      const satisfactionBySpecialty = Object.keys(satisfactionBySpecRaw).reduce((acc: any, k) => {
        acc[k] = parseFloat((satisfactionBySpecRaw[k].total / satisfactionBySpecRaw[k].count).toFixed(1));
        return acc;
      }, {});

      const result = await generateAutomatedInsights({
        appliedFilters: filters,
        totalRecords: data.length,
        totalInvoiced: data.reduce((acc, curr) => acc + curr.monto_facturado, 0),
        averageWaitDays: data.reduce((acc, curr) => acc + curr.dias_espera, 0) / data.length,
        averageAttentionDuration: data.reduce((acc, curr) => acc + curr.duracion_minutos, 0) / data.length,
        averageSatisfaction: data.reduce((acc, curr) => acc + curr.satisfaccion_1_5, 0) / data.length,
        totalFollowUpCases: data.filter(d => d.requiere_seguimiento).length,
        totalHospitalizations: data.filter(d => d.hospitalizacion).length,
        totalLabExams: data.filter(d => d.examen_laboratorio).length,
        totalImageExams: data.filter(d => d.examen_imagen).length,
        attentionsByMonth,
        attentionsByQuarter,
        attentionsBySpecialty,
        appointmentStatusDistribution,
        invoicingByMonth,
        averageWaitDaysBySpecialty,
        satisfactionBySpecialty
      });

      setInsight(result.summary);
    } catch (error) {
      console.error("Error generating insights:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog onOpenChange={(open) => { if (open) handleGenerate(); }}>
      <DialogTrigger asChild>
        <Button variant="default" className="bg-primary hover:bg-primary/90 gap-2">
          <Sparkles size={18} />
          <span>Interpretación IA</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[600px] max-h-[80vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-primary">
            <Sparkles className="animate-pulse" />
            Análisis de Inteligencia Artificial
          </DialogTitle>
          <DialogDescription>
            ClinicalInsight Pro analiza las tendencias de servicio y satisfacción para ofrecerle conclusiones automáticas.
          </DialogDescription>
        </DialogHeader>
        
        <div className="flex-1 overflow-hidden min-h-[300px] flex items-center justify-center relative">
          {isLoading ? (
            <div className="flex flex-col items-center gap-4 text-center">
              <Loader2 className="animate-spin text-primary" size={40} />
              <p className="text-sm text-muted-foreground">Procesando registros clínicos y nivel de satisfacción...</p>
            </div>
          ) : insight ? (
            <ScrollArea className="h-full w-full pr-4">
              <div className="prose prose-sm dark:prose-invert max-w-none text-foreground leading-relaxed">
                {insight.split('\n').map((line, i) => (
                  <p key={i} className={line.startsWith('**') ? 'font-bold mt-4' : 'mt-2'}>
                    {line.replace(/\*\*/g, '')}
                  </p>
                ))}
              </div>
            </ScrollArea>
          ) : (
            <p className="text-muted-foreground">Ocurrió un error al generar el análisis.</p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
