// --- CONTADOR REGRESIVO ---
const targetDate = new Date('2026-08-04T08:00:00').getTime();

const updateCountdown = () => {
  const now = new Date().getTime();
  const distance = targetDate - now;

  const days = Math.floor(distance / (1000 * 60 * 60 * 24));
  const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((distance % (1000 * 60)) / 1000);

  const countdownContainer = document.getElementById('countdown');
  
  if (distance < 0) {
    countdownContainer.innerHTML = '<div class="text-3xl font-bold text-white glass-panel px-8 py-4">¡El examen ha comenzado!</div>';
    return;
  }

  const timeBlocks = [
    { label: 'DÍAS', value: days },
    { label: 'HORAS', value: hours },
    { label: 'MINUTOS', value: minutes },
    { label: 'SEGUNDOS', value: seconds }
  ];

  countdownContainer.innerHTML = timeBlocks.map(block => `
    <div class="glass-panel flex flex-col items-center justify-center w-24 h-24 md:w-32 md:h-32 rounded-2xl transform hover:scale-105 transition-transform duration-300">
      <span class="text-3xl md:text-5xl font-bold text-secondary">${block.value < 10 ? '0'+block.value : block.value}</span>
      <span class="text-xs md:text-sm text-white font-medium tracking-wider mt-1">${block.label}</span>
    </div>
  `).join('');
};

setInterval(updateCountdown, 1000);
updateCountdown();

// --- FASE 1: EVALUACIÓN GENERAL ---
const fase1Teachers = [
  "VERONICA VALLEJOS", "LETICIA MANANGON", "SANDRA CABEZAS", "KATIUSKA ARGUELLO", 
  "LORENA DEL SALTO", "MORENO GUANANGA MARCELO JEOVANNY", "ALEXANDER ERAZO", "LUIZ CHIZA"
];

const fase1Container = document.getElementById('fase1-grid');
fase1Container.innerHTML = fase1Teachers.map(teacher => `
  <div class="card flex flex-col items-center text-center p-6 btn-ripple cursor-default">
    <div class="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4 text-primary">
      <i class="material-icons text-3xl">person</i>
    </div>
    <h3 class="font-bold text-gray-800 text-lg mb-4 h-14 flex items-center justify-center">${teacher}</h3>
    <hr class="w-full border-gray-100 mb-4" />
    <span class="chip bg-gray-100 text-gray-600">Evaluador</span>
  </div>
`).join('');

// --- FASE 2: SPEAKING & WRITING ---
const fase2Data = [
  { room: 'B210', teacher: 'Verónica Vallejos' },
  { room: 'B211', teacher: 'Sandra Cabezas' },
  { room: 'B212', teacher: 'Katiuska Arguello' },
  { room: 'B213', teacher: 'Leticia Manangón' },
  { room: 'B214', teacher: 'Lorena del Salto' },
  { room: 'B215', teacher: 'Valentina Chulde' },
  { room: 'B216', teacher: 'Santiago Yánez' },
  { room: 'B217', teacher: 'Marcelo Jeovanny Moreno Guananga' },
  { room: 'B218', teacher: 'César Narváez' },
  { type: 'badge', bg: 'bg-amber-100', text: 'text-amber-800', label: 'Por confirmar', teacher: 'Fanny Albán' },
  { type: 'badge', bg: 'bg-blue-100', text: 'text-blue-800', label: 'Modalidad ONLINE', teacher: 'Alexander Erazo' },
  { type: 'badge', bg: 'bg-red-100', text: 'text-red-800', label: 'Atención NEE', teacher: 'Luis Chiza' },
];

const fase2Container = document.getElementById('fase2-table');
fase2Container.innerHTML = fase2Data.map(item => {
  let roomHtml = item.type === 'badge' 
    ? `<span class="chip ${item.bg} ${item.text}">${item.label}</span>`
    : `<span class="font-bold text-gray-800">${item.room}</span>`;

  return `
    <tr class="hover:bg-gray-50 transition-colors duration-200 cursor-default">
      <td class="py-4 px-6 border-b border-gray-100">${roomHtml}</td>
      <td class="py-4 px-6 border-b border-gray-100 font-medium text-gray-700 flex items-center gap-2">
        <i class="material-icons text-gray-400 text-sm">person_outline</i> ${item.teacher}
      </td>
    </tr>
  `;
}).join('');

// --- FASE 3: EXAMEN TEÓRICO ---
const fase3Data = [
  { room: 'B210', teacher: 'Maricela Madrid', groups: [1,2,3,4,5,6] },
  { room: 'B211', teacher: 'Galo González', groups: [7,8,9,10,11,12] },
  { room: 'B212', teacher: 'Patricio Serrano', groups: [13,14,15,16,17,18] },
  { room: 'B213', teacher: 'Milton Herrera Cueva', groups: [19,20,21,22,23,24] },
  { room: 'B214', teacher: 'Eddy Cárdenas', groups: [25,26,27,28,29,30] },
  { room: 'B215', teacher: 'Mario Tacoamán', groups: [31,32] },
];

const fase3Container = document.getElementById('fase3-grid');
fase3Container.innerHTML = fase3Data.map(item => `
  <div class="card p-0 flex flex-col btn-ripple cursor-default h-full">
    <div class="bg-primary/5 border-b border-gray-100 p-4 flex items-center gap-3">
      <div class="w-10 h-10 rounded-lg bg-primary text-white flex items-center justify-center">
        <i class="material-icons">meeting_room</i>
      </div>
      <h3 class="text-xl font-bold text-primary">AULA ${item.room}</h3>
    </div>
    <div class="p-5 flex-grow">
      <div class="flex items-center gap-2 mb-4">
        <i class="material-icons text-gray-500">person</i>
        <span class="font-medium text-lg text-gray-800">${item.teacher}</span>
      </div>
      <div class="flex flex-wrap gap-2 mt-4">
        ${item.groups.map(g => `<span class="chip bg-blue-50 text-blue-700 border border-blue-100">G${g}</span>`).join('')}
      </div>
    </div>
  </div>
`).join('');


// --- FASE 4: TRIBUNALES (ACORDEÓN) ---
const tribunalesData = [
  { title: "Tribunal 1 - Tapia, Manangón, Albán", slots: [ {g:1, t:"8-9h"}, {g:2, t:"9-10h"}, {g:3, t:"10-11h"}, {g:4, t:"11-12h"}, {g:5, t:"12-13h"} ] },
  { title: "Tribunal 2 - Narváez, Vera, del Salto", slots: [ {g:6, t:"8-9h"}, {g:7, t:"9-10h"}, {g:8, t:"10-11h"}, {g:9, t:"11-12h"}, {g:10, t:"12-13h"} ] },
  { title: "Tribunal 3 - Morales, Arguello, Espín", slots: [ {g:11, t:"8-9h"}, {g:12, t:"9-10h"}, {g:13, t:"10-11h"}, {g:14, t:"11-12h"}, {g:15, t:"12-13h"} ] },
  { title: "Tribunal 4 - Tamayo, Herrera, Vallejos", slots: [ {g:16, t:"8-9h"}, {g:17, t:"9-10h"}, {g:18, t:"10-11h"}, {g:19, t:"11-12h"}, {g:20, t:"12-13h"} ] },
  { title: "Tribunal 5 - Cabezas, Chulde, Moreno Guananga", slots: [ {g:21, t:"8-9h"}, {g:22, t:"9-10h"}, {g:23, t:"10-11h"}, {g:24, t:"11-12h"}, {g:25, t:"12-13h"} ] },
  { title: "Tribunal 6 - Solano, Mena, Morales", slots: [ {g:26, t:"8-9h"}, {g:27, t:"9-10h"}, {g:28, t:"10-11h"}, {g:29, t:"11-12h"}, {g:30, t:"12-13h"} ] },
  { title: "Tribunal 7 - Bonilla, Yánez, Chiza", slots: [ {g:31, t:"8-9h"}, {g:32, t:"9-10h"} ] }
];

const accordionContainer = document.getElementById('accordion-container');
accordionContainer.innerHTML = tribunalesData.map((tribunal, index) => `
  <div class="card p-0 overflow-hidden accordion-item border border-gray-100">
    <button class="accordion-btn w-full px-6 py-4 flex justify-between items-center bg-white hover:bg-gray-50 focus:outline-none transition-colors" data-index="${index}">
      <span class="font-bold text-gray-800 text-left">${tribunal.title}</span>
      <i class="material-icons text-gray-400 accordion-icon">expand_more</i>
    </button>
    <div class="accordion-content bg-gray-50">
      <div class="px-6 py-4 border-t border-gray-100">
        <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3">
          ${tribunal.slots.map(slot => `
            <div class="bg-white p-3 rounded-lg border border-gray-200 shadow-sm flex flex-col items-center justify-center text-center">
              <span class="font-bold text-primary mb-1">G${slot.g}</span>
              <span class="text-xs text-gray-500 font-medium flex items-center gap-1"><i class="material-icons text-[12px]">schedule</i> ${slot.t}</span>
            </div>
          `).join('')}
        </div>
      </div>
    </div>
  </div>
`).join('');

// Accordion Logic
const accordionBtns = document.querySelectorAll('.accordion-btn');
accordionBtns.forEach(btn => {
  btn.addEventListener('click', function() {
    // Toggle actual
    const content = this.nextElementSibling;
    const isOpen = content.classList.contains('open');
    
    // Close all
    document.querySelectorAll('.accordion-content').forEach(el => el.classList.remove('open'));
    document.querySelectorAll('.accordion-btn').forEach(el => el.classList.remove('active'));

    // Open if wasn't open
    if (!isOpen) {
      content.classList.add('open');
      this.classList.add('active');
    }
  });
});
