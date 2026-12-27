// 進み具合と写真を主催者へ送る。content.js の link（送り先のURL）が空のときは何もしない
window.makeLink = (url, { recall, keep }) => {
  const L = { on: !!url, places: {}, onchange: null };
  L.token = () => recall('token');
  L.call = async (action, body = {}) => {
    const stop = new AbortController(), timer = setTimeout(() => stop.abort(), 45000);
    let r;
    try { r = await (await fetch(url, { method: 'POST', body: JSON.stringify({ action, ...body }), signal: stop.signal })).json(); }
    catch (e) { throw Object.assign(new Error('net'), { code: 'net' }); }
    finally { clearTimeout(timer); }
    if (r.error) throw Object.assign(new Error(r.error), { code: r.error });
    return r;
  };
  L.mine = async (action, body) => {
    const token = L.token();
    try {
      const r = await L.call(action, { token, ...body });
      if (r.places) { L.places = r.places; if (L.onchange) L.onchange(); }
      return r;
    } catch (e) { if (e.code === 'auth' && L.token() === token) { keep('token', null); if (L.onlost) L.onlost(); } throw e; }
  };
  L.base64 = async (blob) => {
    const b = new Uint8Array(await blob.arrayBuffer()); let s = '';
    for (let i = 0; i < b.length; i += 32768) s += String.fromCharCode(...b.subarray(i, i + 32768));
    return btoa(s);
  };
  L.blob = (data) => new Blob([Uint8Array.from(atob(data), (c) => c.charCodeAt(0))], { type: 'image/jpeg' });
  L.id = () => Date.now().toString(36) + '-' + [...crypto.getRandomValues(new Uint8Array(8))].map((x) => x.toString(16).padStart(2, '0')).join('');
  return L;
};
