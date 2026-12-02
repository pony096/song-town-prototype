// Inclusive wet/dry bank spans by row. The road network crosses these five
// separate islands at four marked crossings, from the small south bank north.
const songTownProgressiveBanks = [
  {
    top: 49,
    rows: [
      [2, 8], [1, 12], [1, 21], [1, 22], [1, 23], [2, 23],
      [3, 23], [3, 21], [6, 18],
    ],
  },
  {
    top: 39,
    rows: [
      [26, 34], [17, 34], [12, 34], [13, 34], [12, 33], [12, 33],
      [13, 35], [14, 35], [15, 35], [23, 33],
    ],
  },
  {
    top: 23,
    rows: [
      [4, 8], [1, 12], [1, 17], [0, 18], [0, 18], [0, 16], [1, 16], [1, 16],
      [1, 17], [1, 17], [1, 17], [1, 16], [1, 17], [3, 17], [8, 16], [8, 12],
    ],
  },
  {
    top: 17,
    rows: [
      [32, 34], [30, 35], [20, 35], [19, 35], [19, 35], [18, 35], [19, 35],
      [20, 35], [20, 35], [20, 35], [20, 35], [20, 35], [20, 35], [20, 35],
      [20, 35], [20, 35], [20, 35], [23, 34], [31, 34],
    ],
  },
  {
    top: 0,
    rows: [
      [4, 29], [1, 31], [1, 32], [1, 32], [1, 34], [1, 34], [1, 34],
      [1, 34], [1, 33], [1, 33], [1, 34], [1, 34], [1, 34], [1, 34],
      [1, 34], [2, 33], [6, 17],
    ],
  },
];

const mapPlan = {
  width: 36,
  height: 58,
  phoneDistricts: true,
  markCrossings: true,
  // Nameplate bounds include the shore margins and stay outside placement tiles.
  regions: [
    { id: 0, name: '桂荫里', view: [11.5, 53.5], marker: [9.2, 54], label: {x:4.5, y:47.3, w:9, h:3.5} },
    { id: 1, name: '东渡埠', view: [23.5, 43.5], marker: [25.4, 44], label: {x:23, y:48.1, w:11, h:3.5} },
    { id: 2, name: '西桥市', view: [9, 30.5], marker: [6.2, 31], label: {x:2.5, y:37.12, w:12.2, h:4.15} },
    { id: 3, name: '烟柳湾', view: [27.5, 26.5], marker: [28.3, 29], label: {x:17.3, y:34.1, w:9.4, h:3.6} },
    { id: 4, name: '北郭坊', view: [17, 8], marker: [21.1, 15], label: {x:24.2, y:9.25, w:9.6, h:4.4} },
  ],
  plots: [
    { region: 0, x: 2, y: 51, w: 4, h: 2 },
    { region: 0, x: 8, y: 51, w: 5, h: 2 },
    { region: 0, x: 14, y: 51, w: 5, h: 2 },
    { region: 0, x: 4, y: 55, w: 4, h: 2 },
    { region: 0, x: 11, y: 55, w: 4, h: 2 },

    { region: 1, x: 17, y: 40, w: 6, h: 3 },
    { region: 1, x: 25, y: 40, w: 7, h: 3 },
    { region: 1, x: 22, y: 45, w: 6, h: 3 },
    { region: 1, x: 29, y: 45, w: 5, h: 3 },

    { region: 2, x: 1, y: 24, w: 9, h: 6 },
    { region: 2, x: 12, y: 25, w: 6, h: 3 },
    { region: 2, x: 2, y: 32, w: 4, h: 4 },
    { region: 2, x: 12, y: 31, w: 4, h: 4 },

    { region: 3, x: 20, y: 19, w: 8, h: 9 },
    { region: 3, x: 30, y: 20, w: 6, h: 6 },
    { region: 3, x: 20, y: 30, w: 6, h: 4 },
    { region: 3, x: 31, y: 30, w: 4, h: 4 },

    { region: 4, x: 2, y: 1, w: 13, h: 14 },
    { region: 4, x: 18, y: 1, w: 5, h: 4 },
    { region: 4, x: 18, y: 7, w: 4, h: 4 },
    { region: 4, x: 25, y: 5, w: 6, h: 2 },
  ],
  roads: [
    { x: 2, y: 53, w: 20, h: 2 },
    { x: 19, y: 51, w: 2, h: 2 },

    { x: 15, y: 43, w: 19, h: 2 },
    { x: 15, y: 41, w: 2, h: 2 },
    { x: 19, y: 45, w: 2, h: 3 },

    { x: 10, y: 24, w: 2, h: 11 },
    { x: 12, y: 28, w: 5, h: 2 },
    { x: 2, y: 30, w: 8, h: 2 },
    { x: 10, y: 35, w: 7, h: 2 },
    { x: 15, y: 37, w: 2, h: 1 },

    { x: 20, y: 28, w: 16, h: 2 },
    { x: 28, y: 19, w: 2, h: 9 },
    { x: 28, y: 30, w: 2, h: 5 },

    { x: 15, y: 1, w: 2, h: 13 },
    { x: 17, y: 5, w: 7, h: 2 },
    { x: 22, y: 7, w: 2, h: 7 },
    { x: 24, y: 7, w: 7, h: 2 },
    { x: 15, y: 14, w: 19, h: 2 },
    { x: 2, y: 15, w: 13, h: 1 },
  ],
  bridges: [
    { from: 0, to: 1, x: 19, y: 48, w: 2, h: 3, axis: 'y' },
    { from: 1, to: 2, x: 15, y: 38, w: 2, h: 3, axis: 'y' },
    { from: 2, to: 3, x: 17, y: 28, w: 3, h: 2, axis: 'x' },
    { from: 3, to: 4, x: 28, y: 16, w: 2, h: 3, axis: 'y' },
  ],
  // All dock rectangles are wet. The face points from the dry landing out
  // over the water, so the dry approach is opposite the named direction.
  specialSlots: [
    { region: 1, kind: '岸边泊位', name: '东渡码头', x: 34, y: 43, w: 2, h: 2, face: 'east' },
    { region: 2, kind: '岸边泊位', name: '西岸货埠', x: 10, y: 21, w: 2, h: 3, face: 'north' },
    { region: 3, kind: '岸边泊位', name: '柳湾码头', x: 27, y: 35, w: 3, h: 2, face: 'south' },
  ],
  waterAt(x, y) {
    if (!Number.isInteger(x) || !Number.isInteger(y) || x < 0 || x >= mapPlan.width || y < 0 || y >= mapPlan.height) {
      return false;
    }
    return !songTownProgressiveBanks.some(({ top, rows }) => {
      const limits = rows[y - top];
      return limits && x >= limits[0] && x <= limits[1];
    });
  },
};
