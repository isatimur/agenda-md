// Paper sizes in millimetres, portrait. Page margins are the same on both.

export const PAPERS = {
  a4: { w: 210, h: 297, label: 'A4' },
  letter: { w: 215.9, h: 279.4, label: 'US Letter' },
};
export const PAPER_IDS = Object.keys(PAPERS);
export const DEFAULT_PAPER = 'a4';
export const MARGIN = { top: 15, right: 16, bottom: 15, left: 16 };
