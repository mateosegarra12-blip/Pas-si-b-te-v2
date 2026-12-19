// Textes fixes affichés à l'écran, par pays. setCountry() est appelé au début de chaque rendu.
import {setMap} from './map';

const DE = {
  series1: 'DER FALL, DER DEINEN', series2: 'LANDKREIS NICHT LOSLÄSST',
  plateBand: 'D', plateBg: '#f4f1ea', numLocale: 'de-DE', money: '€',
  swabs: 'WATTESTÄBCHEN', unknown: 'UNBEKANNT', police: 'POLIZEI', paper: 'Abendblatt',
  wanted: 'GESUCHT', reward: 'BELOHNUNG', dnaDb: 'DNA-DATENBANK · SUCHE', match: 'TREFFER',
  recon: 'nachgestellt für das Video', caseOpen: 'AKTE OFFEN', file: 'AKTE', unsolved: 'UNGELÖST',
  plates: ['HN', 'M', 'B', 'HH', 'K', 'S', 'DO', 'F', 'L', 'DD', 'H', 'N', 'PB', 'BI', 'RE'],
};
const UK: typeof DE = {
  series1: 'THE CASE THAT STILL', series2: 'HAUNTS YOUR COUNTY',
  plateBand: 'UK', plateBg: '#f6d31c', numLocale: 'en-GB', money: '£',
  swabs: 'COTTON SWABS', unknown: 'UNKNOWN', police: 'POLICE', paper: 'Evening Post',
  wanted: 'WANTED', reward: 'REWARD', dnaDb: 'DNA DATABASE · SEARCH', match: 'MATCH',
  recon: 'reconstructed for this video', caseOpen: 'CASE OPEN', file: 'CASE FILE', unsolved: 'UNSOLVED',
  plates: ['KENT', 'YORKS', 'ESSEX', 'DEVON', 'LONDON', 'LANCS', 'SURREY', 'NORFOLK', 'CUMBRIA', 'DORSET', 'NOTTS', 'HANTS'],
};
export let T = DE;
export const setCountry = (c?: string) => { T = c === 'uk' ? UK : DE; setMap(c === 'uk' ? 'uk' : 'de'); };
export const money = (n: number) => (T.money === '£' ? '£' + n.toLocaleString(T.numLocale) : n.toLocaleString(T.numLocale) + ' €');
