// A tall glass of cold coffee. y = 0 is the table. The drink inside is one mesh whose height and colours change, so it can fill up.
import { THREE, Thing, clamp, mix, smooth, sin, cos, PI, max, min, rng } from "./make.js";
const P = (o) => new THREE.MeshPhysicalMaterial(o), TOP = 1.62, BASE = .1, wall = (y) => mix(.335, .475, clamp(y / TOP));
export const FLAVOURS = { cream: { name: "Cream", milk: "#fff3df", coffee: "#5a2408", price: 180 }, strong: { name: "Strong", milk: "#c98d5c", coffee: "#2b1108", price: 200 }, rose: { name: "Rose", milk: "#ffb7c4", coffee: "#7d2233", price: 220 } };

export function drink() {
  const mats = {
    glass: P({ color: "#eaf6ff", roughness: .03, transparent: true, opacity: .11, envMapIntensity: 1.8, depthWrite: false }), rim: P({ color: "#ffffff", roughness: .05, transparent: true, opacity: .55, envMapIntensity: 2 }),
    ice: P({ color: "#f3fbff", roughness: .12, transparent: true, opacity: .72, clearcoat: 1 }), foam: new THREE.MeshStandardMaterial({ color: "#fff6e6", roughness: .85 }), cocoa: new THREE.MeshStandardMaterial({ color: "#4a2010", roughness: .9 }),
    straw: P({ color: "#e8321f", roughness: .35, clearcoat: .6 }), white: P({ color: "#fffaf0", roughness: .4, clearcoat: .6 }), cork: new THREE.MeshStandardMaterial({ color: "#d99a5b", roughness: .95 }), corkDark: new THREE.MeshStandardMaterial({ color: "#9a6233", roughness: .95 }), };
  const g = new Thing(mats), R = rng(7), flat = [-PI / 2, 0, 0];

  const coaster = g.part("Coaster", [0, -.42, 0]); coaster.turn("cork", [[.001, 0], [.60, 0], [.62, .015], [.62, .035], [.60, .05], [.001, .05]], [0, -.05, 0], flat);
  for (let i = 0; i < 90; i++) { const a = R() * 2 * PI, r = .1 + R() * .5; coaster.ball("corkDark", .006 + R() * .009, [cos(a) * r, 0, sin(a) * r], [1.4, .3, 1], 6); }

  const glass = g.part("Glass", [0, 0, 0]), o = (y, d = 0) => [wall(y) + d, y];
  glass.turn("glass", [[.001, .002], [.30, .002], [.335, .03], o(.3, .03), o(.8, .03), o(1.3, .03), o(TOP, .03), o(TOP, .008), o(1.3, .008), o(.8, .008), o(.3, .008), [.325, BASE], [.001, BASE]], [0, 0, 0], flat, 96);
  glass.ring("rim", wall(TOP) + .019, .013, [0, TOP, 0], [PI / 2, 0, 0], 96, 10); glass.ring("rim", .315, .016, [0, .022, 0], [PI / 2, 0, 0], 96, 10);
  for (let i = 0; i < 18; i++) { const a = i / 18 * 2 * PI, r = (y) => wall(y) + .034; glass.tube("rim", [[cos(a) * r(.06), .06, sin(a) * r(.06)], [cos(a) * r(.28), .28, sin(a) * r(.28)], [cos(a) * r(.46), .46, sin(a) * r(.46)]], .0075, 10, 6); }   // the cut lines near the foot

  // the drink: 40 rings from the bottom up to the level, coloured by height
  const ROWS = 40, SEG = 72, geo = new THREE.CylinderGeometry(1, 1, 1, SEG, ROWS, false), pos = geo.attributes.position, seed = pos.array.slice(); geo.setAttribute("color", new THREE.Float32BufferAttribute(new Float32Array(pos.count * 3), 3));
  const body = new THREE.Mesh(geo, P({ vertexColors: true, roughness: .5, clearcoat: .25, envMapIntensity: .6 })), inside = g.part("Drink", [1.15, .1, 0], [0, 0, -.18]); body.castShadow = true; inside.add(body);
  const c = new THREE.Color(), milk = new THREE.Color(FLAVOURS.cream.milk), coffee = new THREE.Color(FLAVOURS.cream.coffee);
  /** m = how full of milk, k = how full of coffee on top of it, both 0..1. swirl = how far the two have mixed */
  g.fill = (m, k, swirl = .5, t = 0) => {
    const a = BASE + .004, split = a + m * .66, top = split + k * .70; g.level = top; body.visible = top > a + .01; if (!body.visible) return;
    for (let i = 0; i < pos.count; i++) { const x = seed[i * 3], u = seed[i * 3 + 1] + .5, z = seed[i * 3 + 2], y = mix(a, top, u), r = wall(y) - .004, q = Math.hypot(x, z), ang = Math.atan2(z, x); pos.setXYZ(i, x * r, y + (u > .99 ? sin(x * 5 + t * 3) * .006 * k * (1 - swirl) : 0), z * r);
      const edge = split + .02 + sin(ang * 3 + t * .5) * .09 * swirl + sin(ang * 7 - t * .8 + y * 6) * .04 * swirl; c.copy(milk).lerp(coffee, k > 0 ? smooth((y - edge) / mix(.05, .36, swirl) + .5) * (q > .01 || u < .5 ? 1 : .96) : 0); geo.attributes.color.setXYZ(i, c.r, c.g, c.b); }
    pos.needsUpdate = geo.attributes.color.needsUpdate = true; geo.computeVertexNormals();
  };
  g.flavour = (f) => { milk.set(FLAVOURS[f].milk); coffee.set(FLAVOURS[f].coffee); };

  const ice = g.part("Ice", [-1.15, .1, .15], [.5, .9, .3]); ice.cubes = [[-.17, .02, .12, .3], [.16, .05, .13, 1.1], [.02, .03, -.2, .7], [-.19, -.13, -.13, 1.6], [.2, -.14, -.1, .2]];
  for (const [x, y, z, a] of ice.cubes) ice.box("ice", .2, .2, .2, [x, y + 1.5, z], [a * .5, a, a * .3], .035);

  const foam = g.part("Foam", [0, .52, 0], [0, .6, 0]); foam.turn("foam", [[.001, 1.47], [.455, 1.47], [.468, 1.53], [.45, 1.6], [.36, 1.66], [.2, 1.69], [.001, 1.7]], [0, 0, 0], flat);
  for (let i = 0; i < 46; i++) { const a = i * 2.4, r = .41 * Math.sqrt((i + .5) / 46); foam.ball("foam", .045 + R() * .05, [cos(a) * r, 1.655 - r * r * .35, sin(a) * r], [1.25, .7, 1.25], 14); }
  for (let i = 0; i < 130; i++) { const a = R() * 2 * PI, r = .36 * Math.sqrt(R()); foam.ball("cocoa", .005 + R() * .007, [cos(a) * r, 1.735 - r * r * .42, sin(a) * r], [1, .7, 1], 6); }

  const straw = g.part("Straw", [.62, .62, 0], [0, 0, -.5]), A = new THREE.Vector3(-.12, .5, .05), B = new THREE.Vector3(.3, 2.12, -.05), C = new THREE.Vector3(.62, 2.3, -.07), n = 22; straw.tube("straw", [A, A.clone().lerp(B, .5), B.clone().lerp(A, .04), B.clone().lerp(C, .2), C], .036, 50, 16);
  for (let i = 1; i < n; i += 2) { const q = A.clone().lerp(B, i / n * .95), e = A.clone().lerp(B, (i + .8) / n * .95); straw.rod("white", q, e, .0372, .0372, 16); } straw.ring("white", .034, .006, C.toArray(), [0, 1.1, 0], 20, 8);
  g.finish(); g.fill(1, 1); return g;
}
/** one roasted bean, as a mesh to repeat */
export function beans(n) { const g = new THREE.SphereGeometry(.085, 20, 14), a = g.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i), z = a.getZ(i); a.setXYZ(i, x * .78, y > 0 ? y * .62 - .026 * Math.exp(-(((x + sin(z * 30) * .006) / .013) ** 2)) : y * .8, z * 1.15); } g.computeVertexNormals(); const m = new THREE.InstancedMesh(g, P({ color: "#4d210f", roughness: .36, clearcoat: .5 }), n); m.castShadow = true; m.frustumCulled = false; return m; }
