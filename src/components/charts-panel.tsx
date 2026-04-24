"use client";

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { 
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, 
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, 
  AreaChart, Area
} from 'recharts';
import { ClinicalRecord } from '@/lib/types';

interface ChartsPanelProps {
  data: ClinicalRecord[];
  mode: 'overview' | 'advanced';
}

const COLORS = ['#1a365d', '#3182ce', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#ec4899'];
const RESOURCE_COLORS = ['#3182ce', '#10b981', '#8b5cf6', '#94a3b8'];

export default function ChartsPanel({ data, mode }: ChartsPanelProps) {
  const chartData = React.useMemo(() => {
    if (!data.length) return null;

    // 1. Attentions by month
    const monthCounts = data.reduce((acc: any, curr) => {
      acc[curr.mes] = (acc[curr.mes] || 0) + 1;
      return acc;
    }, {});
    const attentionsByMonth = Object.keys(monthCounts).map(k => ({ name: k, value: monthCounts[k] }));

    // 2. Specialty distribution
    const specCounts = data.reduce((acc: any, curr) => {
      acc[curr.especialidad] = (acc[curr.especialidad] || 0) + 1;
      return acc;
    }, {});
    const attentionsBySpec = Object.keys(specCounts).map(k => ({ name: k, value: specCounts[k] }))
      .sort((a, b) => b.value - a.value).slice(0, 8);

    // 3. Status distribution
    const statusCounts = data.reduce((acc: any, curr) => {
      acc[curr.estado_cita] = (acc[curr.estado_cita] || 0) + 1;
      return acc;
    }, {});
    const statusDist = Object.keys(statusCounts).map(k => ({ name: k, value: statusCounts[k] }));

    // 4. Invoicing by month
    const monthInvoicing = data.reduce((acc: any, curr) => {
      acc[curr.mes] = (acc[curr.mes] || 0) + curr.monto_facturado;
      return acc;
    }, {});
    const invoicingByMonth = Object.keys(monthInvoicing).map(k => ({ name: k, value: Math.round(monthInvoicing[k]) }));

    // 5. Avg wait days by specialty
    const specWaitTimes = data.reduce((acc: any, curr) => {
      if (!acc[curr.especialidad]) acc[curr.especialidad] = { total: 0, count: 0 };
      acc[curr.especialidad].total += curr.dias_espera;
      acc[curr.especialidad].count += 1;
      return acc;
    }, {});
    const waitBySpec = Object.keys(specWaitTimes).map(k => ({ 
      name: k, 
      value: parseFloat((specWaitTimes[k].total / specWaitTimes[k].count).toFixed(1)) 
    })).sort((a, b) => b.value - a.value).slice(0, 8);

    // 6. Satisfaction by specialty
    const specSatisfaction = data.reduce((acc: any, curr) => {
      if (!acc[curr.especialidad]) acc[curr.especialidad] = { total: 0, count: 0 };
      acc[curr.especialidad].total += curr.satisfaccion_1_5;
      acc[curr.especialidad].count += 1;
      return acc;
    }, {});
    const satisfactionBySpec = Object.keys(specSatisfaction).map(k => ({ 
      name: k, 
      value: parseFloat((specSatisfaction[k].total / specSatisfaction[k].count).toFixed(1)) 
    })).sort((a, b) => b.value - a.value);

    // 7. Resources usage
    const resourceUsage = data.reduce((acc: any, curr) => {
      if (curr.examen_laboratorio && curr.examen_imagen) acc.Both++;
      else if (curr.examen_laboratorio) acc.Lab++;
      else if (curr.examen_imagen) acc.Image++;
      else acc.None++;
      return acc;
    }, { Lab: 0, Image: 0, Both: 0, None: 0 });
    
    const resourceData = [
      { name: 'Laboratorio', value: resourceUsage.Lab },
      { name: 'Imagen', value: resourceUsage.Image },
      { name: 'Ambos', value: resourceUsage.Both },
      { name: 'Sin Exámenes', value: resourceUsage.None },
    ];

    return { attentionsByMonth, attentionsBySpec, statusDist, invoicingByMonth, waitBySpec, resourceData, satisfactionBySpec };
  }, [data]);

  if (!chartData) return null;

  if (mode === 'overview') {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <Card className="border-none shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg">Atenciones Mensuales</CardTitle>
            <CardDescription>Volumen de consultas por mes</CardDescription>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData.attentionsByMonth}>
                <defs>
                  <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#1a365d" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#1a365d" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip />
                <Area type="monotone" dataKey="value" stroke="#1a365d" fillOpacity={1} fill="url(#colorValue)" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="border-none shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg">Nivel de Satisfacción por Especialidad</CardTitle>
            <CardDescription>Escala de 1 a 5 estrellas</CardDescription>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData.satisfactionBySpec.slice(0, 6)}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" fontSize={10} tickLine={false} axisLine={false} interval={0} />
                <YAxis domain={[0, 5]} fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip />
                <Bar dataKey="value" fill="#f59e0b" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="border-none shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg">Atenciones por Especialidad</CardTitle>
            <CardDescription>Top 8 especialidades más demandadas</CardDescription>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData.attentionsBySpec} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" fontSize={10} width={100} tickLine={false} axisLine={false} />
                <Tooltip />
                <Bar dataKey="value" fill="#1a365d" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="border-none shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg">Estado de Citas</CardTitle>
            <CardDescription>Distribución porcentual del cumplimiento</CardDescription>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData.statusDist}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {chartData.statusDist.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
      <Card className="border-none shadow-sm">
        <CardHeader>
          <CardTitle className="text-lg">Espera Promedio vs Especialidad</CardTitle>
          <CardDescription>Días de espera promedio (Top 8)</CardDescription>
        </CardHeader>
        <CardContent className="h-[400px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData.waitBySpec}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" fontSize={10} angle={-45} textAnchor="end" height={80} />
              <YAxis fontSize={12} tickLine={false} axisLine={false} />
              <Tooltip />
              <Bar dataKey="value" fill="#ef4444" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card className="border-none shadow-sm">
        <CardHeader>
          <CardTitle className="text-lg">Uso de Recursos de Diagnóstico</CardTitle>
          <CardDescription>Distribución de exámenes de laboratorio e imagen</CardDescription>
        </CardHeader>
        <CardContent className="h-[400px]">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData.resourceData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={5}
                dataKey="value"
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
              >
                {chartData.resourceData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={RESOURCE_COLORS[index % RESOURCE_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend verticalAlign="bottom" height={36}/>
            </PieChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}
