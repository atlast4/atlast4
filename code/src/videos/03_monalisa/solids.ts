// MONA LISA solids for the checkers (x0, x1, y0, y1, z0, z1, label): the walls of the museum-kit shell (behind their surfaces).
// Ceilings differ per room; camera height vs ceiling is checked per room by tools/monalisa_check.ts.
type Box = [number, number, number, number, number, number, string];
export const SOLIDS: Box[] = [
  [-12, 12, 0, 6, -4.5, -3.2, 'back wall'], [-12, -9.4, 0, 6, -3.2, 14, 'left wall'], [9.4, 12, 0, 6, -3.2, 14, 'right wall'],
];
export const LOGIC_SOLIDS: Box[] = [];
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [];
