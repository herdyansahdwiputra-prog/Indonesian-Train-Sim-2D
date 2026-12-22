/* Konfigurasi KRL TM 7117 Simulator. Skrip klasik (bukan ES module) agar bisa dibuka dari file:// */
window.KRL_CONFIG = {
  train: {
    name: 'TM 7117',
    // Pemetaan sesuai ISI gambar: naik.jpg = pantograf terangkat, turun.jpg = pantograf terlipat.
    // Jika ingin membalik, cukup tukar dua path ini.
    sprites: { up: 'assets/trains/naik.png', down: 'assets/trains/turun.png' },
    spriteW: 1298, spriteH: 356,   // kedua sprite di-crop identik -> tidak ada pergeseran saat ganti
    wheelBottomY: 349,             // piksel sprite tempat roda menyentuh kepala rel
    contactY: 5,                   // piksel sprite tempat pantograf terangkat menyentuh kawat
    pantographMs: 1500             // lama transisi naik/turun
  },
  view: { trainWidthRatio: 0.62, trainHeightRatio: 0.5, railYRatio: 0.74 },
  graphics: { maxDpr: 2, quality: 'high' },     // 'high' | 'low' (low: tanpa lapisan terjauh & awan)
  world: {
    pxPerMeter: 48,        // skala visual: unit sprite per meter simulasi (bisa diubah)
    testAccel: 12, testCoast: 4, testBrake: 15, testStep: 20, testMax: 120   // sementara, diganti fisika di Tahap 4
  },
  env: {
    poleSpacing: 1800,     // jarak tiang LAA (unit sprite)
    zones: [               // urutan wilayah, berulang tanpa batas
      { k: 'sawah', len: 16000 }, { k: 'kampung', len: 12000 }, { k: 'stasiun', len: 10000 },
      { k: 'sawah', len: 11000 }, { k: 'sungai', len: 6500 }, { k: 'kota', len: 14000 }, { k: 'kampung', len: 9000 }
    ]
  }
};
