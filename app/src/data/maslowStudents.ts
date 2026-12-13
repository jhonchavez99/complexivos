import type { StudentRosterItem } from '../types';

/**
 * Unidad Educativa Maslow — Official Student Roster (2026–2027)
 * Synced with Notion database "Estudiantes — Maslow (2026-2027)" (435b8d3c-21c4-8111-b78d-cc637c9dcf33).
 * Used as bundled fallback when Notion live bridge is offline; live additions in Notion load automatically.
 */
export const MASLOW_STUDENTS: StudentRosterItem[] = [
  // 5th A (13)
  { id: 'stu-5a-01', name: 'Alejandro Leif Moreno Franco', course: '5th A' },
  { id: 'stu-5a-02', name: 'Alexander Israel Leiva Orozco', course: '5th A' },
  { id: 'stu-5a-03', name: 'Daliet Charlotte Estevez Mafla', course: '5th A' },
  { id: 'stu-5a-04', name: 'Elias Sebastian Andrade Zurita', course: '5th A' },
  { id: 'stu-5a-05', name: 'Gael Alexander Escobar Asimbaya', course: '5th A' },
  { id: 'stu-5a-06', name: 'Jacob David Velez Vargas', course: '5th A' },
  { id: 'stu-5a-07', name: 'Juan Fernando Garzon Sánchez', course: '5th A' },
  { id: 'stu-5a-08', name: 'Kahlen Emilia Espin Yanez', course: '5th A' },
  { id: 'stu-5a-09', name: 'Martin Leonel Guallpa Toapanta', course: '5th A' },
  { id: 'stu-5a-10', name: 'Mathias José Diaz Lasso', course: '5th A' },
  { id: 'stu-5a-11', name: 'Paula Monserrat Puente Ramirez', course: '5th A' },
  { id: 'stu-5a-12', name: 'Sofía Mikaela Paredes Bustillos', course: '5th A' },
  { id: 'stu-5a-13', name: 'Wilson Andrés Garcia Peña', course: '5th A' },

  // 6th A (11)
  { id: 'stu-6a-01', name: 'Alesia Sarahi Avila Diaz', course: '6th A' },
  { id: 'stu-6a-02', name: 'Ambar Doménica Riofrio Díaz', course: '6th A' },
  { id: 'stu-6a-03', name: 'Emma Daniela Sandoval Romo', course: '6th A' },
  { id: 'stu-6a-04', name: 'Emma Victoria Bravo Leon', course: '6th A' },
  { id: 'stu-6a-05', name: 'Erick Mathias Salazar Quevedo', course: '6th A' },
  { id: 'stu-6a-06', name: 'Isaac Benjamin Naranjo Patiño', course: '6th A' },
  { id: 'stu-6a-07', name: 'Isabel Alejandra Gallo Casamen', course: '6th A' },
  { id: 'stu-6a-08', name: 'Jorge Sebastián Suasnavas Oña', course: '6th A' },
  { id: 'stu-6a-09', name: 'Julian Nicolas Simbaña Estevez', course: '6th A' },
  { id: 'stu-6a-10', name: 'Leonardo Daniel Proaño Lasso', course: '6th A' },
  { id: 'stu-6a-11', name: 'Said Alejandro Silva Olivares', course: '6th A' },

  // 6th B (13)
  { id: 'stu-6b-01', name: 'Adam Mateo Sanchez Clavijo', course: '6th B' },
  { id: 'stu-6b-02', name: 'Amelia Julieta Bustamante Paladinez', course: '6th B' },
  { id: 'stu-6b-03', name: 'Emiliana Martina Granizo Calahorrano', course: '6th B' },
  { id: 'stu-6b-04', name: 'Isaac Alejandro Taco Navarrete', course: '6th B' },
  { id: 'stu-6b-05', name: 'Ivan Emiliano Zapata Guayasamin', course: '6th B' },
  { id: 'stu-6b-06', name: 'Joaquin Emiliano Taimal Espinosa', course: '6th B' },
  { id: 'stu-6b-07', name: 'Jordanna Dasu Angulo Velasquez', course: '6th B' },
  { id: 'stu-6b-08', name: 'José Ignacio Ramirez Salinas', course: '6th B' },
  { id: 'stu-6b-09', name: 'Liam Nicolas Navarrete Chacon', course: '6th B' },
  { id: 'stu-6b-10', name: 'Lukas Sebastian Jiménez Chávez', course: '6th B' },
  { id: 'stu-6b-11', name: 'Sofia Micaela Leiva Orozco', course: '6th B' },
  { id: 'stu-6b-12', name: 'Tomas Benjamin Rosero Llumiquinga', course: '6th B' },
  { id: 'stu-6b-13', name: 'Victoria Danae Jaramillo Fuertes', course: '6th B' },

  // 7th A (14)
  { id: 'stu-7a-01', name: 'Aldrick Samuel Huertas Lopez', course: '7th A' },
  { id: 'stu-7a-02', name: 'Amelia Rafaela Arcentales Garcés', course: '7th A' },
  { id: 'stu-7a-03', name: 'Ana Paz Borja Alvarez', course: '7th A' },
  { id: 'stu-7a-04', name: 'Daniel Matias Pacheco Espinosa', course: '7th A' },
  { id: 'stu-7a-05', name: 'Dilan Francisco Quinga Iza', course: '7th A' },
  { id: 'stu-7a-06', name: 'Ismael Nicolás Fierro Zambrano', course: '7th A' },
  { id: 'stu-7a-07', name: 'Johan Leonel Loachamin Loachamin', course: '7th A' },
  { id: 'stu-7a-08', name: 'Leonardo Ismael Quilumba Alvarez', course: '7th A' },
  { id: 'stu-7a-09', name: 'Liam Jeremy Alarcón Almeida', course: '7th A' },
  { id: 'stu-7a-10', name: 'Martina Muñoz Alvear', course: '7th A' },
  { id: 'stu-7a-11', name: 'Miguel Alejandro Sanchez Clavijo', course: '7th A' },
  { id: 'stu-7a-12', name: 'Paula Muñoz Alvear', course: '7th A' },
  { id: 'stu-7a-13', name: 'Thiago David Olalla Alban', course: '7th A' },
  { id: 'stu-7a-14', name: 'Thiago Nicholas Loachamin Garcia', course: '7th A' },

  // 7th B (14)
  { id: 'stu-7b-01', name: 'Andrés Mauricio Pitacuar Maza', course: '7th B' },
  { id: 'stu-7b-02', name: 'Daffne Anthonela Morales Brito', course: '7th B' },
  { id: 'stu-7b-03', name: 'Derek Martín Loroña Quevedo', course: '7th B' },
  { id: 'stu-7b-04', name: 'Joaquin David Salcedo Veloz', course: '7th B' },
  { id: 'stu-7b-05', name: 'Juan Diego Loachamín Huertas', course: '7th B' },
  { id: 'stu-7b-06', name: 'Juan Elias Ñacato Pachacama', course: '7th B' },
  { id: 'stu-7b-07', name: 'Juan Ignacio Tapia Guachamín', course: '7th B' },
  { id: 'stu-7b-08', name: 'Juan Pablo Socasi Simbaña', course: '7th B' },
  { id: 'stu-7b-09', name: 'Julian Fernando Delgado Arias', course: '7th B' },
  { id: 'stu-7b-10', name: 'Molly Teresa Pachacama Suquillo', course: '7th B' },
  { id: 'stu-7b-11', name: 'Nicky Mathieu Chacha Jaramillo', course: '7th B' },
  { id: 'stu-7b-12', name: 'Santiago Nicolas Quelal Galarraga', course: '7th B' },
  { id: 'stu-7b-13', name: 'Tadeo Fernando Gavilanes Garcia', course: '7th B' },
  { id: 'stu-7b-14', name: 'Valentina Alexandra Ruiz Montenegro', course: '7th B' },
];
