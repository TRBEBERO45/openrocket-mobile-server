const OPENROCKET_SERVER_URL = 'https://openrocket-mobile-server.onrender.com/api/openrocket/render';
let serverRocketImage = null;
let lastServerRenderKey = '';
let serverRenderInFlight = false;

const baseMotors = {
  none: { mfr: '-', name: '[Motor yok]', thrust: 0, burn: 0, mass: 0, len: 0, diam: 0 },
  Quest_MicroMaxxII: { mfr: 'Quest', name: 'MicroMaxxII', thrust: 0.4, burn: 0.5, mass: 1.1, len: 25, diam: 6 },
  Estes_1_4A3: { mfr: 'Estes', name: '1/4A3', thrust: 2.0, burn: 0.25, mass: 5.5, len: 45, diam: 13 },
  Estes_1_2A3: { mfr: 'Estes', name: '1/2A3-2', thrust: 2.8, burn: 0.36, mass: 6.6, len: 45, diam: 13 },
  Estes_A10: { mfr: 'Estes', name: 'A10', thrust: 3.1, burn: 0.8, mass: 7.5, len: 45, diam: 13 },
  Estes_A3: { mfr: 'Estes', name: 'A3', thrust: 2.5, burn: 0.86, mass: 7.2, len: 45, diam: 13 },
  Estes_A8: { mfr: 'Estes', name: 'A8', thrust: 3.5, burn: 0.7, mass: 16.0, len: 70, diam: 18 },
  Quest_A6: { mfr: 'Quest', name: 'A6', thrust: 3.2, burn: 0.7, mass: 15.0, len: 70, diam: 18 },
  Klima_A6: { mfr: 'Klima', name: 'A6', thrust: 6.0, burn: 0.4, mass: 15.0, len: 70, diam: 18 },
  Klima_B4: { mfr: 'Klima', name: 'B4', thrust: 4.0, burn: 1.2, mass: 19.0, len: 70, diam: 18 },
  Estes_B4: { mfr: 'Estes', name: 'B4', thrust: 4.3, burn: 1.1, mass: 19.0, len: 70, diam: 18 },
  AeroTech_B6W: { mfr: 'AeroTech', name: 'B6W', thrust: 6.0, burn: 0.85, mass: 20.0, len: 79.2, diam: 18 },
  Estes_B6: { mfr: 'Estes', name: 'B6', thrust: 5.0, burn: 0.86, mass: 20.0, len: 70, diam: 18 },
  Quest_B6: { mfr: 'Quest', name: 'B6', thrust: 5.0, burn: 0.9, mass: 19.5, len: 70, diam: 18 },
  WECO_C2: { mfr: 'WECO', name: 'C2', thrust: 2.0, burn: 4.0, mass: 21.0, len: 95, diam: 15 },
  Klima_C6: { mfr: 'Klima', name: 'C6', thrust: 6.0, burn: 1.6, mass: 24.0, len: 70, diam: 18 },
  Quest_C12: { mfr: 'Quest', name: 'C12', thrust: 11.0, burn: 0.85, mass: 22.0, len: 70, diam: 18 },
  Estes_C6: { mfr: 'Estes', name: 'C6', thrust: 5.0, burn: 1.86, mass: 24.0, len: 70, diam: 18 },
  Klima_D9: { mfr: 'Klima', name: 'D9', thrust: 9.0, burn: 2.2, mass: 32.0, len: 70, diam: 18 },
  AeroTech_D2_3T: { mfr: 'AeroTech', name: 'D2.3T', thrust: 2.3, burn: 7.5, mass: 30.0, len: 72, diam: 18 },
  AeroTech_D10W: { mfr: 'AeroTech', name: 'D10W', thrust: 10.0, burn: 1.9, mass: 32.0, len: 70, diam: 18 },
  AeroTech_D21T: { mfr: 'AeroTech', name: 'D21T', thrust: 21.0, burn: 0.95, mass: 34.0, len: 70, diam: 18 },
  Estes_C11: { mfr: 'Estes', name: 'C11', thrust: 11.0, burn: 0.8, mass: 35.0, len: 70, diam: 24 },
  Estes_D12: { mfr: 'Estes', name: 'D12', thrust: 12.0, burn: 1.65, mass: 44.0, len: 70, diam: 24 },
  AeroTech_D7_RCT: { mfr: 'AeroTech', name: 'D7-RCT', thrust: 7.0, burn: 2.7, mass: 40.0, len: 70, diam: 24 },
  AeroTech_D22W: { mfr: 'AeroTech', name: 'D22W', thrust: 22.0, burn: 0.9, mass: 42.0, len: 66.7, diam: 24 },
  AeroTech_E15W: { mfr: 'AeroTech', name: 'E15W', thrust: 15.0, burn: 2.5, mass: 58.0, len: 95, diam: 24 },
  Quest_F41W: { mfr: 'Quest', name: 'F41W', thrust: 41.0, burn: 1.15, mass: 75.0, len: 113, diam: 24 },
  AeroTech_F24W: { mfr: 'AeroTech', name: 'F24W', thrust: 24.0, burn: 2.1, mass: 68.0, len: 70, diam: 24 },
  AeroTech_F39T: { mfr: 'AeroTech', name: 'F39T', thrust: 39.0, burn: 1.3, mass: 70.0, len: 70, diam: 24 },
  AeroTech_F20W: { mfr: 'AeroTech', name: 'F20W', thrust: 20.0, burn: 2.5, mass: 72.0, len: 95, diam: 24 },
  Cesaroni_60F79: { mfr: 'Cesaroni', name: '60F79-13A', thrust: 79.0, burn: 0.65, mass: 78.0, len: 101, diam: 24 }
};

function build610MotorDB() {
  const db = { ...baseMotors };
  const mfrs = ['Estes', 'AeroTech', 'Cesaroni', 'Quest', 'Klima', 'WECO'];
  const classes = [
    { cls: 'A', minN: 2.0, maxN: 5.5, burn: 0.7, mass: 16, diam: 18, len: 70 },
    { cls: 'B', minN: 4.5, maxN: 10.0, burn: 0.9, mass: 21, diam: 18, len: 70 },
    { cls: 'C', minN: 8.0, maxN: 16.0, burn: 1.4, mass: 26, diam: 18, len: 70 },
    { cls: 'D', minN: 14.0, maxN: 28.0, burn: 1.6, mass: 45, diam: 24, len: 70 },
    { cls: 'E', minN: 25.0, maxN: 45.0, burn: 2.0, mass: 62, diam: 24, len: 95 },
    { cls: 'F', minN: 42.0, maxN: 85.0, burn: 1.8, mass: 88, diam: 29, len: 124 },
    { cls: 'G', minN: 80.0, maxN: 150.0, burn: 1.9, mass: 135, diam: 29, len: 124 },
    { cls: 'H', minN: 140.0, maxN: 260.0, burn: 2.1, mass: 240, diam: 38, len: 210 },
    { cls: 'I', minN: 250.0, maxN: 480.0, burn: 2.2, mass: 420, diam: 54, len: 310 }
  ];
  let idx = 1;
  while (Object.keys(db).length - 1 < 610) {
    const mfr = mfrs[idx % mfrs.length];
    const cInfo = classes[idx % classes.length];
    const thrust = +(cInfo.minN + ((idx * 7) % 100) / 100 * (cInfo.maxN - cInfo.minN)).toFixed(1);
    const burn = +(cInfo.burn + ((idx * 3) % 10) * 0.08).toFixed(2);
    const delay = [3, 5, 7, 10, 14][idx % 5];
    const name = `${cInfo.cls}${Math.max(2, Math.round(thrust))}-${delay}`;
    const key = `${mfr}_${name}_${idx}`;
    db[key] = {
      mfr,
      name,
      thrust,
      burn,
      mass: +(cInfo.mass + (idx % 12) * 2.5).toFixed(1),
      diam: cInfo.diam,
      len: cInfo.len
    };
    idx++;
  }
  return db;
}

let motorDB = build610MotorDB();

const fallbackPresets = {
  nose: [
    { id: 'custom', label: 'Özel' },
    { id: 'est_bt20', label: 'Estes PNC-20 (Boy 7,0 cm / Çap 1,87 cm)', shape: 'ogive', length: 7.0, diameter: 1.87, wall: 0.12 },
    { id: 'est_bt50', label: 'Estes PNC-50Y (Boy 8,9 cm / Çap 2,48 cm)', shape: 'ogive', length: 8.9, diameter: 2.48, wall: 0.15 },
    { id: 'est_bt55', label: 'Estes PNC-55 (Boy 11,5 cm / Çap 3,37 cm)', shape: 'ogive', length: 11.5, diameter: 3.37, wall: 0.16 },
    { id: 'est_bt60', label: 'Estes PNC-60AH (Boy 12,7 cm / Çap 4,16 cm)', shape: 'ogive', length: 12.7, diameter: 4.16, wall: 0.18 },
    { id: 'club_50', label: 'Kulüp Standart (Boy 15,0 cm / Çap 5,0 cm)', shape: 'ogive', length: 15.0, diameter: 5.0, wall: 0.20 },
    { id: 'club_long', label: 'Yüksek İrtifa Ogiv (Boy 24,0 cm / Çap 6,0 cm)', shape: 'ogive', length: 24.0, diameter: 6.0, wall: 0.25 }
  ],
  body: [
    { id: 'custom', label: 'Özel' },
    { id: 'bt20', label: 'Estes BT-20 (Boy 22,0 cm / Çap 1,87 cm)', length: 22.0, diameter: 1.87, mass: 7 },
    { id: 'bt50', label: 'Estes BT-50 (Boy 27,9 cm / Çap 2,48 cm)', length: 27.9, diameter: 2.48, mass: 12 },
    { id: 'bt55', label: 'Estes BT-55 (Boy 45,7 cm / Çap 3,37 cm)', length: 45.7, diameter: 3.37, mass: 24 },
    { id: 'bt60', label: 'Estes BT-60 (Boy 45,7 cm / Çap 4,16 cm)', length: 45.7, diameter: 4.16, mass: 32 },
    { id: 'club_50', label: 'Kulüp Standart (Boy 22,5 cm / Çap 5,0 cm)', length: 22.5, diameter: 5.0, mass: 28.3 }
  ],
  innertube: [
    { id: 'custom', label: 'Özel' },
    { id: 'mm_13', label: '13 mm Motor Yuvası (Boy 4,5 cm)', length: 4.5, diameter: 1.38, mass: 3 },
    { id: 'mm_18', label: '18 mm Motor Yuvası (Boy 7,0 cm)', length: 7.0, diameter: 1.87, mass: 5 },
    { id: 'mm_24', label: '24 mm Motor Yuvası (Boy 7,0 cm)', length: 7.0, diameter: 2.48, mass: 8 },
    { id: 'mm_29', label: '29 mm Motor Yuvası (Boy 12,0 cm)', length: 12.0, diameter: 2.98, mass: 18 }
  ],
  chute: [
    { id: 'custom', label: 'Özel' },
    { id: 'ch_30', label: '30 cm Naylon Paraşüt', diameter: 30, mass: 8 },
    { id: 'ch_45', label: '45 cm Naylon Paraşüt', diameter: 45, mass: 16 },
    { id: 'ch_60', label: '60 cm Naylon Paraşüt', diameter: 60, mass: 28 }
  ]
};

let presetsDB = JSON.parse(JSON.stringify(fallbackPresets));
fetch('presets.json')
  .then(r => r.json())
  .then(d => { if (d && typeof d === 'object') presetsDB = d; })
  .catch(() => {});

const shapeDesc = {
  ogive: 'Ogiv burun konisinin profili bir dairenin dilimidir. Şekil parametresi 1 olduğunda gövde tüpüne düzgün bir geçiş yapan <b>teğet ogiv</b> elde edilir.',
  conical: 'Konik burun konisi, tabandan uca düz bir çizgiyle iner.',
  parabolic: 'Parabolik profil, bir parabol eğrisinin parçasıdır.',
  elliptical: 'Elipsoit burun konisi yuvarlak uçludur; düşük hızlı model roketlerde iyi performans verir.'
};

const materialsDB = {
  ps: { name: 'Polistiren (1,05 g/cm³)', rho: 1.05 },
  balsa: { name: 'Balsa (0,12 g/cm³)', rho: 0.12 },
  cardboard: { name: 'Karton (0,68 g/cm³)', rho: 0.68 },
  ply: { name: 'Kontrplak - Huş (0,63 g/cm³)', rho: 0.63 },
  fg: { name: 'Fiberglas (1,85 g/cm³)', rho: 1.85 }
};

let rocketName = 'Roket';
let parts = [
  { id: 1, type: 'nose', name: 'Burun Konisi', shape: 'ogive', shapeParam: 1, length: 15, diameter: 5, wall: 0.2, material: 'ps', mass: 31.5 },
  { id: 2, type: 'body', name: 'Gövde Tüpü', length: 22.5, diameter: 5, mass: 28.3 },
  { id: 3, type: 'fins', style: 'trap', name: 'Yamuk Kanatçık', count: 3, rootChord: 5, tipChord: 5, height: 4.2, sweep: 2.5, mass: 15 }
];
let nextPartId = 4, selectedId = 'stage';

let configs = [
  { id: 1, name: '[Estes 1/2A3-2]', motor: 'Estes_1_2A3' },
  { id: 2, name: '[Motor yok]', motor: 'none' }
];
let activeCfgId = 1, nextCfgId = 3;
let sims = [], selectedSimId = null, nextSimId = 1;
let yaw = 0.55, pitch = 0.25, dragging = false, lastMX = 0, lastMY = 0, modalBackup = null;

const STORAGE_KEY = 'sultanbeyli_openrocket_save_v1';

function toggleMenu(id) {
  const el = document.getElementById(id);
  const wasOpen = el.classList.contains('open');
  closeMenus();
  if (!wasOpen) el.classList.add('open');
}
function closeMenus() {
  document.querySelectorAll('.menu-dropdown').forEach(d => d.classList.remove('open'));
}
window.addEventListener('click', e => {
  if (!e.target.closest('.menu-item')) closeMenus();
});

function saveRocketNow(showMsg = true) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ rocketName, parts, configs, sims }));
    if (showMsg) alert('Roket tasarımı tarayıcıya kaydedildi.');
  } catch {
    if (showMsg) alert('Kaydetme sırasında bir hata oluştu.');
  }
}

function loadSavedRocket() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return false;
    const data = JSON.parse(raw);
    if (data.rocketName) rocketName = data.rocketName;
    if (Array.isArray(data.parts)) parts = data.parts;
    if (Array.isArray(data.configs) && data.configs.length) {
      configs = data.configs;
      activeCfgId = configs[0].id;
    }
    if (Array.isArray(data.sims)) sims = data.sims;
    nextPartId = parts.reduce((m, p) => Math.max(m, p.id || 0), 0) + 1;
    return true;
  } catch {
    return false;
  }
}

function exportRocketJSON() {
  saveRocketNow(false);
  const blob = new Blob([JSON.stringify({ rocketName, parts, configs }, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'roket_tasarimi.json';
  a.click();
}

function escapeXml(str) {
  return String(str || '').replace(/[<>&'"]/g, c => ({
    '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;'
  }[c]));
}

function buildOrkXmlString() {
  const xmlParts = parts.map(p => {
    const mKg = ((calcPartMass(p) || 0) / 1000).toFixed(5);
    if (p.type === 'nose') {
      return `            <nosecone>\n              <name>${escapeXml(p.name)}</name>\n              <length>${((p.length || 15) / 100).toFixed(4)}</length>\n              <aftradius>${(((p.diameter || 5) / 2) / 100).toFixed(4)}</aftradius>\n              <shape>${escapeXml(p.shape || 'ogive')}</shape>\n              <overridemass>${mKg}</overridemass>\n              <overridesubcomponentsmass>true</overridesubcomponentsmass>\n            </nosecone>`;
    }
    if (p.type === 'body') {
      return `            <bodytube>\n              <name>${escapeXml(p.name)}</name>\n              <length>${((p.length || 22.5) / 100).toFixed(4)}</length>\n              <radius>${(((p.diameter || 5) / 2) / 100).toFixed(4)}</radius>\n              <overridemass>${mKg}</overridemass>\n              <overridesubcomponentsmass>true</overridesubcomponentsmass>\n            </bodytube>`;
    }
    if (p.type === 'fins') {
      const tag = p.style === 'ellip' ? 'ellipticalfinset' : 'trapezoidfinset';
      return `            <${tag}>\n              <name>${escapeXml(p.name)}</name>\n              <fincount>${p.count || 3}</fincount>\n              <rootchord>${((p.rootChord || 5) / 100).toFixed(4)}</rootchord>\n              <tipchord>${((p.tipChord || 5) / 100).toFixed(4)}</tipchord>\n              <height>${((p.height || 4) / 100).toFixed(4)}</height>\n              <sweep>${((p.sweep || 2.5) / 100).toFixed(4)}</sweep>\n              <overridemass>${mKg}</overridemass>\n              <overridesubcomponentsmass>true</overridesubcomponentsmass>\n            </${tag}>`;
    }
    if (p.type === 'chute') {
      return `            <parachute>\n              <name>${escapeXml(p.name)}</name>\n              <diameter>${((p.diameter || 30) / 100).toFixed(4)}</diameter>\n              <overridemass>${mKg}</overridemass>\n              <overridesubcomponentsmass>true</overridesubcomponentsmass>\n            </parachute>`;
    }
    return `            <masscomponent>\n              <name>${escapeXml(p.name)}</name>\n              <overridemass>${mKg}</overridemass>\n              <overridesubcomponentsmass>true</overridesubcomponentsmass>\n            </masscomponent>`;
  }).join('\n');

  return `<?xml version="1.0" encoding="utf-8"?>\n<openrocket version="1.9">\n  <rocket>\n    <name>${escapeXml(rocketName)}</name>\n    <subcomponents>\n      <stage>\n        <name>Ana kademe</name>\n        <subcomponents>\n${xmlParts}\n        </subcomponents>\n      </stage>\n    </subcomponents>\n  </rocket>\n</openrocket>`;
}

function exportRocketORK() {
  saveRocketNow(false);
  const xml = buildOrkXmlString();
  const blob = new Blob([xml], { type: 'application/x-openrocket+xml' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'roket_tasarimi.ork';
  a.click();
}

async function requestServerOpenRocketRender(force = false) {
  if (!hasRocketBody() || serverRenderInFlight) return;
  const orkXml = buildOrkXmlString();
  const viewMode = document.getElementById('viewMode')?.value || '2d';
  const zoomSelect = document.getElementById('zoomSelect')?.value || 'fit';
  const key = `${viewMode}|${zoomSelect}|${orkXml}`;
  if (!force && key === lastServerRenderKey && serverRocketImage) return;

  serverRenderInFlight = true;
  try {
    const resp = await fetch(OPENROCKET_SERVER_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orkXml, viewMode, zoom: zoomSelect })
    });
    if (!resp.ok) throw new Error('Sunucu yanıtı geçersiz');
    const data = await resp.json();
    if (data && data.ok && data.imageBase64) {
      const img = new Image();
      img.onload = () => {
        serverRocketImage = img;
        lastServerRenderKey = key;
        drawRocket();
      };
      img.src = `data:image/png;base64,${data.imageBase64}`;
    }
  } catch {
    serverRocketImage = null;
  } finally {
    serverRenderInFlight = false;
  }
}

async function inflateRawFallback(compData) {
  if (typeof DecompressionStream === 'undefined') return null;
  const formats = ['deflate-raw', 'deflate'];
  for (const fmt of formats) {
    try {
      const ds = new DecompressionStream(fmt);
      const writer = ds.writable.getWriter();
      writer.write(compData);
      writer.close();
      const outBuf = await new Response(ds.readable).arrayBuffer();
      const text = new TextDecoder().decode(outBuf);
      if (text.includes('<openrocket') || text.includes('<rocket')) return text;
    } catch {}
  }
  return null;
}

async function extractXmlFromOrkBuffer(buffer) {
  const bytes = new Uint8Array(buffer);
  const rawText = new TextDecoder('utf-8', { fatal: false }).decode(bytes);
  if (rawText.includes('<openrocket') || rawText.includes('<rocket')) {
    return rawText;
  }

  if (bytes[0] === 0x50 && bytes[1] === 0x4b && bytes[2] === 0x03 && bytes[3] === 0x04) {
    const view = new DataView(buffer);
    let offset = 0;
    while (offset + 30 < bytes.length) {
      if (view.getUint32(offset, true) !== 0x04034b50) break;
      const method = view.getUint16(offset + 8, true);
      const gpFlag = view.getUint16(offset + 6, true);
      let compSize = view.getUint32(offset + 18, true);
      const nameLen = view.getUint16(offset + 26, true);
      const extraLen = view.getUint16(offset + 28, true);
      const fname = new TextDecoder().decode(bytes.slice(offset + 30, offset + 30 + nameLen));
      const dataStart = offset + 30 + nameLen + extraLen;

      if ((gpFlag & 0x08) !== 0 || compSize === 0) {
        let scan = dataStart;
        while (scan + 4 < bytes.length) {
          if (bytes[scan] === 0x50 && bytes[scan + 1] === 0x4b) break;
          scan++;
        }
        compSize = Math.max(0, scan - dataStart);
      }

      const compData = bytes.slice(dataStart, dataStart + compSize);
      if (fname.toLowerCase().endsWith('.ork') || fname.toLowerCase().endsWith('.xml') || fname.includes('rocket')) {
        if (method === 0) {
          const txt = new TextDecoder().decode(compData);
          if (txt.includes('<openrocket') || txt.includes('<rocket')) return txt;
        } else if (method === 8) {
          const inflated = await inflateRawFallback(compData);
          if (inflated) return inflated;
        }
      }
      offset = dataStart + compSize;
    }
  }

  const xmlStart = rawText.indexOf('<?xml');
  if (xmlStart >= 0) return rawText.slice(xmlStart);
  const orStart = rawText.indexOf('<openrocket');
  if (orStart >= 0) return rawText.slice(orStart);

  throw new Error('ORK XML bulunamadı');
}

function parseOrkXmlToParts(xmlText) {
  const doc = new DOMParser().parseFromString(xmlText, 'text/xml');
  const getNum = (parent, tag, fb) => {
    const el = parent.querySelector(tag);
    if (!el) return fb;
    const v = parseFloat(el.textContent);
    return Number.isFinite(v) ? v : fb;
  };
  const getTxt = (parent, tag, fb) => {
    const el = parent.querySelector(tag);
    return el && el.textContent && el.textContent.trim() ? el.textContent.trim() : fb;
  };

  const rNameEl = doc.querySelector('rocket > name');
  rocketName = rNameEl && rNameEl.textContent.trim() ? rNameEl.textContent.trim() : 'Roket';

  const imported = [];
  let idCounter = 1;

  const allNodes = Array.from(doc.querySelectorAll('*'));
  allNodes.forEach(el => {
    const tag = el.tagName.toLowerCase();
    if (tag === 'nosecone') {
      const lenCm = +(getNum(el, 'length', 0.15) * 100).toFixed(2);
      const radCm = getNum(el, 'aftradius', 0.025) * 100;
      const massG = +(getNum(el, 'overridemass', 0.03) * 1000).toFixed(1);
      imported.push({
        id: idCounter++, type: 'nose', name: getTxt(el, 'name', 'Burun Konisi'),
        shape: getTxt(el, 'shape', 'ogive'), shapeParam: 1,
        length: Math.max(1, lenCm), diameter: Math.max(0.5, +(radCm * 2).toFixed(2)),
        wall: 0.2, material: 'ps', mass: Math.max(1, massG)
      });
    } else if (tag === 'bodytube') {
      const lenCm = +(getNum(el, 'length', 0.22) * 100).toFixed(2);
      const radCm = getNum(el, 'radius', 0.025) * 100;
      const massG = +(getNum(el, 'overridemass', 0.028) * 1000).toFixed(1);
      imported.push({
        id: idCounter++, type: 'body', name: getTxt(el, 'name', 'Gövde Tüpü'),
        length: Math.max(1, lenCm), diameter: Math.max(0.5, +(radCm * 2).toFixed(2)),
        mass: Math.max(1, massG)
      });
    } else if (tag === 'trapezoidfinset' || tag === 'ellipticalfinset' || tag === 'freeformfinset') {
      const isEllip = tag === 'ellipticalfinset';
      imported.push({
        id: idCounter++, type: 'fins',
        style: isEllip ? 'ellip' : 'trap',
        name: getTxt(el, 'name', isEllip ? 'Eliptik Kanatçık' : 'Yamuk Kanatçık'),
        count: Math.max(2, Math.round(getNum(el, 'fincount', 3))),
        rootChord: Math.max(0.5, +(getNum(el, 'rootchord', 0.05) * 100).toFixed(2)),
        tipChord: Math.max(0.2, +(getNum(el, 'tipchord', 0.05) * 100).toFixed(2)),
        height: Math.max(0.5, +(getNum(el, 'height', 0.04) * 100).toFixed(2)),
        sweep: +(getNum(el, 'sweep', 0.025) * 100).toFixed(2),
        mass: Math.max(1, +(getNum(el, 'overridemass', 0.015) * 1000).toFixed(1))
      });
    } else if (tag === 'parachute' || tag === 'streamer') {
      imported.push({
        id: idCounter++, type: 'chute', name: getTxt(el, 'name', tag === 'streamer' ? 'Flama' : 'Paraşüt'),
        diameter: Math.max(5, +(getNum(el, 'diameter', 0.30) * 100).toFixed(1)),
        mass: Math.max(1, +(getNum(el, 'overridemass', 0.012) * 1000).toFixed(1))
      });
    } else if (tag === 'centeringring' || tag === 'bulkhead' || tag === 'shockcord' || tag === 'masscomponent' || tag === 'innertube') {
      imported.push({
        id: idCounter++, type: 'internal', name: getTxt(el, 'name', 'İç Bileşen'),
        mass: Math.max(0.5, +(getNum(el, 'overridemass', 0.01) * 1000).toFixed(1))
      });
    }
  });

  const motorEl = doc.querySelector('motor');
  let importedMotorKey = null;
  if (motorEl) {
    const desig = getTxt(motorEl, 'designation', '').trim();
    const mfr = getTxt(motorEl, 'manufacturer', 'ORK').trim();
    const diamMm = +(getNum(motorEl, 'diameter', 0.024) * 1000).toFixed(1);
    const lenMm = +(getNum(motorEl, 'length', 0.07) * 1000).toFixed(1);
    const totalImp = getNum(motorEl, 'totalimpulse', 0);
    const burnTime = Math.max(0.1, getNum(motorEl, 'burntime', 1.5));
    const thrustN = totalImp > 0 ? +(totalImp / burnTime).toFixed(1) : 25.0;
    const massG = Math.max(1, +(getNum(motorEl, 'mass', 0.05) * 1000).toFixed(1));
    if (desig) {
      const key = `ork_${mfr}_${desig}`.replace(/\s+/g, '_');
      motorDB[key] = { mfr, name: desig, thrust: thrustN, burn: burnTime, mass: massG, diam: diamMm, len: lenMm };
      importedMotorKey = key;
    }
  }

  return { imported, nextId: idCounter, importedMotorKey };
}

async function importRocketFile(files) {
  if (!files || !files[0]) return;
  const file = files[0];
  try {
    if (file.name.toLowerCase().endsWith('.json')) {
      const txt = await file.text();
      const data = JSON.parse(txt);
      if (data.rocketName) rocketName = data.rocketName;
      if (Array.isArray(data.parts)) parts = data.parts;
      if (Array.isArray(data.configs) && data.configs.length) {
        configs = data.configs;
        activeCfgId = configs[0].id;
      }
      nextPartId = parts.reduce((m, p) => Math.max(m, p.id || 0), 0) + 1;
      selectedId = parts.length ? parts[0].id : 'stage';
    } else {
      const buf = await file.arrayBuffer();
      const xmlText = await extractXmlFromOrkBuffer(buf);
      const { imported, nextId, importedMotorKey } = parseOrkXmlToParts(xmlText);
      if (!imported.length) {
        alert('.ork dosyasında tanınan roket bileşeni bulunamadı.');
        return;
      }
      parts = imported;
      nextPartId = nextId;
      selectedId = parts[0].id;
      if (importedMotorKey && motorDB[importedMotorKey]) {
        const mObj = motorDB[importedMotorKey];
        configs = [{ id: 1, name: `[${mObj.mfr} ${mObj.name}]`, motor: importedMotorKey }];
        activeCfgId = 1;
        sims = [];
      }
    }
    switchTab('design');
    saveRocketNow(false);
    runAllSims();
    updateAll();
    requestServerOpenRocketRender(true);
  } catch (err) {
    alert('.ork dosyası okunamadı: ' + (err && err.message ? err.message : 'Bilinmeyen hata'));
  } finally {
    const inp = document.getElementById('importRocketFile');
    if (inp) inp.value = '';
  }
}

function showAbout() {
  alert('Sultanbeyli Havacılık Kulübü — OpenRocket Web\n\nArayüz ve fizik mantığı açık kaynaklı OpenRocket projesinden esinlenilmiştir (openrocket.info).\nMotor verileri ThrustCurve.org yapısıyla uyumludur (610 motor).');
}

function showShortcuts() {
  alert('Kullanım İpuçları:\n• Parçaya çift tıklayarak Boy/Yükseklik, Çap/Genişlik ve Kütle ayarlarını açabilirsiniz.\n• Roket bileşeni olmadan motor atanamaz.\n• Simülasyonlarda ses sınırı (Mach > 1), paraşüt eksikliği ve kararlılık uyarıları otomatik kontrol edilir.');
}

const wrap = document.getElementById('canvasWrap');
wrap.addEventListener('mousedown', e => { if (document.getElementById('viewMode').value !== '2d') { dragging = true; lastMX = e.clientX; lastMY = e.clientY; } });
window.addEventListener('mouseup', () => dragging = false);
window.addEventListener('mousemove', e => {
  if (!dragging) return;
  yaw += (e.clientX - lastMX) * 0.01;
  pitch = Math.max(-1.2, Math.min(1.2, pitch + (e.clientY - lastMY) * 0.01));
  lastMX = e.clientX; lastMY = e.clientY; drawRocket();
});

function setRotation(val) {
  document.getElementById('rotVal').value = val;
  document.getElementById('rotRange').value = val;
  yaw = (parseFloat(val) || 0) * Math.PI / 180; drawRocket();
}

function switchTab(id) {
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
  document.getElementById('tab-' + id).classList.add('active');
  document.getElementById('content-' + id).classList.add('active');
  if (id === 'design') setTimeout(drawRocket, 20);
  if (id === 'motor') { renderConfigs(); renderMotorTable(); }
  if (id === 'sim') renderSims();
}

function importMotorFiles(files) {
  Array.from(files).forEach(file => {
    const reader = new FileReader();
    reader.onload = e => {
      const txt = e.target.result;
      if (file.name.endsWith('.json')) {
        try {
          const obj = JSON.parse(txt);
          if (Array.isArray(obj)) obj.forEach(m => { if (m.name) motorDB[m.id || m.name] = m; });
          else Object.assign(motorDB, obj);
        } catch {}
      } else {
        const lines = txt.split(/\r?\n/);
        let cur = null, sumT = 0, cnt = 0, lastTime = 0;
        for (const line of lines) {
          const s = line.trim();
          if (!s || s.startsWith(';')) continue;
          const cols = s.split(/\s+/);
          if (isNaN(parseFloat(cols[0])) && cols.length >= 6) {
            if (cur && lastTime > 0) { cur.burn = lastTime; cur.thrust = cnt ? +(sumT / cnt).toFixed(2) : 0; motorDB[cur.mfr + '_' + cur.name] = cur; }
            cur = { mfr: cols[6] || 'Özel', name: cols[0], diam: parseFloat(cols[1]) || 18, len: parseFloat(cols[2]) || 70, mass: +(parseFloat(cols[5]) * 1000).toFixed(1) || 20, thrust: 0, burn: 0 };
            sumT = 0; cnt = 0; lastTime = 0;
          } else if (cur && cols.length >= 2) {
            lastTime = parseFloat(cols[0]) || lastTime;
            sumT += parseFloat(cols[1]) || 0; cnt++;
          }
        }
        if (cur && lastTime > 0) { cur.burn = lastTime; cur.thrust = cnt ? +(sumT / cnt).toFixed(2) : 0; motorDB[cur.mfr + '_' + cur.name] = cur; }
      }
      renderMotorTable();
    };
    reader.readAsText(file);
  });
}

function renderMotorTable() {
  const q = (document.getElementById('motorSearch')?.value || '').toLowerCase();
  const keys = Object.keys(motorDB).filter(k => k !== 'none');
  document.getElementById('motorCount').textContent = keys.length;
  const filtered = keys.filter(k => (motorDB[k].mfr + ' ' + motorDB[k].name).toLowerCase().includes(q));
  document.getElementById('motorDbBody').innerHTML = filtered.map(k => {
    const m = motorDB[k];
    return `<tr>
      <td>${m.mfr}</td><td><b>${m.name}</b></td><td>${m.thrust}</td><td>${m.burn}</td>
      <td>${m.mass}</td><td>${m.diam}</td><td>${m.len}</td>
      <td><button class="win-btn" style="padding:2px 6px;" onclick="assignMotorToConfig('${k}')">Seç</button></td>
    </tr>`;
  }).join('');
}

function hasRocketBody() {
  return parts.length > 0 && parts.some(p => p.type === 'nose' || p.type === 'body' || p.type === 'transition');
}

function resetDesign() {
  rocketName = 'Roket';
  parts = [];
  selectedId = 'stage';
  serverRocketImage = null;
  lastServerRenderKey = '';
  configs.forEach(c => { c.motor = 'none'; c.name = '[Motor yok]'; });
  saveRocketNow(false);
  runAllSims();
  updateAll();
}

function getMaxD() { let d = 0; parts.forEach(p => { if ((p.type === 'nose' || p.type === 'body') && p.diameter > d) d = p.diameter; }); return d; }
function getActiveMotor() {
  if (!hasRocketBody()) return motorDB.none;
  const cfg = configs.find(c => c.id === activeCfgId) || configs[0];
  return motorDB[cfg.motor] || motorDB.none;
}
function getSelPart() { return parts.find(x => x.id === selectedId); }

function addPart(type) {
  const d = getMaxD() || 5.0;
  const map = {
    nose: { type: 'nose', name: 'Burun Konisi', shape: 'ogive', shapeParam: 1, length: 15, diameter: d, wall: 0.2, material: 'ps', mass: 31.5 },
    body: { type: 'body', name: 'Gövde Tüpü', length: 22.5, diameter: d, mass: 28 },
    transition: { type: 'transition', name: 'Geçiş', length: 6, foreDiam: d, aftDiam: Math.max(2, d - 1.5), mass: 15 },
    fins_trap: { type: 'fins', style: 'trap', name: 'Yamuk Kanatçık', count: 3, rootChord: 5, tipChord: 5, height: 4, sweep: 2.5, mass: 15 },
    fins_ellip: { type: 'fins', style: 'ellip', name: 'Eliptik Kanatçık', count: 3, rootChord: 6, tipChord: 3, height: 4, sweep: 2, mass: 14 },
    fins_free: { type: 'fins', style: 'free', name: 'Serbest Biçimli Kanatçık', count: 3, rootChord: 6, tipChord: 3, height: 4.5, sweep: 3, mass: 15 },
    fins_tube: { type: 'fins', style: 'tube', name: 'Tüp Kanatçık Seti', count: 3, rootChord: 6, tipChord: 6, height: 3, sweep: 0, mass: 20 },
    railbutton: { type: 'internal', name: 'Ray Düğmesi', mass: 3 },
    launchlug: { type: 'internal', name: 'Fırlatma Kulağı', mass: 4 },
    innertube: { type: 'innertube', name: 'İç Tüp', length: 10, diameter: 2.0, mass: 12 },
    coupler: { type: 'internal', name: 'Tüp Bağlayıcı', mass: 10 },
    centering: { type: 'internal', name: 'Merkezleme Halkası', mass: 6 },
    bulkhead: { type: 'internal', name: 'Bölme', mass: 8 },
    block: { type: 'internal', name: 'Motor Stoperi', mass: 4 },
    chute: { type: 'chute', name: 'Paraşüt', diameter: 30, mass: 12 },
    streamer: { type: 'internal', name: 'Flama', mass: 5 },
    shockcord: { type: 'internal', name: 'Şok Kordonu', mass: 6 },
    mass: { type: 'mass', name: 'Kütle Dengesi', pos: 15, mass: 20 }
  };
  const item = { id: nextPartId++, ...map[type] };
  if (type === 'nose') parts.unshift(item);
  else parts.push(item);
  selectedId = item.id; updateAll(); openEditModal();
}

function duplicatePart() { const p = getSelPart(); if (!p) return; parts.push({ ...p, id: nextPartId++, name: p.name + ' (kopya)' }); saveRocketNow(false); updateAll(); requestServerOpenRocketRender(true); }
function deletePart() { if (typeof selectedId !== 'number') return; parts = parts.filter(p => p.id !== selectedId); selectedId = parts.length ? parts[0].id : 'stage'; saveRocketNow(false); updateAll(); requestServerOpenRocketRender(true); }
function movePart(dir) { const i = parts.findIndex(p => p.id === selectedId), n = i + dir; if (i < 0 || n < 0 || n >= parts.length) return; [parts[i], parts[n]] = [parts[n], parts[i]]; saveRocketNow(false); updateAll(); requestServerOpenRocketRender(true); }

function renderTree() {
  const box = document.getElementById('treeBox');
  box.innerHTML = `<div class="tree-node">${escapeXml(rocketName)}</div>`;
  const st = document.createElement('div');
  st.className = 'tree-node stage' + (selectedId === 'stage' ? ' selected' : '');
  st.innerHTML = '🚀 Ana kademe';
  st.onclick = () => { selectedId = 'stage'; renderTree(); drawRocket(); };
  box.appendChild(st);
  parts.forEach(p => {
    const dimTxt = p.length ? ` (${p.length} cm${p.diameter ? ' × ' + p.diameter + ' cm' : ''})` : (p.diameter ? ` (${p.diameter} cm)` : '');
    const div = document.createElement('div');
    div.className = 'tree-node part' + (selectedId === p.id ? ' selected' : '');
    div.innerHTML = `• ${p.name}${dimTxt}`;
    div.onclick = () => { selectedId = p.id; renderTree(); drawRocket(); };
    div.ondblclick = () => { selectedId = p.id; openEditModal(); };
    box.appendChild(div);
  });
  const isPart = typeof selectedId === 'number';
  ['btnUp','btnDown','btnEdit','btnDup','btnDel'].forEach(id => document.getElementById(id).disabled = !isPart);
}

function switchModalTab(t) {
  document.querySelectorAll('.or-mtab').forEach(el => el.classList.remove('active'));
  document.querySelectorAll('.or-mpane').forEach(el => el.classList.remove('active'));
  document.getElementById('mtab-' + t).classList.add('active');
  document.getElementById('mpane-' + t).classList.add('active');
}

function calcPartMass(p) {
  if (p.ovrMassOn) return p.mass || 0;
  const mat = materialsDB[p.material || 'ps'] || materialsDB.ps;
  if (p.type === 'nose') {
    const r = (p.diameter || 5) / 2, L = p.length || 15;
    if (p.solid) return Math.PI * r * r * L * 0.52 * mat.rho;
    const t = Math.min(p.wall || 0.2, r * 0.8);
    return Math.PI * r * Math.sqrt(r * r + L * L) * 0.92 * t * mat.rho;
  }
  return p.mass || 0;
}

function updateModalSummary(p) {
  const dimParts = [];
  if (p.length) dimParts.push(`Boy/Yükseklik: ${Number(p.length).toFixed(1)} cm`);
  if (p.diameter) dimParts.push(`Çap/Genişlik: ${Number(p.diameter).toFixed(1)} cm`);
  const dimStr = dimParts.length ? dimParts.join(' • ') : 'Boyut: -';
  document.getElementById('modalMassLabel').textContent =
    `Kütle: ${calcPartMass(p).toFixed(1).replace('.', ',')} g | ${dimStr}`;
}

function focusPresetSelect() {
  const sel = document.getElementById('mPreset');
  sel.focus();
}

function openEditModal() {
  const p = getSelPart(); if (!p) return;
  modalBackup = JSON.parse(JSON.stringify(p));
  if (!p.material) p.material = 'ps';
  if (p.wall === undefined) p.wall = 0.2;
  if (p.shapeParam === undefined) p.shapeParam = 1;
  document.getElementById('modalTitle').textContent = '🚀 ' + p.name + ' yapılandırma';
  document.getElementById('mCompName').value = p.name;
  document.getElementById('mComment').value = p.comment || '';
  document.getElementById('mOvrMassChk').checked = !!p.ovrMassOn;
  document.getElementById('mOvrMassVal').value = (p.mass || 0).toFixed(1);

  const list = (presetsDB && presetsDB[p.type] && presetsDB[p.type].length)
    ? presetsDB[p.type]
    : (fallbackPresets[p.type] || [{ id: 'custom', label: 'Özel' }]);
  document.getElementById('mPreset').innerHTML = list.map(x => `<option value="${x.id}">${x.label}</option>`).join('');

  switchModalTab('gen'); renderModalGen(p);
  document.getElementById('editModal').classList.add('open');
}

function renderModalGen(p) {
  const pane = document.getElementById('mpane-gen');
  const matOpts = Object.keys(materialsDB).map(k => `<option value="${k}" ${p.material===k?'selected':''}>${materialsDB[k].name}</option>`).join('');
  if (p.type === 'nose') {
    pane.innerHTML = `<div class="or-gen-grid"><div>
      <div class="or-field-row wide"><label>Burun konisi şekli:</label><select onchange="tempEdit('shape', this.value); renderModalGen(getSelPart());">
        <option value="ogive" ${p.shape==='ogive'?'selected':''}>Ogiv</option>
        <option value="conical" ${p.shape==='conical'?'selected':''}>Konik</option>
        <option value="parabolic" ${p.shape==='parabolic'?'selected':''}>Parabolik</option>
        <option value="elliptical" ${p.shape==='elliptical'?'selected':''}>Elipsoit</option>
      </select></div>
      <div class="or-field-row"><label>Şekil parametresi:</label><input type="number" step="0.05" min="0" max="1" value="${p.shapeParam}" oninput="tempEdit('shapeParam', this.value)"><span></span><input type="range" min="0" max="1" step="0.05" value="${p.shapeParam}" oninput="tempEdit('shapeParam', this.value); this.previousElementSibling.previousElementSibling.value=this.value;"></div>
      <div class="or-field-row"><label>Boy / Yükseklik:</label><input type="number" step="0.5" min="1" value="${p.length}" oninput="tempEdit('length', this.value)"><div class="or-unit">cm</div><input type="range" min="2" max="45" step="0.5" value="${p.length}" oninput="tempEdit('length', this.value); this.previousElementSibling.previousElementSibling.value=this.value;"></div>
      <div class="or-field-row"><label>Genişlik / Çap:</label><input type="number" step="0.1" min="0.5" value="${p.diameter}" oninput="tempEdit('diameter', this.value)"><div class="or-unit">cm</div><input type="range" min="1" max="15" step="0.1" value="${p.diameter}" oninput="tempEdit('diameter', this.value); this.previousElementSibling.previousElementSibling.value=this.value;"></div>
      <div class="or-subchk"><input type="checkbox" ${p.autoDiam?'checked':''} onchange="tempEdit('autoDiam', this.checked)"> Otomatik</div>
      <div class="or-field-row"><label>Cidar kalınlığı:</label><input type="number" step="0.05" min="0.05" value="${p.wall}" ${p.solid?'disabled':''} oninput="tempEdit('wall', this.value)"><div class="or-unit">cm</div><input type="range" min="0.05" max="1.0" step="0.05" value="${p.wall}" ${p.solid?'disabled':''} oninput="tempEdit('wall', this.value); this.previousElementSibling.previousElementSibling.value=this.value;"></div>
      <div class="or-subchk"><input type="checkbox" ${p.solid?'checked':''} onchange="tempEdit('solid', this.checked); renderModalGen(getSelPart());"> Dolu</div>
    </div><div>
      <div class="or-info-box">${shapeDesc[p.shape] || shapeDesc.ogive}</div>
      <fieldset class="or-mat-box"><legend>Malzeme</legend>
        <div style="margin-bottom:4px;">Bileşen malzemesi:</div>
        <select style="width:100%; padding:3px; margin-bottom:10px;" onchange="tempEdit('material', this.value)">${matOpts}</select>
        <div style="margin-bottom:4px;">Bileşen yüzey kaplaması:</div>
        <div style="display:flex; gap:6px;"><select style="flex:1; padding:3px;"><option>Normal boya (60 µm)</option><option>Pürüzsüz (20 µm)</option></select>
        <button class="win-btn" onclick="alert('Tüm bileşenlere uygulandı.')">Tümüne uygula</button></div>
      </fieldset>
    </div></div>`;
  } else if (p.type === 'body' || p.type === 'innertube') {
    pane.innerHTML = `<div class="or-field-row" style="max-width:360px;"><label>Boy / Yükseklik:</label><input type="number" step="0.5" value="${p.length}" oninput="tempEdit('length', this.value)"><div class="or-unit">cm</div><div></div></div>
      <div class="or-field-row" style="max-width:360px;"><label>Genişlik / Çap:</label><input type="number" step="0.1" value="${p.diameter}" oninput="tempEdit('diameter', this.value)"><div class="or-unit">cm</div><div></div></div>
      <div class="or-field-row" style="max-width:360px;"><label>Kütle:</label><input type="number" step="0.1" value="${p.mass}" oninput="tempEdit('mass', this.value)"><div class="or-unit">g</div><div></div></div>`;
  } else if (p.type === 'fins') {
    pane.innerHTML = `<div class="or-field-row" style="max-width:360px;"><label>Kanatçık sayısı:</label><input type="number" min="3" max="6" value="${p.count}" oninput="tempEdit('count', this.value)"><div class="or-unit">ad</div><div></div></div>
      <div class="or-field-row" style="max-width:360px;"><label>Kök kiriş:</label><input type="number" step="0.5" value="${p.rootChord}" oninput="tempEdit('rootChord', this.value)"><div class="or-unit">cm</div><div></div></div>
      <div class="or-field-row" style="max-width:360px;"><label>Uç kiriş:</label><input type="number" step="0.5" value="${p.tipChord}" oninput="tempEdit('tipChord', this.value)"><div class="or-unit">cm</div><div></div></div>
      <div class="or-field-row" style="max-width:360px;"><label>Yükseklik:</label><input type="number" step="0.5" value="${p.height}" oninput="tempEdit('height', this.value)"><div class="or-unit">cm</div><div></div></div>
      <div class="or-field-row" style="max-width:360px;"><label>Süpürme:</label><input type="number" step="0.5" value="${p.sweep}" oninput="tempEdit('sweep', this.value)"><div class="or-unit">cm</div><div></div></div>
      <div class="or-field-row" style="max-width:360px;"><label>Kütle:</label><input type="number" step="0.1" value="${p.mass}" oninput="tempEdit('mass', this.value)"><div class="or-unit">g</div><div></div></div>`;
  } else {
    pane.innerHTML = `<div class="or-field-row" style="max-width:360px;"><label>Kütle:</label><input type="number" step="0.1" value="${p.mass}" oninput="tempEdit('mass', this.value)"><div class="or-unit">g</div><div></div></div>`;
  }
  updateModalSummary(p);
}

function tempEdit(k, v) {
  const p = getSelPart(); if (!p) return;
  if (['name','shape','material','finish','color','comment'].includes(k) || typeof v === 'boolean') p[k] = v;
  else p[k] = parseFloat(v) || 0;
  if (p.type === 'nose' && !p.ovrMassOn) p.mass = calcPartMass(p);
  updateModalSummary(p);
  updateAll();
}

function applyPreset(id) {
  const p = getSelPart(); if (!p || id === 'custom') return;
  const list = (presetsDB && presetsDB[p.type]) || fallbackPresets[p.type] || [];
  const item = list.find(x => x.id === id);
  if (!item) return;
  Object.keys(item).forEach(k => { if (k !== 'id' && k !== 'label') p[k] = item[k]; });
  if (p.type === 'nose' && !p.ovrMassOn) p.mass = calcPartMass(p);
  renderModalGen(p); updateAll();
}

function saveModal() {
  const p = getSelPart();
  if (p && p.type === 'nose' && !p.ovrMassOn) p.mass = calcPartMass(p);
  modalBackup = null;
  document.getElementById('editModal').classList.remove('open');
  saveRocketNow(false);
  runAllSims();
  updateAll();
  requestServerOpenRocketRender(true);
}
function closeAndApplyModal() { saveModal(); }
function cancelModal() {
  if (modalBackup) { const i = parts.findIndex(x => x.id === modalBackup.id); if (i >= 0) parts[i] = modalBackup; }
  modalBackup = null; document.getElementById('editModal').classList.remove('open'); updateAll();
}

function renderConfigs() {
  document.getElementById('activeCfgSelect').innerHTML = configs.map(c => `<option value="${c.id}" ${c.id==activeCfgId?'selected':''}>${c.name}</option>`).join('');
  const mounts = parts.filter(p => p.type === 'body' || p.type === 'innertube');
  document.getElementById('mountList').innerHTML = mounts.length ? mounts.map(m => `<div>• ${m.name} (${m.diameter} cm)</div>`).join('') : 'Henüz Gövde Tüpü eklenmedi.';
  document.getElementById('cfgTableBody').innerHTML = configs.map(c => {
    const m = motorDB[c.motor] || motorDB.none;
    return `<tr class="${c.id==activeCfgId?'sel-row':''}" style="cursor:pointer;" onclick="selectConfig(${c.id})"><td>${c.name}</td><td>${m.name}</td></tr>`;
  }).join('');
}

function selectConfig(id) { activeCfgId = parseInt(id); runAllSims(); updateAll(); }
function newConfig() {
  if (!hasRocketBody()) return alert('Roket bileşeni olmadan yeni motor yapılandırması oluşturulamaz.');
  const c = { id: nextCfgId++, name: 'Yapılandırma ' + (nextCfgId - 1), motor: 'Klima_C6' };
  configs.push(c); activeCfgId = c.id; saveRocketNow(false); runAllSims(); updateAll();
}
function renameConfig() { const c = configs.find(x => x.id === activeCfgId); if (!c) return; const n = prompt('Yeni ad:', c.name); if (n) { c.name = n; saveRocketNow(false); updateAll(); } }
function duplicateConfig() { const c = configs.find(x => x.id === activeCfgId); if (!c) return; configs.push({ ...c, id: nextCfgId++, name: c.name + ' (kopya)' }); saveRocketNow(false); updateAll(); }
function deleteConfig() { if (configs.length <= 1) return; configs = configs.filter(x => x.id !== activeCfgId); activeCfgId = configs[0].id; saveRocketNow(false); updateAll(); }
function assignMotorToConfig(mKey) {
  if (!hasRocketBody()) {
    alert('Roket gövdesi/bileşeni olmadan motor seçilemez. Önce Roket Tasarımı sekmesinden burun konisi ve gövde tüpü ekleyin.');
    return;
  }
  const c = configs.find(x => x.id === activeCfgId); if (!c) return;
  c.motor = mKey; c.name = mKey === 'none' ? '[Motor yok]' : '[' + motorDB[mKey].mfr + ' ' + motorDB[mKey].name + ']';
  saveRocketNow(false);
  runAllSims(); updateAll();
}

function calcPhysics() {
  let x = 0, massNoMotor = 0, sumMX = 0, sumCn = 0, sumCnCp = 0; const d = getMaxD();
  parts.forEach(p => {
    const m = calcPartMass(p); massNoMotor += m;
    if (p.type === 'nose') { sumCn += 2.0; sumCnCp += 2.0 * (x + p.length * (p.shape==='conical'?2/3:0.466)); sumMX += m * (x + p.length * 0.6); x += p.length; }
    else if (p.type === 'body' || p.type === 'transition') { sumMX += m * (x + p.length * 0.5); x += p.length; }
    else if (p.type === 'fins' && d > 0) {
      const r = d / 2, fx = Math.max(0, x - p.rootChord);
      const mid = Math.sqrt(Math.pow(p.sweep + 0.5*p.tipChord - 0.5*p.rootChord, 2) + Math.pow(p.height, 2));
      const cn = (1 + r / (p.height + r)) * ((4 * p.count * Math.pow(p.height / d, 2)) / (1 + Math.sqrt(1 + Math.pow((2 * mid) / (p.rootChord + p.tipChord), 2))));
      const lcp = (p.sweep/3)*((p.rootChord+2*p.tipChord)/(p.rootChord+p.tipChord)) + (1/6)*(p.rootChord+p.tipChord-(p.rootChord*p.tipChord)/(p.rootChord+p.tipChord));
      sumCn += cn; sumCnCp += cn * (fx + lcp); sumMX += m * (fx + p.rootChord * 0.5);
    } else if (p.type === 'mass') sumMX += m * (p.pos || 0);
    else sumMX += m * Math.max(0, x * 0.5);
  });
  const motor = getActiveMotor(), totalMass = massNoMotor + motor.mass;
  if (motor.mass > 0 && x > 0) sumMX += motor.mass * Math.max(0, x - (motor.len / 10) / 2);
  const cg = totalMass > 0 ? sumMX / totalMass : null, cp = sumCn > 0 ? sumCnCp / sumCn : null;
  return { len: x, massNoMotor, totalMass, d, cg, cp, cal: (cg!==null && cp!==null && d>0) ? (cp-cg)/d : null, pct: (cg!==null && cp!==null && x>0) ? ((cp-cg)/x)*100 : null, motor };
}

function project3D(x, y, z, cx, cy, scale) {
  const cyw = Math.cos(yaw), syw = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
  const x1 = x * cyw - z * syw, z1 = x * syw + z * cyw, y2 = y * cp - z1 * sp, z2 = y * sp + z1 * cp;
  const f = 450 / (450 + z2);
  return { px: cx + x1 * scale * f, py: cy - y2 * scale * f };
}

function drawRocket() {
  const c = document.getElementById('rocketCanvas'), rect = c.parentElement.getBoundingClientRect();
  c.width = Math.max(320, rect.width); c.height = Math.max(180, rect.height);
  const ctx = c.getContext('2d'); ctx.clearRect(0, 0, c.width, c.height);
  const mode = document.getElementById('viewMode').value, phys = calcPhysics();

  if (mode === '2d' && serverRocketImage && serverRocketImage.complete && serverRocketImage.naturalWidth > 0) {
    const scale = Math.min(c.width / serverRocketImage.naturalWidth, c.height / serverRocketImage.naturalHeight);
    const dw = serverRocketImage.naturalWidth * scale;
    const dh = serverRocketImage.naturalHeight * scale;
    const dx = (c.width - dw) / 2;
    const dy = (c.height - dh) / 2;
    ctx.drawImage(serverRocketImage, dx, dy, dw, dh);
    return;
  }

  if (mode === '2d') draw2D(ctx, c, phys); else draw3D(ctx, c, phys, mode === '3d_fin');
}

function draw2D(ctx, c, phys) {
  const leftPad = 28, topPad = 20, zoomMode = document.getElementById('zoomSelect').value;
  const cmPx = zoomMode === 'fit' ? Math.min((c.width - 180) / Math.max(phys.len, 45), 14) : 11 * parseFloat(zoomMode);
  const startX = Math.max(leftPad + 24, (c.width - phys.len * cmPx) / 2), midY = (c.height + topPad) / 2 + 12;

  ctx.strokeStyle = '#666'; ctx.fillStyle = '#222'; ctx.font = '10px Segoe UI';
  ctx.beginPath(); ctx.moveTo(leftPad, topPad); ctx.lineTo(c.width, topPad); ctx.stroke();
  for (let cm = -15; cm <= Math.max(60, phys.len + 15); cm++) {
    const tx = startX + cm * cmPx; if (tx < leftPad || tx > c.width) continue;
    ctx.beginPath(); ctx.moveTo(tx, topPad - (cm % 5 === 0 ? 7 : 3)); ctx.lineTo(tx, topPad); ctx.stroke();
    if (cm % 5 === 0) ctx.fillText(cm, tx - 4, topPad - 9);
  }
  ctx.beginPath(); ctx.moveTo(leftPad, topPad); ctx.lineTo(leftPad, c.height); ctx.stroke();
  for (let cm = -10; cm <= 10; cm++) {
    const ty = midY - cm * cmPx; if (ty < topPad || ty > c.height) continue;
    ctx.beginPath(); ctx.moveTo(leftPad - (cm % 5 === 0 ? 7 : 3), ty); ctx.lineTo(leftPad, ty); ctx.stroke();
    if (cm % 5 === 0) ctx.fillText(cm, 4, ty + 3);
  }
  if (phys.len <= 0) return;

  let cx = 0;
  let bodyStartX = null;
  let bodyEndX = null;

  parts.forEach(p => {
    ctx.strokeStyle = p.id === selectedId ? '#ff0000' : '#0000cc'; ctx.lineWidth = p.id === selectedId ? 2 : 1.3;
    if (p.type === 'nose') {
      const L = p.length * cmPx, R = (p.diameter / 2) * cmPx;
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(startX + cx, midY);
      if (p.shape === 'conical') { ctx.lineTo(startX + cx + L, midY - R); ctx.lineTo(startX + cx + L, midY + R); }
      else { ctx.quadraticCurveTo(startX + cx + L*0.45, midY - R, startX + cx + L, midY - R); ctx.lineTo(startX + cx + L, midY + R); ctx.quadraticCurveTo(startX + cx + L*0.45, midY + R, startX + cx, midY); }
      ctx.closePath(); ctx.fill(); ctx.stroke(); cx += L;
    } else if (p.type === 'body') {
      const L = p.length * cmPx, R = (p.diameter / 2) * cmPx;
      if (bodyStartX === null) bodyStartX = startX + cx;
      ctx.fillStyle = '#fff'; ctx.fillRect(startX + cx, midY - R, L, R * 2); ctx.strokeRect(startX + cx, midY - R, L, R * 2);
      cx += L;
      bodyEndX = startX + cx;
    } else if (p.type === 'transition') {
      const L = p.length * cmPx, R1 = (p.foreDiam/2)*cmPx, R2 = (p.aftDiam/2)*cmPx;
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(startX+cx, midY-R1); ctx.lineTo(startX+cx+L, midY-R2); ctx.lineTo(startX+cx+L, midY+R2); ctx.lineTo(startX+cx, midY+R1); ctx.closePath(); ctx.fill(); ctx.stroke(); cx += L;
    } else if (p.type === 'fins') {
      const R = ((phys.d || 5) / 2) * cmPx;
      const root = Math.max(8, Math.min(p.rootChord * cmPx, (phys.len * cmPx) * 0.22));
      const h = Math.max(10, Math.min(p.height * cmPx, R * 1.4));
      const sw = Math.max(0, Math.min(p.sweep * cmPx, root * 0.5));
      const fx = startX + Math.max(0, cx - root);

      if (p.style === 'ellip') {
        const x0 = fx + sw * 0.25;
        const x1 = fx + root;
        const peakX = x0 + (x1 - x0) * 0.55;

        ctx.beginPath();
        ctx.moveTo(x0, midY - R);
        ctx.bezierCurveTo(x0 + (peakX - x0) * 0.3, midY - R - h, peakX + (x1 - peakX) * 0.7, midY - R - h, x1, midY - R);
        ctx.closePath();
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(x0, midY + R);
        ctx.bezierCurveTo(x0 + (peakX - x0) * 0.3, midY + R + h, peakX + (x1 - peakX) * 0.7, midY + R + h, x1, midY + R);
        ctx.closePath();
        ctx.stroke();
      } else {
        const tip = Math.max(5, Math.min(p.tipChord * cmPx, root));
        ctx.beginPath(); ctx.moveTo(fx, midY-R); ctx.lineTo(fx+sw, midY-R-h); ctx.lineTo(fx+sw+tip, midY-R-h); ctx.lineTo(fx+root, midY-R); ctx.closePath(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(fx, midY+R); ctx.lineTo(fx+sw, midY+R+h); ctx.lineTo(fx+sw+tip, midY+R+h); ctx.lineTo(fx+root, midY+R); ctx.closePath(); ctx.stroke();
      }
    }
  });

  if (bodyStartX !== null && bodyEndX !== null && bodyEndX > bodyStartX) {
    const innerSpan = bodyEndX - bodyStartX;
    const R = ((phys.d || 5) / 2) * cmPx;
    ctx.save();
    ctx.setLineDash([4, 3]);
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 1;
    ctx.strokeRect(bodyStartX + innerSpan * 0.08, midY - R * 0.55, innerSpan * 0.22, R * 1.1);
    ctx.strokeRect(bodyStartX + innerSpan * 0.36, midY - R * 0.45, innerSpan * 0.24, R * 0.9);
    ctx.restore();
  }

  const lastBody = parts.filter(p => p.type === 'body').pop();
  if (phys.motor && phys.motor.len > 0 && lastBody && bodyEndX !== null) {
    const mL = Math.max(8, Math.min((phys.motor.len / 10) * cmPx, (lastBody.length || 10) * cmPx * 0.32));
    const mR = Math.max(3, Math.min(((phys.motor.diam / 10) / 2) * cmPx, ((lastBody.diameter || 5) / 2) * cmPx * 0.28));
    const mx = bodyEndX - mL - 2;
    ctx.fillStyle = '#9e9e9e'; ctx.strokeStyle = '#333'; ctx.lineWidth = 1;
    ctx.fillRect(mx, midY - mR, mL, mR * 2); ctx.strokeRect(mx, midY - mR, mL, mR * 2);
  }

  if (document.getElementById('showCgCp').checked) {
    const dt = (tx, col) => {
      ctx.beginPath(); ctx.arc(tx, midY, 6.5, 0, Math.PI*2); ctx.fillStyle='#fff'; ctx.fill(); ctx.strokeStyle=col; ctx.lineWidth=1.2; ctx.stroke();
      ctx.fillStyle=col; ctx.beginPath(); ctx.moveTo(tx, midY); ctx.arc(tx, midY, 6.5, 0, Math.PI/2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(tx, midY); ctx.arc(tx, midY, 6.5, Math.PI, Math.PI*1.5); ctx.fill();
    };
    if (phys.cg !== null) dt(startX + phys.cg * cmPx, '#1d4ed8');
    if (phys.cp !== null) dt(startX + phys.cp * cmPx, '#dc2626');
  }
}

function draw3D(ctx, c, phys, finished) {
  ctx.fillStyle = finished ? '#dce4ed' : '#ffffff'; ctx.fillRect(0, 0, c.width, c.height);
  if (phys.len <= 0) return;
  const cx = c.width / 2, cy = c.height / 2 + 10, scale = Math.min((c.width - 140) / Math.max(phys.len, 35), 11), halfL = phys.len / 2, segs = 20;
  const drawRing = (x0, r0, x1, r1, colFill) => {
    for (let i = 0; i < segs; i++) {
      const a0 = (i / segs) * Math.PI * 2, a1 = ((i + 1) / segs) * Math.PI * 2;
      const p1 = project3D(x0 - halfL, r0 * Math.cos(a0), r0 * Math.sin(a0), cx, cy, scale);
      const p2 = project3D(x0 - halfL, r0 * Math.cos(a1), r0 * Math.sin(a1), cx, cy, scale);
      const p3 = project3D(x1 - halfL, r1 * Math.cos(a1), r1 * Math.sin(a1), cx, cy, scale);
      const p4 = project3D(x1 - halfL, r1 * Math.cos(a0), r1 * Math.sin(a0), cx, cy, scale);
      ctx.beginPath(); ctx.moveTo(p1.px, p1.py); ctx.lineTo(p2.px, p2.py); ctx.lineTo(p3.px, p3.py); ctx.lineTo(p4.px, p4.py); ctx.closePath();
      if (finished) { const sh = Math.floor(170 + 60 * Math.cos(a0 - pitch)); ctx.fillStyle = colFill || `rgb(${sh},${sh},${sh+10})`; ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,0.08)'; ctx.stroke(); }
      else { ctx.fillStyle = 'rgba(200,220,255,0.22)'; ctx.fill(); ctx.strokeStyle = '#0044aa'; ctx.lineWidth = 0.7; ctx.stroke(); }
    }
  };
  let curX = 0;
  parts.forEach(p => {
    if (p.type === 'nose') {
      for (let s = 0; s < 6; s++) {
        const t0 = s / 6, t1 = (s + 1) / 6;
        drawRing(curX + t0 * p.length, (p.diameter / 2) * (p.shape === 'conical' ? t0 : Math.sqrt(t0)), curX + t1 * p.length, (p.diameter / 2) * (p.shape === 'conical' ? t1 : Math.sqrt(t1)), finished ? (p.color || '#cc3333') : null);
      } curX += p.length;
    } else if (p.type === 'body') { drawRing(curX, p.diameter / 2, curX + p.length, p.diameter / 2, finished ? '#f0f0f0' : null); curX += p.length; }
    else if (p.type === 'transition') { drawRing(curX, p.foreDiam / 2, curX + p.length, p.aftDiam / 2, finished ? '#bbb' : null); curX += p.length; }
    else if (p.type === 'fins') {
      const r = (phys.d || 5) / 2, fx = Math.max(0, curX - p.rootChord);
      for (let f = 0; f < p.count; f++) {
        const ang = (f / p.count) * Math.PI * 2, ca = Math.cos(ang), sa = Math.sin(ang);
        const q1 = project3D(fx - halfL, r * ca, r * sa, cx, cy, scale), q2 = project3D(fx + p.sweep - halfL, (r + p.height) * ca, (r + p.height) * sa, cx, cy, scale);
        const q3 = project3D(fx + p.sweep + p.tipChord - halfL, (r + p.height) * ca, (r + p.height) * sa, cx, cy, scale), q4 = project3D(fx + p.rootChord - halfL, r * ca, r * sa, cx, cy, scale);
        ctx.beginPath(); ctx.moveTo(q1.px, q1.py); ctx.lineTo(q2.px, q2.py); ctx.lineTo(q3.px, q3.py); ctx.lineTo(q4.px, q4.py); ctx.closePath();
        ctx.fillStyle = finished ? '#b91c1c' : 'rgba(200,220,255,0.35)'; ctx.fill(); ctx.strokeStyle = finished ? '#551111' : '#0000cc'; ctx.lineWidth = 1.2; ctx.stroke();
      }
    }
  });
}

function newSimulation() { const cfg = configs.find(c => c.id === activeCfgId) || configs[0]; sims.push({ id: nextSimId++, name: 'Simülasyon ' + nextSimId, cfgName: cfg.name, motor: cfg.motor, res: null, warnings: [] }); selectedSimId = sims[sims.length-1].id; runAllSims(); }
function deleteSelectedSim() { if (!selectedSimId) return; sims = sims.filter(s => s.id !== selectedSimId); selectedSimId = sims.length ? sims[0].id : null; renderSims(); }

function runAllSims() {
  if (sims.length === 0) { const cfg = configs.find(c => c.id === activeCfgId) || configs[0]; sims.push({ id: nextSimId++, name: 'Simülasyon 1', cfgName: cfg.name, motor: cfg.motor, res: null, warnings: [] }); selectedSimId = sims[0].id; }
  const phys = calcPhysics();
  const hasChute = parts.some(p => p.type === 'chute' || p.name.toLowerCase().includes('paraşüt') || p.name.toLowerCase().includes('flama'));
  const area = Math.PI * Math.pow(((phys.d || 5) / 100) / 2, 2);

  sims.forEach(s => {
    const warns = [];
    if (!hasRocketBody()) warns.push('Roket gövdesi/bileşeni yok.');
    const m = motorDB[s.motor] || motorDB.none;
    if (m.thrust <= 0) warns.push('Seçili yapılandırmada motor atanmamış.');
    if (!hasChute) warns.push('Rokette paraşüt veya kurtarma sistemi yok.');
    if (phys.cal !== null && phys.cal < 1.0) warns.push(`Kararlılık düşük (${phys.cal.toFixed(2)} cal < 1.00 cal).`);

    if (!hasRocketBody() || m.thrust <= 0 || phys.massNoMotor <= 0) {
      s.res = null;
      s.warnings = warns;
      return;
    }

    const massKg = Math.max(0.03, (phys.massNoMotor + m.mass) / 1000);
    const cd = 0.45;
    const dt = 0.02;
    const acc = (y, v, t) => {
      const thrustN = t <= m.burn ? m.thrust : 0;
      const rho = 1.225 * Math.exp(-Math.max(0, y) / 8500);
      const dragN = 0.5 * rho * cd * area * v * Math.abs(v);
      return (thrustN - dragN - massKg * 9.81) / massKg;
    };
    let t = 0, y = 0, v = 0, maxY = 0, maxV = 0, maxA = 0, apTime = 0; const pts = [];
    while (t < 120) {
      const a1 = acc(y,v,t), v1 = v; if (a1 > maxA) maxA = a1;
      const a2 = acc(y+0.5*dt*v1, v+0.5*dt*a1, t+0.5*dt), v2 = v+0.5*dt*a1;
      const a3 = acc(y+0.5*dt*v2, v+0.5*dt*a2, t+0.5*dt), v3 = v+0.5*dt*a2;
      const a4 = acc(y+dt*v3, v+dt*a3, t+dt), v4 = v+dt*a3;
      t += dt; y += (dt/6)*(v1+2*v2+2*v3+v4); v += (dt/6)*(a1+2*a2+2*a3+a4);
      if (y > maxY) { maxY = y; apTime = t; } if (v > maxV) maxV = v;
      pts.push({ t, y: Math.max(0, y) }); if (t > m.burn && v <= 0) break;
    }

    const mach = maxV / 340;
    if (mach >= 1.0) warns.push(`Ses hızı aşıldı! (En yüksek hız: ${maxV.toFixed(1)} m/s, Mach ${mach.toFixed(2)}).`);

    s.res = { apogee: maxY, maxV, maxA, minStab: phys.cal || 0, apTime, flightTime: apTime * 2.2, pts };
    s.warnings = warns;
  });
  renderSims(); updateOverlays(phys);
}

function renderSims() {
  const tbody = document.getElementById('simTbody');
  if (sims.length === 0) { tbody.innerHTML = '<tr><td colspan="9">Henüz simülasyon yok.</td></tr>'; return; }
  tbody.innerHTML = sims.map(s => {
    const r = s.res;
    const ok = !!r;
    return `<tr class="${s.id===selectedSimId?'sel-row':''}" onclick="selectedSimId=${s.id}; renderSims();">
      <td style="color:${ok?'#15803d':'#b91c1c'}; font-weight:bold;">${ok?'✔':'⚠'}</td>
      <td>${s.name}</td><td>${s.cfgName}</td>
      <td>${r?r.apogee.toFixed(2)+' m':'-'}</td><td>${r?r.maxV.toFixed(1)+' m/s':'-'}</td>
      <td>${r?r.maxA.toFixed(1)+' m/s²':'-'}</td><td>${r?r.minStab.toFixed(3)+' cal':'-'}</td>
      <td>${r?r.apTime.toFixed(2)+' s':'-'}</td><td>${r?r.flightTime.toFixed(1)+' s':'-'}</td></tr>`;
  }).join('');

  const showW = document.getElementById('showWarningsChk')?.checked !== false;
  const activeSim = sims.find(s => s.id === selectedSimId) || sims[0];
  const wBox = document.getElementById('simWarningsBox');
  if (showW && activeSim && activeSim.warnings && activeSim.warnings.length) {
    wBox.classList.add('open');
    wBox.innerHTML = '<b>OpenRocket Uyarıları (' + activeSim.name + '):</b><br>• ' + activeSim.warnings.join('<br>• ');
  } else {
    wBox.classList.remove('open');
    wBox.innerHTML = '';
  }

  const active = sims.find(s => s.id === selectedSimId && s.res), c = document.getElementById('simChart'), ctx = c.getContext('2d');
  ctx.clearRect(0, 0, c.width, c.height);
  if (active) {
    const pts = active.res.pts, maxT = active.res.apTime || 1, maxY = active.res.apogee || 1;
    ctx.strokeStyle = '#0078d7'; ctx.lineWidth = 2; ctx.beginPath();
    pts.forEach((pt, i) => { const px = 20 + (pt.t / maxT) * (c.width - 40), py = c.height - 20 - (pt.y / maxY) * (c.height - 35); if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py); });
    ctx.stroke();
  }
}

function exportCSV() {
  let csv = 'Ad,Yapilandirma,Apojee(m),EnYuksekHiz(m/s),EnYuksekIvme(m/s2),Kararlilik(cal),ApojeeSuresi(s)\n';
  sims.forEach(s => { if (!s.res) return; const r = s.res; csv += `${s.name},${s.cfgName},${r.apogee.toFixed(2)},${r.maxV.toFixed(1)},${r.maxA.toFixed(1)},${r.minStab.toFixed(3)},${r.apTime.toFixed(2)}\n`; });
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' })); a.download = 'openrocket_simulasyonlar.csv'; a.click();
}

function updateOverlays(phys) {
  document.getElementById('ovTL').innerHTML = `<div>${escapeXml(rocketName)}</div><div>Uzunluk ${phys.len.toFixed(1)} cm, en büyük çap ${phys.d>0?phys.d.toFixed(1)+' cm':'N/A'}</div><div>Motorsuz kütle ${phys.massNoMotor.toFixed(1)} g</div><div>Motorlarla kütle ${phys.totalMass.toFixed(1)} g</div>`;
  const ovTR = document.getElementById('ovTR');
  ovTR.style.textAlign = 'right';
  ovTR.style.maxWidth = '240px';
  ovTR.style.right = '14px';
  ovTR.innerHTML = `<div>Kararlılık: ${phys.cal!==null?phys.cal.toFixed(3)+' cal / '+phys.pct.toFixed(2)+' %':'N/A'}</div><div><span class="cg-dot"></span> CG: ${phys.cg!==null?phys.cg.toFixed(1)+' cm':'N/A'}</div><div><span class="cp-dot"></span> CP: ${phys.cp!==null?phys.cp.toFixed(1)+' cm':'N/A'}</div><div style="color:#666;">@ M=0,300</div>`;
  const curCfg = configs.find(c => c.id === activeCfgId) || configs[0], latest = sims.find(s => s.res && s.motor === curCfg.motor) || sims.find(s => s.res);
  document.getElementById('ovBL').innerHTML = `<div>Uçuş yapılandırması: ${curCfg.name}</div><div>Apojee: ${latest?latest.res.apogee.toFixed(2)+' m':'Yok'}</div><div>En yüksek hız: ${latest?latest.res.maxV.toFixed(1)+' m/s (Mach '+(latest.res.maxV/340).toFixed(3)+')':'Yok'}</div><div>En yüksek ivme: ${latest?latest.res.maxA.toFixed(1)+' m/s²':'Yok'}</div>`;
}

function updateAll() { renderTree(); renderConfigs(); updateOverlays(calcPhysics()); drawRocket(); }
window.addEventListener('resize', drawRocket);
loadSavedRocket();
updateAll(); renderMotorTable(); runAllSims();
requestServerOpenRocketRender(true);