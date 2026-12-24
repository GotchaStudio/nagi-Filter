// 文章を採点して、消すかどうかを決める（ページには触らない）
const NAGI_DEFAULTS = {
  enabled: true,
  sites: { youtube: true, bluesky: true, x: true },
  categories: { politics: true, polcor: true, ragebait: true },
  threshold: 2, // 3=ゆるめ 2=ふつう 1=つよめ
  mode: 'remove', // remove=完全に消す fold=1行に折りたたむ
  block: '',
  allow: '',
};

function nagiNormalize(text) {
  return text.normalize('NFKC').toLowerCase().replace(/[’`]/g, "'").replace(/[^\S\n]+/g, ' ');
}

function nagiSplit(text) {
  return [...new Set(nagiNormalize(text).split(/[、,\n]/).map((w) => w.trim()).filter(Boolean))];
}

function nagiPattern(words) {
  if (!words.length) return null;
  const parts = [...words].sort((a, b) => b.length - a.length).map((w) => {
    const body = w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const head = /^[a-z0-9]/.test(w) ? '(?<![a-z0-9])' : '';
    const tail = /[a-z0-9]$/.test(w) ? '(?![a-z0-9])' : '';
    // 短いカタカナ語は、長いカタカナ語の一部に当たらないようにする（ガザ／ガザニア）
    if (/^[ァ-ヶー]{1,3}$/.test(w)) return `(?<![ァ-ヶー])${body}(?![ァ-ヶー])`;
    return head + body + tail;
  });
  return new RegExp(parts.join('|'), 'g');
}

function nagiCreateJudge(settings) {
  const info = new Map();
  for (const [cat, def] of Object.entries(NAGI_WORDS)) {
    if (!settings.categories[cat]) continue;
    for (const w of nagiSplit(def.weak)) info.set(w, { cat, point: 1 });
    for (const w of nagiSplit(def.strong)) info.set(w, { cat, point: 2 });
  }
  const main = nagiPattern([...info.keys()]);
  const ignore = nagiPattern(nagiSplit(NAGI_IGNORE));
  const block = nagiPattern(nagiSplit(settings.block));
  const allow = nagiPattern(nagiSplit(settings.allow));

  return (raw) => {
    const text = nagiNormalize(raw);
    if (allow && text.search(allow) >= 0) return null;
    const own = block && text.match(block);
    if (own) return { label: '自分で追加した言葉', words: [...new Set(own)] };
    if (!main) return null;

    const words = [...new Set(text.replace(ignore, ' ').match(main) || [])];
    const points = {};
    let total = 0;
    for (const w of words) {
      const { cat, point } = info.get(w);
      points[cat] = (points[cat] || 0) + point;
      total += point;
    }
    if (!total || total < settings.threshold) return null;
    const top = Object.keys(points).sort((a, b) => points[b] - points[a])[0];
    return { label: NAGI_WORDS[top].label, words };
  };
}

function nagiMergeSettings(saved = {}) {
  return {
    ...NAGI_DEFAULTS,
    ...saved,
    sites: { ...NAGI_DEFAULTS.sites, ...saved.sites },
    categories: { ...NAGI_DEFAULTS.categories, ...saved.categories },
  };
}
