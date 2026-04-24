"use client";

import React, { useState, useMemo } from 'react';
import { Sidebar, SidebarContent, SidebarHeader, SidebarProvider, SidebarMenu, SidebarMenuItem, SidebarMenuButton } from '@/components/ui/sidebar';
import { LayoutDashboard, Table as TableIcon, Upload, PieChart, Info, Menu, ShieldCheck } from 'lucide-react';
import { ClinicalRecord, FilterState } from '@/lib/types';
import DataUploader from '@/components/data-uploader';
import KPIGrid from '@/components/kpi-grid';
import ChartsPanel from '@/components/charts-panel';
import DataTableView from '@/components/data-table-view';
import FilterPanel from '@/components/filter-panel';
import AIInsights from '@/components/ai-insights';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';

export default function DashboardShell() {
  const [data, setData] = useState<ClinicalRecord[]>([]);
  const [activeTab, setActiveTab] = useState('upload');
  const [filters, setFilters] = useState<FilterState>({
    mes: 'all',
    trimestre: 'all',
    especialidad: 'all',
    estado_cita: 'all',
    aseguradora: 'all',
    provincia: 'all',
    search: '',
  });

  const filteredData = useMemo(() => {
    return data.filter((item) => {
      const matchMes = filters.mes === 'all' || item.mes === filters.mes;
      const matchTrimestre = filters.trimestre === 'all' || item.trimestre === filters.trimestre;
      const matchEspecialidad = filters.especialidad === 'all' || item.especialidad === filters.especialidad;
      const matchEstado = filters.estado_cita === 'all' || item.estado_cita === filters.estado_cita;
      const matchAseguradora = filters.aseguradora === 'all' || item.aseguradora === filters.aseguradora;
      const matchProvincia = filters.provincia === 'all' || item.provincia === filters.provincia;
      const matchSearch = filters.search === '' || 
        item.medico.toLowerCase().includes(filters.search.toLowerCase()) ||
        item.paciente_id.toLowerCase().includes(filters.search.toLowerCase()) ||
        item.diagnostico_principal.toLowerCase().includes(filters.search.toLowerCase());

      return matchMes && matchTrimestre && matchEspecialidad && matchEstado && matchAseguradora && matchProvincia && matchSearch;
    });
  }, [data, filters]);

  const handleDataLoaded = (loadedData: ClinicalRecord[]) => {
    setData(loadedData);
    setActiveTab('overview');
  };

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-background/50">
        <Sidebar className="border-r border-primary/5 bg-slate-900 text-slate-100">
          <SidebarHeader className="p-6">
            <div className="flex items-center gap-2">
              <div className="bg-accent p-2 rounded-lg text-white shadow-lg shadow-accent/20">
                <ShieldCheck size={20} />
              </div>
              <h1 className="font-headline font-bold text-xl tracking-tight text-white">ClinicalInsight <span className="text-accent">Pro</span></h1>
            </div>
          </SidebarHeader>
          <SidebarContent className="px-3">
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton 
                  isActive={activeTab === 'upload'} 
                  onClick={() => setActiveTab('upload')}
                  className={`w-full justify-start py-6 px-4 transition-all ${activeTab === 'upload' ? 'bg-white/10 text-white' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}
                >
                  <Upload className="mr-3" size={18} />
                  <span>Carga de Datos</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton 
                  isActive={activeTab === 'overview'} 
                  onClick={() => setActiveTab('overview')}
                  disabled={data.length === 0}
                  className={`w-full justify-start py-6 px-4 transition-all ${activeTab === 'overview' ? 'bg-white/10 text-white' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}
                >
                  <LayoutDashboard className="mr-3" size={18} />
                  <span>Panel General</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton 
                  isActive={activeTab === 'analysis'} 
                  onClick={() => setActiveTab('analysis')}
                  disabled={data.length === 0}
                  className={`w-full justify-start py-6 px-4 transition-all ${activeTab === 'analysis' ? 'bg-white/10 text-white' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}
                >
                  <PieChart className="mr-3" size={18} />
                  <span>Análisis Avanzado</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton 
                  isActive={activeTab === 'table'} 
                  onClick={() => setActiveTab('table')}
                  disabled={data.length === 0}
                  className={`w-full justify-start py-6 px-4 transition-all ${activeTab === 'table' ? 'bg-white/10 text-white' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}
                >
                  <TableIcon className="mr-3" size={18} />
                  <span>Registros Detallados</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarContent>
        </Sidebar>

        <main className="flex-1 overflow-auto p-4 md:p-8">
          <div className="max-w-7xl mx-auto space-y-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h2 className="text-3xl font-headline font-extrabold text-primary">
                  {activeTab === 'upload' && 'Centro de Datos'}
                  {activeTab === 'overview' && 'Inteligencia Operativa'}
                  {activeTab === 'analysis' && 'Análisis Estratégico'}
                  {activeTab === 'table' && 'Explorador de Registros'}
                </h2>
                <p className="text-muted-foreground font-medium mt-1">
                  {data.length > 0 
                    ? `Gestionando ${filteredData.length} de ${data.length} registros clínicos.` 
                    : 'Inicie cargando el archivo de auditoría clínica para generar insights.'}
                </p>
              </div>
              {data.length > 0 && <AIInsights data={filteredData} filters={filters} />}
            </div>

            {activeTab === 'upload' ? (
              <div className="mt-12 max-w-2xl mx-auto">
                <DataUploader onDataLoaded={handleDataLoaded} />
              </div>
            ) : (
              <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
                <FilterPanel data={data} filters={filters} setFilters={setFilters} />
                
                <KPIGrid data={filteredData} />

                {activeTab === 'overview' && (
                  <div className="grid grid-cols-1 gap-8">
                    <ChartsPanel data={filteredData} mode="overview" />
                  </div>
                )}

                {activeTab === 'analysis' && (
                  <div className="grid grid-cols-1 gap-8">
                    <ChartsPanel data={filteredData} mode="advanced" />
                  </div>
                )}

                {activeTab === 'table' && (
                  <div className="bg-card rounded-xl border border-primary/5 shadow-sm overflow-hidden">
                    <DataTableView data={filteredData} />
                  </div>
                )}
              </div>
            )}
          </div>
        </main>
      </div>
    </SidebarProvider>
  );
}