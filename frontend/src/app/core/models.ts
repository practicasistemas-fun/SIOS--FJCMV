export type FieldType =
  | 'string' | 'text' | 'int' | 'decimal' | 'money' | 'date' | 'datetime'
  | 'time' | 'bool' | 'enum' | 'ref' | 'email' | 'password' | 'modules';

export interface Campo {
  name: string;
  label: string;
  type: FieldType;
  required?: boolean;
  options?: string[];
  ref?: string;
  list?: boolean;
  readonly?: boolean;
  hint?: string;
  default?: unknown;
}

export interface Opcion {
  key: string;
  nombre: string;
  icono: string;
  grupo?: string | null;
  readonly: boolean;
  inmutable: boolean;
  campos: Campo[];
}

export interface Modulo {
  key: string;
  nombre: string;
  icono: string;
  color: string;
  permitido: boolean;
  opciones: Opcion[];
}

export interface Usuario {
  id: number;
  usuario: string;
  nombre: string;
  rol: string;
  modulos: string[];
  sede?: string;
}

export interface Pagina<T = Record<string, any>> {
  data: T[];
  total: number;
  page: number;
  size: number;
}

export interface OpcionSelect { id: number; label: string; }
