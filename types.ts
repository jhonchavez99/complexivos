export interface Estudiante {
  pos: number;
  nombre: string;
  cedula: string;
}

export interface SearchResult {
  found: boolean;
  estudiante?: Estudiante;
  profTeorico?: string;
  profSpeakingWriting?: string;
}

export interface TribunalCaso {
  t: string;
  c: string;
}
