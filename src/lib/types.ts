export interface ClinicalRecord {
  atencion_id: string;
  paciente_id: string;
  fecha_cita: string;
  mes: string;
  trimestre: string;
  sexo: string;
  edad: number;
  provincia: string;
  canton: string;
  especialidad: string;
  medico: string;
  tipo_consulta: string;
  diagnostico_principal: string;
  aseguradora: string;
  estado_cita: string;
  dias_espera: number;
  duracion_minutos: number;
  costo_consulta: number;
  copago: number;
  monto_facturado: number;
  satisfaccion_1_5: number;
  requiere_seguimiento: boolean;
  hospitalizacion: boolean;
  examen_laboratorio: boolean;
  examen_imagen: boolean;
  control_cronico: boolean;
}

export type FilterState = {
  mes: string;
  trimestre: string;
  especialidad: string;
  estado_cita: string;
  aseguradora: string;
  provincia: string;
  search: string;
};
