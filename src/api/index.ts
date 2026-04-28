import * as pronunciation from './pronunciation';
import * as digitalHuman from './digitalHuman';
import * as progress from './progress';
import * as user from './user';
import * as content from './content';
import * as culture from './culture';
import * as scene from './scene';
import * as dictionary from './dictionary';
import * as duel from './duel';
import * as community from './community';
import * as listening from './listening';
import * as ai from './ai';
import * as home from './home';
import * as audioCollection from './audioCollection';

export const apiService = {
  ...pronunciation,
  ...digitalHuman,
  ...progress,
  ...user,
  ...content,
  ...culture,
  ...scene,
  ...dictionary,
  ...duel,
  ...community,
  ...listening,
  ...ai,
  ...home,
  ...audioCollection,
};

export {
  pronunciation,
  digitalHuman,
  progress,
  user,
  content,
  culture,
  scene,
  dictionary,
  duel,
  community,
  listening,
  ai,
  home,
  audioCollection,
};
