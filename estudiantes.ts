import { Estudiante, TribunalCaso } from '../types';

export const estudiantes: Estudiante[] = [
  { pos: 1, nombre: "Fernandez Gallardo Andrea Nicole", cedula: "1721134003" },
  { pos: 2, nombre: "Ruiz Maldonado Estefany Lisbeth", cedula: "1755677547" },
  { pos: 3, nombre: "Tagua Hidalgo Joel Issac", cedula: "1756266340" },
  { pos: 4, nombre: "Baraja Chuquimarca Daniela Alejandra", cedula: "1724970650" },
  { pos: 5, nombre: "Sanchez Nole Alanis Paola", cedula: "1726175241" },
  { pos: 6, nombre: "Chavez Parra Jhon Jairon", cedula: "1718525437" },
  { pos: 7, nombre: "Ambi Palacios Ruth Alexandra", cedula: "0603576018" },
  { pos: 8, nombre: "Murillo Zapata Alim Betsabeth", cedula: "1752533818" },
  { pos: 9, nombre: "Valdez Vicuña Omar Alejandro", cedula: "1754856043" },
  { pos: 10, nombre: "Cañar Chisaguano Mishell Karolina", cedula: "1725385411" },
  { pos: 11, nombre: "Gonzalez Sanchez Rosa Tamara", cedula: "0929387207" },
  { pos: 12, nombre: "Alvarez Maldonado Katherine Viviana", cedula: "1727374678" },
  { pos: 13, nombre: "Garzon Gaona Robinson Josue", cedula: "1753402856" },
  { pos: 14, nombre: "Guano Calala Sonia Guadalupe", cedula: "0503791998" },
  { pos: 15, nombre: "Toasa Analuisa José Luis", cedula: "1721702171" },
  { pos: 16, nombre: "Jimenez Sangucho Joseth Elizabeth", cedula: "1753097813" },
  { pos: 17, nombre: "Mortensen Rosero Christian Benajmin", cedula: "2300383565" },
  { pos: 18, nombre: "Moreira Alvarado Jordy Fabricio", cedula: "1316705597" },
  { pos: 19, nombre: "Cando Vinueza Kevin Wladimir", cedula: "1755360516" },
  { pos: 20, nombre: "Cordero Muñoz Daviana Domenica", cedula: "1753417474" },
  { pos: 21, nombre: "Pineida Ayala Adriana Melissa", cedula: "1754494498" },
  { pos: 22, nombre: "Aguirre Coello Priscila Abigail", cedula: "2300048366" },
  { pos: 23, nombre: "Villares Murillo Maria Isabel", cedula: "1715580252" },
  { pos: 24, nombre: "Yaulema Reyes Elsa Alexandra", cedula: "0917269045" },
  { pos: 25, nombre: "Pallo Chiluisa Adrian Santiago", cedula: "1754436689" },
  { pos: 26, nombre: "Jumbo Porras Joshelyn Lizeth", cedula: "1751318930" },
  { pos: 27, nombre: "Calapucha Andy Mayra Imelda", cedula: "2100585526" },
  { pos: 28, nombre: "Jimenez Ramírez Alex Jossua", cedula: "1752570521" },
  { pos: 29, nombre: "Mero Cevallos Maria Belen", cedula: "1310844749" },
  { pos: 30, nombre: "Topon Verduga Erika", cedula: "1729385540" },
  { pos: 31, nombre: "Viteri Moran Fernanda Macarena", cedula: "1752246239" },
  { pos: 32, nombre: "Zambrano Encalada Jeniffer Lizbeth", cedula: "1752898849" },
  { pos: 33, nombre: "Zambrano Garcia Diana Paola", cedula: "1314869031" },
  { pos: 34, nombre: "Bacilio Quñonez Naydelin Jaritsa", cedula: "1804857991" },
  { pos: 35, nombre: "Carreño Chila Gloria Stefany", cedula: "1726829540" },
  { pos: 36, nombre: "Castillo Ruiz Mario Froilan", cedula: "1714676416" },
  { pos: 37, nombre: "Cordero Jimenez Marjory Gabriela", cedula: "1150640330" },
  { pos: 38, nombre: "Cueva Tapia Antonella Cidrit", cedula: "1721668695" },
  { pos: 39, nombre: "Pacas Vizcaino Martina Abigail", cedula: "1725483539" },
  { pos: 40, nombre: "Bravo Alvarez Kevin Daniel", cedula: "1752911113" },
  { pos: 41, nombre: "Carrillo Albuja Kimberly Arlen", cedula: "1753218841" },
  { pos: 42, nombre: "Rojas Torres Toño Francisco", cedula: "1105386203" },
  { pos: 43, nombre: "Caceres Piñaloza Katherine Fernanda", cedula: "1725995797" },
  { pos: 44, nombre: "Sosapanta Rios Josefina Elizabeth", cedula: "1720783693" },
  { pos: 45, nombre: "Vargas Albuja Erika Daniela", cedula: "0550635569" },
  { pos: 46, nombre: "Cisneros Rivadeneira Ivette Antonella", cedula: "1400672851" },
  { pos: 47, nombre: "Sarango Quingatuña Cynthia Lizbeth", cedula: "1726625534" },
  { pos: 48, nombre: "Salbatierra Pilamunga Michael Alexis", cedula: "0804023505" },
  { pos: 49, nombre: "Pinchao Rumiguano Kevin Andres", cedula: "1726593765" },
  { pos: 50, nombre: "Carrion Rojas Ivana Jerai", cedula: "1725690869" },
  { pos: 51, nombre: "Rosero Morales Jairo Enrique", cedula: "1750843375" },
  { pos: 52, nombre: "Racines Rodríguez Dharma Abigail", cedula: "1725708513" },
  { pos: 53, nombre: "Rondon Ramon Jhoselyn Andrey", cedula: "1759927104" },
  { pos: 54, nombre: "Machado Mendez Pierre Santiago", cedula: "1727706739" },
  { pos: 55, nombre: "Ibarra Torres Nerly Viviana", cedula: "1751599620" },
  { pos: 56, nombre: "Iza Flores Karen Liseth", cedula: "1726538208" },
  { pos: 57, nombre: "Criollo Suarez Yoselyn Vanessa", cedula: "1727429191" },
  { pos: 58, nombre: "Flores Cumbicus Byron Gonzalo", cedula: "2100886239" },
  { pos: 59, nombre: "Espinoza Carlier Lida Lorena", cedula: "1718870726" },
  { pos: 60, nombre: "Josse Cordova Ana Maria", cedula: "0914150768" },
  { pos: 61, nombre: "Pachacama Reinoso Ivonne Elizabeth", cedula: "1725294837" },
  { pos: 62, nombre: "Castro Delgado Maria Belen", cedula: "0850117847" },
  { pos: 63, nombre: "Dueñas Delgado Melany Johanna", cedula: "1316730751" },
  { pos: 64, nombre: "Álvarez Minchala Domenica Fernanda", cedula: "1727157842" },
  { pos: 65, nombre: "Caisalitin Aynuca Joselyn Nikol", cedula: "0704414168" },
  { pos: 66, nombre: "Inapanta Ruano Eliana", cedula: "1753698479" },
  { pos: 67, nombre: "Santander Castro Emily Nicole", cedula: "1729148757" },
  { pos: 68, nombre: "Solano Gonzalez Selena Jazmin", cedula: "0705634210" },
  { pos: 69, nombre: "Zambrano Sanchez Sherlyn Anahi", cedula: "2300421233" },
  { pos: 70, nombre: "Loor Loor Melanie Jazmin", cedula: "0803648963" },
  { pos: 71, nombre: "Lozada Roblero Brandon Stheeven", cedula: "1754097028" },
  { pos: 72, nombre: "Mosquera Neto Diana Carolina", cedula: "1726892233" },
  { pos: 73, nombre: "Salazar Travez Alexandra Nataly", cedula: "0503805335" },
  { pos: 74, nombre: "Alava Hernandez Aaron Rodolfo", cedula: "1312827643" },
  { pos: 75, nombre: "Estacio Ruiz Ana Karol", cedula: "2350162679" },
  { pos: 76, nombre: "Murgueitio Vera Karina Nicole", cedula: "2350114753" },
  { pos: 77, nombre: "Salinas Moncayo Victoria Daniela", cedula: "1750369645" },
  { pos: 78, nombre: "Tirira Mejia Cinthia Lisseth", cedula: "2350837627" },
  { pos: 79, nombre: "Alvarez Santos Erika Beatriz", cedula: "1724493422" },
  { pos: 80, nombre: "Aneloa Muquincho Diana Lizeth", cedula: "1722240080" },
  { pos: 81, nombre: "Morocho Morocho Diana Ines", cedula: "0706493756" },
  { pos: 82, nombre: "Tenorio Villamar Hernan Andres", cedula: "0503577421" },
  { pos: 83, nombre: "Oviedo Arroyo Andrea Lizeth", cedula: "1727401729" },
  { pos: 84, nombre: "Cumbillo Romero Byron Daniel", cedula: "2300106842" },
  { pos: 85, nombre: "Espinoza Lujan Jonathan Josue", cedula: "1724837685" },
  { pos: 86, nombre: "Constante Cruz Tania Alexandra", cedula: "1721436929" },
  { pos: 87, nombre: "Barrigas Arevalo Verónica Gisella", cedula: "1723512800" },
  { pos: 88, nombre: "Farfán Egas Elsa Beatriz", cedula: "1750620633" },
  { pos: 89, nombre: "Pachay Poveda Damaris Scarlet", cedula: "1724546369" },
  { pos: 90, nombre: "Panama Pises Kamila Elizabeth", cedula: "1003722475" },
  { pos: 91, nombre: "Piedra Viteri Gabriela Pamela", cedula: "1805199815" },
  { pos: 92, nombre: "Quishpe Imbaquingo Heydi Lizeth", cedula: "1754386249" },
  { pos: 93, nombre: "Sarango Silva Lizardo Alfredo", cedula: "2350704157" },
  { pos: 94, nombre: "Jama Cornejo Fiamma Valentina", cedula: "1314646843" },
  { pos: 95, nombre: "Ortega Tobar Priscila Abigail", cedula: "1725983231" },
  { pos: 96, nombre: "Palacios Arauz Reichel Alejandra", cedula: "1722818562" }
];

export function getProfesorTeorico(pos: number): string {
  if (pos >= 1 && pos <= 16) return "Prof. Verónica Vallejos";
  if (pos >= 17 && pos <= 32) return "Prof. Leticia Manangón";
  if (pos >= 33 && pos <= 48) return "Prof. Sandra Cabezas";
  if (pos >= 49 && pos <= 64) return "Prof. Katiuska Arguello";
  if (pos >= 65 && pos <= 80) return "Prof. Lorena del Salto";
  if (pos >= 81 && pos <= 96) return "Prof. Marcelo Jeovanny Moreno Guananga";
  return "No asignado";
}

export function getProfesorSpeakingWriting(pos: number): string {
  if (pos >= 1 && pos <= 10) return "Prof. Verónica Vallejos";
  if (pos >= 11 && pos <= 20) return "Prof. Sandra Cabezas";
  if (pos >= 21 && pos <= 30) return "Prof. Katiuska Arguello";
  if (pos >= 31 && pos <= 40) return "Prof. Leticia Manangón";
  if (pos >= 41 && pos <= 50) return "Prof. Lorena del Salto";
  if (pos >= 51 && pos <= 60) return "Prof. Valentina Chulde";
  if (pos >= 61 && pos <= 70) return "Prof. Santiago Yánez";
  if (pos >= 71 && pos <= 80) return "Prof. Marcelo Jeovanny Moreno Guananga";
  if (pos >= 81 && pos <= 90) return "Prof. César Narváez";
  if (pos >= 91 && pos <= 96) return "Prof. Fanny Albán";
  return "No asignado";
}

export const tribunalesCasos: TribunalCaso[] = [
  { t: "Tribunal 1", c: "Caso 3" }, { t: "Tribunal 2", c: "Caso 1" },
  { t: "Tribunal 3", c: "Caso 10" }, { t: "Tribunal 4", c: "Caso 1" },
  { t: "Tribunal 5", c: "Caso 13" }, { t: "Tribunal 6", c: "Caso 10" },
  { t: "Tribunal 7", c: "Caso 8" }, { t: "Tribunal 8", c: "Caso 3" },
  { t: "Tribunal 9", c: "Caso 6" }, { t: "Tribunal 10", c: "Caso 13" },
  { t: "Tribunal 11", c: "Caso 5" }, { t: "Tribunal 12", c: "Caso 14" },
  { t: "Tribunal 13", c: "Caso 6" }, { t: "Tribunal 14", c: "Caso 11" },
  { t: "Tribunal 15", c: "Caso 15" }, { t: "Tribunal 16", c: "Caso 6" },
  { t: "Tribunal 17", c: "Caso 4" }, { t: "Tribunal 18", c: "Caso 5" },
  { t: "Tribunal 19", c: "Caso 14" }, { t: "Tribunal 20", c: "Caso 4" },
  { t: "Tribunal 21", c: "Caso 11" }, { t: "Tribunal 22", c: "Caso 9" },
  { t: "Tribunal 23", c: "Caso 2" }, { t: "Tribunal 24", c: "Caso 9" },
  { t: "Tribunal 25", c: "Caso 11" }, { t: "Tribunal 26", c: "Caso 2" },
  { t: "Tribunal 27", c: "Caso 4" }, { t: "Tribunal 28", c: "Caso 12" },
  { t: "Tribunal 29", c: "Caso 9" }, { t: "Tribunal 30", c: "Caso 8" },
  { t: "Tribunal 31", c: "Caso 12" }, { t: "Tribunal 32", c: "Caso 2" },
  { t: "Tribunal 33", c: "Caso 15" }, { t: "Tribunal 34", c: "Caso 13" }
];
