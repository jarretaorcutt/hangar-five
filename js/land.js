// Northern Nevada in real elevation data, used on the map table and outside the hangar door.
import { T, mat } from './engine.js';
import { TERRAIN, BOUNDS as B } from './terrain-data.js';
let data = null;
export async function loadLand() {
  if (data) return data;
  const im = new Image(); im.src = TERRAIN; await im.decode();
  const c = document.createElement('canvas'); c.width = B.w; c.height = B.h; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0);
  const d = g.getImageData(0, 0, B.w, B.h).data, h = new Float32Array(B.w * B.h), lake = new Uint8Array(B.w * B.h);
  for (let i = 0; i < h.length; i++) { h[i] = (d[i * 4] * 256 + d[i * 4 + 1]) / 8 + 900; lake[i] = d[i * 4 + 2] > 128; }
  return data = { h, lake };
}
const merc = l => Math.asinh(Math.tan(l * Math.PI / 180));
export const frac = (lon, lat) => [(lon - B.west) / (B.east - B.west), (merc(B.north) - merc(lat)) / (merc(B.north) - merc(B.south))];
export function heightAt(lon, lat) { const [u, v] = frac(lon, lat); return data.h[Math.min(B.h - 1, Math.max(0, Math.round(v * (B.h - 1)))) * B.w + Math.min(B.w - 1, Math.max(0, Math.round(u * (B.w - 1))))]; }
// width in scene units; k = height exaggeration in units per metre
export function makeLand(width = 12, k = .00055, base = 1150, skip = 1) {
  const D = width * B.h / B.w, nx = Math.ceil((B.w - 1) / skip), ny = Math.ceil((B.h - 1) / skip), g = new T.PlaneGeometry(width, D, nx, ny); g.rotateX(-Math.PI / 2);
  const p = g.attributes.position, col = new Float32Array(p.count * 3), c = new T.Color(), a = new T.Color();
  const ramp = [[1150, '#e4d6b8'], [1300, '#d3bd92'], [1550, '#b09a6c'], [1850, '#8b8a5c'], [2200, '#5f7450'], [2600, '#7d7a6c'], [3000, '#d9dcdc'], [3500, '#ffffff']];
  for (let i = 0; i < p.count; i++) {
    const n = Math.round(Math.floor(i / (nx + 1)) * (B.h - 1) / ny) * B.w + Math.round(i % (nx + 1) * (B.w - 1) / nx), h = data.h[n]; p.setY(i, (h - base) * k);
    if (data.lake[n]) c.set('#2378a8'); else { let j = 0; while (j < ramp.length - 2 && h > ramp[j + 1][0]) j++; const t = Math.min(1, Math.max(0, (h - ramp[j][0]) / (ramp[j + 1][0] - ramp[j][0]))); c.set(ramp[j][1]).lerp(a.set(ramp[j + 1][1]), t); }
    col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
  }
  g.setAttribute('color', new T.BufferAttribute(col, 3)); g.computeVertexNormals();
  const m = new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: .92 })); m.receiveShadow = true; m.castShadow = true;
  const place = (lon, lat, up = 0) => { const [u, v] = frac(lon, lat); return new T.Vector3((u - .5) * width, (heightAt(lon, lat) - base) * k + up, (v - .5) * D); };
  return { mesh: m, place, D };
}
