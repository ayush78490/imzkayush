import type { Palette, SpriteRows } from '../pixel/sprite';

/**
 * AVATAR — pixel portrait generated from the real profile photo:
 * background removed, colour-graded and quantised to 16 colours by
 * scripts/pixelize.py, then hand-checked. Regenerate with that script.
 */
/**
 * AVATAR — pixel portrait generated from the supplied pixel-art profile image
 * (alpha preserved, quantised to 20 colours) by scripts/pixelize.py:
 *   python scripts/pixelize.py <image> --width 64 --colors 20
 */
export const AVATAR: SpriteRows = [
  '.........................abcd',
  '........................beebcbbf',
  '....................dbeaghbbeceei',
  '...................febcjfacbeeceacca',
  '..................lchciljcmbbebfbacgl',
  '.................dehebjjccebfbccmbdba',
  '.................bbebfdijjlecgbcimbjcj',
  '................gcbehgjligachcmcmjfbbcl',
  '................gmebcjjlllblegmagfjgbdj',
  '...............ljfbbgdllllclfccgiffcgmcl',
  '................jgcglldnnhnndffmbdjjmjgh',
  '................lfiljdopqpponidiibcfdfcbl',
  '................lildlhprrrqphdlajdfmcmcfb',
  '................djdldopqrrrqondddllddgafb',
  '................ljjlnoopqrrrphndnjdjiljdl',
  '................ldlldoopqrssrqhhdnhodljiml',
  '...............tliljdopqssssqoddhoopolnjdl',
  '................jljllhopohprhnnnfhorrnonl',
  '................ljjlhonnddhppohooprsroodd',
  '................lllnsoobdhhpspppqrssroodll',
  '.................lbspnhooooqsrrsssssrodll',
  '.................hsqnhppprprussrssssrhllj',
  '................osqh.nprrsprsrrprssrqbll',
  '...............hurhd.dprsrpopoorssrronll',
  '..............nsson...hprrqhnnannorphal',
  '..............qsqsuqh.nopphnhohhnnqonhh',
  '.............quussrsuo.noonnhoppqpphdoq',
  '............qusrqonhpshdnohpoohprpondque',
  '...........huuuuuuo..ornlnopphorrpbdhrsunifl',
  '...........susrropso..n..lnoprprohdnpqsusfcccd',
  '..........euusohn.ornn....ldnhnnnjnopqrshffmcbbcaad',
  '..........susphoh.nooqd..liddjlljnopqqrrffjcccbbbbbbmj',
  '.........ouusqoppnoooh..lajnohnhoooqqprhfigccbbbccbbbbcj',
  '.........ssssqoqrppon.iaajjnoooooopqppoiaiccbbbccbbbbbbca',
  '........eussrpqrrph.dgijaljnooooooqppoaijccccbcccbcbcmcbbm',
  '........ussrrqqrpnamcilidjjnooopqqpppnajfcccccgcccccggbcbba',
  '.......qurrrrppodmcifljajijloopqqqqqnijdgcccccccbcccibcccbb',
  '......ousrqqohafbcaijjdajidjnqrrrrqnidjfcccccmccbccmmcccbbbg',
  '......sssroonlcbmmjaljijjijjjnorrpnijlfmcccccmccmgcacfcccccb',
  '.....hssrrpofmccaidjdjijdajdjjjnfddjjfmgmcccmgccaimfmgccfgcca',
  '.....qssrrphccfgijajijijiadjdjljijdjammmmcccagccidfgagcaceebc',
  '.....rssrrpnfcamijdijjijiaajjddjjdjdgfggmccgimcfjdafacfjeuuec',
  '....hsssrrofciaijajajladjaaijjjiijjmmmghoccmjfciddfimmiabuuecf',
  '....psssrrhiafijjijdjlfijiaaijjjiiicfmcerbcmjimidjfdgajccuqqoc',
  '...dssssrqncidjjjjjildfiidaaaijjjjmmmghooocmjjfijjiafjfciquoqbl',
  '...hsssrrpnfmalldligjceegifmaiidjaeeeeeeeeecdladjijfdaciibeoocl',
  '...ssssrrpnmmfjljlieqqguuqeuueeehbbcccccccecfljjjijijciifcchohn',
  '..hsrssrrpdajjdjlldjeuqequuuufihcbbcccccccecmjldllijmdimcchoohh',
  '..prssrrroigmfjllljibbeqqquuufeuueuuueebccegailjlljfjfccgmqroob',
  '..rrssrrqoimaiddlljaefhbeuueebuuequeuquuuqegialljliagfimfiohcob',
  '.hrsssrrpojiiidllljahfprbgeuuqeuueequuceuuemddiljlfilagiigmmmfc',
  '.prssrrrpojiiiiilljaeapocffchuuueeuuuumcueemilddljjjgmiagfagamcj',
  '.rrssrrqpoldiijdlljaefqhmffgggceuuqeqqfgueefaijjjjjcfimmamcmcccj',
  'hrssrrrppoqonjdjjllieaphmmfmmmfccceuuqbfeheajailllifigcccccggccj',
  'prssrrqppoqrrhddlllihhoehbcfffceeeehequuqebajdijllmmggggccccgccm',
  'rrsrrqpppoprrphdltliafmmgbbeeebbgaafffgeuueadjdillmmgggmagnnnnff',
  'rssrrpppooprqpodl.tjdamffffffccmiiiaffffaeueajjdllmgghorssssrpnt',
  'rsrrqppoohoqpohl...lijfffffmccaiafaiiadiaafemijlllforsuuuussrrn',
  'rrrrqppoohopohll...ldijamgccmafmmmfaidjjjdiaaijlllnrsuuuuusssrn',
  'rrrppppoohopod.....llimijigcgccccgmffijjjjjjiiffjlnqssuuussssrh',
  'rppppoooohoon.......lligcijjmccccccffaimmmmfmmilljdpssuuussssrh',
  'rqpoooooohoh.......tllljfccfljaccbbbcbbcmmdjjllafjlorsssssssrrh',
  'rpoooooooohd.......liilllicccfjjfccccmjllimiddcmjllnqrrsssssrrh',
  'qpoooooohod........jjdfllljmcccmjagmjldgcmfmccilljjdpqrssssrrrn',
];

export const AVATAR_PALETTE: Palette = {
  a: '#1e222f',
  b: '#4b4146',
  c: '#2e3542',
  d: '#1a1b25',
  e: '#726765',
  f: '#212633',
  g: '#2b2e39',
  h: '#664f4a',
  i: '#1a1f2c',
  j: '#131723',
  l: '#0d0f19',
  m: '#262b39',
  n: '#433332',
  o: '#b0664a',
  p: '#c67b52',
  q: '#ce9068',
  r: '#eea16a',
  s: '#f0b27e',
  t: '#000000',
  u: '#f2cca3',
};

export const CLOUD_A: SpriteRows = [
  '...............oooooo...............',
  '.........oooo.oooooooooo............',
  '.......oooooooooooooooooo..ooooo....',
  '.....ooooooooooooooooooooooooooooo..',
  '...oooooooooooooooooooooooooooooooo.',
  '..oooooooooooooooooooooooooooooooooo',
  'oooooooooooooooooooooooooooooooooooo',
  'o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+',
  '+.+.+.+.+.+.+.+.+.+.+.+.+.+.+.+.+.+.',
];

export const CLOUD_B: SpriteRows = [
  '.........oooo.........',
  '......oooooooo........',
  '....oooooooooooo.ooo..',
  '..oooooooooooooooooooo',
  'oooooooooooooooooooooo',
  'o+o+o+o+o+o+o+o+o+o+o+',
  '.+.+.+.+.+.+.+.+.+.+.+',
];

export const CLOUD_PALETTE: Palette = { o: 'var(--cloud)', '+': 'var(--cloud-shade)' };

export const FLAG_IN: SpriteRows = ['SSSSSSSSS', 'SSSSSSSSS', 'WWWWBWWWW', 'WWWWBWWWW', 'GGGGGGGGG', 'GGGGGGGGG'];
export const FLAG_PALETTE: Palette = { S: '#f29a3a', W: '#f7f2e0', B: '#23408e', G: '#2f8a3a' };

export const PLANT: SpriteRows = [
  '..........ll.........',
  '.........lLl....l....',
  '....ll...lLl...lLl...',
  '...lLLl..lLl..lLLl...',
  '...lLLLl.lLl.lLLl....',
  '....lLLLllLllLLl.....',
  '.ll..lLLLlLlLLl..ll..',
  'lLLl..llLLLLLl..lLLl.',
  'lLLLl...lLLLl..lLLLl.',
  '.lLLLl..lLLl..lLLLl..',
  '..llLLl.lLl..lLLl....',
  '....llLLlLllLLl......',
  '......llLLLLll.......',
  '........lLLl.........',
];
export const PLANT_PALETTE: Palette = { l: '#236b46', L: '#46c07a' };
