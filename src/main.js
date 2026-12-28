import * as T from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { CONFIG } from './config.js';
import { criarMoto } from './moto.js';
import { criarCidade } from './cidade.js';

const $ = (q, e = document) => e.querySelector(q), $$ = (q, e = document) => [...e.querySelectorAll(q)], raiz = document.documentElement;
const br = (n, c = 2) => n.toLocaleString('pt-BR', { minimumFractionDigits: c, maximumFractionDigits: c }), lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, suave = (t) => t * t * (3 - 2 * t);
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- textos do config ----------
$$('[data-marca]').forEach((e) => (e.textContent = CONFIG.marca)); $('[data-entrada]').textContent = br(CONFIG.entrada); $('[data-depois]').textContent = br(CONFIG.depois); $('[data-prazo]').textContent = CONFIG.prazoMinimo;
$('[data-periodo]').textContent = CONFIG.periodoDepois ?? 'período de cobrança a confirmar'; $('[data-modelo]').textContent = CONFIG.modelo ?? 'Moto ilustrativa. O modelo definitivo entra aqui.';

// ---------- conta da gasolina: só com números de quem usa ----------
const conta = () => { const v = Object.fromEntries($$('.conta input').map((i) => [i.id, Number(i.value)])); for (const k in v) $(`output[for=${k}]`).textContent = k === 'litro' ? `R$ ${br(v[k])}` : `${v[k]} ${{ km: 'km', faz: 'km/l', dias: v[k] === 1 ? 'dia' : 'dias' }[k]}`;
  const semana = (v.km * v.dias / v.faz) * v.litro; $('#semana').textContent = br(semana); $('#mes').textContent = br(semana * 52 / 12); $('#tanque').style.transform = `scaleX(${lim(semana * 52 / 12 / 2500, .02)})`; };
$$('.conta input').forEach((i) => i.addEventListener('input', conta)); conta();

// ---------- conversa de demonstração ----------
const FALAS = [
  { rotulo: 'Pede a moto', hora: '19:40', m: [['c', 'Oi, quero alugar uma moto'], ['n', `Oi! São R$ ${br(CONFIG.entrada)} nas 2 primeiras semanas e depois R$ ${br(CONFIG.depois)}, com seguro e GPS. O prazo mínimo é de ${CONFIG.prazoMinimo}. Em que cidade você roda?`]] },
  { rotulo: 'Combina a entrega', hora: '19:46', m: [['c', 'Campinas'], ['n', 'Vou confirmar a disponibilidade e o prazo para Campinas. Qual endereço fica melhor para receber?']] },
  { rotulo: 'Lê o contrato', hora: 'antes da entrega', m: [['n', 'Seu contrato está aqui para ler com calma: valores, prazo, seguro e devolução. Você só assina quando a moto chegar.'], ['c', 'Li. E o pagamento?'], ['n', 'Na entrega, depois de conferir a moto.']] },
  { rotulo: 'Recebe e assina', hora: 'no dia da entrega', m: [['n', 'A moto chegou. Confira os itens, assine o contrato e pronto.'], ['c', 'Tudo certo. Bora rodar!']] },
];
const passo = (n) => { $$('.passos button').forEach((b, i) => b.setAttribute('aria-pressed', i === n)); $('#quando').textContent = FALAS[n].hora; $('#falas').replaceChildren(...FALAS[n].m.map(([q, t], i) => { const d = document.createElement('p'); d.className = q; d.textContent = t; d.style.animationDelay = `${i * 260}ms`; return d; })); };
$('.passos').replaceChildren(...FALAS.map((f, i) => { const b = document.createElement('button'); b.textContent = f.rotulo; b.onclick = () => passo(i); return b; })); passo(0);
$$('[data-ir]').forEach((b) => b.addEventListener('click', () => $(b.dataset.ir).scrollIntoView({ behavior: calmo ? 'auto' : 'smooth' })));

// ---------- céu, relógio e quadros da câmera (um por seção) ----------
const Q = [ // hora, céu alto, horizonte, sol, câmera, alvo
  { h: 12, a: '#5FB4E8', b: '#DFF1F6', sol: '#FFFFFF', f: 3.2, c: [2.5, 1.35, 4.1], t: [0, .62, 0] },
  { h: 13.5, a: '#5AAAE0', b: '#EAF0EA', sol: '#FFF6E2', f: 3.1, c: [-1.6, .75, 4.5], t: [.05, .62, 0] },
  { h: 16.5, a: '#5C8FD0', b: '#FFD9A6', sol: '#FFD9A0', f: 2.8, c: [1.5, 1.75, 5.2], t: [0, .72, 0] },
  { h: 18.5, a: '#3A3F86', b: '#FF8458', sol: '#FF9A62', f: 2.4, c: [3.7, .8, 2.7], t: [.1, .62, 0] },
  { h: 20, a: '#151B4A', b: '#5E4180', sol: '#9DA6FF', f: 1.5, c: [-3.3, 1.5, 3.7], t: [-.05, .68, 0] },
  { h: 21.5, a: '#0D1238', b: '#2C2F68', sol: '#8E9BFF', f: 1.4, c: [-2.2, 1.55, 3.9], t: [-.4, .95, 0] },
  { h: 23, a: '#080B24', b: '#1E2454', sol: '#8E9BFF', f: 1.5, c: [2.9, 1.05, 3.9], t: [0, .62, 0] },
].map((q) => ({ ...q, a: new T.Color(q.a), b: new T.Color(q.b), sol: new T.Color(q.sol), c: new T.Vector3(...q.c), t: new T.Vector3(...q.t) }));
const secoes = $$('main > section');
const posicao = () => { const y = scrollY + innerHeight / 2; let i = 0; const meio = secoes.map((s) => s.offsetTop + s.offsetHeight / 2); while (i < meio.length - 1 && y > meio[i + 1]) i++; if (y <= meio[0]) return 0; return i >= meio.length - 1 ? i : i + suave(lim((y - meio[i]) / (meio[i + 1] - meio[i]))); };
let p = 0; const cor = new T.Color(), cor2 = new T.Color();
const pinta = () => { const i = Math.min(Q.length - 2, Math.floor(p)), k = p - i, A = Q[i], B = Q[i + 1]; cor.lerpColors(A.a, B.a, k); cor2.lerpColors(A.b, B.b, k); raiz.style.setProperty('--ceu', cor.getStyle()); raiz.style.setProperty('--horizonte', cor2.getStyle()); raiz.style.setProperty('--veu', p > 2.45 ? '#0F1338' : '#EAF3F6'); raiz.dataset.luz = p > 2.45 ? 'noite' : 'dia';
  const h = mix(A.h, B.h, k), m = Math.round(h * 60 / 5) * 5; $('#hora').textContent = `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; $('#rota').style.transform = `scaleY(${lim(p / (Q.length - 1))})`; return { A, B, k }; };

// ---------- cena ----------
function cena() {
  const r = new T.WebGLRenderer({ canvas: $('#cena'), antialias: true, alpha: true, powerPreference: 'high-performance' }); r.toneMapping = T.NeutralToneMapping; r.toneMappingExposure = 1.08; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap;
  const s = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, .1, 90), pm = new T.PMREMGenerator(r); s.environment = pm.fromScene(new RoomEnvironment(), .04).texture; s.fog = new T.Fog('#DFF1F6', 9, 46);
  const sol = new T.DirectionalLight('#fff', 3); sol.position.set(3, 6, 4.5); sol.castShadow = true; sol.shadow.mapSize.set(1024, 1024); Object.assign(sol.shadow.camera, { left: -3, right: 3, top: 3, bottom: -2, near: 1, far: 16 }); sol.shadow.radius = 5; sol.shadow.bias = -.0006; sol.shadow.normalBias = .02; s.add(sol);
  const contra = new T.DirectionalLight('#B9C4FF', 0); contra.position.set(-4, 3.5, 3); s.add(contra);
  const hemi = new T.HemisphereLight('#CFE6FF', '#6A5F70', .9); s.add(hemi);
  const M = criarMoto(), C = criarCidade(); s.add(M.moto, C.g);
  const farol = new T.SpotLight('#FFE9C2', 0, 11, .42, .7, 1.2); farol.position.set(.7, .85, 0); farol.target.position.set(6, 0, 0); s.add(farol, farol.target);
  // contorno do seguro: anel que envolve a moto quando ela se abre
  const anel = new T.Mesh(new T.TorusGeometry(1.55, .012, 8, 160), new T.MeshBasicMaterial({ color: '#FFFFFF', transparent: true, opacity: 0 })); anel.rotation.x = Math.PI / 2; anel.position.y = .05; s.add(anel);
  let W, H, larga, ult = 0, d = 0, vel = 0, luz = 1, parado = false; const cp = new T.Vector3(), ct = new T.Vector3(), v3 = new T.Vector3(), etiquetas = $$('[data-parte]');
  const tam = () => { W = innerWidth; H = innerHeight; larga = W > 900; r.setPixelRatio(Math.min(devicePixelRatio, larga ? 1.75 : 1.5) * luz); r.setSize(W, H, false); cam.aspect = W / H; };
  tam(); addEventListener('resize', tam);
  let lentos = 0;
  const quadro = (t) => {
    const dt = Math.min(.05, (t - ult) / 1000 || .016); if (ult && t - ult > 34) { if (++lentos > 50 && luz > .6) { luz -= .2; lentos = 0; tam(); } } else lentos = Math.max(0, lentos - 1); ult = t;
    const alvo = posicao(); p = calmo ? alvo : p + (alvo - p) * (1 - Math.exp(-dt * 6)); if (Math.abs(alvo - p) < .0005) p = alvo;
    const { A, B, k } = pinta(), abre = suave(lim(1 - Math.abs(p - 2) / .62)), n = lim((p - 2.5) / 1.3);
    // some da frente de um painel cheio no celular
    vel = calmo ? 0 : mix(vel, mix(A.f, B.f, k) * (1 - abre), .06); d += vel * dt * 1.6; C.andar(d + 5); for (const w of M.rodas) w.rotation.z = -d / .32;
    M.abrir(abre); M.moto.position.y = calmo ? 0 : Math.sin(t / 95) * .0035 * lim(vel) + abre * .16; M.moto.rotation.y = abre * (calmo ? 0 : Math.sin(t / 2600) * .14);
    anel.material.opacity = abre * .85; anel.scale.setScalar(mix(.6, 1, abre));
    C.noite(n); M.m.luz.emissiveIntensity = mix(1.2, 5, n); M.m.freio.emissiveIntensity = mix(1.1, 3, n); farol.intensity = n * 34; contra.intensity = n * 1.7; sol.color.lerpColors(A.sol, B.sol, k); sol.intensity = mix(2.3, .9, n); hemi.intensity = mix(.75, .22, n); s.environmentIntensity = mix(.42, .16, n); s.fog.color.copy(cor2); r.toneMappingExposure = 1;
    cp.lerpVectors(A.c, B.c, k); ct.lerpVectors(A.t, B.t, k); const longe = larga ? Math.max(1, 1.55 / cam.aspect) * (1.42 + abre * .2) : 1.95 + Math.max(0, .5 - cam.aspect) * 1.8 + abre * .85; cam.position.copy(cp).sub(ct).multiplyScalar(longe).add(ct); if (!larga) { cam.position.x -= ct.x; ct.x = 0; } cam.lookAt(ct);
    cam.setViewOffset(W, H, larga ? -W * .2 : 0, larga ? -H * .03 : H * .235, W, H); cam.updateProjectionMatrix(); r.render(s, cam);
    for (const e of etiquetas) { const [g, o] = M.alvos[e.dataset.parte]; v3.copy(o); g.localToWorld(v3).project(cam); e.style.transform = `translate(${((v3.x + 1) / 2 * W).toFixed(1)}px,${((1 - v3.y) / 2 * H).toFixed(1)}px)`; e.style.opacity = lim((abre - .72) * 4); }
    if (!parado) requestAnimationFrame(quadro);
  };
  document.addEventListener('visibilitychange', () => { const era = parado; parado = document.hidden; if (era && !parado) { ult = 0; requestAnimationFrame(quadro); } });
  requestAnimationFrame(quadro); raiz.classList.add('pronta');
}
try { cena(); } catch (e) { console.warn('Sem 3D neste aparelho:', e.message); raiz.classList.add('sem3d', 'pronta'); const f = () => { p = posicao(); pinta(); }; addEventListener('scroll', f, { passive: true }); f(); }
