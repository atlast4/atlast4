// CHIPCO solids for the checkers (x0, x1, y0, y1, z0, z1, label). Plaza beats only use the plaza set; rooms are open in front.
type Box = [number, number, number, number, number, number, string];
export const SOLIDS: Box[] = [];
export const LOGIC_SOLIDS: Box[] = [];
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [
  ...['hearing0', 'hearing1', 'hearing1~'].map((key) => ({key, kind: 'FLOOR', why: 'senators stand on the raised dais floor (top at y=1.00), not floating'})),
  {key: 'board0', kind: 'OCCL', why: 'board members file in past the chairman: a 5-frame pass, intended'},
];
