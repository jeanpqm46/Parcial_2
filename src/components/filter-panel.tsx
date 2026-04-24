"use client";

import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Filter, Search, RotateCcw } from 'lucide-react';
import { ClinicalRecord, FilterState } from '@/lib/types';
import { Button } from '@/components/ui/button';

interface FilterPanelProps {
  data: ClinicalRecord[];
  filters: FilterState;
  setFilters: (filters: FilterState) => void;
}

export default function FilterPanel({ data, filters, setFilters }: FilterPanelProps) {
  const options = React.useMemo(() => {
    const months = Array.from(new Set(data.map(d => d.mes))).sort();
    const quarters = Array.from(new Set(data.map(d => d.trimestre))).sort();
    const specialties = Array.from(new Set(data.map(d => d.especialidad))).sort();
    const statuses = Array.from(new Set(data.map(d => d.estado_cita))).sort();
    const insurers = Array.from(new Set(data.map(d => d.aseguradora))).sort();
    const provinces = Array.from(new Set(data.map(d => d.provincia))).sort();

    return { months, quarters, specialties, statuses, insurers, provinces };
  }, [data]);

  const updateFilter = (key: keyof FilterState, value: string) => {
    setFilters({ ...filters, [key]: value });
  };

  const resetFilters = () => {
    setFilters({
      mes: 'all',
      trimestre: 'all',
      especialidad: 'all',
      estado_cita: 'all',
      aseguradora: 'all',
      provincia: 'all',
      search: '',
    });
  };

  return (
    <Card className="border-none shadow-sm overflow-visible">
      <CardContent className="p-4">
        <div className="flex flex-col space-y-4">
          <div className="flex flex-wrap items-center gap-4">
            <div className="relative flex-1 min-w-[250px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
              <Input
                placeholder="Buscar por médico, paciente o diagnóstico..."
                className="pl-10"
                value={filters.search}
                onChange={(e) => updateFilter('search', e.target.value)}
              />
            </div>
            <Button variant="outline" size="icon" onClick={resetFilters} title="Resetear Filtros">
              <RotateCcw size={18} />
            </Button>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
            <FilterSelect 
              label="Mes" 
              value={filters.mes} 
              onValueChange={(v) => updateFilter('mes', v)} 
              items={options.months} 
            />
            <FilterSelect 
              label="Trimestre" 
              value={filters.trimestre} 
              onValueChange={(v) => updateFilter('trimestre', v)} 
              items={options.quarters} 
            />
            <FilterSelect 
              label="Especialidad" 
              value={filters.especialidad} 
              onValueChange={(v) => updateFilter('especialidad', v)} 
              items={options.specialties} 
            />
            <FilterSelect 
              label="Estado Cita" 
              value={filters.estado_cita} 
              onValueChange={(v) => updateFilter('estado_cita', v)} 
              items={options.statuses} 
            />
            <FilterSelect 
              label="Aseguradora" 
              value={filters.aseguradora} 
              onValueChange={(v) => updateFilter('aseguradora', v)} 
              items={options.insurers} 
            />
            <FilterSelect 
              label="Provincia" 
              value={filters.provincia} 
              onValueChange={(v) => updateFilter('provincia', v)} 
              items={options.provinces} 
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function FilterSelect({ label, value, onValueChange, items }: any) {
  return (
    <div className="space-y-1">
      <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground ml-1">{label}</p>
      <Select value={value} onValueChange={onValueChange}>
        <SelectTrigger className="h-9 text-xs">
          <SelectValue placeholder={`Ver todos`} />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Ver todos</SelectItem>
          {items.map((item: string) => (
            <SelectItem key={item} value={item}>{item}</SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
