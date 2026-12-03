// Theme registry. To add a theme: copy a theme file, give it a new id,
// import it here, and add the id to the "theme" enum in both schema files.

import boardroom from './boardroom.mjs';
import standup from './standup.mjs';
import committee from './committee.mjs';
import pta from './pta.mjs';
import studio from './studio.mjs';

export const THEMES = Object.fromEntries([boardroom, standup, committee, pta, studio].map((t) => [t.id, t]));
export const THEME_IDS = Object.keys(THEMES);
export const DEFAULT_THEME = 'boardroom';
