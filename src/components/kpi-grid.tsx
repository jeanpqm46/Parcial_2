"use client";

import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { 
  Users, 
  DollarSign, 
  Clock, 
  Stethoscope, 
  ClipboardList, 
  Hospital, 
  Beaker, 
  ImageIcon 
} from 'lucide-react';
import { ClinicalRecord } from '@/lib/types';

interface KPIGridProps {
  data: ClinicalRecord[];
}

export default function KPIGrid({ data }: KPIGridProps) {
  const stats = React.useMemo(() => {
    if (!data.length) return null;

    const totalRecords = data.length;
    const totalInvoiced = data.reduce((acc, curr) => acc + curr.monto_facturado, 0);
    const avgWaitDays = data.reduce((acc, curr) => acc + curr.dias_espera, 0) / totalRecords;
    const avgDuration = data.reduce((acc, curr) => acc + curr.duracion_minutos, 0) / totalRecords;
    const totalFollowUp = data.filter(d => d.requiere_seguimiento).length;
    const totalHospitalizations = data.filter(d => d.hospitalizacion).length;
    const totalLabExams = data.filter(d => d.examen_laboratorio).length;
    const totalImageExams = data.filter(d => d.examen_imagen).length;

    return [
      { 
        label: 'Total Atenciones', 
        value: totalRecords.toLocaleString(), 
        icon: Users, 
        color: 'text-blue-600', 
        bg: 'bg-blue-50' 
      },
      { 
        label: 'Total Facturado', 
        value: `$${totalInvoiced.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, 
        icon: DollarSign, 
        color: 'text-emerald-600', 
        bg: 'bg-emerald-50' 
      },
      { 
        label: 'Espera Promedio', 
        value: `${avgWaitDays.toFixed(1)} días`, 
        icon: Clock, 
        color: 'text-amber-600', 
        bg: 'bg-amber-50' 
      },
      { 
        label: 'Duración Promedio', 
        value: `${avgDuration.toFixed(0)} min`, 
        icon: Stethoscope, 
        color: 'text-purple-600', 
        bg: 'bg-purple-50' 
      },
      { 
        label: 'Seguimientos', 
        value: totalFollowUp.toLocaleString(), 
        icon: ClipboardList, 
        color: 'text-indigo-600', 
        bg: 'bg-indigo-50' 
      },
      { 
        label: 'Hospitalizaciones', 
        value: totalHospitalizations.toLocaleString(), 
        icon: Hospital, 
        color: 'text-rose-600', 
        bg: 'bg-rose-50' 
      },
      { 
        label: 'Exámenes Lab', 
        value: totalLabExams.toLocaleString(), 
        icon: Beaker, 
        color: 'text-cyan-600', 
        bg: 'bg-cyan-50' 
      },
      { 
        label: 'Exámenes Imagen', 
        value: totalImageExams.toLocaleString(), 
        icon: ImageIcon, 
        color: 'text-orange-600', 
        bg: 'bg-orange-50' 
      },
    ];
  }, [data]);

  if (!stats) return null;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((stat, idx) => (
        <Card key={idx} className="overflow-hidden border-none shadow-sm bg-card hover:shadow-md transition-shadow">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground mb-1">{stat.label}</p>
                <h3 className="text-2xl font-bold tracking-tight">{stat.value}</h3>
              </div>
              <div className={`${stat.bg} ${stat.color} p-3 rounded-xl`}>
                <stat.icon size={24} />
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
