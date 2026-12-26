// Pune pe platou un obiect făcut din piese: îl desface, scoate în față o piesă și mișcă bucățile mobile.
import { T, material, studio } from './forme.js';

export function vitrina(pl, model, { umbra = true } = {}) {
  const rad = new T.Group(), g = [], mob = {}; pl.scena.add(rad); pl.r.toneMapping = T.NeutralToneMapping; pl.r.toneMappingExposure = 1.02; pl.scena.environment = pl.studio ||= studio(pl.r); pl.scena.environmentIntensity = .62; pl.hemi.intensity = .5; pl.soare.intensity = 2; pl.contra.intensity = .35;
  model.parti.forEach((p, i) => {
    const G = new T.Group(), m = material(); G.userData = { i, m, d: new T.Vector3(...p.d), k: 0 }; const pune = (c, la) => { if (!c.p.length) return; const x = new T.Mesh(c.geo(), m); x.castShadow = x.receiveShadow = true; x.userData.i = i; la.add(x); }; pune(p.c, G);
    for (const b of p.mob) { const S = new T.Group(); S.position.set(...b.pivot); if (b.rot) S.rotation.set(...b.rot); S.userData.p0 = S.position.clone(); S.userData.r0 = S.rotation.clone(); pune(b.c, S); G.add(S); (mob[b.nume] ||= []).push(S); } rad.add(G); g.push(G);
  });
  const cutie = () => new T.Box3().setFromObject(rad), B0 = cutie(), C0 = B0.getCenter(new T.Vector3()), R0 = B0.getSize(new T.Vector3()).length() / 2; g.forEach(G => G.position.copy(G.userData.d)); const B1 = cutie(), C1 = B1.getCenter(new T.Vector3()), R1 = B1.getSize(new T.Vector3()).length() / 2; g.forEach(G => G.position.set(0, 0, 0));
  // punctul în care se prinde eticheta fiecărei piese
  const pin = model.parti.map((p, i) => (p.pin ? new T.Vector3(...p.pin) : new T.Box3().setFromObject(g[i]).getCenter(new T.Vector3())));
  let s = null; if (umbra) { s = new T.Mesh(new T.CircleGeometry(R1 * 6, 48), new T.ShadowMaterial({ opacity: .26 })); s.rotation.x = -Math.PI / 2; s.position.y = Math.min(0, B0.min.y) - .001; s.receiveShadow = true; pl.scena.add(s); pl.soare.castShadow = true; const c = pl.soare.shadow.camera, q = Math.max(R0, R1) * 1.25; Object.assign(c, { left: -q, right: q, top: q, bottom: -q, near: .01, far: q * 40 }); pl.soare.shadow.mapSize.set(1024, 1024); pl.soare.shadow.bias = -.0006; pl.soare.shadow.normalBias = R0 * .006; pl.soare.shadow.radius = 5; }
  let k = 0, ales = -1;
  const o = {
    rad, g, mob, pin, C0, R0, C1, R1, get k() { return k; }, get ales() { return ales; },
    desfa: x => { k = x; g.forEach(G => G.position.copy(G.userData.d).multiplyScalar(k)); pl.cere(); },
    punct: i => pin[i].clone().addScaledVector(g[i].userData.d, k),
    // obiectul pleacă de pe platou, ca să facă loc altuia
    scoate: () => { for (const x of [rad, s]) x?.traverse(m => { m.geometry?.dispose(); m.material?.dispose(); }); rad.removeFromParent(); s?.removeFromParent(); },
    // celelalte piese devin străvezii
    alege: i => { ales = i; g.forEach((G, j) => { const s = i < 0 || i === j, m = G.userData.m; m.transparent = !s; m.opacity = s ? 1 : .16; m.depthWrite = s; m.needsUpdate = true; G.traverse(x => { if (x.isMesh) x.castShadow = s; }); }); pl.cere(); },
    // distanța de la care încape totul în cadru
    dist: (R, u = pl.v.unghi) => R / Math.sin(u * Math.PI / 360) * .92,
    misca: (n, f) => { (mob[n] || []).forEach(f); pl.cere(); },
    repaus: () => { Object.values(mob).flat().forEach(S => { S.position.copy(S.userData.p0); S.rotation.copy(S.userData.r0); S.scale.setScalar(1); }); pl.cere(); },
  };
  return o;
}
