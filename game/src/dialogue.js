// Every line of dialogue and every readable lore text. NPCs remember what the player did:
// each character has a stage number in the world flags, and talkTo() picks the lines for
// the current stage. No drawing and no browser here.
export const SPEAKERS = {
  dimas: { name: 'Dimas', color: '#3f7d7a' },
  wiryo: { name: 'Pak Wiryo', color: '#2e3a5c' },
  lestari: { name: 'Bu Lestari', color: '#8e3527' },
  kirana: { name: 'Kirana', color: '#c94f3d' },
  narrator: { name: '', color: '#f5e6c8' },
  cat: { name: 'Kucing Taman', color: '#c96a3b' },
};

/**
 * Dialogue scripts. Each key is a scene id in the world flags; talkTo(npc, flags) returns
 * the list of {who, text} lines for the npc's current stage. Stages advance in world.js.
 */
export const DIALOGUE = {
  wiryo: [
    // stage 0 — first meeting: the quest.
    [
      { who: 'wiryo', text: 'Dimas! Syukurlah kau datang. Lampu sinyal padam, tiket emas hilang, peluitku entah ke mana.' },
      { who: 'dimas', text: 'Tenang, Pak. Kereta terakhir tiba tengah malam. Kita masih punya waktu.' },
      { who: 'wiryo', text: 'Dengarkan: nyalakan lampu sinyal, temukan tiket emas di brankas, lalu tiup peluit di peron. Tanpa ketiganya, kereta takkan berhenti.' },
      { who: 'wiryo', text: 'Mulailah dari peron ini. Bangku tua itu sering menyimpan barang penumpang yang tertinggal.' },
    ],
    // stage 1 — quest given, nothing new yet.
    [
      { who: 'wiryo', text: 'Lampu sinyal butuh minyak, sumbu, dan lensa. Gudang terkunci — kuncinya entah di mana. Kucing taman itu suka mengumpulkan barang berkilau.' },
      { who: 'dimas', text: 'Baik. Saya cari satu per satu, Pak.' },
    ],
    // stage 2 — signal lit: the whistle.
    [
      { who: 'wiryo', text: 'Cahayanya! Lihat, Dimas — sinyal menyala lagi setelah dua puluh tahun!' },
      { who: 'dimas', text: 'Sekarang tiket emasnya, Pak. Brankas di ruang tiket terkunci.' },
      { who: 'wiryo', text: 'Ambillah peluitku. Kodenya... ah, aku lupa. Tapi koran lama di ruang tunggu — ada angka yang kulingkari dulu. Bacalah.' },
    ],
    // stage 3 — watch returned.
    [
      { who: 'wiryo', text: 'Arlojiku! Sudah tiga tahun hilang... Terima kasih, Nak. Ini jadwal kereta tahun 1962 — simpanlah. Dulu, stasiun ini tak pernah sepi.' },
      { who: 'dimas', text: 'Stasiun ini tidak akan sepi lagi, Pak. Saya janji.' },
    ],
  ],
  lestari: [
    // stage 0 — before buying tea.
    [
      { who: 'lestari', text: 'Teh melati hangat, Nak? Dua koin kuningan saja. Malam begini, teh hangat itu teman terbaik.' },
      { who: 'dimas', text: 'Saya beli satu, Bu. Wangi sekali.' },
    ],
    // stage 1 — after the purchase.
    [
      { who: 'lestari', text: 'Kucing taman itu lapar dari tadi. Ambillah ikan asin ini — kucing yang kenyang suka memberi hadiah.' },
      { who: 'dimas', text: 'Terima kasih, Bu. Nanti saya putarkan radio lama itu untuk Ibu.' },
    ],
    // stage 2 — after the radio.
    [
      { who: 'lestari', text: 'Lagu itu... dulu almarhum suamiku selalu memutarnya di peron. Terima kasih, Dimas. Stasiun ini terasa hidup lagi.' },
    ],
  ],
  kirana: [
    // stage 0 — lost toy.
    [
      { who: 'kirana', text: 'Kak Dimas! Kereta kayuku jatuh ke bawah bangku... aku tak berani mengambilnya, gelap sekali di sana.' },
      { who: 'dimas', text: 'Jangan takut. Kakak ambilkan untukmu.' },
    ],
    // stage 1 — toy returned.
    [
      { who: 'kirana', text: 'Kereta kayuku! Terima kasih, Kak! Ini untuk Kakak — bangau kertas buatanku. Semoga kereta terakhirnya datang tepat waktu!' },
      { who: 'dimas', text: 'Cantik sekali. Kakak simpan baik-baik.' },
    ],
  ],
  cat: [
    [{ who: 'cat', text: 'Meong... (Kucing itu menatapmu lapar, lalu menatap ikan asin di tanganmu.)' }],
    [{ who: 'cat', text: 'Mrrrp... (Kucing itu kenyang, menjatuhkan sesuatu yang berkilau, lalu pergi dengan puas.)' }],
  ],
};

/** One-line barks when a hotspot is used the wrong way or has nothing left to give. */
export const BARKS = {
  lockedShed: 'Pintu gudang terkunci rapat. Butuh kunci.',
  needKey: 'Terkunci. Kunci gudang pasti ada di sekitar stasiun.',
  emptyBench: 'Bangku tua itu kosong. Hanya debu dan daun kering.',
  emptyDrawer: 'Laci itu kosong. Hanya ada sumbu lampu yang tadi kau ambil.',
  safeLocked: 'Brankas terkunci. Butuh kode empat angka.',
  safeWrong: 'Kode salah. Brankas tetap terkunci.',
  lampNeedsParts: 'Dudukan lampu kosong. Butuh lampu sinyal yang lengkap.',
  lampNeedsMatch: 'Lampu sudah terpasang, tapi belum menyala. Butuh api.',
  noCoin: 'Teh hangat dua koin kuningan. Kau belum punya koin.',
  alreadyFed: 'Kucing itu sudah kenyang dan tertidur di bawah bangku taman.',
  needTicket: 'Tanpa tiket emas dan peluit, kereta takkan berhenti di sini.',
  whistleNoTicket: 'Peluit sudah di tangan, tapi tiket emasnya belum ketemu!',
  wrongCombine: 'Dua benda itu tidak cocok digabung.',
  alreadyDone: 'Sudah beres. Lanjutkan ke langkah berikutnya.',
};

/** Readable lore: texts the player opens from the inventory or the world. */
export const LORE = {
  newspaper: {
    title: 'Koran Lama — 17 Agustus 1945',
    body: '“KERETA PERTAMA LEWAT STASIUN SENJA.” Di pinggir halaman, tinta biru melingkari angka: 1945. Di bawahnya tertulis tangan: “Kode brankas — tahun kemerdekaan.”',
  },
  oldTimetable: {
    title: 'Jadwal Kereta 1962',
    body: 'Senja–Yogyakarta, berangkat 23.40, “tidak pernah terlambat, kecuali bila hujan turun di perbukitan.” Coretan Pak Wiryo: “Kereta terakhir bukan akhir. Ia janji bahwa stasiun ini masih dibutuhkan.”',
  },
  paperCrane: {
    title: 'Bangau Kertas',
    body: 'Lipatan Kirana, rapi dan sabar. Di sayapnya tertulis pensil: “Untuk Kak Dimas — semoga keretanya datang.”',
  },
  letter: {
    title: 'Surat di Kotak Pos',
    body: '“Untuk penjaga Stasiun Senja: terima kasih sudah menjaga lampu tetap menyala untuk kami semua. — Para penumpang kereta malam.” Surat itu tidak pernah dikirim. Alamatnya: stasiun ini sendiri.',
  },
};
