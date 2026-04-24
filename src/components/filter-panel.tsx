"use client";

import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Filter, Search, RotateCcw, User, Stethoscope, Clipboard } from 'lucide-react';
import { ClinicalRecord, FilterState } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';

interface FilterPanelProps {
  data: ClinicalRecord[];
  filters: FilterState;
  setFilters: (filters: FilterState) => void;
}

export default function FilterPanel({ data, filters, setFilters }: FilterPanelProps) {
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [suggestions, setSuggestions] = useState<{ label: string; type: 'medico' | 'paciente' | 'diagnostico' }[]>([]);
  const suggestionsRef = useRef<HTMLDivElement>(null);

  const options = useMemo(() => {
    const months = Array.from(new Set(data.map(d => d.mes))).sort();
    const quarters = Array.from(new Set(data.map(d => d.trimestre))).sort();
    const specialties = Array.from(new Set(data.map(d => d.especialidad))).sort();
    const statuses = Array.from(new Set(data.map(d => d.estado_cita))).sort();
    const insurers = Array.from(new Set(data.map(d => d.aseguradora))).sort();
    const provinces = Array.from(new Set(data.map(d => d.provincia))).sort();

    // Prepare search index for autocomplete
    const searchTerms = new Map<string, 'medico' | 'paciente' | 'diagnostico'>();
    data.forEach(item => {
      searchTerms.set(item.medico, 'medico');
      searchTerms.set(item.paciente_id, 'paciente');
      searchTerms.set(item.diagnostico_principal, 'diagnostico');
    });

    return { months, quarters, specialties, statuses, insurers, provinces, searchTerms };
  }, [data]);

  useEffect(() => {
    if (filters.search.length > 1) {
      const searchLower = filters.search.toLowerCase();
      const filtered = Array.from(options.searchTerms.entries())
        .filter(([term]) => term.toLowerCase().includes(searchLower))
        .map(([label, type]) => ({ label, type }))
        .slice(0, 6);
      setSuggestions(filtered);
      setShowSuggestions(filtered.length > 0);
    } else {
      setShowSuggestions(false);
    }
  }, [filters.search, options.searchTerms]);

  // Click outside listener
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (suggestionsRef.current && !suggestionsRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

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
    setShowSuggestions(false);
  };

  return (
    <Card className="border-none shadow-sm overflow-visible bg-white/80 backdrop-blur-sm">
      <CardContent className="p-4">
        <div className="flex flex-col space-y-4">
          <div className="flex flex-wrap items-center gap-4">
            <div className="relative flex-1 min-w-[250px]" ref={suggestionsRef}>
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
              <Input
                placeholder="Buscar por médico, paciente o diagnóstico..."
                className="pl-10 h-11 border-primary/10 focus:border-primary/30"
                value={filters.search}
                onChange={(e) => updateFilter('search', e.target.value)}
                onFocus={() => filters.search.length > 1 && setShowSuggestions(suggestions.length > 0)}
              />
              
              {showSuggestions && (
                <div className="absolute top-full left-0 right-0 z-50 mt-1 bg-popover border rounded-md shadow-lg overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                  <ScrollArea className="max-h-[280px]">
                    <div className="p-1">
                      {suggestions.map((suggestion, index) => (
                        <button
                          key={index}
                          className="w-full flex items-center gap-3 px-3 py-2 text-sm text-left hover:bg-accent rounded-sm transition-colors"
                          onClick={() => {
                            updateFilter('search', suggestion.label);
                            setShowSuggestions(false);
                          }}
                        >
                          <SuggestionIcon type={suggestion.type} />
                          <div className="flex flex-col">
                            <span className="font-medium">{suggestion.label}</span>
                            <span className="text-[10px] uppercase text-muted-foreground tracking-wider">
                              {suggestion.type === 'medico' && 'Médico'}
                              {suggestion.type === 'paciente' && 'ID Paciente'}
                              {suggestion.type === 'diagnostico' && 'Diagnóstico'}
                            </span>
                          </div>
                        </button>
                      ))}
                    </div>
                  </ScrollArea>
                </div>
              )}
            </div>
            <Button 
              variant="outline" 
              size="icon" 
              onClick={resetFilters} 
              title="Resetear Filtros"
              className="h-11 w-11 border-primary/10 text-primary hover:bg-primary/5"
            >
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

function SuggestionIcon({ type }: { type: 'medico' | 'paciente' | 'diagnostico' }) {
  const className = "text-muted-foreground/60";
  const size = 16;
  if (type === 'medico') return <Stethoscope size={size} className={className} />;
  if (type === 'paciente') return <User size={size} className={className} />;
  return <Clipboard size={size} className={className} />;
}

function FilterSelect({ label, value, onValueChange, items }: any) {
  return (
    <div className="space-y-1">
      <p className="text-[10px] font-bold uppercase tracking-wider text-primary/70 ml-1">{label}</p>
      <Select value={value} onValueChange={onValueChange}>
        <SelectTrigger className="h-9 text-xs border-primary/10 bg-white/50">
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