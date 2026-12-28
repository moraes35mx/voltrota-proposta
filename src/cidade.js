import * as T from 'three';
// Rua e cidade em blocos repetidos (InstancedMesh): poucas chamadas de desenho, roda em celular.
let s = 7; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
export function criarCidade() {
  const g = new T.Group(), COMP = 72, o = new T.Object3D(), camadas = [];
  const asfalto = new T.Mesh(new T.PlaneGeometry(160, 60), new T.MeshStandardMaterial({ color: '#4A4E5E', roughness: .95 })); asfalto.rotation.x = -Math.PI / 2; asfalto.position.z = 26; asfalto.receiveShadow = true; g.add(asfalto);
  const calcada = new T.Mesh(new T.BoxGeometry(160, .14, 5), new T.MeshStandardMaterial({ color: '#A9A7AE', roughness: .95 })); calcada.position.set(0, .07, -6); calcada.receiveShadow = true; g.add(calcada);
  const inst = (geo, mat, n, vel, por) => { const m = new T.InstancedMesh(geo, mat, n * 2), it = []; for (let i = 0; i < n; i++) it.push(por(i)); m.frustumCulled = false; g.add(m);
    for (let k = 0; k < 2; k++) it.forEach((p, i) => { o.position.set(p.x + k * COMP, p.y, p.z); o.scale.set(p.sx ?? 1, p.sy ?? 1, p.sz ?? 1); o.updateMatrix(); m.setMatrixAt(i + k * n, o.matrix); if (p.cor) m.setColorAt(i + k * n, p.cor); }); camadas.push([m, vel]); return m; };
  inst(new T.BoxGeometry(1.7, .012, .13), new T.MeshStandardMaterial({ color: '#F6F4EF', roughness: .8 }), 18, 1, (i) => ({ x: i * 4, y: .006, z: -1.55 }));
  const cores = ['#D9D3E2', '#C5CBDD', '#E6D6CF', '#B9C2D8', '#EADFD3', '#CFC6DB'].map((c) => new T.Color(c)), predios = [], janelas = [];
  for (let x = 0; x < COMP; ) { const w = 3.2 + rnd() * 3.4, h = 3 + rnd() * 6.5, p = { x: x + w / 2, y: h / 2, z: -11.5 - rnd() * 1.6, sx: w - .22, sy: h, sz: 5, cor: cores[predios.length % 6] }; predios.push(p);
    for (let yy = 1.5; yy < h - .7; yy += 1.25) for (let xx = .75; xx < w - .6; xx += 1.05) if (rnd() > .28) janelas.push({ x: x + xx, y: yy, z: p.z + 2.52 }); x += w; }
  // ajusta o último para fechar a volta sem emenda
  const ult = predios.at(-1), sobra = ult.x + ult.sx / 2 - COMP + .11; if (sobra > 0) { ult.x -= sobra / 2; ult.sx -= sobra; for (let i = janelas.length; i--;) if (janelas[i].x > COMP - .5) janelas.splice(i, 1); }
  const vidro = new T.MeshStandardMaterial({ color: '#7F8FB5', emissive: '#FFC27A', emissiveIntensity: 0, roughness: .3 });
  inst(new T.BoxGeometry(1, 1, 1), new T.MeshStandardMaterial({ roughness: .95 }), predios.length, 1, (i) => predios[i]);
  inst(new T.BoxGeometry(.56, .72, .04), vidro, janelas.length, 1, (i) => janelas[i]);
  inst(new T.BoxGeometry(1, 1, 1), new T.MeshStandardMaterial({ color: '#B5B4CC', roughness: 1 }), 16, .45, (i) => { const h = 9 + rnd() * 11; return { x: i * 4.5 + rnd(), y: h / 2, z: -26 - rnd() * 4, sx: 3.6 + rnd() * 2, sy: h, sz: 3 }; });
  const poste = new T.MeshStandardMaterial({ color: '#2A2D3D', roughness: .6 }), lampada = new T.MeshStandardMaterial({ color: '#FFF1D0', emissive: '#FFD08A', emissiveIntensity: 0 });
  inst(new T.CylinderGeometry(.045, .06, 4.4, 10), poste, 8, 1, (i) => ({ x: i * 9 + 3, y: 2.2, z: -4.1 })); inst(new T.BoxGeometry(.07, .07, 1.2), poste, 8, 1, (i) => ({ x: i * 9 + 3, y: 4.4, z: -3.6 })); inst(new T.BoxGeometry(.2, .05, .5), lampada, 8, 1, (i) => ({ x: i * 9 + 3, y: 4.35, z: -3.1 }));
  const copa = new T.MeshStandardMaterial({ color: '#4E8F6C', roughness: 1, flatShading: true });
  inst(new T.CylinderGeometry(.07, .1, 1.5, 8), new T.MeshStandardMaterial({ color: '#6B5147', roughness: 1 }), 8, 1, (i) => ({ x: i * 9 + 7.4, y: .85, z: -5.6 })); inst(new T.IcosahedronGeometry(.95, 1), copa, 8, 1, (i) => ({ x: i * 9 + 7.4, y: 2.25, z: -5.6, sx: 1 + (i % 3) * .12, sy: .95, sz: 1 }));
  return { g, andar: (d) => { for (const [m, v] of camadas) m.position.x = -((d * v) % COMP) - COMP * .62; }, noite: (n) => { vidro.emissiveIntensity = n * 1.5; vidro.color.set('#7F8FB5').lerp(new T.Color('#3A3550'), n); lampada.emissiveIntensity = n * 3; } };
}
