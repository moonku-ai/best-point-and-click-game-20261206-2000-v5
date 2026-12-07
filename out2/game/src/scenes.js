// The six scenes and their hotspots. A hotspot is a clickable rectangle with a kind
// (what the cursor says), a label, an action key the world dispatches, and an optional
// `show` predicate that hides it until the story makes it relevant. Positions are in the
// 1280x720 logical field; the ground line is y = 620.
export const SCENES = {
  peron: {
    name: 'Peron Stasiun',
    focal: { x: 640, y: 210, label: 'Matahari senja di ujung rel' },
    hotspots: [
      { id: 'wiryo', x: 830, y: 400, w: 110, h: 200, kind: 'talk', label: 'Pak Wiryo', action: 'talk-wiryo' },
      { id: 'kirana', x: 1050, y: 470, w: 70, h: 140, kind: 'talk', label: 'Kirana', action: 'talk-kirana' },
      { id: 'bangku', x: 250, y: 480, w: 190, h: 110, kind: 'take', label: 'Bangku Tua', action: 'search-bench' },
      { id: 'papan', x: 560, y: 150, w: 200, h: 110, kind: 'look', label: 'Papan Jadwal', action: 'look-board' },
      { id: 'gerobak', x: 120, y: 430, w: 130, h: 120, kind: 'look', label: 'Gerobak Teh', action: 'look-cart' },
      { id: 'to-tiket', x: 16, y: 300, w: 90, h: 220, kind: 'exit', label: 'Ruang Tiket', action: 'go-tiket' },
      { id: 'to-tunggu', x: 1174, y: 300, w: 90, h: 220, kind: 'exit', label: 'Ruang Tunggu', action: 'go-tunggu' },
      { id: 'to-sinyal', x: 60, y: 560, w: 130, h: 60, kind: 'exit', label: 'Tangga Menara', action: 'go-sinyal' },
      { id: 'to-taman', x: 1120, y: 560, w: 140, h: 60, kind: 'exit', label: 'Jalan ke Taman', action: 'go-taman' },
    ],
  },
  tiket: {
    name: 'Ruang Tiket',
    focal: { x: 640, y: 200, label: 'Jendela loket yang hangat' },
    hotspots: [
      { id: 'laci', x: 180, y: 420, w: 150, h: 110, kind: 'take', label: 'Laci Meja', action: 'take-wick', show: (s) => !s.flags.tookWick },
      { id: 'loket', x: 520, y: 380, w: 240, h: 150, kind: 'take', label: 'Meja Loket', action: 'take-matches', show: (s) => s.flags.wiryoStage >= 1 && !s.flags.tookMatches },
      { id: 'brankas', x: 950, y: 360, w: 150, h: 180, kind: 'use', label: 'Brankas Besi', action: 'open-safe' },
      { id: 'jam', x: 620, y: 120, w: 90, h: 90, kind: 'look', label: 'Jam Dinding', action: 'look-clock' },
      { id: 'peta', x: 820, y: 150, w: 160, h: 110, kind: 'look', label: 'Peta Jalur', action: 'look-map' },
      { id: 'to-peron', x: 16, y: 300, w: 90, h: 220, kind: 'exit', label: 'Kembali ke Peron', action: 'go-peron' },
    ],
  },
  tunggu: {
    name: 'Ruang Tunggu',
    focal: { x: 640, y: 200, label: 'Lampu gantung ruang tunggu' },
    hotspots: [
      { id: 'lestari', x: 830, y: 400, w: 110, h: 200, kind: 'talk', label: 'Bu Lestari', action: 'talk-lestari' },
      { id: 'kompor', x: 180, y: 430, w: 140, h: 120, kind: 'look', label: 'Kompor Teh', action: 'look-stove' },
      { id: 'koran', x: 420, y: 470, w: 130, h: 90, kind: 'take', label: 'Koran Lama', action: 'take-newspaper', show: (s) => !s.flags.tookNewspaper },
      { id: 'radio', x: 1010, y: 420, w: 130, h: 110, kind: 'use', label: 'Radio Tua', action: 'play-radio' },
      { id: 'koper', x: 620, y: 480, w: 120, h: 90, kind: 'look', label: 'Koper Kulit', action: 'look-suitcase' },
      { id: 'bantal', x: 300, y: 500, w: 120, h: 70, kind: 'take', label: 'Bantal Sofa', action: 'take-watch', show: (s) => !s.flags.tookWatch },
      { id: 'to-peron', x: 16, y: 300, w: 90, h: 220, kind: 'exit', label: 'Kembali ke Peron', action: 'go-peron' },
    ],
  },
  gudang: {
    name: 'Gudang Peron',
    focal: { x: 640, y: 220, label: 'Lentera gantung gudang' },
    hotspots: [
      { id: 'pintu', x: 560, y: 330, w: 160, h: 230, kind: 'use', label: 'Pintu Gudang', action: 'open-shed-door' },
      { id: 'kaleng', x: 240, y: 440, w: 120, h: 110, kind: 'take', label: 'Kaleng Minyak', action: 'take-oil', show: (s) => s.flags.shedOpen && !s.flags.tookOil },
      { id: 'lensa', x: 900, y: 420, w: 130, h: 120, kind: 'take', label: 'Lensa Sinyal', action: 'take-lens', show: (s) => s.flags.shedOpen && !s.flags.tookLens },
      { id: 'perkakas', x: 1050, y: 430, w: 130, h: 120, kind: 'look', label: 'Kotak Perkakas', action: 'look-tools' },
      { id: 'tangga', x: 380, y: 380, w: 110, h: 160, kind: 'look', label: 'Tangga Kayu', action: 'look-ladder' },
      { id: 'to-peron', x: 16, y: 300, w: 90, h: 220, kind: 'exit', label: 'Kembali ke Peron', action: 'go-peron' },
    ],
  },
  sinyal: {
    name: 'Menara Sinyal',
    focal: { x: 640, y: 200, label: 'Lampu sinyal di puncak menara' },
    hotspots: [
      { id: 'lampu', x: 580, y: 220, w: 120, h: 180, kind: 'use', label: 'Lampu Sinyal', action: 'use-signal-lamp' },
      { id: 'tuas', x: 900, y: 420, w: 120, h: 120, kind: 'look', label: 'Tuas Sinyal', action: 'look-lever' },
      { id: 'teropong', x: 260, y: 400, w: 130, h: 120, kind: 'look', label: 'Teropong', action: 'look-telescope' },
      { id: 'jendela', x: 1040, y: 180, w: 150, h: 130, kind: 'look', label: 'Jendela Menara', action: 'look-window' },
      { id: 'to-peron', x: 16, y: 300, w: 90, h: 220, kind: 'exit', label: 'Turun ke Peron', action: 'go-peron' },
    ],
  },
  taman: {
    name: 'Taman & Rel',
    focal: { x: 640, y: 210, label: 'Rel membentang ke matahari senja' },
    hotspots: [
      { id: 'kucing', x: 830, y: 500, w: 110, h: 90, kind: 'talk', label: 'Kucing Taman', action: 'talk-cat' },
      { id: 'bangku-taman', x: 250, y: 480, w: 170, h: 100, kind: 'look', label: 'Bangku Taman', action: 'look-garden-bench' },
      { id: 'rel', x: 560, y: 560, w: 220, h: 60, kind: 'look', label: 'Rel Kereta', action: 'look-tracks' },
      { id: 'pohon', x: 150, y: 280, w: 130, h: 260, kind: 'look', label: 'Pohon Trembesi', action: 'look-tree' },
      { id: 'kotakpos', x: 1080, y: 430, w: 110, h: 130, kind: 'read', label: 'Kotak Surat', action: 'read-letter' },
      { id: 'to-peron', x: 16, y: 300, w: 90, h: 220, kind: 'exit', label: 'Kembali ke Peron', action: 'go-peron' },
    ],
  },
};

/** Hotspots visible in a scene right now, in definition order. */
export function visibleHotspots(sceneId, state) {
  const scene = SCENES[sceneId];
  if (!scene) return [];
  return scene.hotspots.filter((h) => !h.show || h.show(state));
}

/** Find a hotspot by id across all scenes (for tests and the shot stager). */
export function findHotspot(id) {
  for (const sceneId of Object.keys(SCENES)) {
    const found = SCENES[sceneId].hotspots.find((h) => h.id === id);
    if (found) return { sceneId, hotspot: found };
  }
  return null;
}
