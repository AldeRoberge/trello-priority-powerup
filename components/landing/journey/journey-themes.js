/* Journey scene, the 10 variations. Each theme sets palette, tempo (bpm, one hop per beat), how
   iridescent the electricity is (hue, range, speed), and which scenery extras appear. */
(function () {
  'use strict';
  var J = window.Journey;

  var BASE = {
    density: 1, hue: 150, range: 200, hs: 40, light: 68, arcs: 1, bubbles: 1, vig: 0.28, seaA: 0.7, sea: 0.72,
    line: '236,248,255', hill: 'rgba(20,70,140,0.35)', rock: '20,40,70', kelpCol: '60,200,140', stars: 0,
    hub: ['#d9eeff', '#7fb4e6'], coralCols: ['#ff7a7a'], treeCols: ['#2f9a2a'],
    planet: { hi: '#b7ffe0', sea: '#2a9fd8', deep: '#0b3a7a', land: '#4fd06a', atm: '140,255,220', tree: '#2fa84a' },
    ui: { a: '#6ddc3f', b: '#2fa51d', c: '#23901a' }
  };
  function T(o) { var t = {}, k; for (k in BASE) t[k] = BASE[k]; for (k in o) t[k] = o[k]; return t; }

  J.themes = [
    T({ id: 'dawn', fr: 'Aurore Frutiger', en: 'Frutiger dawn', bpm: 112, seed: 3,
      sky: ['#0a3fd0', '#1d6fe4', '#5ec0ff', '#d6f4ff'], sun: { x: 0.16, y: 0.2, c: '255,255,255', r: 0.55 },
      seaCols: ['#52d2ff', '#0a6fc8', '#06316f'], sand: ['#f4f1c6', '#b9a86a'], land: ['#7ae04a', '#2f9a2a', '#1c5e1d'],
      grass: ['#5fd23e', '#7de35a', '#3aa52c'], coral: 6, coralCols: ['#ff8f8f', '#ffd36a'], kelp: 8, trees: 6, treeCols: ['#2fa84a', '#4fd06a'] }),
    T({ id: 'neon', fr: 'Néon de minuit', en: 'Midnight neon', bpm: 128, seed: 4, hue: 170, range: 190, light: 62, arcs: 1.3, stars: 150, vig: 0.4,
      sky: ['#04010f', '#120533', '#3a0b66', '#7a1b8c'], sun: { x: 0.2, y: 0.2, c: '255,150,255', r: 0.45 }, line: '190,255,255',
      hill: 'rgba(120,20,160,0.4)', hub: ['#2a1060', '#0d0630'], seaCols: ['#6a1b9a', '#1b0a4d', '#07031c'], seaA: 0.82, sand: ['#2a1456', '#0d0624'],
      land: ['#2b1450', '#170a33', '#0b0420'], grass: ['#00ffa8', '#00e5ff', '#ff3df2'], rock: '120,40,200', kelp: 14, kelpCol: '0,255,200', coral: 8, coralCols: ['#ff3df2', '#00e5ff'],
      planet: { hi: '#ffd1ff', sea: '#7a2fd8', deep: '#1a0a4a', land: '#00ffa8', atm: '255,120,255', tree: '#00ffa8' }, ui: { a: '#ff6ee7', b: '#b02fd8', c: '#6a1b9a' } }),
    T({ id: 'golden', fr: 'Heure dorée', en: 'Golden hour', bpm: 92, density: 2, seed: 5, hue: 20, range: 190, light: 66, stars: 40, vig: 0.32,
      sky: ['#2a1a5e', '#8a3d8f', '#ff7a6b', '#ffc47a', '#fff0b0'], sun: { x: 0.5, y: 0.6, c: '255,200,120', r: 0.8, disc: 0.05 },
      hill: 'rgba(90,30,90,0.45)', hub: ['#ffe6c4', '#c98a6a'], seaCols: ['#ff9a6a', '#c0476f', '#3a1a52'], seaA: 0.78, sand: ['#e8b07a', '#7a3a4a'],
      land: ['#6b3a5a', '#3d2145', '#1f1030'], grass: ['#e8b04a', '#c9772f', '#ffd27a'], rock: '90,30,60', kelp: 8, kelpCol: '240,170,90', coral: 6, coralCols: ['#ff9a6a', '#ffd27a'],
      trees: 5, treeCols: ['#7a3d6a', '#a8527a'], planet: { hi: '#fff0c8', sea: '#e0728a', deep: '#4a1a5a', land: '#ffc47a', atm: '255,190,120', tree: '#c9772f' }, ui: { a: '#ffc060', b: '#e0782f', c: '#b04a1f' } }),
    T({ id: 'glass', fr: 'Eau de verre', en: 'Glasswater', bpm: 100, seed: 6, sea: 0.58, hue: 160, range: 170, light: 70, bubbles: 2.2, seaA: 0.5, vig: 0.2,
      sky: ['#0b5fa8', '#1d9ad6', '#7fe3ff', '#e8fdff'], sun: { x: 0.7, y: 0.18, c: '255,255,255', r: 0.5 }, hill: 'rgba(40,140,170,0.35)',
      seaCols: ['#7ff0e0', '#17a5c9', '#064a78'], sand: ['#f6f0cc', '#9ad6c0'], land: ['#8ef0b0', '#2f9a7a', '#0e5a50'], grass: ['#7de35a', '#3aa5a0'],
      coral: 14, coralCols: ['#ff9ab0', '#ffe27a', '#b79cff'], kelp: 16, trees: 4, treeCols: ['#2fa8a0'], rock: '40,120,140', kelpCol: '30,200,170',
      planet: { hi: '#e0fff8', sea: '#2fc8d8', deep: '#0b4a7a', land: '#7de3a0', atm: '160,255,240', tree: '#2fa8a0' }, ui: { a: '#7fe3d0', b: '#17a5a0', c: '#0e7a80' } }),
    T({ id: 'blueprint', fr: 'Plan cyanotype', en: 'Blueprint', bpm: 120, seed: 7, hue: 190, range: 70, light: 82, hs: 60, arcs: 0.8, blueprint: true, wire: true, hatch: true, vig: 0.15,
      sky: ['#0a2f7a', '#0b3f9a', '#1450b8'], hill: 'rgba(255,255,255,0.1)', line: '255,255,255', hub: ['#1a4fb0', '#0b3a8a'],
      seaCols: ['#1a5fd0', '#0b3f9a', '#0a2f7a'], seaA: 0.6, sand: ['#2a62c0', '#123c8e'], land: ['#1a52b8', '#0f3c8e', '#0a2f7a'], rock: '255,255,255', kelpCol: '255,255,255',
      coral: 0, kelp: 6, planet: { hi: '#6aa8ff', sea: '#1a52b8', deep: '#0a2f7a', land: '#3a78e0', atm: '200,230,255', tree: '#9ac4ff' }, ui: { a: '#6aa8ff', b: '#2a62c0', c: '#123c8e' } }),
    T({ id: 'canopy', fr: 'Canopée solarpunk', en: 'Solarpunk canopy', bpm: 88, density: 2, seed: 8, hue: 70, range: 200, light: 62, petals: 26, vig: 0.25,
      sky: ['#0c5a46', '#1f9a6a', '#8fe39a', '#f4ffc9'], sun: { x: 0.5, y: 0.12, c: '255,244,150', r: 0.6 }, hill: 'rgba(10,90,60,0.45)', hub: ['#e6ffd8', '#7fc88a'],
      seaCols: ['#58e0b0', '#139a8a', '#064a4a'], sand: ['#e6e8a8', '#4a9a5a'], land: ['#8ae05a', '#2f9a3a', '#10501f'], grass: ['#a8f070', '#5fd23e', '#2fa52c'],
      trees: 16, treeCols: ['#1f8a3a', '#3fc05a', '#7fe070'], coral: 4, coralCols: ['#ffd36a', '#a8f070'], kelp: 14, kelpCol: '80,220,120', rock: '20,80,50',
      planet: { hi: '#f4ffc9', sea: '#2fb8a0', deep: '#0a4a40', land: '#4fd06a', atm: '200,255,170', tree: '#1f8a3a' }, ui: { a: '#a8f070', b: '#4fb82c', c: '#2a8a1f' } }),
    T({ id: 'opera', fr: 'Opéra spatial', en: 'Space opera', bpm: 140, seed: 9, sea: 0.78, hue: 200, range: 160, light: 66, stars: 280, planetR: 1.35, ring: true, arcs: 1.2, vig: 0.4,
      sky: ['#02020a', '#0a0a2e', '#1b1060', '#3a1a7a'], nebula: [[0.3, 0.2, 0.5, '255,60,180'], [0.8, 0.35, 0.55, '60,160,255'], [0.55, 0.6, 0.4, '150,60,255']],
      hill: 'rgba(40,20,100,0.5)', hub: ['#2a2a70', '#0f0f3a'], seaCols: ['#2a1a7a', '#120a4a', '#05021a'], seaA: 0.85, sand: ['#2a2060', '#0a0624'], land: ['#241a60', '#120a38', '#070320'],
      grass: ['#6a8cff', '#ff6ae0', '#6affee'], rock: '90,70,200', kelpCol: '120,100,255', kelp: 10, coral: 6, coralCols: ['#ff6ae0', '#6affee'],
      planet: { hi: '#ffd8ff', sea: '#5a3ad8', deep: '#10063a', land: '#ff7ae0', atm: '180,140,255', tree: '#6affee' }, ui: { a: '#9a8cff', b: '#5a3ad8', c: '#3a1a9a' } }),
    T({ id: 'vapor', fr: 'Pastel vaporeux', en: 'Vaporwave', bpm: 100, seed: 10, hue: 300, range: 260, light: 78, grid: true, vig: 0.22,
      sky: ['#2b1055', '#7a3fb0', '#ff74c6', '#ffd1f0'], sun: { x: 0.62, y: 0.6, c: '255,160,220', r: 0.7, disc: 0.07 }, hill: 'rgba(120,40,160,0.4)', line: '255,240,255',
      hub: ['#ffd1f0', '#c68ae0'], seaCols: ['#7ff0ff', '#3a9be8', '#2a2a8a'], seaA: 0.7, sand: ['#ffb0e8', '#7a3fb0'], land: ['#ff9be0', '#c06bd8', '#5b2a8a'],
      rock: '120,60,180', kelpCol: '255,150,230', kelp: 8, coral: 6, coralCols: ['#7ff0ff', '#ffe27a'],
      planet: { hi: '#fff0ff', sea: '#ff8ad8', deep: '#4a2a9a', land: '#7ff0ff', atm: '255,180,255', tree: '#7ff0ff' }, ui: { a: '#ff9be0', b: '#d05ab8', c: '#8a2a8a' } }),
    T({ id: 'storm', fr: 'Orage de données', en: 'Data storm', bpm: 144, seed: 11, hue: 190, range: 90, light: 78, hs: 80, arcs: 2.1, storm: true, vig: 0.45,
      sky: ['#05070f', '#0f1a33', '#243553', '#46607e'], hill: 'rgba(10,20,40,0.6)', hub: ['#6a86a8', '#2a3c58'], seaCols: ['#2f6a8f', '#0c2d4d', '#030c1a'], seaA: 0.82,
      sand: ['#4a5a68', '#141c28'], land: ['#2a3a48', '#161f2a', '#0a0f16'], grass: ['#3a5a4a', '#2a4a3a'], rock: '70,90,110', kelp: 6, kelpCol: '60,110,100', coral: 0,
      planet: { hi: '#d8f0ff', sea: '#3a78b0', deep: '#0a1a3a', land: '#7ab8a0', atm: '160,210,255', tree: '#3a5a4a' }, ui: { a: '#8ab8ff', b: '#3a78d0', c: '#1a4a98' } }),
    T({ id: 'coral', fr: 'Pulsation corail', en: 'Coral pulse', bpm: 104, seed: 12, sea: 0.6, hue: 10, range: 200, light: 66, fish: 10, bubbles: 2, seaA: 0.55, vig: 0.22,
      sky: ['#0b3d91', '#1d8fc9', '#4fe0d0', '#ffe9a8'], sun: { x: 0.78, y: 0.14, c: '255,230,150', r: 0.55 }, hill: 'rgba(20,110,150,0.35)',
      seaCols: ['#3df2d0', '#0aa5b8', '#04506a'], sand: ['#fff0b8', '#e0a070'], land: ['#ffd27a', '#e0884a', '#8a4a2a'], grass: ['#7de35a', '#ffd27a'], trees: 6, treeCols: ['#2fb870', '#7de35a'],
      coral: 26, coralCols: ['#ff6a8a', '#ff9a4a', '#ffd36a', '#ff7ae0'], kelp: 10, kelpCol: '255,150,90', rock: '150,90,60', hub: ['#fff0d8', '#e0a888'],
      planet: { hi: '#fff4c8', sea: '#27c8c0', deep: '#0a4a6a', land: '#ff9a6a', atm: '255,220,150', tree: '#2fb870' }, ui: { a: '#ffb060', b: '#ff6a4a', c: '#c0382a' } })
  ];
})();
