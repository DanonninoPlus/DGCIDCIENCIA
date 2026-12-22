// app.js - Versión UI Mejorada (DG Cooperación) v12.0 mayo 2026 

const LS_KEY = "dg_proyectos_v2";

// DOM Elements
const projectList = document.getElementById("projectList");
const searchInput = document.getElementById("searchInput");
const filterResponsible = document.getElementById("filterResponsible");
const filterStatus = document.getElementById("filterStatus");
const filterState = document.getElementById("filterState");
const modal = document.getElementById("modal");
const modalTitle = document.getElementById("modalTitle");
const projectForm = document.getElementById("projectForm");
const btnCancel = document.getElementById("btnCancel");

const btnExportPDF = document.getElementById("btnExportPDF");
const btnExportXLS = document.getElementById("btnExportXLS");
const btnImportJSON = document.getElementById("btnImportJSON");
const printArea = document.getElementById("printArea");

// Form fields
const projId = document.getElementById("projId");
const projNombredelproyecto = document.getElementById("projNombredelproyecto");
const projSector = document.getElementById("projSector");
const projPais = document.getElementById("projPais");
const projContinente = document.getElementById("projContinente");
const projFechadeinicio = document.getElementById("projFechadeinicio");
const projFechadetermino = document.getElementById("projFechadetermino");
const projStatus = document.getElementById("projStatus");
const projObjetivo = document.getElementById("projObjetivo");
const projNotas = document.getElementById("projNotas");

let proyectos = [];
let normatecaDocs = [];
let investigaciones = [];
let capacitaciones = [];
let acciones = [];

const PAISES_CON_SUBTIPO = ["Japón", "Chile", "Estados Unidos", "Noruega"];
const CAMPO_SUBTIPO = "Tipo de proyecto";

// ===== GESTIÓN: TABS =====
const tabCapacitaciones = document.getElementById("tabCapacitaciones");
const tabInvestigacion = document.getElementById("tabInvestigacion");
const gestionCapacitaciones = document.getElementById("gestionCapacitaciones");
const gestionInvestigacion = document.getElementById("gestionInvestigacion");
const capContainer = document.getElementById("capacitacionesList");

/* ============================================================
   🔵 1. CARGA DE DATOS
   ============================================================*/
async function loadFromJsonUrl() {
  try {
    const url = "https://raw.githubusercontent.com/DanonninoPlus/DGCIDCIENCIA/main/proyectos.json";
    const res = await fetch(url);
    if (!res.ok) throw new Error("No se pudo cargar el JSON externo");
    const data = await res.json();
    return Array.isArray(data) ? data : [];
  } catch (err) {
    console.warn("Error cargando proyectos:", err);
    return [];
  }
}

async function loadnormatecaFromJsonUrl() {
  try {
    const url = "https://raw.githubusercontent.com/DanonninoPlus/DGCIDCIENCIA/main/normateca.json";
    const res = await fetch(url);
    if (!res.ok) throw new Error("No se pudo cargar normateca.json");
    const data = await res.json();
    return Array.isArray(data) ? data : [];
  } catch (err) {
    console.warn("Error cargando Normateca:", err);
    return [];
  }
}

async function loadInvestigacionFromJsonUrl() {
  try {
    const url = "https://raw.githubusercontent.com/DanonninoPlus/DGCIDCIENCIA/main/investigacion.json";
    const res = await fetch(url);
    if (!res.ok) throw new Error("No se pudo cargar investigacion.json");
    const data = await res.json();
    return Array.isArray(data) ? data : [];
  } catch (err) {
    console.warn("Error cargando Investigación:", err);
    return [];
  }
}

async function loadCapacitacionesFromJsonUrl() {
  try {
    const url = "https://raw.githubusercontent.com/DanonninoPlus/DGCIDCIENCIA/main/capacitaciones.json";
    const res = await fetch(url);
    if (!res.ok) throw new Error("No se pudo cargar capacitaciones.json");
    const data = await res.json();
    return data || {};
  } catch (err) {
    console.warn("Error cargando Capacitaciones:", err);
    return {};
  }
}

async function loadAccionesFromJsonUrl() {
  try {
    const url = "https://raw.githubusercontent.com/DanonninoPlus/DGCIDCIENCIA/main/acciones.json";
    const res = await fetch(url);
    if (!res.ok) throw new Error("No se pudo cargar acciones.json");
    const data = await res.json();
    return Array.isArray(data) ? data : [];
  } catch (err) {
    console.warn("Error cargando Acciones:", err);
    return [];
  }
}


function loadFromStorage() {
  const raw = localStorage.getItem(LS_KEY);
  return raw ? JSON.parse(raw) : [];
}

function saveToStorage() {
  localStorage.setItem(LS_KEY, JSON.stringify(proyectos));
  populateResponsibles();
  populateStates();
}

/* ============================================================
   🔵 2. INICIALIZACIÓN
   ============================================================*/
async function init() {
  console.log("🚀 Iniciando aplicación...");
  const proyectosGithub = await loadFromJsonUrl();
  if (proyectosGithub.length > 0) {
    proyectos = proyectosGithub;
    saveToStorage();
    console.log(`✅ ${proyectos.length} proyectos cargados desde GitHub.`);
  } else {
    proyectos = loadFromStorage();
    console.log(`📦 ${proyectos.length} proyectos cargados desde localStorage.`);
  }
  normatecaDocs = await loadnormatecaFromJsonUrl();
  investigaciones = await loadInvestigacionFromJsonUrl();
  capacitaciones = await loadCapacitacionesFromJsonUrl();
  acciones = await loadAccionesFromJsonUrl();
    console.log(`✅ ${acciones.length} acciones cargadas.`);

  renderList();
  updateStats();
  populateResponsibles();
  populateStates();
  attachEvents();
  console.log("✅ Inicialización completada.");
}


/* ============================================================
   🔵 3. HELPERS
   ============================================================*/
function cryptoRandomId() { return Math.random().toString(36).slice(2, 9); }
function escapeHtml(text) {
  if (!text) return "";
  return text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
}

function loadFlags() {
  document.querySelectorAll('.flag-img').forEach(img => {
    const pais = img.getAttribute('data-pais');
    if (pais) {
      const paisCodigo = getCountryCode(pais);
      img.src = `https://flagcdn.com/w40/${paisCodigo}.png`;
      img.onerror = () => { img.src = ''; img.outerHTML = `<span class="text-sm">🏳️</span>`; };
    }
  });
}

function getCountryCode(pais) {
  const codes = {
    'Argentina': 'ar', 'Bolivia': 'bo', 'Brasil': 'br', 'Chile': 'cl', 'Colombia': 'co',
    'Costa Rica': 'cr', 'Cuba': 'cu', 'Ecuador': 'ec', 'El Salvador': 'sv', 'Guatemala': 'gt',
    'Haití': 'ht', 'Honduras': 'hn', 'México': 'mx', 'Nicaragua': 'ni', 'Panamá': 'pa',
    'Paraguay': 'py', 'Perú': 'pe', 'República Dominicana': 'do', 'Uruguay': 'uy', 'Venezuela': 've',
    'Alemania': 'de', 'Austria': 'at', 'Bélgica': 'be', 'Dinamarca': 'dk', 'España': 'es',
    'Finlandia': 'fi', 'Francia': 'fr', 'Grecia': 'gr', 'Hungría': 'hu', 'Irlanda': 'ie',
    'Italia': 'it', 'Noruega': 'no', 'Países Bajos': 'nl', 'Polonia': 'pl', 'Portugal': 'pt',
    'Reino Unido': 'gb', 'República Checa': 'cz', 'Rumania': 'ro', 'Rusia': 'ru', 'Suecia': 'se',
    'Suiza': 'ch', 'Ucrania': 'ua', 'China': 'cn', 'Corea del Sur': 'kr', 'Filipinas': 'ph',
    'India': 'in', 'Indonesia': 'id', 'Japón': 'jp', 'Malasia': 'my', 'Tailandia': 'th',
    'Vietnam': 'vn', 'Angola': 'ao', 'Argelia': 'dz', 'Egipto': 'eg', 'Kenia': 'ke',
    'Marruecos': 'ma', 'Nigeria': 'ng', 'Sudáfrica': 'za', 'Canadá': 'ca', 'Estados Unidos': 'us',
    'Australia': 'au', 'Nueva Zelanda': 'nz'
  };
  return codes[pais] || 'un';
}

/* ============================================================
   🔵 4. RENDER LISTA
   ============================================================*/
function renderList() {
  if (!projectList) return;
  const q = searchInput.value.trim().toLowerCase();
  const sectorFilter = filterResponsible.value;
  const statusFilter = filterStatus.value;
  const stateFilter = filterState ? filterState.value : "";

  let filtered = proyectos.filter(p => {
    const matchQ = !q || (p.Nombredelproyecto + " " + p.status + " " + p.Pais + " " + p.Continente).toLowerCase().includes(q);
    const matchSector = !sectorFilter || (p.Sector && p.Sector.toUpperCase().includes(sectorFilter.toUpperCase()));
    const matchStatus = !statusFilter || p.status === statusFilter;
    const matchState = !stateFilter || (p.Estados && p.Estados.includes(stateFilter));
    return matchQ && matchStatus && matchSector && matchState;
  });

  if (filtered.length === 0) {
    projectList.innerHTML = `<div class="p-8 text-center bg-surface-container-low rounded-2xl text-outline">No se encontraron proyectos</div>`;
    return;
  }

  const grupos = {};
  const conteoContinente = {};
  const conteoPais = {};

  filtered.forEach(p => {
    const c = (p.Continente || "Sin Continente").trim();
    const pais = (p.Pais || "Sin País").trim();
    conteoContinente[c] = (conteoContinente[c] || 0) + 1;
    const clavePais = `${c}|${pais}`;
    conteoPais[clavePais] = (conteoPais[clavePais] || 0) + 1;

    if (!grupos[c]) grupos[c] = {};
    if (PAISES_CON_SUBTIPO.includes(pais)) {
      const subtipo = p[CAMPO_SUBTIPO] || "General";
      if (!grupos[c][pais]) grupos[c][pais] = {};
      if (!grupos[c][pais][subtipo]) grupos[c][pais][subtipo] = [];
      grupos[c][pais][subtipo].push(p);
    } else {
      if (!grupos[c][pais]) grupos[c][pais] = [];
      grupos[c][pais].push(p);
    }
  });

  projectList.innerHTML = "";

  const continenteIconos = {
    "AMÉRICA": "public", "AMERICA": "public", "EUROPA": "travel_explore",
    "ÁFRICA": "map", "AFRICA": "map", "ASIA": "map", "OCEANÍA": "map"
  };

  Object.keys(grupos).sort().forEach(continente => {
    const contDiv = document.createElement("div");
    contDiv.className = "rounded-2xl overflow-hidden bg-surface-container-low transition-all duration-300";
    const icono = continenteIconos[continente.toUpperCase()] || "public";
    const count = conteoContinente[continente] || 0;

    contDiv.innerHTML = `
      <div class="p-5 flex items-center justify-between cursor-pointer border-l-4 border-secondary bg-surface-container-low cont-btn">
        <div class="flex items-center gap-4">
          <div class="w-12 h-12 flex items-center justify-center bg-secondary-fixed rounded-xl text-secondary">
            <span class="material-symbols-outlined">${icono}</span>
          </div>
          <div>
            <h2 class="font-headline font-bold text-lg text-primary tracking-tight">${escapeHtml(continente)}</h2>
            <p class="text-xs font-label font-bold text-on-surface-variant uppercase tracking-widest">${count} Proyectos Activos</p>
          </div>
        </div>
        <span class="material-symbols-outlined text-outline-variant transition-transform cont-icon">expand_more</span>
      </div>
      <div class="cont-panel hidden bg-surface-container p-2 space-y-2"></div>
    `;
    
    const panel = contDiv.querySelector(".cont-panel");
    const btn = contDiv.querySelector(".cont-btn");
    const icon = contDiv.querySelector(".cont-icon");

    btn.addEventListener("click", () => {
      panel.classList.toggle("hidden");
      icon.classList.toggle("rotate-180");
    });

    Object.keys(grupos[continente]).sort().forEach(pais => {
      const dataPais = grupos[continente][pais];
      const countPais = conteoPais[`${continente}|${pais}`] || 0;
      const paisDiv = document.createElement("div");
      const tieneSubtipos = PAISES_CON_SUBTIPO.includes(pais) && !Array.isArray(dataPais);

      if (!tieneSubtipos && Array.isArray(dataPais)) {
        paisDiv.className = "bg-surface-container-lowest rounded-xl overflow-hidden diplomatic-shadow mb-2";
        paisDiv.innerHTML = `
          <div class="p-4 flex items-center justify-between cursor-pointer pais-btn">
            <div class="flex items-center gap-3"><div class="w-8 h-6 overflow-hidden rounded shadow-sm"><img class="w-full h-full object-cover flag-img" data-pais="${escapeHtml(pais)}" src="" alt="${escapeHtml(pais)}"></div><span class="font-semibold text-primary">${escapeHtml(pais)}</span></div>
            <div class="flex items-center gap-3"><span class="px-2.5 py-1 rounded-full bg-secondary-fixed text-on-secondary-fixed-variant text-[10px] font-black tracking-tighter">${countPais} PROY</span><span class="material-symbols-outlined text-outline-variant pais-icon transition-transform">expand_more</span></div>
          </div>
          <div class="pais-panel hidden bg-surface-container-low p-3 space-y-3"></div>`;
        const paisPanel = paisDiv.querySelector(".pais-panel");
        const paisBtn = paisDiv.querySelector(".pais-btn");
        const paisIcon = paisDiv.querySelector(".pais-icon");
        paisBtn.addEventListener("click", (e) => { e.stopPropagation(); paisPanel.classList.toggle("hidden"); paisIcon.classList.toggle("rotate-180"); });
        dataPais.forEach(p => { paisPanel.appendChild(renderProjectCard(p)); });
      } else if (tieneSubtipos) {
        paisDiv.className = "bg-surface-container-lowest rounded-xl overflow-hidden diplomatic-shadow mb-2";
        paisDiv.innerHTML = `
          <div class="p-4 flex items-center justify-between cursor-pointer pais-btn">
            <div class="flex items-center gap-3"><div class="w-8 h-6 overflow-hidden rounded shadow-sm"><img class="w-full h-full object-cover flag-img" data-pais="${escapeHtml(pais)}" src="" alt="${escapeHtml(pais)}"></div><span class="font-semibold text-primary">${escapeHtml(pais)}</span></div>
            <div class="flex items-center gap-3"><span class="px-2.5 py-1 rounded-full bg-secondary-fixed text-on-secondary-fixed-variant text-[10px] font-black tracking-tighter">${countPais} PROY</span><span class="material-symbols-outlined text-outline-variant pais-icon transition-transform">expand_more</span></div>
          </div>
          <div class="pais-panel hidden bg-surface-container-low p-3 space-y-3"></div>`;
        const paisPanel = paisDiv.querySelector(".pais-panel");
        const paisBtn = paisDiv.querySelector(".pais-btn");
        const paisIcon = paisDiv.querySelector(".pais-icon");
        paisBtn.addEventListener("click", (e) => { e.stopPropagation(); paisPanel.classList.toggle("hidden"); paisIcon.classList.toggle("rotate-180"); });
        Object.keys(dataPais).sort().forEach(subtipo => {
          const subDiv = document.createElement("div");
          subDiv.className = "space-y-2";
          subDiv.innerHTML = `<div class="flex items-center gap-2 px-2 pb-1"><span class="material-symbols-outlined text-secondary scale-75">account_balance</span><span class="text-[10px] font-black uppercase tracking-[0.2em] text-outline">${escapeHtml(subtipo)}</span></div><div class="space-y-2"></div>`;
          const subContent = subDiv.querySelector("div:last-child");
          dataPais[subtipo].forEach(p => { subContent.appendChild(renderProjectCard(p)); });
          paisPanel.appendChild(subDiv);
        });
      }
      panel.appendChild(paisDiv);
    });
    projectList.appendChild(contDiv);
  });
  loadFlags();
}

/* ============================================================
   🔵 4.2 TARJETA DE PROYECTO
   ============================================================*/
function renderProjectCard(p) {
  const statusColors = {
    'Planeación': 'bg-orange-500 text-white',
    'Ejecución': 'bg-green-600 text-white',
    'Finalizado': 'bg-gray-400 text-white'
  };
  const colorClass = statusColors[p.status] || 'bg-gray-400 text-white';
  
  const card = document.createElement("div");
  card.className = "bg-surface-container-lowest rounded-xl border border-secondary/10 overflow-hidden mb-3";
  card.innerHTML = `
    <div class="p-4 flex items-center justify-between cursor-pointer project-btn hover:bg-surface-container/50 transition-colors">
      <h3 class="font-headline font-bold text-sm text-primary">${escapeHtml(p.Nombredelproyecto)}</h3>
      <span class="material-symbols-outlined text-outline-variant project-icon transition-transform">expand_more</span>
    </div>
    <div class="project-panel hidden p-5 space-y-6 border-t border-surface-container">
      <div class="grid grid-cols-2 gap-4">
        <div class="bg-surface-container-low p-3 rounded-lg flex items-center gap-3">
          <span class="material-symbols-outlined text-secondary text-sm">calendar_today</span>
          <div><p class="text-[9px] uppercase tracking-widest text-outline font-bold">Inicio</p><p class="text-xs font-semibold text-primary">${p.Fechadeinicio || '---'}</p></div>
        </div>
        <div class="bg-surface-container-low p-3 rounded-lg flex items-center gap-3">
          <span class="material-symbols-outlined text-secondary text-sm">event_available</span>
          <div><p class="text-[9px] uppercase tracking-widest text-outline font-bold">Término</p><p class="text-xs font-semibold text-primary">${p.Fechadetermino || '---'}</p></div>
        </div>
      </div>

      ${p.Sector ? `
      <div class="flex items-center gap-3 bg-surface-container-low/50 p-3 rounded-lg">
        <span class="material-symbols-outlined text-secondary text-sm">business_center</span>
        <div>
          <p class="text-[9px] uppercase tracking-widest text-outline font-bold">Sector</p>
          <p class="text-sm font-medium text-primary">${escapeHtml(p.Sector)}</p>
        </div>
      </div>
      ` : ''}

      
      <div class="flex gap-4">
        <div class="w-1 bg-secondary rounded-full"></div>
        <div class="flex-1">
          <h4 class="text-[10px] uppercase tracking-widest text-outline font-bold mb-1">Objetivo Estratégico</h4>
          <p class="text-sm text-on-surface-variant leading-relaxed">${escapeHtml(p.Objetivo || 'Sin objetivo definido.')}</p>
        </div>
      </div>
      ${p.Estados && p.Estados.length ? `
      <div>
        <h4 class="text-[10px] uppercase tracking-widest text-outline font-bold mb-2">ESTADOS DE LA REPÚBLICA</h4>
        <div class="space-y-1.5">
          ${p.Estados.map(e => `<div class="flex items-center gap-2"><span class="text-secondary text-sm">•</span><span class="text-sm text-on-surface-variant font-medium">${escapeHtml(e)}</span></div>`).join("")}
        </div>
      </div>
      ` : '<div class="hidden"></div>'}
      ${p.notas ? `
      <div class="bg-surface-container-high/50 p-4 rounded-xl border-l-4 border-outline-variant">
        <div class="flex items-center gap-2 mb-1">
          <span class="material-symbols-outlined text-outline text-xs">sticky_note_2</span>
          <span class="text-[9px] font-black uppercase tracking-widest text-outline">Observaciones Técnicas</span>
        </div>
        <p class="text-[11px] italic text-on-surface-variant">${escapeHtml(p.notas)}</p>
      </div>
      ` : ""}
      <div class="flex items-center justify-between pt-2 border-t border-surface-container">
        <span class="px-3 py-1 ${colorClass} text-[10px] font-black rounded-full uppercase tracking-widest">${p.status}</span>
        <button data-id="${p.id}" class="btn-download text-secondary text-xs font-bold flex items-center gap-1">Descargar Ficha<span class="material-symbols-outlined text-sm">download</span></button>
      </div>
    </div>
  `;
  const projectBtn = card.querySelector(".project-btn");
  const projectPanel = card.querySelector(".project-panel");
  const projectIcon = card.querySelector(".project-icon");
  projectBtn.addEventListener("click", (e) => { e.stopPropagation(); projectPanel.classList.toggle("hidden"); projectIcon.classList.toggle("rotate-180"); });
  const downloadBtn = card.querySelector(".btn-download");
  if (downloadBtn) {
    downloadBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      alert(`📄 Preparando ficha del proyecto: ${p.Nombredelproyecto}\n\nPróximamente podrás descargar la ficha completa en PDF.`);
    });
  }
  return card;
}

/* ============================================================
   🔵 5. NORMATECA
   ============================================================*/
function renderNormateca() {
  const contenedor = document.getElementById("normatecaList");
  contenedor.innerHTML = "";
  if (!normatecaDocs.length) {
    contenedor.innerHTML = `<div class="p-8 text-center text-slate-400 italic text-sm">No hay documentos cargados.</div>`;
    return;
  }
  normatecaDocs.forEach(doc => {
    const card = document.createElement("div");
    card.className = "bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex justify-between items-start gap-4";
    card.innerHTML = `
      <div class="flex-1">
        <div class="text-[9px] font-black text-indigo-500 uppercase tracking-[0.2em] mb-1">${escapeHtml(doc.tipo)}</div>
        <h3 class="font-bold text-slate-800 text-sm mb-1">${escapeHtml(doc.titulo)}</h3>
        <p class="text-xs text-slate-500 mb-3 leading-relaxed">${escapeHtml(doc.descripcion || "Sin descripción")}</p>
        <div class="flex gap-4">
            <span class="text-[10px] text-slate-400 font-bold uppercase tracking-tighter"><i class="far fa-clock"></i> ${doc.anio}</span>
            <span class="text-[10px] text-slate-400 font-bold uppercase tracking-tighter"><i class="fas fa-map-marker-alt"></i> ${escapeHtml(doc.pais)}</span>
        </div>
      </div>
      <a href="${doc.archivo}" target="_blank" class="w-10 h-10 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center shrink-0 hover:bg-indigo-600 hover:text-white transition-colors">
        <i class="fas fa-download"></i>
      </a>
    `;
    contenedor.appendChild(card);
  });
}

/* ============================================================
   🔵 6. EVENTOS
   ============================================================*/
function attachAccordionEvents() {
  document.querySelectorAll(".acordeon-btn").forEach(btn => {
    btn.onclick = (e) => {
        e.stopPropagation();
        const panel = btn.nextElementSibling;
        const icon = btn.querySelector(".fa-chevron-down");
        panel.classList.toggle("hidden");
        if(icon) icon.classList.toggle("rotate-180");
    };
  });
}

function attachEvents() {
  searchInput.addEventListener("input", renderList);
  filterResponsible.addEventListener("change", renderList);
  filterStatus.addEventListener("change", renderList);
  if (filterState) filterState.addEventListener("change", renderList);
  btnExportPDF.addEventListener("click", exportPDF);
  btnExportXLS.addEventListener("click", exportXLS);
  btnImportJSON.addEventListener("click", importJSON);




// ===== MENÚ DESPLEGABLE =====
const btnMenu = document.getElementById("btnMenu");
const menuPanel = document.getElementById("menuPanel");

if (btnMenu && menuPanel) {

  btnMenu.addEventListener("click", (e) => {
    e.stopPropagation();
    const isHidden = menuPanel.style.display === "none" || menuPanel.style.display === "";
    menuPanel.style.display = isHidden ? "block" : "none";
  });

  document.addEventListener("click", (e) => {
    if (!menuPanel.contains(e.target) && !btnMenu.contains(e.target)) {
      menuPanel.style.display = "none";
    }
  });
    
    // Opción: Proyectos entregados
    const menuProyectosEntregados = document.getElementById("menuProyectosEntregados");
    if (menuProyectosEntregados) {
      menuProyectosEntregados.addEventListener("click", () => {
        menuPanel.classList.add("hidden");
        window.location.href = "entregados.html";
      });
    }
   
  // Opción: Fichas Técnicas
  const menuFichasTecnicas = document.getElementById("menuFichasTecnicas");
  if (menuFichasTecnicas) {
    menuFichasTecnicas.addEventListener("click", () => {
      menuPanel.classList.add("hidden");
      window.location.href = "fichas.html";
    });
  }
}

   

  // TABS PRINCIPALES
  const tabs = {
    'tabProyectos': { section: 'projectList', filters: 'filterSection' },
    'tabnormateca': { section: 'normatecaSection', filters: null },
    'tabgestion': { section: 'gestionSection', filters: null },
    'tabReportes': { section: 'reportsSection', filters: null }
  };

  Object.keys(tabs).forEach(tabId => {
    document.getElementById(tabId).addEventListener("click", () => {
        Object.keys(tabs).forEach(id => {
            document.getElementById(id).classList.remove("active-tab", "text-indigo-600");
            document.getElementById(id).classList.add("text-slate-400");
            document.getElementById(tabs[id].section).classList.add("hidden");
        });
        const current = tabs[tabId];
        document.getElementById(tabId).classList.add("active-tab", "text-indigo-600");
        document.getElementById(tabId).classList.remove("text-slate-400");
        document.getElementById(current.section).classList.remove("hidden");
        const filters = document.getElementById("filterSection");
        if (current.filters) filters.classList.remove("hidden");
        else filters.classList.add("hidden");

        const statsSection = document.getElementById("statsSection");
        if (statsSection) {
          if (tabId === 'tabProyectos') {
            statsSection.classList.remove("hidden");
          } else {
            statsSection.classList.add("hidden");
          }
        }

        const accionesSection = document.getElementById("accionesSection");
        if (accionesSection && !accionesSection.classList.contains("hidden")) {
          accionesSection.classList.add("hidden");
        }

        if (tabId === 'tabProyectos') {
          const projectListSection = document.getElementById("projectList");
          if (projectListSection && projectListSection.classList.contains("hidden")) {
            projectListSection.classList.remove("hidden");
          }
          const subtabProyectos = document.getElementById("subtabProyectos");
          const subtabAcciones = document.getElementById("subtabAcciones");
          const projectListSectionEl = document.getElementById("projectList");
          const accionesSectionEl = document.getElementById("accionesSection");
          if (subtabProyectos && subtabAcciones) {
            subtabProyectos.classList.add("bg-surface-container-lowest", "text-secondary", "diplomatic-shadow");
            subtabProyectos.classList.remove("text-on-surface-variant");
            subtabAcciones.classList.remove("bg-surface-container-lowest", "text-secondary", "diplomatic-shadow");
            subtabAcciones.classList.add("text-on-surface-variant");
            if (projectListSectionEl) projectListSectionEl.classList.remove("hidden");
            if (accionesSectionEl) accionesSectionEl.classList.add("hidden");
          }
        }
        if(tabId === 'tabnormateca') renderNormateca();
        if (tabId === 'tabgestion') {
          renderCapacitaciones();
          renderInvestigacion();   
        }
    });
  });

  // SUBTABS: PROYECTOS / ACCIONES
  const subtabProyectos = document.getElementById("subtabProyectos");
  const subtabAcciones = document.getElementById("subtabAcciones");
  const projectListSection = document.getElementById("projectList");
  const accionesSection = document.getElementById("accionesSection");
  const statsSection = document.getElementById("statsSection");

  if (subtabProyectos && subtabAcciones) {
    if (accionesSection) accionesSection.classList.add("hidden");
    if (statsSection) statsSection.classList.remove("hidden");
    
    subtabProyectos.addEventListener("click", () => {
      subtabProyectos.classList.add("bg-surface-container-lowest", "text-secondary", "diplomatic-shadow");
      subtabProyectos.classList.remove("text-on-surface-variant");
      subtabAcciones.classList.remove("bg-surface-container-lowest", "text-secondary", "diplomatic-shadow");
      subtabAcciones.classList.add("text-on-surface-variant");
      if (projectListSection) projectListSection.classList.remove("hidden");
      if (accionesSection) accionesSection.classList.add("hidden");
      if (statsSection) statsSection.classList.remove("hidden");
      renderList();
      updateStats();
    });
    
    subtabAcciones.addEventListener("click", () => {
      subtabAcciones.classList.add("bg-surface-container-lowest", "text-secondary", "diplomatic-shadow");
      subtabAcciones.classList.remove("text-on-surface-variant");
      subtabProyectos.classList.remove("bg-surface-container-lowest", "text-secondary", "diplomatic-shadow");
      subtabProyectos.classList.add("text-on-surface-variant");
      if (projectListSection) projectListSection.classList.add("hidden");
      if (accionesSection) accionesSection.classList.remove("hidden");
      if (statsSection) statsSection.classList.add("hidden");
      // 👇 Llama a renderAcciones
      renderAcciones();
    });
    
  }

  // GESTIÓN: SUBTABS
  if (tabCapacitaciones && tabInvestigacion) {
    tabCapacitaciones.classList.add("bg-surface-container-lowest", "text-secondary", "diplomatic-shadow");
    tabCapacitaciones.classList.remove("text-on-surface-variant");
    tabInvestigacion.classList.remove("bg-surface-container-lowest", "text-secondary", "diplomatic-shadow");
    tabInvestigacion.classList.add("text-on-surface-variant");

    tabCapacitaciones.addEventListener("click", () => {
      tabCapacitaciones.classList.add("bg-surface-container-lowest", "text-secondary", "diplomatic-shadow");
      tabCapacitaciones.classList.remove("text-on-surface-variant");
      tabInvestigacion.classList.remove("bg-surface-container-lowest", "text-secondary", "diplomatic-shadow");
      tabInvestigacion.classList.add("text-on-surface-variant");
      document.getElementById("gestionCapacitaciones").classList.remove("hidden");
      document.getElementById("gestionInvestigacion").classList.add("hidden");
      renderCapacitaciones();
    });

    tabInvestigacion.addEventListener("click", () => {
      tabInvestigacion.classList.add("bg-surface-container-lowest", "text-secondary", "diplomatic-shadow");
      tabInvestigacion.classList.remove("text-on-surface-variant");
      tabCapacitaciones.classList.remove("bg-surface-container-lowest", "text-secondary", "diplomatic-shadow");
      tabCapacitaciones.classList.add("text-on-surface-variant");
      document.getElementById("gestionCapacitaciones").classList.add("hidden");
      document.getElementById("gestionInvestigacion").classList.remove("hidden");
      renderInvestigacion();
    });
  }
}

/* ============================================================
   🔵 7. ACTUALIZAR ESTADÍSTICAS
   ============================================================*/
function updateStats() {
  const total = proyectos.length;
  const ejecucion = proyectos.filter(p => p.status === "Ejecución").length;
  const planeacion = proyectos.filter(p => p.status === "Planeación").length;
  const finalizado = proyectos.filter(p => p.status === "Finalizado").length;

  console.log("📊 Actualizando stats:", { total, ejecucion, planeacion, finalizado });

  const countTotal = document.getElementById("countTotal");
  const countEjecucion = document.getElementById("countEjecucion");
  const countPlaneacion = document.getElementById("countPlaneacion");
  const countFinalizado = document.getElementById("countFinalizado");
  const progressBar = document.getElementById("progressBar");

  if (countTotal) countTotal.textContent = total;
  if (countEjecucion) countEjecucion.textContent = ejecucion;
  if (countPlaneacion) countPlaneacion.textContent = planeacion;
  if (countFinalizado) countFinalizado.textContent = finalizado;
  
  if (progressBar && total > 0) {
    const porcentaje = ((ejecucion + finalizado) / total) * 100;
    progressBar.style.width = `${porcentaje}%`;
  }
}

function populateResponsibles() {
  const allSectors = [];
  proyectos.forEach(p => {
    if (p.Sector) {
      const sectores = p.Sector.split(',').map(s => s.trim()).filter(s => s.length > 0);
      allSectors.push(...sectores);
    }
  });
  const uniqueSectores = Array.from(new Set(allSectors)).sort();
  filterResponsible.innerHTML = `<option value="">Sector</option>`;
  uniqueSectores.forEach(s => {
    const opt = document.createElement("option");
    opt.value = s;
    opt.textContent = s;
    filterResponsible.appendChild(opt);
  });
}

function populateStates() {
  if (!filterState) return;
  const allStates = new Set();
  proyectos.forEach(p => {
    if (p.Estados && Array.isArray(p.Estados)) {
      p.Estados.forEach(estado => allStates.add(estado));
    }
  });
  const sortedStates = Array.from(allStates).sort();
  filterState.innerHTML = `<option value="">Estados</option>`;
  sortedStates.forEach(estado => {
    const opt = document.createElement("option");
    opt.value = estado;
    opt.textContent = estado;
    filterState.appendChild(opt);
  });
}

  /* ============================================================
  🔵 8. GESTIÓN - CAPACITACIONES (NUEVO DISEÑO)
  ============================================================ */

// Cache del JSON de capacitaciones (nuevo formato)
let capacitacionesData = null;

// URLs
const CAPACITACIONES_JSON_URL = "https://raw.githubusercontent.com/DanonninoPlus/DGCIDCIENCIA/main/capacitaciones.json";
const CAPACITACIONES_EXCEL_URL = "https://raw.githubusercontent.com/DanonninoPlus/DGCIDCIENCIA/main/concentrado-cursos-cam-2027.xlsx";

// Utilidades de limpieza (por si el JSON no viene limpio)
function limpiarTexto(str) {
  if (!str) return "";
  return String(str)
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/[""«»]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

// Cargar JSON de capacitaciones (nuevo formato)
async function loadCapacitacionesNuevo() {
  try {
    const res = await fetch(CAPACITACIONES_JSON_URL);
    if (!res.ok) throw new Error("No se pudo cargar capacitaciones.json");
    const data = await res.json();
    return data;
  } catch (err) {
    console.warn("Error cargando Capacitaciones:", err);
    return null;
  }
}

// Render principal
async function renderCapacitaciones() {
  const contenedor = document.getElementById("cursosListCap");
  if (!contenedor) return;

  // Cargar JSON si no está en cache
  if (!capacitacionesData) {
    capacitacionesData = await loadCapacitacionesNuevo();
  }
  if (!capacitacionesData || !capacitacionesData.cursos) {
    contenedor.innerHTML = `<div class="p-8 text-center cap-text-outline">No hay datos de capacitaciones.</div>`;
    return;
  }

  renderKPIsCapacitaciones();
  renderEvolucionTrimestresCapacitaciones();
  renderChipsTrimestreCapacitaciones();
  renderCursosAgrupadosCapacitaciones();
  attachEventosCapacitaciones();
}

// KPIs
function renderKPIsCapacitaciones() {
  const cursos = capacitacionesData.cursos || [];
  const totalCursos = cursos.length;
  const totalPersonas = cursos.reduce((s, c) => s + (Number(c.total_reportado_hoja) || 0), 0);
  const totalMujeres = cursos.reduce((s, c) => s + (Number(c.mujeres) || 0), 0);
  const totalHombres = cursos.reduce((s, c) => s + (Number(c.hombres) || 0), 0);

  const elCursos = document.getElementById("kpiCursos");
  const elPersonas = document.getElementById("kpiPersonas");
  const elMujeres = document.getElementById("kpiMujeres");
  const elHombres = document.getElementById("kpiHombres");

  if (elCursos) elCursos.textContent = totalCursos;
  if (elPersonas) elPersonas.textContent = totalPersonas;
  if (elMujeres) elMujeres.textContent = totalMujeres;
  if (elHombres) elHombres.textContent = totalHombres;
}

// Evolución por trimestre (barras horizontales)
function renderEvolucionTrimestresCapacitaciones() {
  const cont = document.getElementById("evolucionTrimestres");
  if (!cont) return;
  const resumen = capacitacionesData.resumen_por_trimestre || [];
  if (!resumen.length) { cont.innerHTML = ""; return; }

  const maxPersonas = Math.max(...resumen.map(r => Number(r.personas_capacitadas) || 0), 1);

  cont.innerHTML = resumen.map(r => {
    const pct = Math.round(((Number(r.personas_capacitadas) || 0) / maxPersonas) * 100);
    const esUltimo = r.trimestre === resumen[resumen.length - 1].trimestre;
    const colorBarra = esUltimo ? "cap-bg-secondary-container" : "cap-bg-primary-container";
    const textClass = esUltimo ? "cap-text-primary font-bold" : "cap-text-on-surface";
    return `
      <div class="flex items-center gap-3">
        <span class="w-7 text-xs font-semibold cap-text-on-surface-variant">T${r.trimestre}</span>
        <div class="flex-1 h-2 cap-bg-surface-high rounded-full overflow-hidden">
          <div class="h-full ${colorBarra} rounded-full ${esUltimo ? 'relative overflow-hidden cap-progress-shimmer' : ''}" style="width: ${pct}%"></div>
        </div>
        <span class="w-8 text-right text-xs font-semibold ${textClass}">${r.personas_capacitadas || 0}</span>
      </div>
    `;
  }).join("");
}

// Chips de trimestre (dinámicos)
function renderChipsTrimestreCapacitaciones() {
  const cont = document.getElementById("filterChipsCap");
  if (!cont) return;
  const cursos = capacitacionesData.cursos || [];
  const resumen = capacitacionesData.resumen_por_trimestre || [];

  const total = cursos.length;
  const chips = [
    { value: "all", label: `Todos (${total})` },
    ...resumen.map(r => ({
      value: `T${r.trimestre}`,
      label: `T${r.trimestre} (${r.cursos || 0})`
    }))
  ];

  cont.innerHTML = chips.map((chip, idx) => {
    const active = idx === 0;
    return `
      <button class="cap-filter-chip shrink-0 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all active:scale-95
        ${active
          ? 'cap-bg-primary-container cap-text-on-primary shadow-sm'
          : 'cap-bg-surface-lowest cap-text-on-surface-variant border cap-border-outline-variant hover:opacity-80'}"
        data-filter="${chip.value}">
        ${chip.label}
      </button>
    `;
  }).join("");
}

// Agrupado por trimestre → país → tarjetas
function renderCursosAgrupadosCapacitaciones() {
  const cont = document.getElementById("cursosListCap");
  if (!cont) return;
  const cursos = capacitacionesData.cursos || [];
  if (!cursos.length) {
    cont.innerHTML = "";
    return;
  }

  // Agrupar
  const porTrimestre = {};
  cursos.forEach(c => {
    const t = c.trimestre || 0;
    if (!porTrimestre[t]) porTrimestre[t] = {};
    const pais = limpiarTexto(c.pais_contraparte) || "Sin país";
    if (!porTrimestre[t][pais]) porTrimestre[t][pais] = [];
    porTrimestre[t][pais].push(c);
  });

  const trimestres = Object.keys(porTrimestre).map(Number).sort((a, b) => a - b);

  cont.innerHTML = trimestres.map(t => {
    const paises = porTrimestre[t];
    const totalCursosT = Object.values(paises).reduce((s, arr) => s + arr.length, 0);
    const resumenT = (capacitacionesData.resumen_por_trimestre || []).find(r => r.trimestre === t);
    const totalPersonasT = resumenT ? resumenT.personas_capacitadas : 0;

    const esUltimo = t === trimestres[trimestres.length - 1];
    const colorPunto = esUltimo ? "cap-bg-secondary-container" : "cap-bg-primary-container";
    const colorBadge = esUltimo ? "cap-bg-secondary-fixed cap-text-secondary" : "cap-bg-primary-fixed cap-text-primary";
    const borderLeft = esUltimo ? "cap-border-secondary-fixed" : "cap-border-primary-fixed";

    const paisesHtml = Object.keys(paises).sort().map(pais => {
      const arr = paises[pais];
      const cardsHtml = arr.map(c => renderCursoCardCapacitacion(c)).join("");
      return `
        <div class="space-y-2.5">
          <div class="flex items-center justify-between px-2 py-1 rounded-lg cap-bg-surface-low">
            <span class="text-xs font-semibold cap-text-on-surface">${escapeHtml(pais)}</span>
            <span class="px-2 py-0.5 rounded-full cap-bg-secondary-fixed cap-text-secondary text-[11px] font-medium">${arr.length} curso${arr.length !== 1 ? 's' : ''}</span>
          </div>
          ${cardsHtml}
        </div>
      `;
    }).join("");

    return `
      <div class="space-y-3" data-quarter-group="T${t}">
        <div class="flex items-center justify-between px-1 pt-1">
          <div class="flex items-center gap-2">
            <span class="w-2.5 h-2.5 rounded-full ${colorPunto}"></span>
            <h3 class="text-sm font-bold cap-text-on-surface">Trimestre ${t}</h3>
          </div>
          <span class="px-2.5 py-0.5 rounded-full ${colorBadge} text-xs font-semibold">${totalCursosT} cursos · ${totalPersonasT} personas</span>
        </div>
        <div class="space-y-4 pl-2 border-l-2 ${borderLeft}">
          ${paisesHtml}
        </div>
      </div>
    `;
  }).join("");

  // Contador
  actualizarContadorCapacitaciones();
}

// Tarjeta de curso
function renderCursoCardCapacitacion(c) {
  const pais = limpiarTexto(c.pais_contraparte) || "Sin país";
  const programa = limpiarTexto(c.programa) || "Programa";
  const titulo = limpiarTexto(c.nombre_proyecto) || "Sin nombre de proyecto";
  const total = Number(c.total_reportado_hoja) || 0;
  const mujeres = Number(c.mujeres) || 0;
  const hombres = Number(c.hombres) || 0;
  const estados = Array.isArray(c.entidades_federativas) ? c.entidades_federativas.filter(Boolean) : [];
  const trimestre = c.trimestre || 0;

  const searchText = [
    pais, programa, titulo, `T${trimestre}`, ...estados
  ].join(" ").toLowerCase();

  const chipsEstados = estados.length
    ? `<div class="flex flex-wrap gap-1.5 pt-1">${estados.map(e => `<span class="px-2.5 py-0.5 rounded-full cap-bg-surface-low cap-text-on-surface-variant text-[11px] font-medium">${escapeHtml(limpiarTexto(e))}</span>`).join("")}</div>`
    : "";

  return `
    <article class="cap-course-card cap-bg-surface-lowest rounded-2xl p-4 border cap-border-outline-variant cap-card-shadow space-y-3"
      data-quarter="T${trimestre}"
      data-search="${escapeHtml(searchText)}">
      <div class="flex items-center justify-between gap-2">
        <div class="flex items-center gap-2 flex-wrap">
          <span class="px-2.5 py-0.5 rounded-full cap-bg-primary-fixed cap-text-primary text-xs font-semibold">T${trimestre}</span>
          <span class="px-2.5 py-0.5 rounded-full cap-bg-secondary-fixed cap-text-secondary text-xs font-semibold">${escapeHtml(pais)} · ${escapeHtml(programa)}</span>
        </div>
        <span class="px-2 py-0.5 rounded-md cap-bg-surface-high cap-text-on-surface-variant text-xs font-semibold">DTE</span>
      </div>
      <h3 class="text-sm font-semibold cap-text-on-surface leading-snug">${escapeHtml(titulo)}</h3>
      <div class="flex items-center gap-4 text-sm cap-text-on-surface-variant">
        <span class="flex items-center gap-1.5 font-medium cap-text-on-surface">
          <span class="material-symbols-outlined text-[16px] cap-text-primary">groups</span>
          ${total} persona${total !== 1 ? 's' : ''}
        </span>
        <span class="text-xs cap-text-on-surface-variant">(${mujeres} M, ${hombres} H)</span>
      </div>
      ${chipsEstados}
    </article>
  `;
}

// Eventos: búsqueda + chips + botón Excel
function attachEventosCapacitaciones() {
  const searchInput = document.getElementById("searchCapInput");
  const chips = document.querySelectorAll(".cap-filter-chip");
  const btnExcel = document.getElementById("btnDescargarExcelCap");

  if (searchInput) {
    searchInput.addEventListener("input", filtrarCapacitaciones);
  }

  chips.forEach(chip => {
    chip.addEventListener("click", () => {
      chips.forEach(c => {
        c.classList.remove("cap-bg-primary-container", "cap-text-on-primary", "shadow-sm");
        c.classList.add("cap-bg-surface-lowest", "cap-text-on-surface-variant", "border", "cap-border-outline-variant");
      });
      chip.classList.remove("cap-bg-surface-lowest", "cap-text-on-surface-variant", "border", "cap-border-outline-variant");
      chip.classList.add("cap-bg-primary-container", "cap-text-on-primary", "shadow-sm");
      filtrarCapacitaciones();
    });
  });

  if (btnExcel) {
    btnExcel.addEventListener("click", () => {
      // Descarga el Excel ORIGINAL (el área es responsable de lo que reporta)
      window.open(CAPACITACIONES_EXCEL_URL, "_blank");
    });
  }
}

// Filtro por búsqueda + trimestre activo
function filtrarCapacitaciones() {
  const searchInput = document.getElementById("searchCapInput");
  const query = searchInput ? searchInput.value.toLowerCase().trim() : "";
  const chipActivo = document.querySelector(".cap-filter-chip.cap-bg-primary-container");
  const trimestreActivo = chipActivo ? chipActivo.getAttribute("data-filter") : "all";

  const cards = document.querySelectorAll(".cap-course-card");
  let visibles = 0;

  cards.forEach(card => {
    const quarter = card.getAttribute("data-quarter");
    const searchText = (card.getAttribute("data-search") || "").toLowerCase();
        const matchQuarter = trimestreActivo === "all" || quarter === trimestreActivo;
    const matchSearch = !query || searchText.includes(query);

    if (matchQuarter && matchSearch) {
      card.classList.remove("hidden");
      visibles++;
    } else {
      card.classList.add("hidden");
    }
  });

  // Ocultar grupos de trimestre vacíos
  document.querySelectorAll("[data-quarter-group]").forEach(group => {
    const cardsVisibles = group.querySelectorAll(".cap-course-card:not(.hidden)").length;
    if (cardsVisibles === 0) {
      group.classList.add("hidden");
    } else {
      group.classList.remove("hidden");
    }
  });

  actualizarContadorCapacitaciones(visibles);
}

// Actualizar contador "X mostrados"
function actualizarContadorCapacitaciones(visibles) {
  const el = document.getElementById("courseCountCap");
  const emptyState = document.getElementById("emptyStateCap");
  if (!el) return;

  const count = (typeof visibles === "number")
    ? visibles
    : document.querySelectorAll(".cap-course-card:not(.hidden)").length;

  el.textContent = `${count} ${count === 1 ? 'mostrado' : 'mostrados'}`;

  if (emptyState) {
    if (count === 0) emptyState.classList.remove("hidden");
    else emptyState.classList.add("hidden");
  }
}

/* ============================================================
   🔵 9. GESTIÓN - PERMISOS DE INVESTIGACIÓN
   ============================================================*/
   

/* ============================================================
   🔵 9. GESTIÓN - PERMISOS DE INVESTIGACIÓN
   ============================================================*/
function renderInvestigacion() {
  const gestionInvestigacion = document.getElementById("gestionInvestigacion");
  if (!gestionInvestigacion) return;
  gestionInvestigacion.innerHTML = "";

  const porPais = {};
  investigaciones.forEach(inv => {
    if (!porPais[inv.pais]) porPais[inv.pais] = [];
    porPais[inv.pais].push(inv);
  });

  Object.keys(porPais).forEach(pais => {
    const contenedorPais = document.createElement("div");
    contenedorPais.className = "bg-white rounded-3xl p-4 shadow-sm border border-slate-100 mb-4";
    contenedorPais.innerHTML = `
      <button class="w-full flex items-center justify-between acordeon-btn">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center">📍</div>
          <div class="text-left">
            <div class="font-bold text-slate-800 uppercase">${escapeHtml(pais)}</div>
            <div class="text-[10px] text-slate-400 font-bold uppercase">${porPais[pais].length} proyecto(s)</div>
          </div>
        </div>
        <i class="fas fa-chevron-down text-slate-300 transition-transform"></i>
      </button>
      <div class="panel hidden mt-4 space-y-3"></div>
    `;
    const panelPais = contenedorPais.querySelector(".panel");
    porPais[pais].forEach(inv => {
      const card = document.createElement("div");
      card.className = "bg-indigo-600 rounded-2xl overflow-hidden text-white mb-3";
      card.innerHTML = `
        <button class="w-full text-left px-4 py-4 acordeon-btn">
          <div class="font-bold text-sm">${escapeHtml(inv.nombre)}</div>
        </button>

        <div class="panel hidden bg-white text-slate-700 px-4 py-4 space-y-3">
            <div class="text-xs">
                <i class="far fa-calendar-alt mr-1 text-indigo-600"></i>
                <b>Fecha de ejecución</b><br>
                ${inv.fechaInicio || '—'} – ${inv.fechaFin || '—'}
            </div>
            <div class="text-xs">
                <i class="fas fa-bullseye mr-1 text-indigo-600"></i>
                <b>Objetivo</b><br>
                ${escapeHtml(inv.objetivo || 'No especificado')}
            </div>
            <div class="text-xs">
                <i class="fas fa-tag mr-1 text-indigo-600"></i>
                <b>Estatus</b><br>
                <span class="estatus-badge ${(inv.estatus || '').replace(' ', '-')}">${escapeHtml(inv.estatus || 'Desconocido')}</span>
            </div>
            <div class="text-xs">
                <i class="fas fa-university mr-1 text-indigo-600"></i>
                <b>Instituciones</b>
                <ul class="list-disc pl-4 mt-1">
                ${(inv.instituciones || []).map(i => `<li>${escapeHtml(i)}</li>`).join("")}
                </ul>
            </div>
        </div>



      `;
      panelPais.appendChild(card);
    });
    gestionInvestigacion.appendChild(contenedorPais);
  });
  attachAccordionEvents();
}


/* ============================================================
   🔵 10. EXPORTACIONES
   ============================================================*/
function exportPDF() {
  let html = `<div style="font-family: Arial; padding: 20px;">
    <h1 style="text-align:center; color:#1e1b4b;">Listado de Proyectos — DG Cooperación</h1><hr>`;
  proyectos.forEach(p => {
    html += `<div style="margin-bottom:20px; border-bottom:1px solid #eee; padding-bottom:10px;">
      <h2 style="color:#4f46e5; margin-bottom:5px;">${escapeHtml(p.Nombredelproyecto)}</h2>
      <p style="font-size:12px;"><b>Ubicación:</b> ${p.Continente} / ${p.Pais} | <b>Estatus:</b> ${p.status}</p>
      <p style="font-size:12px;"><b>Objetivo:</b> ${escapeHtml(p.Objetivo)}</p>
    </div>`;
  });
  html += `</div>`;
  printArea.innerHTML = html;
  const opt = { margin: 0.5, filename: "Reporte_Proyectos_DG.pdf", html2canvas: { scale: 2 }, jsPDF: { unit: "in", format: "letter" } };
  html2pdf().set(opt).from(printArea).save();
}

function exportXLS() {
  const data = proyectos.map(p => ({
    ...p,
    Estados: (p.Estados || []).join(", ")
  }));
  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Proyectos");
  XLSX.writeFile(workbook, "Proyectos_DG.xlsx");
}

function importJSON() {
  const fileInput = document.createElement("input");
  fileInput.type = "file";
  fileInput.accept = "application/json";
  fileInput.onchange = e => {
    const file = e.target.files[0];
    const reader = new FileReader();
    reader.onload = ev => {
      const parsed = JSON.parse(ev.target.result);
      if (Array.isArray(parsed)) {
        proyectos = parsed;
        saveToStorage();
        renderList();
        updateStats();
        populateResponsibles();
        populateStates();
        alert("¡Datos importados con éxito!");
      }
    };
    reader.readAsText(file);
  };
  fileInput.click();
}



/* ============================================================
   🔵 11. RENDER ACCIONES (similar a renderList)
   ============================================================*/
function renderAcciones() {
  const accionesSection = document.getElementById("accionesSection");
  if (!accionesSection) return;

  // Filtrar acciones (si hay filtros, puedes agregarlos después)
  let filtered = acciones;

  if (filtered.length === 0) {
    accionesSection.innerHTML = `
      <div class="bg-surface-container-low rounded-2xl p-8 text-center">
        <span class="material-symbols-outlined text-6xl text-outline mb-3">inbox</span>
        <h3 class="font-headline font-bold text-xl text-primary mb-2">No hay acciones registradas</h3>
        <p class="text-on-surface-variant text-sm">Las acciones aparecerán aquí.</p>
      </div>
    `;
    return;
  }

  // Agrupar por continente
  const grupos = {};
  const conteoContinente = {};
  const conteoPais = {};

  filtered.forEach(a => {
    const c = (a.Continente || "Sin Continente").trim();
    const pais = (a.Pais || "Sin País").trim();
    conteoContinente[c] = (conteoContinente[c] || 0) + 1;
    const clavePais = `${c}|${pais}`;
    conteoPais[clavePais] = (conteoPais[clavePais] || 0) + 1;

    if (!grupos[c]) grupos[c] = {};
    if (PAISES_CON_SUBTIPO.includes(pais)) {
      const subtipo = a[CAMPO_SUBTIPO] || "General";
      if (!grupos[c][pais]) grupos[c][pais] = {};
      if (!grupos[c][pais][subtipo]) grupos[c][pais][subtipo] = [];
      grupos[c][pais][subtipo].push(a);
    } else {
      if (!grupos[c][pais]) grupos[c][pais] = [];
      grupos[c][pais].push(a);
    }
  });

  // Calcular total de acciones
  const totalAcciones = filtered.length;

  // Generar HTML del encabezado
  let html = `
    <!-- Stats Overview (Asymmetric UI Pattern) -->
    <section class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
      <div class="md:col-span-2 bg-white rounded-xl p-4 shadow-sm border border-indigo-50 flex items-center gap-4 overflow-hidden relative">
        <div class="flex-1 z-10">
          <p class="text-xs font-bold text-primary uppercase tracking-wider mb-1">Resumen</p>
          <h2 class="text-2xl font-bold text-on-surface mb-2 leading-tight">Acciones</h2>
          <p class="text-sm text-on-surface-variant">Sección destinada a las acciones puntuales de cooperación.</p>
        </div>
        <div class="absolute inset-0 opacity-10 pointer-events-none">
          <svg height="100%" width="100%" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern height="40" id="pattern_circles" patternUnits="userSpaceOnUse" width="40" x="0" y="0">
                <circle cx="20" cy="20" fill="#24389c" r="1"></circle>
              </pattern>
            </defs>
            <rect fill="url(#pattern_circles)" height="100%" width="100%"></rect>
          </svg>
        </div>
        <div class="w-48 h-48 rounded-full bg-gradient-to-br from-primary/20 to-transparent absolute -right-12 -top-12 blur-2xl"></div>
      </div>
      <div class="bg-indigo-600 rounded-xl p-4 text-white shadow-xl flex flex-col justify-between">
        <span class="material-symbols-outlined text-4xl opacity-50">analytics</span>
        <div>
          <p class="text-4xl font-bold">${totalAcciones}</p>
          <p class="text-xs font-semibold uppercase opacity-80">Acciones Totales</p>
        </div>
      </div>
    </section>
  `;

  // Iconos por continente
  const continenteIconos = {
    "AMÉRICA": "public",
    "AMERICA": "public",
    "EUROPA": "travel_explore",
    "ÁFRICA": "map",
    "AFRICA": "map",
    "ASIA": "map",
    "OCEANÍA": "map"
  };

  Object.keys(grupos).sort().forEach(continente => {
    const icono = continenteIconos[continente.toUpperCase()] || "public";
    const count = conteoContinente[continente] || 0;

    html += `
      <div class="rounded-2xl overflow-hidden bg-surface-container-low transition-all duration-300 mb-4">
        <div class="p-5 flex items-center justify-between cursor-pointer border-l-4 border-secondary bg-surface-container-low continente-btn">
          <div class="flex items-center gap-4">
            <div class="w-12 h-12 flex items-center justify-center bg-secondary-fixed rounded-xl text-secondary">
              <span class="material-symbols-outlined">${icono}</span>
            </div>
            <div>
              <h2 class="font-headline font-bold text-lg text-primary tracking-tight">${escapeHtml(continente)}</h2>
              <p class="text-xs font-label font-bold text-on-surface-variant uppercase tracking-widest">${count} Acciones</p>
            </div>
          </div>
          <span class="material-symbols-outlined text-outline-variant transition-transform continente-icon">expand_more</span>
        </div>
        <div class="continente-panel hidden bg-surface-container p-2 space-y-2"></div>
      </div>
    `;
  });

  accionesSection.innerHTML = html;

  // Agregar los países y acciones a cada continente
  const continentesDivs = accionesSection.querySelectorAll('.rounded-2xl');
  let index = 0;

  Object.keys(grupos).sort().forEach(continente => {
    const contDiv = continentesDivs[index];
    const panel = contDiv.querySelector('.continente-panel');
    const btn = contDiv.querySelector('.continente-btn');
    const icon = contDiv.querySelector('.continente-icon');

    btn.addEventListener('click', () => {
      panel.classList.toggle('hidden');
      icon.classList.toggle('rotate-180');
    });

    // Agregar países
    Object.keys(grupos[continente]).sort().forEach(pais => {
      const dataPais = grupos[continente][pais];
      const countPais = conteoPais[`${continente}|${pais}`] || 0;
      const tieneSubtipos = PAISES_CON_SUBTIPO.includes(pais) && !Array.isArray(dataPais);

      const paisDiv = document.createElement('div');
      paisDiv.className = 'mb-3';

      if (!tieneSubtipos && Array.isArray(dataPais)) {
        paisDiv.innerHTML = `
          <div class="bg-surface-container-lowest rounded-xl overflow-hidden diplomatic-shadow">
            <div class="p-4 flex items-center justify-between cursor-pointer pais-btn">
              <div class="flex items-center gap-3">
                <div class="w-8 h-6 overflow-hidden rounded shadow-sm">
                  <img class="w-full h-full object-cover flag-img" data-pais="${escapeHtml(pais)}" src="" alt="Bandera de ${escapeHtml(pais)}">
                </div>
                <span class="font-semibold text-primary">${escapeHtml(pais)}</span>
              </div>
              <div class="flex items-center gap-3">
                <span class="px-2.5 py-1 rounded-full bg-secondary-fixed text-on-secondary-fixed-variant text-[10px] font-black tracking-tighter">${countPais} ACC</span>
                <span class="material-symbols-outlined text-outline-variant pais-icon transition-transform">expand_more</span>
              </div>
            </div>
            <div class="pais-panel hidden bg-surface-container-low p-3 space-y-3"></div>
          </div>
        `;
        const paisPanel = paisDiv.querySelector('.pais-panel');
        const paisBtn = paisDiv.querySelector('.pais-btn');
        const paisIcon = paisDiv.querySelector('.pais-icon');
        paisBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          paisPanel.classList.toggle('hidden');
          paisIcon.classList.toggle('rotate-180');
        });
        dataPais.forEach(a => {
          paisPanel.appendChild(renderActionCard(a));
        });
      } else if (tieneSubtipos) {
        paisDiv.innerHTML = `
          <div class="bg-surface-container-lowest rounded-xl overflow-hidden diplomatic-shadow">
            <div class="p-4 flex items-center justify-between cursor-pointer pais-btn">
              <div class="flex items-center gap-3">
                <div class="w-8 h-6 overflow-hidden rounded shadow-sm">
                  <img class="w-full h-full object-cover flag-img" data-pais="${escapeHtml(pais)}" src="" alt="Bandera de ${escapeHtml(pais)}">
                </div>
                <span class="font-semibold text-primary">${escapeHtml(pais)}</span>
              </div>
              <div class="flex items-center gap-3">
                <span class="px-2.5 py-1 rounded-full bg-secondary-fixed text-on-secondary-fixed-variant text-[10px] font-black tracking-tighter">${countPais} ACC</span>
                <span class="material-symbols-outlined text-outline-variant pais-icon transition-transform">expand_more</span>
              </div>
            </div>
            <div class="pais-panel hidden bg-surface-container-low p-3 space-y-3"></div>
          </div>
        `;
        const paisPanel = paisDiv.querySelector('.pais-panel');
        const paisBtn = paisDiv.querySelector('.pais-btn');
        const paisIcon = paisDiv.querySelector('.pais-icon');
        paisBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          paisPanel.classList.toggle('hidden');
          paisIcon.classList.toggle('rotate-180');
        });
        Object.keys(dataPais).sort().forEach(subtipo => {
          const subDiv = document.createElement('div');
          subDiv.className = 'space-y-2 mb-3';
          subDiv.innerHTML = `
            <div class="flex items-center gap-2 px-2 pb-1">
              <span class="material-symbols-outlined text-secondary scale-75">account_balance</span>
              <span class="text-[10px] font-black uppercase tracking-[0.2em] text-outline">${escapeHtml(subtipo)}</span>
            </div>
            <div class="space-y-2"></div>
          `;
          const subContent = subDiv.querySelector('div:last-child');
          dataPais[subtipo].forEach(a => {
            subContent.appendChild(renderActionCard(a));
          });
          paisPanel.appendChild(subDiv);
        });
      }
      panel.appendChild(paisDiv);
    });
    index++;
  });

  // Cargar banderas
  loadFlags();
}

/* ============================================================
   🔵 12. TARJETA DE ACCIÓN (similar a renderProjectCard)
   ============================================================*/
function renderActionCard(a) {
  const statusColors = {
    'Planeación': 'bg-orange-500 text-white',
    'Ejecución': 'bg-green-600 text-white',
    'Finalizado': 'bg-gray-400 text-white'
  };
  const colorClass = statusColors[a.status] || 'bg-gray-400 text-white';

  const card = document.createElement("div");
  card.className = "bg-surface-container-lowest rounded-xl border border-secondary/10 overflow-hidden mb-3";
  card.innerHTML = `
    <div class="p-4 flex items-center justify-between cursor-pointer action-btn hover:bg-surface-container/50 transition-colors">
      <h3 class="font-headline font-bold text-sm text-primary">${escapeHtml(a.Nombredelproyecto)}</h3>
      <span class="material-symbols-outlined text-outline-variant action-icon transition-transform">expand_more</span>
    </div>
    <div class="action-panel hidden p-5 space-y-6 border-t border-surface-container">
      <div class="grid grid-cols-2 gap-4">
        <div class="bg-surface-container-low p-3 rounded-lg flex items-center gap-3">
          <span class="material-symbols-outlined text-secondary text-sm">calendar_today</span>
          <div>
            <p class="text-[9px] uppercase tracking-widest text-outline font-bold">Inicio</p>
            <p class="text-xs font-semibold text-primary">${a.Fechadeinicio || '---'}</p>
          </div>
        </div>
        <div class="bg-surface-container-low p-3 rounded-lg flex items-center gap-3">
          <span class="material-symbols-outlined text-secondary text-sm">event_available</span>
          <div>
            <p class="text-[9px] uppercase tracking-widest text-outline font-bold">Término</p>
            <p class="text-xs font-semibold text-primary">${a.Fechadetermino || '---'}</p>
          </div>
        </div>
      </div>
      
      <div class="flex gap-4">
        <div class="w-1 bg-secondary rounded-full"></div>
        <div class="flex-1">
          <h4 class="text-[10px] uppercase tracking-widest text-outline font-bold mb-1">Objetivo Estratégico</h4>
          <p class="text-sm text-on-surface-variant leading-relaxed">${escapeHtml(a.Objetivo || 'Sin objetivo definido.')}</p>
        </div>
      </div>
      
      ${a.Estados && a.Estados.length ? `
      <div>
        <h4 class="text-[10px] uppercase tracking-widest text-outline font-bold mb-2">Estados de la República</h4>
        <div class="space-y-1.5">
          ${a.Estados.map(e => `<div class="flex items-center gap-2"><span class="text-secondary text-sm">•</span><span class="text-sm text-on-surface-variant font-medium">${escapeHtml(e)}</span></div>`).join("")}
        </div>
      </div>
      ` : '<div class="hidden"></div>'}
      
      ${a.notas ? `
      <div class="bg-surface-container-high/50 p-4 rounded-xl border-l-4 border-outline-variant">
        <div class="flex items-center gap-2 mb-1">
          <span class="material-symbols-outlined text-outline text-xs">sticky_note_2</span>
          <span class="text-[9px] font-black uppercase tracking-widest text-outline">Observaciones Técnicas</span>
        </div>
        <p class="text-[11px] italic text-on-surface-variant">${escapeHtml(a.notas)}</p>
      </div>
      ` : ""}
      
      <div class="flex items-center justify-between pt-2 border-t border-surface-container">
        <span class="px-3 py-1 ${colorClass} text-[10px] font-black rounded-full uppercase tracking-widest">${a.status}</span>
        <button data-id="${a.id}" class="btn-download-action text-secondary text-xs font-bold flex items-center gap-1">
          Descargar Ficha
          <span class="material-symbols-outlined text-sm">download</span>
        </button>
      </div>
    </div>
  `;

  const actionBtn = card.querySelector(".action-btn");
  const actionPanel = card.querySelector(".action-panel");
  const actionIcon = card.querySelector(".action-icon");

  actionBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    actionPanel.classList.toggle("hidden");
    actionIcon.classList.toggle("rotate-180");
  });

  const downloadBtn = card.querySelector(".btn-download-action");
  if (downloadBtn) {
    downloadBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      alert(`📄 Preparando ficha de la acción: ${a.Nombredelproyecto}\n\nPróximamente podrás descargar la ficha completa en PDF.`);
    });
  }

  return card;
}



// Iniciar la aplicación
init();

