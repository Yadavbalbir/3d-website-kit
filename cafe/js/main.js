// GHOONT, a made-up cold coffee cafe. The story of the scroll lives here; the machinery is in stage.js.
import { THREE, clamp, mix, step, smooth, back, sin, cos, PI, max, rng } from "./make.js";
import { stage } from "./stage.js"; import { drink, beans, FLAVOURS } from "./drink.js";
const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
await Promise.all(["900 40px 'Archivo Black'", "700 40px Poppins"].map((f) => document.fonts.load(f, "A₹")));
const D = drink(), E = drink(), N = 64, B = beans(N), R = rng(3), drops = new THREE.InstancedMesh(new THREE.SphereGeometry(.03, 10, 8), new THREE.MeshStandardMaterial({ color: "#8a4a25", roughness: .25 }), 50), o = new THREE.Object3D();
const where = Array.from({ length: N }, (_, i) => ({ a: i * 2.4, r: .95 + R() * 1.5, y: R(), s: .8 + R() * .7, w: R() * 6 })), fly = Array.from({ length: 50 }, () => [(R() - .5) * 2.6, 1.8 + R() * 2.6, (R() - .5) * 2.2, .5 + R()]);
const pour = new THREE.Mesh(new THREE.CylinderGeometry(.05, .034, 1, 20, 24), new THREE.MeshPhysicalMaterial({ color: "#fff3df", roughness: .2, clearcoat: .6 })), pv = pour.geometry.attributes.position, ps = pv.array.slice();
const floor = new THREE.Mesh(new THREE.PlaneGeometry(14, 14).rotateX(-PI / 2), new THREE.ShadowMaterial({ opacity: .28 })); floor.receiveShadow = true; floor.position.y = -.055;

// the notes that point at each part
const NOTES = [["Foam", "Haath se phenta hua", 0, -70, -60, -58], ["Straw", "Kaagaz ki, plastic nahi", 150, -60, 60, 4], ["Ice", "Bade tukde, der se pighle", -60, 92, 0, 66], ["Drink", "Doodh neeche, coffee upar", 40, 168, 10, 100], ["Coaster", "Table saaf rahega", 0, 52, -96, 30]].map(([n, s, ...at]) => { const e = document.createElement("div"); e.className = "note"; e.innerHTML = `<b>${{ Drink: "Cold coffee", Ice: "Baraf" }[n] ?? n}</b><span>${s}</span>`; $("#notes").append(e); return { e, at, q: D.by[n] }; });
// the bill
let flavour = "cream", people = 2, cheers = -1, hop = 0; const rs = (n) => "₹" + n.toLocaleString("en-IN");
$("#pick").innerHTML = Object.entries(FLAVOURS).map(([k, f]) => `<button type="button" data-f="${k}" style="--m:${f.milk};--k:${f.coffee}"><i></i><b>${f.name}</b><span>${rs(f.price)}</span></button>`).join("");
const paint = () => { D.flavour(flavour); E.flavour(flavour); drops.material.color.set(FLAVOURS[flavour].coffee).lerp(new THREE.Color(FLAVOURS[flavour].milk), .25); for (const b of $$("#pick button")) b.setAttribute("aria-pressed", b.dataset.f === flavour); $("#n").textContent = people; $("#less").disabled = people < 2; $("#more").disabled = people > 7; $("#sum").textContent = rs(people * FLAVOURS[flavour].price); };
for (const b of $$("#pick button")) b.onclick = () => { if (flavour !== b.dataset.f) { flavour = b.dataset.f; hop = 1; paint(); } }; $("#less").onclick = () => { people--; paint(); }; $("#more").onclick = () => { people++; paint(); }; paint();
const clear = () => { cheers = -1; document.body.classList.remove("won", "gone"); }; $("#go").onclick = () => { if (cheers >= 0) return; cheers = 0; $("#done p").textContent = `${people} ${people > 1 ? "log" : "insaan"}, ${FLAVOURS[flavour].name} cold coffee`; document.body.classList.add("won", "gone"); }; $("#again").onclick = clear;

// the pouring: on = how far down the stream has come, from = where its top is (1 above the screen, 0 in the glass), to = the level in the glass
const stream = (on, from, to, t, col) => { pour.visible = on > .01; if (!pour.visible) return; pour.material.color.set(col); const top = 4.6, end = mix(top, to, smooth(on * 2)); for (let i = 0; i < pv.count; i++) { const y = ps[i * 3 + 1] + .5, w = 1 + sin(y * 16 + t * 14) * .09; pv.setXYZ(i, ps[i * 3] * w + sin(y * 5 + t * 6) * .008, mix(end, mix(to, top + 1, from), y), ps[i * 3 + 2] * w); } pv.needsUpdate = true; pour.geometry.computeVertexNormals(); };

const S = stage({
  wide: [[0, 1.6, 2.1, 6.4, 0, 1.0, 0, 30, 0, 0], [.06, 1.6, 2.1, 6.4, 0, 1.0, 0, 30, 0, 0], [.16, .3, 1.5, 7.6, 0, 1.02, 0, 32, 0, .0], [.29, -1.4, 1.7, 7.6, 0, 1.02, 0, 32, 0, .0], [.40, -.8, 1.5, 6.6, 0, 1.1, 0, 30, 0, .055], [.56, .9, 1.9, 6.4, 0, 1.1, 0, 30, 0, .055], [.74, .3, 3.0, 6.0, 0, 1.1, 0, 30, 0, .055], [.9, 1.5, 1.9, 7.4, 0, 1.05, 0, 30, .17, 0], [1, 1.5, 1.9, 7.4, 0, 1.05, 0, 30, .17, 0]],
  tall: [[0, 1.6, 2.3, 8.6, 0, 1.0, 0, 30, 0, .03], [.06, 1.6, 2.3, 8.6, 0, 1.0, 0, 30, 0, .03], [.16, .3, 1.8, 13.5, 0, 1.0, 0, 30, 0, 0], [.29, -1.8, 2.1, 13.5, 0, 1.0, 0, 30, 0, 0], [.40, -.8, 1.7, 9.4, 0, 1.15, 0, 30, 0, .03], [.56, .9, 2.1, 9.2, 0, 1.15, 0, 30, 0, .03], [.74, .3, 3.6, 8.8, 0, 1.15, 0, 30, 0, .03], [.9, 1.6, 2.1, 12, 0, 1.0, 0, 30, 0, .2], [1, 1.6, 2.1, 12, 0, 1.0, 0, 30, 0, .2]],
  sky: [[0, "#ff7a59"], [.12, "#ffc93d"], [.37, "#6ba6ff"], [.53, "#ff9db5"], [.69, "#17b890"], [.88, "#ffe9c7"]],
  stops: { "#top": 0, "#inside": .22, "#make": .46, "#table": 1 },
  draw(p, t, dt, S) {
    const q = S.tall, open = step(p, .07, .16) * (1 - step(p, .27, .33)), fresh = p > .335;   // after the parts come back together, the glass starts again empty
    if (cheers >= 0) { const here = p > .94; document.body.classList.toggle("won", here); cheers = here ? cheers + dt : 99; if (p < .86) clear(); }
    hop = max(0, hop - dt * 1.7); D.burst(open, t, q ? .62 : 1, q ? 1.5 : 1);
    const milk = fresh ? step(p, .385, .475) : 1, coffee = fresh ? step(p, .535, .635) : 1, iceIn = fresh ? step(p, .665, .72) : 1, foamIn = fresh ? step(p, .745, .79) : 1, strawIn = fresh ? step(p, .79, .83) : 1; D.fill(milk, coffee, fresh ? step(p, .6, .78) : 1, t); E.fill(1, 1, 1, t + 2);
    const { Ice, Foam, Straw, Coaster } = D.by, drop = (part, k, h) => { part.visible = k > .001; if (fresh) { part.position.y += (1 - smooth(k)) * h; } }; drop(Ice, iceIn, 3); drop(Foam, foamIn, 2.4); drop(Straw, strawIn, 3); if (fresh) Ice.rotation.y += (1 - iceIn) * 3; for (const g of [D, E]) g.by.Coaster.scale.setScalar(max(.001, 1 - step(cheers, 0, .3)));   // the glasses leave the table, the coasters go
    const a = step(p, .375, .39), b = step(p, .47, .488), c = step(p, .525, .54), d = step(p, .63, .648), first = p < .51; stream(first ? (b < 1 ? a : 0) : (d < 1 ? c : 0), first ? 1 - b : 1 - d, D.level ?? .1, t, first ? FLAVOURS[flavour].milk : FLAVOURS[flavour].coffee);
    // beans: a ring of them behind the open glass, then they rain while the coffee pours
    const ring = open, rain = step(p, .5, .54) * (1 - step(p, .64, .69)); B.visible = ring > .01 || rain > .01; if (B.visible) { for (let i = 0; i < N; i++) { const w = where[i], an = w.a + t * .12 + p * 9, y = rain > ring ? ((w.y * 6 - t * .7 - p * 22) % 6 + 6) % 6 - 1.6 : mix(-.3, 2.5, w.y) + sin(t + w.w) * .05; o.position.set(cos(an) * w.r * (q ? .75 : 1.35), y, sin(an) * w.r * .7 - 2.6); o.rotation.set(w.w + t * .5, w.w * 2 + t * .3, w.w * 3); o.scale.setScalar(w.s * max(ring, rain) * clamp((y + .25) / .4) * clamp((2.55 - y) / .5)); o.updateMatrix(); B.setMatrixAt(i, o.matrix); } B.instanceMatrix.needsUpdate = true; }
    // cheers: a second glass slides in, they touch, and it splashes
    const k = cheers < 0 ? 0 : cheers, near = back(clamp(k / .75)) * (k > 0 ? 1 : 0), hit = k > .5 ? Math.exp(-(k - .5) * 5) * sin((k - .5) * 22) : 0, gap = .77; E.visible = k > 0; E.position.set(mix(4, gap, near) - hit * .05, near * .15, 0); E.rotation.z = near * .17 - hit * .05; D.position.set(-gap * near + hit * .05, near * .15 + sin(hop * PI) * .32, 0); D.rotation.set(0, smooth(hop) * 2 * PI + (p > .84 ? 0 : sin(p * 9) * .25), -near * .17 + hit * .05);
    drops.visible = k > .5 && k < 2.2; if (drops.visible) { const u = k - .5; fly.forEach(([x, y, z, s], i) => { o.position.set(x * u, 1.75 + y * u - 4.9 * u * u, z * u); o.rotation.set(0, 0, 0); o.scale.setScalar(o.position.y < -.03 ? 0 : s); o.updateMatrix(); drops.setMatrixAt(i, o.matrix); }); drops.instanceMatrix.needsUpdate = true; }
    S.focus(o.position.set(0, .6, 0), open > .2 ? 3.4 : 2.6); for (const { e, at, q: part } of NOTES) { e.classList.toggle("on", open > .8); if (open > .3) { o.position.copy(part.mid).applyMatrix4(part.matrixWorld); S.pin(e, o.position, at[q ? 2 : 0], at[q ? 3 : 1], q ? 84 : 120); } }
  },
});
S.scene.add(D, E, B, drops, pour, floor); E.visible = false; await S.start();
