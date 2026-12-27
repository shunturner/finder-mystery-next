// shun専用。届いた写真に○×をつけ、全員の進み具合を見る
(() => {
  const $ = (id) => document.getElementById(id), app = $('app'), G = window.GAME;
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const store = 'finder2nd_host';
  const LINK = makeLink(G.link, { recall: () => null, keep: () => {} });
  let code = '', board = null, sign = '', busy = false, timer;
  try { code = localStorage.getItem(store) || ''; } catch (e) { /* 毎回入れる */ }
  const pics = {}; // 写真の番号 → 画像のURL
  const pic = (id) => (pics[id] = pics[id] || LINK.call('view', { code, id }).then((r) => URL.createObjectURL(LINK.blob(r.data))).catch((e) => { delete pics[id]; throw e; }));
  const clock = (t) => (t ? new Date(t).toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit' }) : '');
  const error = (m) => { if ($('error')) $('error').textContent = m; };
  const zoom = (src) => { $('zoom').querySelector('img').src = src; $('zoom').showModal(); };
  $('zoom').onclick = () => $('zoom').close();

  const login = (message = '') => {
    clearTimeout(timer); document.title = '写真の確認'; sign = '';
    app.innerHTML = `<h1>写真の確認</h1><form class="card"><label for="code">shunのパスコード</label><input id="code" type="password" autocomplete="current-password" required><p id="error" role="alert">${esc(message)}</p><button class="ok">開く</button></form>`;
    app.querySelector('form').onsubmit = (e) => { e.preventDefault(); code = $('code').value.trim(); error(''); load(); };
  };
  const load = async () => {
    clearTimeout(timer);
    const used = code;
    try {
      const got = await LINK.call('board', { code });
      if (used !== code) return;
      board = got;
      try { localStorage.setItem(store, code); } catch (e) { /* 毎回入れる */ }
      draw(); error('');
    } catch (e) {
      if (e.code === 'auth') { code = ''; try { localStorage.removeItem(store); } catch (x) { /* なし */ } login('パスコードが違います'); return; }
      error('つながりません。電波を確かめてください。自動でつなぎ直します');
    }
    if (code) timer = setTimeout(load, 5000);
  };
  const judge = async (id, mark, box) => {
    if (busy) return;
    busy = true; box.querySelectorAll('button').forEach((b) => { b.disabled = true; });
    let m = '';
    try { await LINK.call('judge', { code, id, mark }); } catch (e) { m = e.code === 'late' ? 'この写真は、もう判定が変えられません' : '判定を送れませんでした。もう一度押してください'; }
    busy = false; sign = ''; await load(); if (m) error(m);
  };
  const draw = () => {
    const wait = board.photos.filter((p) => p.status === '確認中'), minute = Math.floor(Date.now() / 60000);
    document.title = `${wait.length ? `(${wait.length}) ` : ''}写真の確認`;
    const now = JSON.stringify([board, minute]);
    if (now === sign || busy) return;
    sign = now;
    const open = new Set([...app.querySelectorAll('.photos .open')].map((x) => x.dataset.id));
    const newest = {}; board.photos.forEach((p) => { newest[`${p.team}/${p.key}`] = p.id; });
    const teams = [...new Set(board.members.map((m) => m.team))];
    app.innerHTML = `<h1>写真の確認</h1><p id="error" role="alert"></p>
      <h2>確認待ち ${wait.length}枚</h2>${wait.length ? '' : '<p class="card">いま待っている写真はありません</p>'}
      ${wait.map((p) => `<section class="card" data-wait="${esc(p.id)}"><p class="who">${esc(p.team)}　${esc(p.label)}</p><p class="small">${esc(p.name)}さんが ${clock(p.at)} に送信</p><div class="pic"><p class="blank">写真を読み込んでいます…</p></div>
        <p class="talk">${esc((G.people.find((x) => x.id === p.key) || {}).talk)}</p><div class="two"><button data-mark="×" aria-label="×にする">×</button><button class="ok" data-mark="○" aria-label="○にする">○</button></div></section>`).join('')}
      ${teams.map((t) => `<h2>${esc(t)}</h2><section class="card"><div>${board.members.filter((m) => m.team === t).map((m) => {
        const ago = Math.floor((Date.now() - m.time) / 60000);
        return `<div class="member"><span class="who">${esc(m.name)}</span><span class="small">${esc(m.page)}</span><span>${esc(m.at)}</span><span class="small${ago >= 15 ? ' late' : ''}">${ago < 1 ? 'たった今' : `${ago}分前`}</span><span class="small">ヒント ${esc(m.hint)}・間違い ${m.miss}回</span></div>`; }).join('')}</div>
        <div class="photos">${board.photos.filter((p) => p.team === t && p.status !== '確認中').reverse().map((p) => `<div data-id="${esc(p.id)}"><button type="button" class="see">${p.status ? `${p.status}　` : ''}${esc(p.label)}　<span class="small">${esc(p.name)}・${clock(p.at)}</span></button>${p.status === '×' && newest[`${t}/${p.key}`] === p.id ? '<button type="button" class="fix">○に変える</button>' : ''}<div class="pic"></div></div>`).join('')}</div></section>`).join('')}
      ${teams.length ? '' : '<p class="card">今日の参加者は、まだいません</p>'}<button type="button" id="out">このスマホでの表示を終える</button>`;
    const show = async (box, id) => {
      const at = box.querySelector('.pic');
      try { const src = await pic(id); at.innerHTML = '<img alt="届いた写真">'; at.firstChild.src = src; at.firstChild.onclick = () => zoom(src); }
      catch (e) { at.innerHTML = '<button type="button">写真を読み込めませんでした。もう一度読み込む</button>'; at.firstChild.onclick = () => show(box, id); }
    };
    app.querySelectorAll('[data-wait]').forEach((box) => { show(box, box.dataset.wait); box.querySelectorAll('[data-mark]').forEach((b) => { b.onclick = () => judge(box.dataset.wait, b.dataset.mark, box); }); });
    app.querySelectorAll('.photos > [data-id]').forEach((box) => {
      const { id } = box.dataset, see = () => { box.classList.add('open'); show(box, id); };
      if (open.has(id)) see();
      box.querySelector('.see').onclick = () => { if (box.classList.toggle('open')) see(); else box.querySelector('.pic').innerHTML = ''; };
      if (box.querySelector('.fix')) box.querySelector('.fix').onclick = () => judge(id, '○', box);
    });
    $('out').onclick = () => { code = ''; try { localStorage.removeItem(store); } catch (e) { /* なし */ } login(); };
  };
  document.addEventListener('visibilitychange', () => { if (!document.hidden && code) load(); });
  if (!LINK.on) app.innerHTML = '<h1>写真の確認</h1><p class="card">送り先がまだ設定されていません</p>';
  else if (code) { app.innerHTML = '<h1>写真の確認</h1><p id="error" role="alert"></p><p class="card">読み込んでいます…</p>'; load(); } else login();
})();
