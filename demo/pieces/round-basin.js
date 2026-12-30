// A round bowl for the top of a cabinet: a thin smooth rim, the inside falls gently to the waste. With "ribs" it has as many half-round ribs side by side all round.
export default (kit, [w, d, h], item) => {
  const { turned, surface } = kit, ribs = item.ribs || 0, R = ribs ? w / 2 : w / 2 / .945, deep = 1;
  return {
    materials: { clay: { kind: 'ceramic', color: item.color || '#f6f1e7', rough: item.gloss ? .12 : .5 }, waste: { kind: 'steel' } },
    parts: [
      turned('clay', [[0, 0], [R * .93, 0], [R * .945, .5], [R * .945, h - .5], [R * .935, h], [R * .9, h], [R * .888, h - .5], [R * .87, h - 2], [R * .8, h * .48], [R * .6, h * .25], [R * .3, h * .17], [0, h * .15]], { smooth: true, sides: 44 }),
      ribs && surface('clay', (u, v) => { const a = u * 2 * Math.PI, rib = Math.abs(Math.sin(u * ribs * Math.PI)) ** .7, k = Math.min(1, v * 8, (1 - v) * 8), r = R - deep + deep * rib * k - (1 - k) * .6; return [r * Math.cos(a), .2 + v * (h - 1.1), -r * Math.sin(a)]; }, { nu: ribs * 5, nv: 8, roundU: true }),
      turned('waste', [[0, h * .15], [2.1, h * .15], [2.1, h * .15 + .35], [0, h * .15 + .5]]),
    ],
  };
};
