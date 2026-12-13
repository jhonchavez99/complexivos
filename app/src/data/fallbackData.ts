import type { PortalData } from '../types';
import { MASLOW_7TH_SPELLING_WORDS } from './maslowSpellingBee';

export const FALLBACK_PORTAL_DATA: PortalData = {
  meta: {
    siteTitle: 'Student Portal',
    siteAccent: 'EGB',
    subtitle: '5th, 6th & 7th Grade',
    spellingBeeUrl: 'https://jhonchavez99.github.io/',
    contestDate: '2027-02-02T00:00:00',
    lastSyncedAt: '2026-12-12T20:10:00-05:00',
    source: 'obsidian+notion',
  },
  avisos: [
    {
      id: '432b8d3c-21c4-812b-a3fb-c19702a58dd8',
      titulo: 'Song of the Month — Snowman (Sia)',
      cursos: ['7mo A', '7mo B'],
      categoria: 'General',
      fecha: '2026-12-11',
      resumen:
        'Click any word in the lyrics or tongue twister to hear UK pronunciation and see its meaning.',
      enlace: 'https://www.youtube.com/watch?v=gset79KMmt0',
      fijado: true,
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
      libro: 'Social Studies 6',
    },
    {
      id: '42bb8d3c-21c4-8083-b5dd-da966e51042f',
      curso: '6to B',
      materia: 'Spelling Bee',
      tema: 'Spelling Bee Practice List (Words 1-25)',
      estado: 'Sin empezar',
      libro: 'Official Word List',
    },
    {
      id: '42bb8d3c-21c4-8035-9e34-ee722f33ea40',
      curso: '7mo A',
      materia: 'Social Studies',
      tema: 'Unit 1: Geology, Ecosystems and Risk in Ecuador',
      estado: 'En progreso',
      libro: 'Social Studies 7',
    },
    {
      id: '42bb8d3c-21c4-80bd-a172-f2f8ea34e38d',
      curso: '7mo B',
      materia: 'Exam Prep',
      tema: 'Term 1 End-of-Term Review Session',
      estado: 'Sin empezar',
      libro: 'Term 1 Review Guide',
    },
  ],
  contacto: [],
  rutinaMensual: {
    mes: 'December',
    cancion: 'Snowman',
    artista: 'Sia',
    youtubeUrl: 'https://www.youtube.com/watch?v=gset79KMmt0',
    tongueTwister:
      'She sells seashells by the seashore. The shells she sells are surely seashells.',
    letra:
      "Don't cry, snowman, not in front of me\nWho'll catch your tears if you can't catch me, darling?\nIf you can't catch me, darling\nDon't cry, snowman, don't leave me this way\nA puddle of water can't hold me close, baby\nCan't hold me close, baby\n\nI want you to know that I'm never leaving\n'Cause I'm Mrs. Snow, 'til death we'll be freezing\nYeah, you are my home, my home for all seasons\nSo come on, let's go\nLet's go below zero and hide from the sun\nI love you forever where we'll have some fun",
  },
  spellingBeeMaslow: MASLOW_7TH_SPELLING_WORDS,
};
