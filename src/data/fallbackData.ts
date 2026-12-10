import type { PortalData } from '../types';

export const FALLBACK_PORTAL_DATA: PortalData = {
  meta: {
    siteTitle: 'Portal Académico',
    siteAccent: 'EGB',
    subtitle: '5to a 7mo EGB · Portal para Padres',
    spellingBeeUrl: 'https://jhonchavez99.github.io/',
    lastSyncedAt: '2026-12-09T22:10:00-05:00',
    source: 'snapshot',
  },
  avisos: [
    {
      id: '432b8d3c-21c4-8183-ad16-db396e68d32a',
      titulo: 'Bienvenidos al Portal Académico para Padres',
      cursos: ['Todos'],
      categoria: 'General',
      fecha: '2026-12-09',
      resumen:
        'Aquí encontrará comunicados importantes, el avance de contenidos de cada curso, recursos imprimibles y acceso directo a la plataforma de práctica de Spelling Bee.',
      enlace: null,
      fijado: true,
    },
    {
      id: '432b8d3c-21c4-812b-a3fb-c19702a58dd8',
      titulo: 'Práctica de Spelling Bee disponible en línea',
      cursos: ['7mo A', '7mo B', '6to B'],
      categoria: 'Tarea / Recordatorio',
      fecha: '2026-12-09',
      resumen:
        'Los estudiantes pueden repasar pronunciación y deletreo desde casa usando la plataforma oficial de práctica de Spelling Bee.',
      enlace: 'https://jhonchavez99.github.io/',
      fijado: false,
    },
  ],
  recursos: [],
  planificacion: [
    {
      id: '42bb8d3c-21c4-80ca-9d0a-ce99e9b783ff',
      curso: '5to A',
      materia: 'English',
      tema: 'Unit 1: Everyday Routines & Present Simple',
      estado: 'Completado',
      libro: 'Cambridge English Level 5',
    },
    {
      id: '42bb8d3c-21c4-80cb-92af-f80599cc6fe9',
      curso: '5to B',
      materia: 'Science',
      tema: 'Unit 1: Living Things & Habitats',
      estado: 'En progreso',
      libro: 'Science Explorer 5',
    },
    {
      id: '42bb8d3c-21c4-80e3-834e-d43eca03a5ee',
      curso: '6to A',
      materia: 'Social Studies',
      tema: 'Unit 1: Ecuador: Our Territory (CS.3.2)',
      estado: 'En progreso',
      libro: 'Estudios Sociales 6 EGB',
    },
    {
      id: '42bb8d3c-21c4-8083-b5dd-da966e51042f',
      curso: '6to B',
      materia: 'Spelling Bee',
      tema: 'Spelling Bee Practice List (Words 1-25)',
      estado: 'Sin empezar',
      libro: 'Lista Oficial Spelling Bee',
    },
    {
      id: '42bb8d3c-21c4-8035-9e34-ee722f33ea40',
      curso: '7mo A',
      materia: 'Social Studies',
      tema: 'Unit 1: Geology, Ecosystems and Risk in Ecuador',
      estado: 'En progreso',
      libro: 'Estudios Sociales 7 EGB',
    },
    {
      id: '42bb8d3c-21c4-80bd-a172-f2f8ea34e38d',
      curso: '7mo B',
      materia: 'Exam Prep',
      tema: 'Term 1 End-of-Term Review Session',
      estado: 'Sin empezar',
      libro: 'Guía de Repaso Term 1',
    },
  ],
  contacto: [
    {
      id: '432b8d3c-21c4-813c-9664-ff84b2b461b0',
      elemento: 'Plataforma de Práctica — Spelling Bee',
      tipo: 'Enlace Útil',
      detalle:
        'Práctica interactiva de deletreo y pronunciación en inglés desde cualquier dispositivo.',
      enlace: 'https://jhonchavez99.github.io/',
      orden: 1,
    },
    {
      id: '432b8d3c-21c4-8115-b32e-fa6f2319985c',
      elemento: 'Horario de Atención a Padres',
      tipo: 'Horario',
      detalle:
        'Coordinar cita previa a través del canal oficial de la institución (editable desde Notion).',
      enlace: null,
      orden: 2,
    },
    {
      id: '432b8d3c-21c4-8128-8e87-de1b24d68077',
      elemento: 'Materiales y Tareas en Casa',
      tipo: 'Regla de Clase',
      detalle:
        'Revisar semanalmente la pestaña de Recursos para imprimir las hojas de trabajo asignadas a su curso.',
      enlace: null,
      orden: 3,
    },
  ],
  rutinaMensual: null,
};
