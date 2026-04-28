import cedict from 'cc-cedict';

const toneMarks = {
  a: ['ā', 'á', 'ǎ', 'à'],
  e: ['ē', 'é', 'ě', 'è'],
  i: ['ī', 'í', 'ǐ', 'ì'],
  o: ['ō', 'ó', 'ǒ', 'ò'],
  u: ['ū', 'ú', 'ǔ', 'ù'],
  ü: ['ǖ', 'ǘ', 'ǚ', 'ǜ'],
};

function toToneMarkSyllable(syllable) {
  const match = syllable.match(/^([A-Za-züÜvV:]+)([1-5])$/);
  if (!match) return syllable;

  const [, rawBase, rawTone] = match;
  const tone = Number(rawTone);
  const base = rawBase
    .replace(/u:/gi, 'ü')
    .replace(/v/g, 'ü')
    .replace(/V/g, 'Ü');

  if (tone === 5) return base.toLowerCase();

  const lower = base.toLowerCase();

  let targetIndex = lower.indexOf('a');
  if (targetIndex === -1) targetIndex = lower.indexOf('e');
  if (targetIndex === -1 && lower.includes('ou')) {
    targetIndex = lower.indexOf('o');
  }
  if (targetIndex === -1) {
    for (let i = lower.length - 1; i >= 0; i -= 1) {
      if ('aeiouü'.includes(lower[i])) {
        targetIndex = i;
        break;
      }
    }
  }

  if (targetIndex === -1) return lower;

  const vowel = lower[targetIndex];
  const marked = toneMarks[vowel]?.[tone - 1] ?? vowel;

  return `${lower.slice(0, targetIndex)}${marked}${lower.slice(targetIndex + 1)}`;
}

function toToneMarkPinyin(pinyin) {
  if (!pinyin) return '';
  return pinyin
    .split(/\s+/)
    .filter(Boolean)
    .map(toToneMarkSyllable)
    .join(' ');
}

function lookupWord(query) {
  const config = {
    asObject: false,
    allowVariants: false,
    mergeCases: true,
  };

  const simplifiedResults = cedict.getBySimplified(query, null, config) || [];
  const traditionalResults = cedict.getByTraditional(query, null, config) || [];
  const merged = [...simplifiedResults, ...traditionalResults];

  const dedup = new Map();
  for (const item of merged) {
    const key = `${item.simplified}|${item.traditional}|${item.pinyin}`;
    if (!dedup.has(key)) {
      dedup.set(key, item);
    }
  }

  return Array.from(dedup.values()).map((item) => ({
    word: item.simplified || query,
    traditional: item.traditional || item.simplified || query,
    pinyinNumbered: item.pinyin || '',
    pinyin: toToneMarkPinyin(item.pinyin || ''),
    english: Array.isArray(item.english) ? item.english : [],
    isVariant: Boolean(item.is_variant),
  }));
}

function main() {
  const query = (process.argv[2] || '').trim();
  if (!query) {
    process.stdout.write('[]');
    return;
  }

  const results = lookupWord(query);
  process.stdout.write(JSON.stringify(results));
}

main();
