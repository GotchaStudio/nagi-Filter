const $ = (id) => document.getElementById(id);
const groups = document.querySelectorAll('[data-group]');
let settings;

async function save() {
  settings.enabled = $('enabled').checked;
  settings.threshold = Number($('threshold').value);
  settings.mode = $('mode').value;
  settings.block = $('block').value;
  settings.allow = $('allow').value;
  for (const box of groups) settings[box.dataset.group][box.value] = box.checked;
  await chrome.storage.local.set({ settings });
  setTimeout(showStatus, 150);
}

async function showStatus() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  let state = null;
  try {
    state = await chrome.tabs.sendMessage(tab.id, 'nagi-status');
  } catch {
    // 対象外のページには受け手がいない
  }
  $('status').textContent = !state
    ? '対象サイトのタブで開くと、消した件数が出ます。'
    : state.active ? `このタブで ${state.count} 件消しました。` : 'このサイトでは休止中です。';
  const rows = (state ? state.recent : []).map((r) => {
    const li = document.createElement('li');
    const why = document.createElement('small');
    li.textContent = r.text;
    why.textContent = `${r.label}：${r.words.join('、')}`;
    li.append(why);
    return li;
  });
  $('recent').replaceChildren(...rows);
}

chrome.storage.local.get('settings').then((r) => {
  settings = nagiMergeSettings(r.settings);
  $('enabled').checked = settings.enabled;
  $('threshold').value = settings.threshold;
  $('mode').value = settings.mode;
  $('block').value = settings.block;
  $('allow').value = settings.allow;
  for (const box of groups) box.checked = settings[box.dataset.group][box.value];
  document.addEventListener('change', save);
  // 入力途中でポップアップを閉じても失われないように、打つたびに保存する
  for (const id of ['block', 'allow']) $(id).addEventListener('input', save);
  showStatus();
});
