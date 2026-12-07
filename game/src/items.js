// The items: what they are, how they look in the inventory strip, and the two combine
// recipes. No drawing and no browser here — just data and the inventory operations the
// world logic uses, so the Node tests can import this file directly.
export const ITEMS = {
  brassCoin: { name: 'Koin Kuningan', short: 'Koin', color: '#d9a441', desc: 'Koin kuningan tua bergambar lokomotif.' },
  warmTea: { name: 'Teh Hangat', short: 'Teh', color: '#c96a3b', desc: 'Segelas teh melati yang masih mengepul.' },
  driedFish: { name: 'Ikan Asin Kering', short: 'Ikan Asin', color: '#a67c52', desc: 'Ikan asin kesukaan kucing taman.' },
  rustyKey: { name: 'Kunci Berkarat', short: 'Kunci', color: '#8a7391', desc: 'Kunci gudang yang dijatuhkan kucing.' },
  wick: { name: 'Sumbu Lampu', short: 'Sumbu', color: '#efe0bd', desc: 'Sumbu katun untuk lampu sinyal.' },
  matches: { name: 'Korek Api', short: 'Korek', color: '#c94f3d', desc: 'Korek api kayu, masih penuh.' },
  oilCan: { name: 'Kaleng Minyak', short: 'Minyak', color: '#3f7d7a', desc: 'Kaleng minyak tanah untuk lampu.' },
  signalLens: { name: 'Lensa Sinyal', short: 'Lensa', color: '#7fd4c9', desc: 'Lensa kaca bening penangkap cahaya.' },
  filledLamp: { name: 'Lampu Terisi', short: 'Terisi', color: '#f2b544', desc: 'Lampu minyak yang sudah terisi dan bersumbu.' },
  completeLamp: { name: 'Lampu Sinyal Lengkap', short: 'Lampu', color: '#ffd98a', desc: 'Lampu sinyal lengkap, siap dipasang.' },
  goldenTicket: { name: 'Tiket Emas', short: 'Tiket Emas', color: '#f6b352', desc: 'Tiket emas kereta terakhir, berkilau.' },
  whistle: { name: 'Peluit Peron', short: 'Peluit', color: '#c9c9c9', desc: 'Peluit kuningan Pak Wiryo.' },
  paperCrane: { name: 'Bangau Kertas', short: 'Bangau', color: '#f5e6c8', desc: 'Bangau kertas lipatan Kirana. Koleksi.' },
  pocketWatch: { name: 'Arloji Saku', short: 'Arloji', color: '#d9a441', desc: 'Arloji saku Pak Wiryo yang hilang.' },
  oldTimetable: { name: 'Jadwal Lama', short: 'Jadwal', color: '#efe0bd', desc: 'Jadwal kereta 1962, penuh coretan. Koleksi.' },
  woodenTrain: { name: 'Kereta Kayu', short: 'Kereta Kayu', color: '#a67c52', desc: 'Mainan kereta kayu milik Kirana.' },
  newspaper: { name: 'Koran Lama', short: 'Koran', color: '#e8dcc0', desc: 'Koran 1945. Ada yang dilingkari tinta.' },
};

/** Combine recipes: two item ids in, one item id out. Order does not matter. */
export const RECIPES = [
  { a: 'oilCan', b: 'wick', out: 'filledLamp', line: 'Minyak dituang, sumbu dipasang. Lampu terisi!' },
  { a: 'filledLamp', b: 'signalLens', out: 'completeLamp', line: 'Lensa dipasang. Lampu sinyal lengkap!' },
];

/** Find the recipe for two item ids, or null when they do not combine. */
export function findRecipe(first, second) {
  for (const recipe of RECIPES) {
    if ((recipe.a === first && recipe.b === second) || (recipe.a === second && recipe.b === first)) return recipe;
  }
  return null;
}

/** A fresh, empty inventory. */
export function createInventory() {
  return [];
}

export function hasItem(inventory, id) {
  return inventory.indexOf(id) !== -1;
}

export function addItem(inventory, id) {
  if (!hasItem(inventory, id)) inventory.push(id);
  return inventory;
}

export function removeItem(inventory, id) {
  const at = inventory.indexOf(id);
  if (at !== -1) inventory.splice(at, 1);
  return inventory;
}
