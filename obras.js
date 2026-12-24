/* =====================================================================
   ESTUDIO HZ - OBRAS DE LA WEB
   Este archivo lo usan index.html, reformas.html y proyecto-casa.html.
   Para agregar una obra: subir sus fotos a images/<carpeta>/ (01.jpg,
   02.jpg, 03.jpg...) y copiar un bloque de projectData. El orden de los
   bloques es el orden en la web. Instrucciones completas en index.html.
     - carpeta:    nombre exacto de la carpeta dentro de /images
     - destacadas: fotos para el carrusel de portada, ej. [1] o [1, 3];
                   con [] la obra no va al carrusel
     - surface y location son opcionales
   Una obra sin fotos no se muestra.
   ===================================================================== */
const projectData = {
  chacras: {
    carpeta: "chacras-de-la-reserva-156", destacadas: [1],
    title: "Chacras de la Reserva", meta: "Buenos Aires · Proyecto",
    surface: "120 m² cubiertos · 50 m² semicubiertos", location: "Buenos Aires",
    desc: "Vivienda unifamiliar planteada en una sola planta con una fuerte integración al entorno natural. El diseño prioriza espacios amplios, visuales limpias hacia el paisaje y galerías exteriores que extienden el área social."
  },
  bali: {
    carpeta: "bali-ecoislandia", destacadas: [1],
    title: "Bali Ecoislandia", meta: "Escobar · Anteproyecto",
    surface: "Consultar superficie", location: "Escobar",
    desc: "Anteproyecto residencial con criterios bioclimáticos e integración paisajística en Escobar. Uso de envolventes eficientes y ventilaciones cruzadas controladas."
  },
  lujan: {
    carpeta: "lujan-l4", destacadas: [1],
    title: "Luján L4", meta: "Luján · Proyecto",
    surface: "120 m² cubiertos · 60 m² semicubiertos", location: "Luján",
    desc: "Vivienda moderna de una sola planta. Estructura sintética y volúmenes puros en relación directa con el entorno."
  },
  alameda: {
    carpeta: "barrio-alameda", destacadas: [1],
    title: "Barrio Alameda", meta: "Buenos Aires · Proyecto",
    surface: "200 m² cubiertos · 100 m² semicubiertos", location: "Buenos Aires",
    desc: "Proyecto residencial en barrio cerrado con estudio integral de fachadas, organización espacial y diseño interior."
  },
  cazal: {
    carpeta: "cazal-235", destacadas: [1],
    title: "Barrio Cazal", meta: "Buenos Aires - Escobar · Proyecto",
    surface: "200 m² cubiertos · 35 m² semicubiertos", location: "Buenos Aires - Escobar",
    desc: "Desarrollo y visualización espacial de vivienda contemporánea en entorno natural de Escobar. Énfasis en la espacialidad y materialidad."
  },
  cs85: {
    carpeta: "cs-85", destacadas: [1],
    title: "CS 85", meta: "Buenos Aires · Proyecto",
    surface: "Consultar superficie", location: "Buenos Aires",
    desc: "Desarrollo volumétrico enfocado en la pureza de líneas y la optimización de la luz natural. El proyecto resuelve la planta en torno a patios internos que conectan visualmente las áreas sociales con el exterior."
  },
  casanh: {
    carpeta: "casa-nh", destacadas: [],
    title: "Casa NH", meta: "Proyecto conceptual",
    desc: "Propuesta conceptual de vivienda: un estar en doble altura con madera, luz cálida y grandes paños vidriados, integrado con la cocina y el comedor."
  },
  interior: {
    carpeta: "interior-minimalista", destacadas: [],
    title: "Diseño interior minimalista", meta: "Interiorismo · Visualización",
    desc: "Visualización de interiores para una vivienda compacta: estar, comedor y cocina integrados, y un dormitorio en la misma paleta de grises."
  },
  estructuras: {
    carpeta: "estructuras-sustentables", destacadas: [],
    title: "Estructuras sustentables", meta: "Arquitectura y paisaje · Conceptual",
    desc: "Propuesta conceptual de torres y pasarelas en estructura liviana, pensadas para recorrer el paisaje desde la altura."
  }
};

// ====== LECTURA AUTOMÁTICA DE FOTOS ======
// Busca images/<carpeta>/01.jpg, 02.jpg… (acepta saltos en la numeración,
// también 1.jpg, 2.jpg…, y las extensiones jpg, JPG, jpeg, png, webp).
// images/<carpeta>/m/ tiene copias livianas que GitHub genera solo. Si la
// copia de una foto todavía no existe, se usa la foto original.
const IMG_BASE = 'images/';
const COMBOS = [];
for (const ext of ['jpg', 'JPG', 'jpeg', 'png', 'webp']) for (const pad of [true, false]) COMBOS.push({ pad, ext });

// Pregunta si la foto existe sin descargarla
const probeImage = (url) => new Promise((res) => {
  const i = new Image();
  i.onload = () => res(true);
  i.onerror = () => res(false);
  i.src = url;
});
const probe = (url) => location.protocol === 'file:'
  ? probeImage(url)
  : fetch(url, { method: 'HEAD' }).then((r) => r.ok, () => probeImage(url));

const patterns = {};
const found = {};
const photoUrl = (id, n, c) => `${IMG_BASE}${projectData[id].carpeta}/${c.pad ? String(n).padStart(2, '0') : n}.${c.ext}`;

const findImage = (id, n) => found[id + ':' + n] ||= (async () => {
  for (const c of (patterns[id] ? [patterns[id]] : COMBOS)) {
    const url = photoUrl(id, n, c);
    if (await probe(url)) { patterns[id] = c; return url; }
  }
  return null;
})();

// Carga la copia liviana y, si no está, la foto original
const setPhoto = (img, url) => {
  img.onerror = () => { img.onerror = null; img.src = url; };
  img.src = url.replace(/\/([^/]+)$/, '/m/$1');
};

// Devuelve las fotos de a tandas de 12 buscadas a la vez; corta en la primera tanda vacía
const eachBatch = async (id, onBatch) => {
  await findImage(id, 1);
  for (let n = 1; n <= 80; n += 12) {
    const urls = (await Promise.all(Array.from({ length: 12 }, (_, k) => findImage(id, n + k)))).filter(Boolean);
    if (!urls.length) return;
    onBatch(urls);
  }
};

// ====== TARJETAS DE PROYECTOS ======
const grid = document.getElementById('projectGrid');
// Con data-obras="cazal,bali" en la grilla, la página muestra solo esas obras
const onlyIds = grid.dataset.obras ? grid.dataset.obras.split(',') : Object.keys(projectData);
onlyIds.forEach((id) => {
  const p = projectData[id];
  const card = document.createElement('div');
  card.className = 'project-card group cursor-pointer';
  card.tabIndex = 0;
  card.setAttribute('role', 'button');
  card.addEventListener('click', () => openProjectModal(id));
  card.addEventListener('keydown', (e) => { if (e.key === 'Enter') openProjectModal(id); });
  card.innerHTML = `
    <div class="img-wrap aspect-[4/3] bg-stone-200 mb-4 rounded-xl">
      <img data-cover="${id}" alt="${p.title}, ${p.meta}" class="w-full h-full object-cover rounded-xl">
      <span class="hover-tag">Ver galería del proyecto →</span>
    </div>
    <span class="text-[11px] uppercase tracking-wider text-stone-500 block mb-1">${p.meta}</span>
    <h3 class="text-xl font-medium tracking-tight group-hover:text-[color:var(--accent)] transition">${p.title}</h3>`;
  grid.appendChild(card);
});

// Portadas (primera foto de cada carpeta)
document.querySelectorAll('img[data-cover]').forEach(async (img) => {
  const url = projectData[img.dataset.cover] && await findImage(img.dataset.cover, 1);
  if (url) setPhoto(img, url);
  else (img.closest('.project-card') || img).remove();
});

// ====== VENTANA DE CADA OBRA ======
const modal = document.getElementById('projectModal');
let openId = null;

const openProjectModal = async (id) => {
  const data = projectData[id];
  if (!data) return;
  openId = id;

  document.getElementById('modalTitle').innerText = data.title;
  document.getElementById('modalMeta').innerText = data.meta;
  document.getElementById('modalDesc').innerText = data.desc;
  const specs = [['specService', data.surface], ['specLocation', data.location]];
  specs.forEach(([el, value]) => {
    const node = document.getElementById(el);
    node.innerText = value || '';
    node.parentElement.style.display = value ? '' : 'none';
  });
  document.getElementById('specService').parentElement.parentElement.style.display = specs.some(([, v]) => v) ? '' : 'none';

  const whatsappText = encodeURIComponent(`Hola! Me interesa conversar sobre un proyecto similar a ${data.title}.`);
  document.getElementById('modalCta').href = `https://wa.me/5491164675558?text=${whatsappText}`;

  const gallery = document.getElementById('modalGallery');
  gallery.innerHTML = '';
  gallery.parentElement.parentElement.scrollTop = 0;
  modal.classList.add('active');
  document.body.style.overflow = 'hidden';

  // Las fotos van apareciendo a medida que llegan, sin esperar a las demás
  let count = 0;
  await eachBatch(id, (urls) => {
    if (openId !== id) return;
    urls.forEach((url) => {
      const img = document.createElement('img');
      img.alt = `${data.title}, ${data.meta}, imagen ${count + 1}`;
      img.className = 'loading';
      img.loading = count < 2 ? 'eager' : 'lazy';
      img.onload = () => img.classList.remove('loading');
      setPhoto(img, url);
      gallery.appendChild(img);
      count++;
    });
  });
};

const closeProjectModal = () => {
  openId = null;
  modal.classList.remove('active');
  document.body.style.overflow = 'auto';
};

modal.addEventListener('click', (e) => { if (e.target === modal) closeProjectModal(); });
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && modal.classList.contains('active')) closeProjectModal();
});
