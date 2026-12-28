import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

// Moto ilustrativa, feita em código: não representa o modelo real que será alugado.
const V = (x, y, z = 0) => new T.Vector3(x, y, z);
export function criarMoto() {
  const m = {
    casco: new T.MeshPhysicalMaterial({ color: '#FF5A1F', roughness: .32, metalness: .05, clearcoat: 1, clearcoatRoughness: .15 }),
    claro: new T.MeshPhysicalMaterial({ color: '#F4F1EC', roughness: .38, clearcoat: .7 }),
    preto: new T.MeshStandardMaterial({ color: '#17181F', roughness: .6, metalness: .25 }),
    borracha: new T.MeshStandardMaterial({ color: '#111217', roughness: .92 }),
    metal: new T.MeshStandardMaterial({ color: '#AEB6C4', roughness: .26, metalness: .95 }),
    bateria: new T.MeshPhysicalMaterial({ color: '#2B3358', roughness: .35, metalness: .4, clearcoat: .6 }),
    luz: new T.MeshStandardMaterial({ color: '#FFFFFF', emissive: '#FFF3D6', emissiveIntensity: 1.2 }),
    freio: new T.MeshStandardMaterial({ color: '#FF2A2A', emissive: '#FF1E1E', emissiveIntensity: 1.1 }),
    led: new T.MeshStandardMaterial({ color: '#7CF5C4', emissive: '#3EF0A8', emissiveIntensity: 1.6 }),
  };
  const moto = new T.Group(), partes = {}, rodas = [];
  const parte = (n, ex) => { const g = new T.Group(); g.userData.ex = V(...ex); partes[n] = g; moto.add(g); return g; };
  const add = (g, geo, mat, p = [0, 0, 0], r = [0, 0, 0]) => { const o = new T.Mesh(geo, mat); o.position.set(...p); o.rotation.set(...r); o.castShadow = true; o.receiveShadow = true; g.add(o); return o; };
  const tubo = (g, pts, raio, mat, z = 0) => add(g, new T.TubeGeometry(new T.CatmullRomCurve3(pts.map((p) => V(p[0], p[1], p[2] ?? z)), false, 'catmullrom', .35), 40, raio, 12), mat);
  // chapa: contorno em XY com cantos suaves, extrudado em z
  const chapa = (g, pts, larg, mat, z = 0, bev = .018) => {
    const s = new T.Shape(), c = new T.CatmullRomCurve3(pts.map((p) => V(p[0], p[1])), true, 'catmullrom', .22).getPoints(90); s.setFromPoints(c.map((p) => new T.Vector2(p.x, p.y)));
    const geo = new T.ExtrudeGeometry(s, { depth: larg - bev * 2, bevelEnabled: true, bevelSize: bev, bevelThickness: bev, bevelSegments: 5, curveSegments: 24 }); geo.translate(0, 0, -(larg - bev * 2) / 2); return add(g, geo, mat, [0, 0, z]);
  };

  // rodas
  const roda = (g, x) => {
    const w = new T.Group(); w.position.set(x, .32, 0); g.add(w); rodas.push(w);
    add(w, new T.TorusGeometry(.262, .062, 20, 72), m.borracha); for (let i = 0; i < 44; i++) { const a = i / 44 * Math.PI * 2; add(w, new T.BoxGeometry(.016, .012, .1), m.borracha, [Math.cos(a) * .322, Math.sin(a) * .322, 0], [0, 0, a + Math.PI / 2 + (i % 2 ? .35 : -.35)]); }
    add(w, new T.TorusGeometry(.212, .016, 12, 72), m.casco);
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; for (const z of [-.028, .028]) add(w, new T.BoxGeometry(.15, .026, .014), m.preto, [Math.cos(a) * .14, Math.sin(a) * .14, z], [0, 0, a + .22]); }
    add(w, new T.CylinderGeometry(.09, .09, .11, 40), m.preto, [0, 0, 0], [Math.PI / 2, 0, 0]); add(w, new T.CylinderGeometry(.05, .05, .135, 32), m.metal, [0, 0, 0], [Math.PI / 2, 0, 0]);
    add(w, new T.RingGeometry(.1, .155, 48), m.metal, [0, 0, .062]).material.side = T.DoubleSide; return w;
  };
  const tras = parte('tras', [-.5, 0, 0]), frente = parte('frente', [.52, .04, 0]);
  roda(tras, -.66); roda(frente, .7);
  // balança e amortecedor
  for (const z of [-.095, .095]) { tubo(tras, [[-.66, .32], [-.4, .35], [-.12, .36]], .021, m.preto, z); tubo(tras, [[-.5, .37], [-.4, .62]], .017, m.metal, z); add(tras, new T.TorusGeometry(.034, .008, 8, 24), m.casco, [-.455, .48, z], [Math.PI / 2, .38, 0]); }
  // garfo, guidão, farol, para-lama
  for (const z of [-.095, .095]) { tubo(frente, [[.7, .32], [.6, .6], [.5, .88]], .021, m.metal, z); tubo(frente, [[.7, .32], [.63, .52]], .031, m.preto, z); }
  add(frente, new RoundedBoxGeometry(.075, .05, .25, 4, .02), m.preto, [.535, .78, 0], [0, 0, .35]); add(frente, new RoundedBoxGeometry(.075, .045, .25, 4, .02), m.preto, [.495, .9, 0], [0, 0, .35]);
  tubo(frente, [[.38, 1.03, -.36], [.45, 1.04, -.2], [.485, .96, 0], [.45, 1.04, .2], [.38, 1.03, .36]], .014, m.preto); for (const z of [-.33, .33]) { add(frente, new T.CylinderGeometry(.021, .021, .13, 20), m.borracha, [.39, 1.032, z], [Math.PI / 2, 0, z > 0 ? -.35 : .35]); tubo(frente, [[.42, 1.05, z * .82], [.4, 1.18, z * 1.0]], .006, m.preto); add(frente, new T.SphereGeometry(.052, 24, 16), m.preto, [.4, 1.2, z * 1.05]).scale.set(.3, .75, 1.15); }
  chapa(frente, [[.52, .74], [.62, .73], [.655, .82], [.61, .96], [.52, 1.0], [.47, .9]], .2, m.casco, 0, .035);
  add(frente, new RoundedBoxGeometry(.03, .1, .13, 5, .014), m.luz, [.647, .845, 0], [0, 0, .28]); add(frente, new RoundedBoxGeometry(.012, .06, .1, 3, .005), m.led, [.445, 1.015, 0], [0, 0, -.7]);
  { const s = new T.Shape(); s.absarc(0, 0, .365, .35, 2.25, false); s.absarc(0, 0, .345, 2.25, .35, true); const g = new T.ExtrudeGeometry(s, { depth: .11, bevelEnabled: true, bevelSize: .005, bevelThickness: .012, bevelSegments: 3, curveSegments: 40 }); g.translate(0, 0, -.055); add(frente, g, m.casco, [.7, .32, 0]); }

  // quadro (fica parado)
  const quadro = parte('quadro', [0, 0, 0]);
  for (const z of [-.085, .085]) { tubo(quadro, [[.47, .86], [.36, .62], [.24, .3], [-.02, .24], [-.2, .34], [-.3, .62], [-.62, .72]], .02, m.preto, z); tubo(quadro, [[.46, .84], [.2, .73], [-.3, .64]], .02, m.preto, z); }
  add(quadro, new RoundedBoxGeometry(.4, .035, .27, 4, .015), m.preto, [.12, .235, 0]); for (const z of [-.2, .2]) add(quadro, new T.CylinderGeometry(.015, .015, .09, 14), m.metal, [-.1, .32, z * .95], [Math.PI / 2, 0, 0]);
  // bateria
  const bat = parte('bateria', [.02, -.02, .72]); add(bat, new RoundedBoxGeometry(.36, .34, .15, 6, .03), m.bateria, [.09, .44, 0]); for (let i = 0; i < 5; i++) for (const z of [-.078, .078]) add(bat, new RoundedBoxGeometry(.27, .012, .008, 2, .003), m.preto, [.09, .34 + i * .036, z]);
  add(bat, new RoundedBoxGeometry(.15, .018, .16, 3, .006), m.led, [.09, .57, 0]); tubo(bat, [[.0, .61, 0], [.03, .655, 0], [.15, .655, 0], [.18, .61, 0]], .012, m.metal);
  // carenagem: duas laterais que abrem
  for (const l of [-1, 1]) { const c = parte(l < 0 ? 'lateralE' : 'lateralD', [0, .1, l * .42]);
    chapa(c, [[.45, .86], [.18, .8], [-.12, .7], [-.32, .66], [-.24, .56], [-.02, .59], [.2, .58], [.33, .4], [.42, .52]], .05, m.casco, l * .105, .014);
    chapa(c, [[-.16, .55], [-.3, .62], [-.64, .76], [-.72, .8], [-.62, .69], [-.36, .52], [-.2, .44]], .035, m.claro, l * .1, .012); chapa(c, [[.33, .74], [.12, .69], [.12, .655], [.33, .68]], .012, m.claro, l * .134, .004); }
  // banco
  const banco = parte('banco', [-.06, .3, 0]); chapa(banco, [[.2, .8], [.02, .81], [-.2, .77], [-.42, .81], [-.66, .85], [-.68, .8], [-.42, .73], [-.18, .69], [.1, .73]], .24, m.preto, 0, .035);
  add(tras, new RoundedBoxGeometry(.03, .035, .17, 3, .01), m.freio, [-.735, .765, 0]);
  // rastreador, embaixo do banco
  const gps = parte('gps', [-.12, .02, .62]); add(gps, new RoundedBoxGeometry(.13, .05, .1, 4, .014), m.claro, [-.18, .635, 0]); add(gps, new RoundedBoxGeometry(.03, .01, .03, 2, .004), m.led, [-.14, .663, 0]); tubo(gps, [[-.22, .66, .02], [-.24, .69, .03], [-.21, .71, .03]], .005, m.preto);
  // baú
  const bau = parte('bau', [-.4, .5, 0]); add(bau, new RoundedBoxGeometry(.5, .46, .48, 6, .035), m.claro, [-.6, 1.115, 0]); add(bau, new RoundedBoxGeometry(.512, .035, .492, 4, .012), m.casco, [-.6, 1.25, 0]);
  add(bau, new RoundedBoxGeometry(.36, .025, .3, 3, .01), m.preto, [-.6, .872, 0]); for (const z of [-.248, .248]) { const e = add(bau, new T.PlaneGeometry(.3, .13), new T.MeshStandardMaterial({ color: '#E1DCD4', roughness: .7 }), [-.6, 1.09, z], [0, z < 0 ? Math.PI : 0, 0]); e.castShadow = false; }

  const abrir = (e) => { for (const g of Object.values(partes)) g.position.copy(g.userData.ex).multiplyScalar(e); };
  const alvos = { bateria: [bat, V(.09, .5, .08)], gps: [gps, V(-.18, .66, 0)], bau: [bau, V(-.6, 1.36, 0)], seguro: [frente, V(.56, .97, 0)] };
  return { moto, rodas, abrir, alvos, m };
}
