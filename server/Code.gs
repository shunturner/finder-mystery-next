// 進み具合と写真を受け取る側（Google Apps Script）。スプシとフォルダは、動かした人のアカウントに作られ、共有はしない
// 最初に1回 setup を実行すると、スプシ・フォルダ・2つのパスコードができる（実行ログに出る）
var PLACES = ['shujin', 'deshi', 'nakama', 'kisha', 'shushuka']; // ○×をつける写真
var OTHERS = ['team', 'walk', 'city'];                            // 届くだけの写真
var MEMBER_HEAD = ['合言葉（さわらない）', '日付', 'チーム', '名前', '今いるところ', '画面', '最後に進んだ時刻', 'ヒント', '間違えた回数'];
var PHOTO_HEAD = ['番号（さわらない）', '日付', 'チーム', '名前', '種類', '写真', '届いた時刻', '判定', '判定した時刻', 'ファイル（さわらない）', 'リンク'];

function setup() {
  var props = PropertiesService.getScriptProperties();
  if (!props.getProperty('SHEET')) {
    var book = SpreadsheetApp.create('謎解きミート 進み具合と写真');
    var m = book.getSheets()[0]; m.setName('進み具合'); m.appendRow(MEMBER_HEAD); m.setFrozenRows(1);
    var p = book.insertSheet('写真'); p.appendRow(PHOTO_HEAD); p.setFrozenRows(1);
    var folder = DriveApp.createFolder('謎解きミートの写真');
    props.setProperties({
      SHEET: book.getId(), FOLDER: folder.getId(),
      JOIN_CODE: String(100000 + parseInt(Utilities.getUuid().slice(0, 8), 16) % 900000),
      HOST_CODE: Utilities.getUuid().replace(/-/g, '').slice(0, 12),
    });
  }
  Logger.log('参加者のパスコード: ' + props.getProperty('JOIN_CODE') + '\nshunのパスコード: ' + props.getProperty('HOST_CODE')
    + '\nスプシ: https://docs.google.com/spreadsheets/d/' + props.getProperty('SHEET'));
}

function doPost(e) {
  var out;
  try {
    var q = JSON.parse(e.postData.contents);
    out = Object.prototype.hasOwnProperty.call(ACTIONS, q.action) ? ACTIONS[q.action](q) : { error: 'unknown' };
  } catch (err) {
    if (!err || !err.code) console.error(err);
    out = { error: err && err.code ? err.code : 'server' };
  }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}

// ---------- 部品 ----------
function fail(code) { var e = new Error(code); e.code = code; throw e; }
function prop(k) { return PropertiesService.getScriptProperties().getProperty(k); }
function sheet(name) { return SpreadsheetApp.openById(prop('SHEET')).getSheetByName(name); }
function rows(name) { return sheet(name).getDataRange().getValues().slice(1); }
// 「=」で始まる名前が式として動いたり、数字や日付に変わったりしないように、文字として書く
function txt(v, max) { return "'" + String(v == null ? '' : v).slice(0, max || 60); }
function clean(v, max) { return String(v == null ? '' : v).replace(/\s+/g, ' ').trim().slice(0, max); }
function today() { return Utilities.formatDate(new Date(), 'Asia/Tokyo', 'yyyy-MM-dd'); }
function time(v) { return v instanceof Date ? v.getTime() : null; }
function locked(work) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try { var r = work(); SpreadsheetApp.flush(); return r; } finally { lock.releaseLock(); }
}
function member(q) {
  var list = rows('進み具合'), t = String(q.token || '');
  for (var i = 0; t && i < list.length; i++) if (String(list[i][0]) === t) return { row: i + 2, day: String(list[i][1]), team: String(list[i][2]), name: String(list[i][3]) };
  fail('auth');
}
function host(q) { if (!prop('HOST_CODE') || String(q.code || '') !== prop('HOST_CODE')) fail('auth'); }
function join(q) { if (!prop('JOIN_CODE') || clean(q.code, 40).normalize('NFKC') !== prop('JOIN_CODE')) fail('code'); }
function teams() {
  var d = today(), seen = [];
  rows('進み具合').forEach(function (r) { if (String(r[1]) === d && seen.indexOf(String(r[2])) < 0) seen.push(String(r[2])); });
  return seen;
}
function photoOf(r) { return { id: String(r[0]), day: String(r[1]), team: String(r[2]), name: String(r[3]), key: String(r[4]), label: String(r[5]), at: time(r[6]), status: String(r[7]) }; }
// 場所ごとの、いちばん新しい写真
function latest(day, team) {
  var out = {};
  rows('写真').map(photoOf).forEach(function (p) { if (p.day === day && p.team === team && PLACES.indexOf(p.key) >= 0) out[p.key] = { id: p.id, status: p.status, name: p.name }; });
  return out;
}
function image(id, ok) {
  var r = rows('写真').filter(function (x) { return String(x[0]) === String(id); })[0];
  if (!r || !ok(photoOf(r))) fail('none');
  return { data: Utilities.base64Encode(DriveApp.getFileById(String(r[9])).getBlob().getBytes()) };
}

// ---------- サイトからの呼び出し ----------
var ACTIONS = {
  // 参加者：パスコードを確かめて、今日のチームを返す
  teams: function (q) { join(q); return { teams: teams() }; },
  join: function (q) {
    join(q);
    var name = clean(q.name, 20), team = clean(q.team, 20);
    if (!name || !team) fail('empty');
    return locked(function () {
      var d = today();
      if (rows('進み具合').some(function (r) { return String(r[1]) === d && String(r[2]) === team && String(r[3]) === name; })) fail('name');
      var token = Utilities.getUuid();
      sheet('進み具合').appendRow([txt(token), txt(d), txt(team), txt(name), txt('参加した'), '', new Date(), txt('まだ'), 0]);
      return { token: token, team: team, name: name };
    });
  },
  // 参加者：進み具合を送り、写真の判定を受け取る
  sync: function (q) {
    var m = member(q);
    if (q.at) locked(function () {
      sheet('進み具合').getRange(m.row, 5, 1, 5).setValues([[txt(q.at), txt(q.page, 10), new Date(), txt(q.hint, 20), Math.max(0, Math.floor(+q.miss) || 0)]]);
    });
    return { places: latest(m.day, m.team) };
  },
  photo: function (q) {
    var m = member(q), key = String(q.key), judge = PLACES.indexOf(key) >= 0, id = String(q.id || '');
    if ((!judge && OTHERS.indexOf(key) < 0) || !/^[0-9a-z-]{8,40}$/.test(id)) fail('bad');
    if (typeof q.data !== 'string' || q.data.length > 8000000 || q.data.slice(0, 4) !== '/9j/') fail('image');
    return locked(function () {
      var now = latest(m.day, m.team);
      // 同じ写真の送り直しと、確認中・○のあとの写真は増やさない
      var twice = rows('写真').some(function (r) { return String(r[0]) === id; });
      if (twice || (judge && now[key] && now[key].status !== '×')) return { places: now };
      var label = clean(q.label, 40);
      var file = DriveApp.getFolderById(prop('FOLDER')).createFile(Utilities.newBlob(Utilities.base64Decode(q.data), 'image/jpeg', [m.day, m.team, label, m.name].join('_') + '.jpg'));
      var status = judge ? '確認中' : '';
      sheet('写真').appendRow([txt(id), txt(m.day), txt(m.team), txt(m.name), txt(key), txt(label), new Date(), txt(status), '', txt(file.getId(), 200), file.getUrl()]);
      if (judge) now[key] = { id: id, status: status, name: m.name };
      return { places: now };
    });
  },
  image: function (q) { var m = member(q); return image(q.id, function (p) { return p.day === m.day && p.team === m.team && PLACES.indexOf(p.key) >= 0; }); },

  // shun：今日の全員の進み具合と写真
  board: function (q) {
    host(q);
    var d = today();
    return {
      members: rows('進み具合').filter(function (r) { return String(r[1]) === d; }).map(function (r) { return { team: String(r[2]), name: String(r[3]), at: String(r[4]), page: String(r[5]), time: time(r[6]), hint: String(r[7]), miss: +r[8] || 0 }; }),
      photos: rows('写真').map(photoOf).filter(function (p) { return p.day === d; }),
    };
  },
  view: function (q) { host(q); return image(q.id, function () { return true; }); },
  // いちばん新しい写真だけ。×は、撮り直しが届く前なら○に変えられる。○は、チームが先へ進むので変えられない
  judge: function (q) {
    host(q);
    if (q.mark !== '○' && q.mark !== '×') fail('bad');
    return locked(function () {
      var list = rows('写真');
      for (var i = 0; i < list.length; i++) {
        var p = photoOf(list[i]);
        if (p.id !== String(q.id)) continue;
        var now = latest(p.day, p.team)[p.key];
        if (!now || now.id !== p.id || p.status === '○') fail('late');
        sheet('写真').getRange(i + 2, 8, 1, 2).setValues([[txt(q.mark), new Date()]]);
        return { ok: true };
      }
      fail('none');
    });
  },
};
