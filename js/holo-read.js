// Unpacks holo/<lesson>.bin for js/holo.js, in a worker.
const HERE = new URL('../holo/', import.meta.url), STRIDE = 12, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
/** Loads one file. A busy server or a dropped line gets three more tries, a little later each time. A file that is not there does not. */
async function get(name) {
  for (let i = 0; ; i++) {
    let no; try { const r = await fetch(new URL(name + '.bin', HERE)); if (r.ok) return await r.arrayBuffer(); no = new Error(name + ': ' + r.status); no.last = r.status < 500 && r.status !== 429 && r.status !== 408; } catch (e) { no = e; }
    if (no.last || i === 3) throw no; await new Promise(go => setTimeout(go, [400, 1500, 4000][i] * (.75 + Math.random() / 2)));
  }
}
/** One file: the points of a model, sorted by part, as differences. Returns 12 bytes a point: place, facing, part, edge. */
async function read(name) {
  const b = await new Response(new Blob([await get(name)]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(), u = new Uint8Array(b), h = new DataView(b).getUint32(0, true);
  const head = JSON.parse(new TextDecoder().decode(u.subarray(4, 4 + h))), n = head.n, d = u.subarray(4 + h), out = new ArrayBuffer(n * STRIDE), S = new Int16Array(out), B = new Int8Array(out);
  for (let a = 0; a < 3; a++) { let v = 0; const lo = a * 2 * n, hi = lo + n; for (let i = 0; i < n; i++) { const z = d[lo + i] | d[hi + i] << 8; v += z & 1 ? -(z + 1 >> 1) : z >> 1; S[i * 6 + a] = clamp((v + Math.random() - .5 - 2047.5) * 16, -32767, 32767); } }
  let i = 0, j = n * 6, x = 0, y = 0; const faces = head.r.reduce((s, q) => s + q[1], 0), P = head.p || read.parts[name.replace(/-2$/, '')];
  head.r.forEach(([edges, flat], part) => {
    const c = P[part];
    for (let k = 0; k < edges + flat; k++, i++) {
      let X, Y, Z;
      if (k < edges) { X = S[i * 6] / 32767 - c[0]; Y = S[i * 6 + 1] / 32767 - c[1]; Z = S[i * 6 + 2] / 32767 - c[2]; }
      else { x = x + d[j] & 63; y = y + d[j + faces] & 63; j++; X = x / 31.5 - 1; Y = y / 31.5 - 1; Z = 1 - Math.abs(X) - Math.abs(Y); if (Z < 0) { const q = X; X = (1 - Math.abs(Y)) * (q < 0 ? -1 : 1); Y = (1 - Math.abs(q)) * (Y < 0 ? -1 : 1); } }
      const l = 126 / (Math.hypot(X, Y, Z) || 1), o = i * STRIDE; B[o + 6] = X * l; B[o + 7] = Y * l; B[o + 8] = Z * l; B[o + 9] = part; B[o + 10] = k < edges ? 1 : 0;
    }
  });
  if (head.p) read.parts[name] = head.p;
  return { ...head, data: out };
}
read.parts = {};
onmessage = async ({ data: name }) => { try { const m = await read(name); postMessage({ ...m, name }, [m.data]); } catch (e) { postMessage({ name, error: String(e) }); } };
