(() => {
  const SITES = {
    youtube: {
      items: [
        'ytd-rich-item-renderer', 'ytd-video-renderer', 'ytd-compact-video-renderer', 'ytd-grid-video-renderer',
        'yt-lockup-view-model', 'ytm-shorts-lockup-view-model-v2', 'ytm-shorts-lockup-view-model', 'ytd-reel-item-renderer',
        'ytd-post-renderer', 'ytd-comment-thread-renderer', 'ytd-comment-view-model',
      ].join(),
      // 返信1件のせいでスレッド全体を消さない
      skipText: 'ytd-comment-replies-renderer, #replies',
      // 返信は親コメントの中にあっても単独で判定する
      nested: 'ytd-comment-replies-renderer ytd-comment-view-model',
    },
    bluesky: {
      items: '[data-testid^="feedItem-by-"], [data-testid^="postThreadItem-by-"]',
      isOpened: (el) => {
        const m = location.pathname.match(/^\/profile\/([^/]+)\/post\//);
        // 開いた投稿そのものには、投稿時刻のリンクが付かない
        return !!m && el.dataset.testid === `postThreadItem-by-${m[1]}`
          && ![...el.querySelectorAll('a[href*="/post/"]')].some((a) => /\/post\/[^/]+$/.test(a.getAttribute('href')));
      },
    },
    x: {
      items: 'article',
      isOpened: (el) => {
        const m = location.pathname.match(/^\/[^/]+\/status\/\d+/);
        return !!m && [...el.querySelectorAll('a[href*="/status/"]')].some((a) => a.getAttribute('href') === m[0]);
      },
    },
  };
  const host = location.hostname;
  const siteKey = host.endsWith('youtube.com') ? 'youtube' : host === 'bsky.app' ? 'bluesky' : 'x';
  const site = SITES[siteKey];

  const INLINE = new Set(['SPAN', 'A', 'B', 'I', 'EM', 'STRONG', 'MARK', 'YT-FORMATTED-STRING']);
  const NO_TEXT = 'button, svg, script, style, time, [role="button"], tp-yt-paper-tooltip';

  let settings = null;
  let judge = null;
  let active = false;
  let lastUrl = location.href;
  let count = 0;
  const seen = new WeakMap(); // 要素 → 最後に判定した文章
  const revealed = new WeakMap(); // 要素 → 自分で開いたときの文章
  const recent = [];

  function readText(root) {
    const out = [];
    let lastBlock = null;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
      acceptNode(n) {
        if (n.nodeType === Node.TEXT_NODE) return NodeFilter.FILTER_ACCEPT;
        if (n.matches(NO_TEXT) || (site.skipText && n.matches(site.skipText))) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_SKIP;
      },
    });
    while (walker.nextNode()) {
      const value = walker.currentNode.nodeValue;
      if (!value.trim()) continue;
      let block = walker.currentNode.parentElement;
      while (block !== root && INLINE.has(block.tagName)) block = block.parentElement;
      if (lastBlock && block !== lastBlock) out.push('\n');
      lastBlock = block;
      out.push(value);
    }
    return out.join('');
  }

  // 入れ子の場合は外側を1件として扱う
  function toItem(el) {
    let item = el && el.closest(site.items);
    while (item) {
      if (site.nested && item.matches(site.nested)) return item;
      const outer = item.parentElement && item.parentElement.closest(site.items);
      if (!outer) return item;
      item = outer;
    }
    return null;
  }

  function show(el) {
    delete el.dataset.nagi;
    delete el.dataset.nagiLabel;
  }

  function check(el) {
    const text = readText(el);
    if (seen.get(el) === text) return;
    seen.set(el, text);
    if (revealed.get(el) === text || (site.isOpened && site.isOpened(el))) return show(el);
    const hit = judge(text);
    if (!hit) return show(el);
    if (!el.dataset.nagi) count++;
    el.dataset.nagi = settings.mode;
    el.dataset.nagiLabel = `非表示：${hit.label}（クリックで表示）`;
    const summary = text.replace(/\s+/g, ' ').trim().slice(0, 90);
    if (!recent.some((r) => r.text === summary)) {
      recent.unshift({ text: summary, label: hit.label, words: hit.words.slice(0, 6) });
      recent.length = Math.min(recent.length, 30);
    }
  }

  function checkAll(root) {
    const items = new Set();
    for (const el of root.querySelectorAll(site.items)) items.add(toItem(el));
    items.forEach(check);
  }

  function rescan() {
    for (const el of document.querySelectorAll(site.items)) seen.delete(el);
    checkAll(document);
  }

  const observer = new MutationObserver((records) => {
    if (location.href !== lastUrl) {
      lastUrl = location.href;
      rescan();
      return;
    }
    const items = new Set();
    for (const r of records) {
      const base = r.target.nodeType === Node.ELEMENT_NODE ? r.target : r.target.parentElement;
      const own = toItem(base);
      if (own) items.add(own);
      for (const n of r.addedNodes) {
        if (n.nodeType !== Node.ELEMENT_NODE) continue;
        if (n.matches(site.items)) items.add(toItem(n));
        for (const el of n.querySelectorAll(site.items)) items.add(toItem(el));
      }
    }
    items.forEach((el) => el && el.isConnected && check(el));
  });

  function apply(saved) {
    settings = nagiMergeSettings(saved);
    judge = nagiCreateJudge(settings);
    observer.disconnect();
    active = settings.enabled && settings.sites[siteKey];
    count = 0;
    recent.length = 0;
    document.querySelectorAll('[data-nagi]').forEach(show);
    if (!active) return;
    observer.observe(document, { childList: true, characterData: true, subtree: true });
    rescan();
  }

  // 折りたたみ表示をクリックしたら中身を出す（リンク先へは飛ばない）
  document.addEventListener('click', (e) => {
    const el = e.target instanceof Element && e.target.closest('[data-nagi="fold"]');
    if (!el) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    revealed.set(el, seen.get(el));
    show(el);
  }, true);

  chrome.storage.local.get('settings').then((r) => apply(r.settings));
  chrome.storage.onChanged.addListener((changes) => {
    if (changes.settings) apply(changes.settings.newValue);
  });
  chrome.runtime.onMessage.addListener((msg, _sender, reply) => {
    if (msg === 'nagi-status') reply({ active, count, recent });
  });
})();
