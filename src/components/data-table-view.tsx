"use client";

import React, { useState } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, MoreHorizontal } from "lucide-react";
import { ClinicalRecord } from "@/lib/types";
import { Badge } from "@/components/ui/badge";

interface DataTableViewProps {
  data: ClinicalRecord[];
}

const PAGE_SIZE = 10;

export default function DataTableView({ data }: DataTableViewProps) {
  const [currentPage, setCurrentPage] = useState(1);
  
  const totalPages = Math.ceil(data.length / PAGE_SIZE);
  const startIndex = (currentPage - 1) * PAGE_SIZE;
  const paginatedData = data.slice(startIndex, startIndex + PAGE_SIZE);

  if (!data.length) return null;

  return (
    <div className="p-4">
      <div className="rounded-md border overflow-hidden">
        <Table>
          <TableHeader className="bg-muted/50">
            <TableRow>
              <TableHead className="w-[100px]">ID</TableHead>
              <TableHead>Fecha</TableHead>
              <TableHead>Especialidad</TableHead>
              <TableHead>Médico</TableHead>
              <TableHead>Paciente</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead className="text-right">Monto</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginatedData.map((record) => (
              <TableRow key={record.atencion_id}>
                <TableCell className="font-medium text-xs">{record.atencion_id}</TableCell>
                <TableCell className="text-xs">{record.fecha_cita}</TableCell>
                <TableCell>
                  <Badge variant="outline" className="text-[10px] font-normal">
                    {record.especialidad}
                  </Badge>
                </TableCell>
                <TableCell className="text-sm">{record.medico}</TableCell>
                <TableCell className="text-xs font-mono">{record.paciente_id}</TableCell>
                <TableCell>
                  <StatusBadge status={record.estado_cita} />
                </TableCell>
                <TableCell className="text-right font-medium">
                  ${record.monto_facturado.toFixed(2)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <div className="flex items-center justify-between space-x-2 py-4">
        <div className="text-sm text-muted-foreground">
          Página {currentPage} de {totalPages} ({data.length} registros)
        </div>
        <div className="space-x-2 flex">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
            disabled={currentPage === 1}
          >
            <ChevronLeft size={16} className="mr-1" /> Anterior
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
          >
            Siguiente <ChevronRight size={16} className="ml-1" />
          </Button>
        </div>
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const s = status.toLowerCase();
  if (s.includes('completada') || s.includes('realizada')) {
    return <Badge className="bg-green-500/10 text-green-600 hover:bg-green-500/10 border-green-200">Completada</Badge>;
  }
  if (s.includes('cancelada')) {
    return <Badge className="bg-red-500/10 text-red-600 hover:bg-red-500/10 border-red-200">Cancelada</Badge>;
  }
  if (s.includes('pendiente') || s.includes('programada')) {
    return <Badge className="bg-amber-500/10 text-amber-600 hover:bg-amber-500/10 border-amber-200">Pendiente</Badge>;
  }
  return <Badge variant="secondary">{status}</Badge>;
}
