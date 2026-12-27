// The pages of "Jouw 2026", in order (jaar.mjs shows them).
import {pages as one} from './jaar-een.mjs';
import {pages as two} from './jaar-twee.mjs';
import {pages as three, prepare} from './jaar-drie.mjs';
export {prepare};
export const pages = [...one, ...two, ...three];
