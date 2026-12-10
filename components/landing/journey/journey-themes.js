/* Journey scene, the 10 variations. Every one is its own composition (scene) with its own palette and
   tempo: one packet hop per beat, so bpm sets the rhythm; hue/range/hs set how iridescent the electricity is. */
(function () {
  'use strict';
  var J = window.Journey;

  var BASE = {
    scene: 'panorama', density: 1, hue: 150, range: 200, hs: 40, light: 68, arcs: 1, bubbles: 1, vig: 0.28, seaA: 0.7, sea: 0.72,
    line: '236,248,255', hill: 'rgba(20,70,140,0.35)', rock: '20,40,70', kelpCol: '60,200,140', stars: 0, seed: 3,
    hub: ['#d9eeff', '#7fb4e6'], coralCols: ['#ff7a7a'], treeCols: ['#2fa84a'],
    planet: { hi: '#b7ffe0', sea: '#2a9fd8', deep: '#0b3a7a', land: '#4fd06a', atm: '140,255,220', tree: '#2fa84a' },
    ui: { a: '#6ddc3f', b: '#2fa51d', c: '#23901a' }
  };
  function T(o) { var t = {}, k; for (k in BASE) t[k] = BASE[k]; for (k in o) t[k] = o[k]; return t; }

  J.themes = [
    T({ id: 'panorama', fr: 'Panorama Frutiger', en: 'Frutiger panorama', bpm: 112,
      sky: ['#0a3fd0', '#1d6fe4', '#5ec0ff', '#d6f4ff'], sun: { x: 0.16, y: 0.2, c: '255,255,255', r: 0.55 },
      seaCols: ['#52d2ff', '#0a6fc8', '#06316f'], sand: ['#f4f1c6', '#b9a86a'], land: ['#7ae04a', '#2f9a2a', '#1c5e1d'],
      grass: ['#5fd23e', '#7de35a', '#3aa52c'], coral: 6, coralCols: ['#ff8f8f', '#ffd36a'], kelp: 8, trees: 6, treeCols: ['#2fa84a', '#4fd06a'] }),
    T({ id: 'corridor', scene: 'corridor', fr: 'Avenue de pylônes', en: 'Pylon avenue', bpm: 108, hue: 330, range: 230, stars: 60, vig: 0.4,
      sky: ['#140a40', '#5a2a8a', '#e0508a', '#ffb070'], sun: { x: 0.5, y: 0.44, c: '255,170,110', r: 0.7 }, hill: 'rgba(40,16,70,0.6)',
      seaCols: ['#ff9a7a', '#8a3a8a', '#1a1048'], land: ['#3a2050', '#1f1236', '#0d0a1c'], line: '255,236,248', hub: ['#ffe2f0', '#b070a8'],
      planet: { hi: '#fff0d8', sea: '#e0508a', deep: '#2a1060', land: '#ffb070', atm: '255,170,200', tree: '#ffb070' }, ui: { a: '#ff8ab0', b: '#d04a8a', c: '#902a6a' } }),
    T({ id: 'globe', scene: 'globe', fr: 'Petite planète', en: 'Little planet', bpm: 120, hue: 160, range: 200, stars: 220, vig: 0.4,
      sky: ['#02030c', '#06103a', '#0e2a6a'], nebula: [[0.2, 0.3, 0.5, '90,60,255'], [0.85, 0.2, 0.4, '60,200,255']], line: '220,245,255', hub: ['#dbe8ff', '#6a8ad0'],
      globe: { sea: ['#3ad0ff', '#0a5cc0', '#062a6a'], land: ['#7ae04a', '#2f9a2a', '#1c5e1d'], atm: '110,190,255' }, seaCols: ['#3ad0ff', '#0a5cc0', '#062a6a'],
      planet: { hi: '#ffe8f8', sea: '#c04ad8', deep: '#2a0a5a', land: '#ffb0e8', atm: '255,160,240', tree: '#ff9ae0' }, ui: { a: '#8ad0ff', b: '#3a78e0', c: '#1a4aa8' } }),
    T({ id: 'metro', scene: 'metro', fr: 'Plan de métro', en: 'Metro map', bpm: 124, hue: 40, range: 300, light: 64, arcs: 0.9, vig: 0.15,
      board: ['#0a0f1c', '#101a33'], metro: { sky: '#ff5ac8', sea: '#2fd8ff', hub: '#ffd34a' }, line: '235,242,255', hub: ['#2a3a60', '#141c36'], seaCols: ['#0e3a6a', '#061a38'],
      planet: { hi: '#dff6ff', sea: '#2a78e0', deep: '#0a1a50', land: '#6af0b0', atm: '120,220,255', tree: '#6af0b0' }, ui: { a: '#ff7ad8', b: '#c03aa8', c: '#7a1a70' } }),
    T({ id: 'equalizer', scene: 'equalizer', fr: 'Égaliseur de pylônes', en: 'Pylon equalizer', bpm: 132, hue: 300, range: 150, light: 66, arcs: 1.3, stars: 90, vig: 0.38,
      sky: ['#0b0220', '#2a0a5a', '#8a1a8a', '#ff4a7a'], sun: { x: 0.5, y: 0.5, c: '255,90,160', r: 0.6 }, line: '255,220,250', hub: ['#3a1a70', '#120830'],
      seaCols: ['#5a1a8a', '#220a4a', '#08031a'], planet: { hi: '#ffd0f0', sea: '#8a2ad8', deep: '#200a5a', land: '#ff4a9a', atm: '255,100,200', tree: '#ff4a9a' }, ui: { a: '#ff6ac0', b: '#c02a90', c: '#701a60' } }),
    T({ id: 'follow', scene: 'follow', fr: 'Caméra suiveuse', en: 'Follow cam', bpm: 84, density: 8, hue: 190, range: 170, light: 66, seed: 6,
      sky: ['#0b2a6a', '#1d6fd0', '#7fd0ff', '#fff0d0'], sun: { x: 0.35, y: 0.3, c: '255,245,200', r: 0.45 }, hill: 'rgba(30,90,150,0.4)',
      seaCols: ['#5ae0ff', '#1a80c8', '#083a6a'], sand: ['#f6f0cc', '#b0c8a0'], land: ['#a8e860', '#3aa83a', '#1c5e22'], grass: ['#8ae05a', '#5fd23e', '#3aa52c'],
      coral: 14, coralCols: ['#ff9ab0', '#ffe27a', '#b79cff'], kelp: 12, trees: 10, treeCols: ['#2fa84a', '#6fd06a'], seaA: 0.6,
      planet: { hi: '#fff4d0', sea: '#2fb8e0', deep: '#0a3a7a', land: '#8ae05a', atm: '180,240,255', tree: '#2fa84a' }, ui: { a: '#7fe0ff', b: '#2a90e0', c: '#1a5ab0' } }),
    T({ id: 'orrery', scene: 'orrery', fr: 'Planétaire', en: 'Orrery', bpm: 116, hue: 190, range: 170, stars: 160, vig: 0.4,
      sky: ['#05061a', '#0e1040', '#1a1a66'], nebula: [[0.7, 0.55, 0.5, '60,120,255'], [0.2, 0.3, 0.3, '200,60,255']], line: '215,235,255', hub: ['#c0d0ff', '#4a5ab0'],
      planet: { hi: '#fff0d0', sea: '#e0a040', deep: '#4a2a10', land: '#ffd070', atm: '255,200,120', tree: '#ffd070' }, ui: { a: '#9ab0ff', b: '#5a6ae0', c: '#3a3aa8' } }),
    T({ id: 'giant', scene: 'giant', fr: 'Géant d’acier', en: 'Steel giant', bpm: 144, hue: 190, range: 90, light: 78, hs: 80, arcs: 2.1, storm: true, vig: 0.5, seed: 11,
      sky: ['#05070f', '#0f1a33', '#243553', '#46607e'], hill: 'rgba(10,20,40,0.6)', hub: ['#6a86a8', '#2a3c58'], seaCols: ['#2f6a8f', '#0c2d4d', '#030c1a'], seaA: 0.82,
      sand: ['#4a5a68', '#141c28'], land: ['#2a3a48', '#161f2a', '#0a0f16'], grass: ['#3a5a4a', '#2a4a3a'], rock: '70,90,110', kelp: 6, kelpCol: '60,110,100', coral: 0,
      planet: { hi: '#d8f0ff', sea: '#3a78b0', deep: '#0a1a3a', land: '#7ab8a0', atm: '160,210,255', tree: '#3a5a4a' }, ui: { a: '#8ab8ff', b: '#3a78d0', c: '#1a4a98' } }),
    T({ id: 'mirror', scene: 'mirror', fr: 'Lac miroir', en: 'Mirror lake', bpm: 96, sea: 0.56, hue: 20, range: 260, light: 72, seed: 9, bubbles: 1.6,
      sky: ['#2a4aa0', '#7a8ad0', '#ffb0c0', '#ffe8c8'], sun: { x: 0.2, y: 0.4, c: '255,220,190', r: 0.6, disc: 0.04 }, hill: 'rgba(90,70,140,0.45)', hub: ['#fff0f4', '#c8a0c0'],
      seaCols: ['#ffd0d8', '#7a8ad0', '#2a3a80'], seaA: 0.45, sand: ['#f6e4cc', '#a08ab0'], land: ['#b8e0a0', '#5aa070', '#2a5a4a'], grass: ['#a8e890', '#6fd080'],
      coral: 8, coralCols: ['#ff9ab0', '#ffd27a'], kelp: 10, trees: 7, treeCols: ['#5aa070', '#8ad090'], rock: '90,70,120', kelpCol: '90,200,150',
      planet: { hi: '#fff0e0', sea: '#8a9ae0', deep: '#2a2a80', land: '#ffb0c0', atm: '255,200,220', tree: '#ffb0c0' }, ui: { a: '#ffb0c0', b: '#d07a98', c: '#904a70' } }),
    T({ id: 'diorama', scene: 'diorama', fr: 'Diorama isométrique', en: 'Isometric diorama', bpm: 100, hue: 200, range: 140, light: 64, vig: 0.12,
      sky: ['#0a1a3a', '#12306a', '#1f4a9a'], line: '210,235,255', hub: ['#ffffff', '#b8c8e0'], seaCols: ['#5ac8f0', '#1a78c8'],
      planet: { hi: '#ffffff', sea: '#4ab0e8', deep: '#1a58b0', land: '#7ae080', atm: '150,220,255', tree: '#3aa860' }, ui: { a: '#6ad0ff', b: '#2a88e0', c: '#1a5ab0' } })
  ];
})();
