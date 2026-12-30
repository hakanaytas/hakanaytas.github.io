const T = THREE,
  $ = (id) => document.getElementById(id),
  pi = Math.PI,
  { sin, cos, abs, hypot, min, max } = Math,
  clamp = (x, a, b) => max(a, min(b, x));
let scene = new T.Scene(),
  cam = new T.PerspectiveCamera(62, 1, 0.09, 490),
  renderer,
  seed = 91;
function rnd() {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
}
function group(parent = scene, x = 0, y = 0, z = 0) {
  let o = new T.Group();
  o.position.set(x, y, z);
  parent?.add(o);
  return o;
}
let materials = new Map(),
  cube = new T.BoxGeometry(),
  ball = new T.SphereGeometry(1, 12, 9),
  tube = new T.CylinderGeometry(1, 1, 1, 16);
function mesh(p, g, c, x, y, z, w = 1, h = 1, d = 1) {
  let m = c;
  if (!m.isMaterial) {
    if (!materials.has(c))
      materials.set(c, new T.MeshLambertMaterial({ color: c }));
    m = materials.get(c);
  }
  let o = new T.Mesh(g, m);
  o.castShadow = !m.isMeshBasicMaterial && !g.isPlaneGeometry;
  o.receiveShadow = !m.isMeshBasicMaterial;
  o.position.set(x, y, z);
  o.scale.set(w, h, d);
  p.add(o);
  return o;
}
function box(p, c, ...a) {
  return mesh(p, cube, c, ...a);
}
function oval(p, c, ...a) {
  return mesh(p, ball, c, ...a);
}
function cyl(p, c, x, y, z, r, h) {
  return mesh(p, tube, c, x, y, z, r, h, r);
}
const batched = new T.MeshLambertMaterial({
  vertexColors: true,
  side: T.DoubleSide,
});
function bake(p) {
  p.updateWorldMatrix(true, true);
  let inv = p.matrixWorld.clone().invert(),
    v = [],
    norm = [],
    col = [],
    uv = [],
    idx = [],
    del = [];
  p.traverse((o) => {
    if (
      !o.isMesh ||
      o.material.map ||
      o.material.isMeshBasicMaterial ||
      o.material.vertexColors
    )
      return;
    let g = o.geometry,
      a = g.attributes,
      mat = new T.Matrix4().multiplyMatrices(inv, o.matrixWorld),
      nm = new T.Matrix3().getNormalMatrix(mat),
      vec = new T.Vector3(),
      n = v.length / 3;
    for (let i = 0; i < a.position.count; i++) {
      vec.fromBufferAttribute(a.position, i).applyMatrix4(mat);
      v.push(vec.x, vec.y, vec.z);
      vec.fromBufferAttribute(a.normal, i).applyNormalMatrix(nm);
      norm.push(vec.x, vec.y, vec.z);
      col.push(...o.material.color.toArray());
      uv.push(0, 0);
    }
    if (g.index) for (let i of g.index.array) idx.push(n + i);
    else for (let i = 0; i < a.position.count; i++) idx.push(n + i);
    del.push(o);
  });
  del.forEach((o) => o.removeFromParent());
  if (!v.length) return;
  let g = new T.BufferGeometry();
  for (let [name, arr] of [
    ["position", v],
    ["normal", norm],
    ["color", col],
  ])
    g.setAttribute(name, new T.Float32BufferAttribute(arr, 3));
  g.setIndex(idx);
  mesh(p, g, batched, 0, 0, 0);
}
function texture(w, h, draw) {
  let cv = document.createElement("canvas");
  cv.width = w;
  cv.height = h;
  draw(cv.getContext("2d"));
  let m = new T.CanvasTexture(cv);
  m.colorSpace = T.SRGBColorSpace;
  return m;
}
const signs = {};
function sign(p, s, x, y, z, w, h, bg = "#133954", color = "white", rot = 0) {
  let k = s + bg + color,
    m = (signs[k] ??= new T.MeshBasicMaterial({
      map: texture(512, 96, (c) => {
        c.fillStyle = bg;
        c.fillRect(0, 0, 512, 96);
        c.fillStyle = color;
        c.textAlign = "center";
        c.font = "bold 65px Arial";
        c.fillText(s, 256, 72, 480);
      }),
    }));
  let a = mesh(p, new T.PlaneGeometry(w, h), m, x, y, z);
  a.rotation.y = rot;
  return a;
}
const ink = 0x17212b,
  black = 0x151617,
  chrome = 0xbfc6c7,
  glass = 0x294152,
  white = 0xf0eee7;
function loft(p, c, rows) {
  let v = [],
    ix = [];
  rows.forEach(([y, x, f, b, t = 0], j) => {
    for (let [a, z] of [
      [-x + t, f],
      [x - t, f],
      [x, f + t],
      [x, b - t],
      [x - t, b],
      [-x + t, b],
      [-x, b - t],
      [-x, f + t],
    ])
      v.push(a, y, z);
    if (j)
      for (let i = 0; i < 8; i++) {
        let a = (j - 1) * 8 + i,
          b = (j - 1) * 8 + ((i + 1) % 8);
        ix.push(a, a + 8, b, b, a + 8, b + 8);
      }
  });
  let q = rows.length * 8 - 8;
  for (let i = 1; i < 7; i++) ix.push(q, q + i + 1, q + i);
  let g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(v, 3));
  g.setIndex(ix);
  let f = g.toNonIndexed();
  f.computeVertexNormals();
  return mesh(p, f, c, 0, 0, 0);
}
function rod(p, c, x, y, z, X, Y, Z, r) {
  let a = new T.Vector3(X - x, Y - y, Z - z),
    o = cyl(p, c, (x + X) / 2, (y + Y) / 2, (z + Z) / 2, r, a.length());
  o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), a.normalize());
  return o;
}
const models = {};
function vehicle(t = 0, paint = white) {
  let key = t + "-" + paint;
  if (models[key]) return models[key].clone();
  let p = group(null),
    s = group(p),
    arm = t === 2,
    pol = t === 1 || arm,
    c = arm ? 0x37464a : pol ? white : paint,
    w = arm ? 1.15 : 0.91,
    r = arm ? 0.5 : 0.335,
    F = arm ? -1.78 : -1.26,
    B = arm ? 2.33 : 1.45,
    H = arm ? 2.36 : 1.45,
    l = arm ? 2.68 : 2.24,
    b = arm ? 1.46 : 0.92;
  loft(s, c, [
    [r * 0.76, w - 0.07, -l + 0.09, l - 0.08, 0.15],
    [b * 0.81, w, -l, l, 0.12],
    [b, w - 0.035, -l + 0.06, l - 0.08, 0.1],
    [b + 0.06, w - 0.07, F, B, 0.08],
  ]);
  loft(s, glass, [
    [b + 0.045, w - 0.06, F, B, 0.09],
    [H, w - 0.21, F + 0.49, B - 0.41, 0.12],
  ]);
  loft(s, c, [
    [H - 0.035, w - 0.19, F + 0.43, B - 0.38, 0.12],
    [H + 0.035, w - 0.23, F + 0.52, B - 0.44, 0.12],
  ]);
  for (let i of [-1, 1]) {
    for (let [z, Z] of [
      [F, F + 0.5],
      [0.15, 0.15],
      [B, B - 0.4],
    ])
      rod(
        s,
        c,
        i * (w - 0.085),
        b,
        z,
        i * (w - 0.2),
        H,
        Z,
        z === B ? 0.085 : 0.045,
      );
    box(s, black, i * w, b * 0.59, 0, 0.035, 0.055, 3.85);
    box(s, c, i * (w + 0.052), b + 0.18, F + 0.17, 0.22, 0.13, 0.18);
    for (let z of [-0.1, 0.88])
      box(s, ink, i * w, b - 0.12, z, 0.032, 0.052, 0.2);
    box(s, black, 0, r + 0.075, i * l, 2 * w, 0.19, 0.16);
    box(s, chrome, 0, r + 0.13, i * (l + 0.085), 2 * w, 0.027, 0.02);
    box(s, 0xffefb7, i * (w - 0.34), b * 0.78, -l - 0.01, 0.45, 0.175, 0.07);
    box(s, 0xd12019, i * (w - 0.34), b * 0.78, l, 0.48, 0.19, 0.08);
    box(s, 0xff8725, i * (w - 0.15), b * 0.79, l + 0.05, 0.11, 0.15, 0.025);
    if (pol) {
      box(s, 0x1657aa, i * w, b * 0.73, 0, 0.028, 0.24, 3.9);
      sign(
        s,
        "POLİS",
        i * (w + 0.021),
        b * 0.73,
        0,
        1,
        0.22,
        "#1257aa",
        "white",
        (i * pi) / 2,
      );
    }
    if (arm) {
      for (let z = -1; z < 2; z += 0.55)
        box(s, ink, i * 1.075, 1.9, z, 0.09, 0.86, 0.07);
      box(s, black, i * w, 0.53, 0, 0.24, 0.11, 2.55);
    }
  }
  for (let j = 0; j < 4; j++)
    box(s, black, 0, b * 0.68 + j * 0.046, -l - 0.02, 0.77, 0.025, 0.045);
  sign(
    s,
    pol ? "34 A 2140" : "21 SR 021",
    0,
    b * 0.7,
    l + 0.055,
    0.57,
    0.14,
    "#eee",
    "#151924",
  );
  for (let i of [-1, 1]) {
    box(s, ink, i * 0.565, b * 0.78, l + 0.045, 0.54, 0.026, 0.023);
    box(s, chrome, i * 0.54, b * 0.81, l + 0.047, 0.18, 0.051, 0.022);
    box(s, ink, i * 0.545, b * 0.89, l + 0.018, 0.57, 0.024, 0.024);
  }
  for (let j = 0; j < 5; j++)
    box(
      s,
      0x43505b,
      0,
      b + 0.12 + j * 0.079,
      B - 0.052 - j * 0.08,
      1.36,
      0.009,
      0.017,
    );
  box(s, chrome, 0, b + 0.021, l - 0.031, 1.51, 0.027, 0.046);
  rod(s, black, -0.5, r - 0.07, l - 0.1, -0.5, r - 0.07, l + 0.17, 0.055);
  if (pol) {
    sign(s, "POLİS", 0, b - 0.04, l + 0.06, 0.66, 0.14);
    box(s, black, 0, H + 0.08, 0, 1.32, 0.09, 0.32);
  }
  if (arm) {
    cyl(s, ink, 0, H + 0.17, 0.55, 0.51, 0.34);
    for (let j = 0; j < 4; j++)
      box(s, black, 0, 1.62 + j * 0.14, B - 0.04 - j * 0.068, 1.9, 0.06, 0.11);
  }
  bake(s);
  for (let j of [-1, 1])
    for (let i of [-1, 1]) {
      let a = group(p, i * (w - 0.065), r, j * (arm ? 1.76 : 1.42));
      a.name = "wheel";
      function disc(co, x, R, h) {
        cyl(a, co, i * x, 0, 0, R, h).rotation.z = pi / 2;
      }
      disc(black, 0, r, 0.29);
      disc(arm ? ink : chrome, 0.15, r * 0.67, 0.023);
      disc(black, 0.17, r * 0.51, 0.019);
      disc(chrome, 0.19, r * 0.2, 0.026);
      for (let u = 0; u < 6; u++)
        box(
          a,
          arm ? ink : chrome,
          i * 0.185,
          0,
          0,
          0.02,
          0.037,
          r * 1.13,
        ).rotation.x = (u * pi) / 6;
      bake(a);
    }
  if (pol)
    for (let i of [-1, 1]) {
      let o = box(
        p,
        new T.MeshBasicMaterial({ color: i > 0 ? 0x008aff : 0xff2020 }),
        i * 0.34,
        H + 0.17,
        0,
        0.65,
        0.14,
        0.28,
      );
      o.name = i > 0 ? "blue" : "red";
    }
  oval(
    p,
    new T.MeshBasicMaterial({
      color: 0x151215,
      transparent: true,
      opacity: 0.52,
    }),
    0,
    0.045,
    0,
    w * 1.25,
    0.015,
    l * 1.09,
  );
  models[key] = p;
  return p.clone();
}
function human(color = ink) {
  let k = "h" + color;
  if (models[k]) return models[k].clone();
  let p = group(null),
    a = group(p),
    skin = 0xba7c5b;
  loft(a, color, [
    [0.79, 0.18, -0.12, 0.13, 0.05],
    [1.04, 0.155, -0.125, 0.12, 0.06],
    [1.39, 0.226, -0.14, 0.13, 0.07],
    [1.48, 0.155, -0.085, 0.075, 0.03],
  ]);
  cyl(a, skin, 0, 1.51, 0, 0.083, 0.19);
  oval(a, skin, 0, 1.664, 0, 0.128, 0.169, 0.139);
  oval(a, black, 0, 1.738, 0.018, 0.138, 0.126, 0.151);
  oval(a, black, 0, 1.65, 0.086, 0.127, 0.119, 0.079);
  oval(a, 0x432e26, 0, 1.569, -0.063, 0.11, 0.078, 0.09);
  oval(a, skin, 0, 1.64, -0.135, 0.026, 0.043, 0.036);
  for (let i of [-1, 1]) {
    oval(a, black, i * 0.05, 1.68, -0.126, 0.016, 0.011, 0.01);
    oval(a, skin, i * 0.126, 1.646, 0, 0.023, 0.042, 0.03);
  }
  cyl(a, black, 0, 1.465, 0, 0.14, 0.079);
  for (let i of [-1, 1])
    rod(a, 0x3b4246, i * 0.12, 1.38, 0.13, i * 0.13, 1.08, 0.126, 0.01);
  box(a, black, 0, 0.89, 0.021, 0.365, 0.066, 0.24);
  bake(a);
  for (let i of [-1, 1]) {
    let l = group(p, i * 0.099, 0.88, 0);
    l.name = "leg" + i;
    oval(l, 0x27354a, 0, -0.21, 0, 0.102, 0.305, 0.115);
    rod(l, 0x213048, 0, -0.37, 0, 0, -0.79, 0.02, 0.076);
    oval(l, black, 0, -0.81, -0.047, 0.091, 0.075, 0.162);
    bake(l);
    let b = group(p, i * 0.234, 1.385, 0);
    b.name = "arm" + i;
    oval(b, color, i * 0.03, -0.126, 0, 0.093, 0.229, 0.109);
    rod(b, color, i * 0.05, -0.27, 0, i * 0.06, -0.55, -0.113, 0.072);
    oval(b, skin, i * 0.06, -0.605, -0.124, 0.06, 0.091, 0.066);
    bake(b);
  }
  oval(
    p,
    new T.MeshBasicMaterial({
      color: 0x19141a,
      transparent: true,
      opacity: 0.43,
    }),
    0,
    0.048,
    0,
    0.42,
    0.018,
    0.31,
  );
  let gun = box(p, black, 0.29, 1.35, -0.77, 0.083, 0.112, 0.37);
  gun.name = "gun";
  gun.visible = false;
  models[k] = p;
  return p.clone();
}
function pose(o, walk, aim) {
  for (let i of [-1, 1]) {
    o.getObjectByName("leg" + i).rotation.x = i * walk;
    o.getObjectByName("arm" + i).rotation.x =
      aim && i === 1 ? 1.45 : -i * walk * 0.8;
  }
  o.getObjectByName("gun").visible = aim;
}
const blocks = [],
  cities = ["Diyarbakır", "Batman", "İstanbul"],
  points = [],
  towns = [],
  cars = [],
  people = [],
  traffic = [];
let beams = [];
function solid(x, z, w, d, h = 10) {
  blocks.push({ x, z, w: w / 2, d: d / 2, h });
}
function blocked(x, z, r) {
  return (
    x < -262 ||
    x > 2062 ||
    abs(z) > 262 ||
    (x > 1535 && z > 212) ||
    blocks.some((b) => abs(x - b.x) < b.w + r && abs(z - b.z) < b.d + r)
  );
}
let facades = [],
  road,
  stone;
function world() {
  scene.background = new T.Color(0xffd39d);
  scene.fog = new T.FogExp2(0xf1c29d, 0.006);
  scene.add(new T.HemisphereLight(0xfff5ed, 0xc4b2af, 1.32));
  let sun = new T.DirectionalLight(0xffdfaf, 2.05);
  sun.position.set(-55, 60, 31);
  scene.add(sun, sun.target);
  light = sun;
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, {
    near: 1,
    far: 175,
    top: 45,
    bottom: -45,
    left: -45,
    right: 45,
  });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.normalBias = 0.055;
  sun.shadow.bias = -0.00035;
  let sky = new T.Mesh(
    new T.SphereGeometry(420, 40, 20),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      vertexShader:
        "varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader:
        "varying vec3 v;void main(){vec3 n=normalize(v);float a=max(dot(n,normalize(vec3(-.48,.24,-1.))),0.);vec3 c=mix(vec3(1.,.79,.58),vec3(.2,.54,.79),smoothstep(.01,.59,n.y));gl_FragColor=vec4(c+vec3(.6,.41,.19)*pow(a,19.)+vec3(1.)*pow(a,1400.),1.);}",
    }),
  );
  sky.name = "sky";
  scene.add(sky);
  let tex = new T.TextureLoader().load("ev.webp", () =>
    facades.forEach((m) => {
      m.map.image = tex.image;
      m.map.needsUpdate = true;
    }),
  );
  for (let i = 0; i < 4; i++) {
    let a = new T.Texture();
    a.repeat.set(0.496, 0.496);
    a.offset.set(0.002 + 0.5 * (i % 2), i < 2 ? 0.502 : 0.002);
    a.anisotropy = 4;
    facades.push(new T.MeshLambertMaterial({ map: a }));
  }
  function surface(c, brick = false) {
    let a = texture(512, 512, (g) => {
      g.fillStyle = c;
      g.fillRect(0, 0, 512, 512);
      for (let j = 0; j < 45000; j++) {
        g.fillStyle = rnd() < 0.5 ? "#ffffff15" : "#00000024";
        g.fillRect(rnd() * 512, rnd() * 512, 2, 2);
      }
      if (brick) {
        g.strokeStyle = "#191b20";
        g.lineWidth = 3;
        for (let y = 0; y < 16; y++)
          for (let x = -1; x < 8; x++)
            g.strokeRect(x * 64 + (y % 2) * 32, y * 32, 64, 32);
      }
    });
    a.wrapS = a.wrapT = T.RepeatWrapping;
    a.anisotropy = 4;
    return a;
  }
  road = surface("#49484a");
  stone = new T.MeshLambertMaterial({ map: surface("#514a48", true) });
  function street(p, x, z, w, d) {
    let a = road.clone();
    a.repeat.set(w / 10, d / 10);
    a.needsUpdate = true;
    let o = mesh(
      p,
      new T.PlaneGeometry(w, d),
      new T.MeshLambertMaterial({ map: a }),
      x,
      0.014,
      z,
    );
    o.rotation.x = -pi / 2;
    let hor = w > d;
    for (let j = -max(w, d) / 2 + 4; j < max(w, d) / 2; j += 8)
      box(
        p,
        0xe0d5b1,
        x + (hor ? j : 0),
        0.027,
        z + (hor ? 0 : j),
        hor ? 3 : 0.12,
        0.01,
        hor ? 0.12 : 3,
      );
    for (let i of [-1, 1])
      box(
        p,
        0xcfc7b3,
        x + (hor ? 0 : 5.7 * i),
        0.025,
        z + (hor ? 5.7 * i : 0),
        hor ? w : 0.1,
        0.008,
        hor ? 0.1 : d,
      );
  }
  box(scene, 0xaa905c, 600, -0.55, 0, 1840, 1, 1100);
  box(scene, 0xa89a78, 1840, -0.55, -120, 640, 1, 666);
  box(scene, 0x38849b, 1800, -0.51, 338, 560, 0.9, 250);
  let highway = group();
  street(highway, 900, 0, 2320, 12);
  for (let x = 240; x < 1600; x += 30) {
    if (abs(x - 900) < 224) continue;
    for (let i of [-1, 1]) {
      let h = rnd() * 54 + 15;
      mesh(
        highway,
        new T.ConeGeometry(55, h, 8),
        0xaf9064,
        x,
        h * 0.32,
        i * (110 + rnd() * 70),
      );
      cyl(highway, 0x765238, x, 2, i * 12, 0.2, 4);
      oval(highway, 0x686b31, x, 4, i * 12, 1.7, 2.5, 1.6);
    }
  }
  for (let x of [225, 1125, 675, 1575]) {
    let next =
      x === 225
        ? "BATMAN →"
        : x === 1125
          ? "İSTANBUL →"
          : x === 675
            ? "DİYARBAKIR"
            : "BATMAN";
    let dir = x === 225 || x === 1125 ? -1 : 1;
    sign(highway, next, x, 4, 0, 7, 1.4, "#145937", "white", (dir * pi) / 2);
    cyl(highway, ink, x, 2, dir * -6, 0.085, 5);
    box(highway, ink, x, 4.8, 0, 0.15, 0.14, 12);
  }
  bake(highway);
  for (let t = 0; t < 3; t++) {
    let X = t * 900,
      p = group();
    towns.push(p);
    for (let i = -3; i <= 3; i++) {
      street(p, X + i * 60, 0, 12, 414);
      if (i) street(p, X, i * 60, 414, 12);
    }
    for (let i = -3; i <= 2; i++)
      for (let j = -3; j <= 2; j++) {
        let x = X + i * 60 + 30,
          z = j * 60 + 30;
        box(p, 0xb7aa98, x, 0, z, 47.8, 0.18, 47.8);
        for (let side of [-1, 1])
          for (let k = -7; k <= 7; k++) {
            let c = k % 2 === 0 ? 0xc59750 : 0xe3dacf;
            box(p, c, x + side * 23.83, 0.082, z + 3.16 * k, 0.32, 0.195, 3.14);
            box(p, c, x + 3.16 * k, 0.083, z + side * 23.83, 3.14, 0.195, 0.32);
          }
        let open =
          (i === 0 && j === -1) ||
          (i === -1 && j === 0) ||
          (i === 1 && j === 1);
        if (!open) {
          solid(x, z, 41, 41, 16);
          for (let a of [-1, 1])
            for (let b of [-1, 1]) {
              let h = 12 + rnd() * (t === 2 ? 13 : 4),
                u = x + 10.25 * a,
                v = z + 10.25 * b,
                f = facades[Math.floor(rnd() * 3 + (t === 2 ? 1 : 0))];
              box(p, f, u, h / 2, v, 20.5, h, 20.5);
              box(p, 0x594236, u, h, v, 20.83, 0.39, 20.83);
              if (rnd() < 0.5) {
                cyl(p, chrome, u, h + 1, v, 1, 2);
                cyl(p, ink, u, h + 2, v, 0.09, 4);
              }
              let col = [0x8f3432, 0x244f51, 0xc58845][Math.floor(rnd() * 3)];
              for (let y = 4.1; y < h - 2; y += 3.5) {
                box(p, 0xc5b7a6, u + 10.44 * a, y, v, 1, 0.14, 6);
                for (let dy of [0.28, 0.68])
                  box(p, ink, u + 10.92 * a, y + dy, v, 0.072, 0.044, 6);
                for (let f of [-3, 0, 3])
                  box(
                    p,
                    ink,
                    u + 10.92 * a,
                    y + 0.4,
                    v + f,
                    0.055,
                    0.82,
                    0.055,
                  );
              }
              box(p, col, u, 3.48, v + 10.64 * b, 9, 0.24, 1.1).rotation.x =
                0.16 * b;
            }
        }
        for (let a of [-1, 1]) {
          let u = x + a * 22,
            v = z + 14 * a;
          cyl(p, 0x54473d, u, 2, v, 0.17, 4);
          for (let k = 0; k < 3; k++)
            oval(
              p,
              [0x59662b, 0x7c823b, 0x40562c][k],
              u + rnd() - 0.5,
              3.9 + k,
              v + rnd() - 0.5,
              1.76 - k * 0.22,
              1.73,
              1.78 - k * 0.2,
            );
          cyl(p, 0x424443, u, 3, z - a * 19, 0.084, 6);
          box(p, ink, u + a, 6, z - a * 19, 2.2, 0.1, 0.1);
          box(p, 0xffecae, u + a * 2, 5.93, z - a * 19, 0.7, 0.15, 0.34);
        }
        for (let k = -4; k < 5; k++)
          box(p, 0xe1d7c6, x - 22, 0.035, z + 30 + k * 1.05, 2, 0.015, 0.46);
      }
    function place(name, u, z, bg) {
      let x = X + u;
      points.push({ name, x, z, t });
      cyl(p, ink, x, 1.9, z, 0.075, 3.8);
      for (let a of [0, pi])
        sign(
          p,
          name.toLocaleUpperCase("tr"),
          x,
          3.45,
          z + 0.07 * cos(a),
          5,
          1,
          bg,
          "white",
          a,
        );
      let ring = mesh(
        p,
        new T.RingGeometry(1.53, 1.73, 40),
        new T.MeshBasicMaterial({ color: 0xffc05d, side: T.DoubleSide }),
        x,
        0.13,
        z,
      );
      ring.rotation.x = -pi / 2;
    }
    place("Kahvehane", -7, 13, "#8a3e21");
    place("Garaj", 7, 43, "#175867");
    place("İş merkezi", 7, -14, "#215341");
    place("Belediye", -7, -77, "#244759");
    place("Market", 53, 12, "#b43830");
    if (t === 1) place("Cezaevi", 67, 82, "#483c31");
    if (t === 2) place("Rıhtım", -67, 154, "#68312c");
    for (let a of [-1, 1])
      for (let j = 0; j < 3; j++) {
        let x = X - 14 - j * 6,
          z = 20 + a * 4;
        cyl(p, 0x694226, x, 0.47, z, 0.18, 0.94);
        cyl(p, 0xaf7446, x, 0.95, z, 1, 0.1);
        for (let i of [-1, 1])
          box(p, 0x603327, x + 1.32 * i, 0.33, z, 0.62, 0.66, 0.62);
      }
    box(p, 0x9c3728, X - 21, 3.5, 20, 22, 0.24, 15);
    for (let i of [-1, 1])
      for (let j of [-1, 1])
        cyl(p, ink, X - 21 + i * 10, 1.75, 20 + j * 7, 0.09, 3.5);
    if (!t) {
      for (let i of [-1, 1]) {
        cyl(p, stone, i * 11, 5, -32, 4.4, 10);
        solid(i * 11, -32, 9, 9);
        box(p, stone, i * 31, 3.5, -32, 36, 7, 4);
        solid(i * 31, -32, 36, 4);
        for (let k = 0; k < 14; k++) {
          let a = (k * pi) / 7;
          box(
            p,
            0x423e40,
            i * 11 + 3.98 * cos(a),
            10.5,
            -32 + 3.98 * sin(a),
            1.15,
            1.1,
            1.12,
          );
          box(p, 0x494447, i * (15 + k * 2.5), 7.4, -32, 1.15, 0.9, 4);
        }
      }
      box(p, stone, 0, 8.5, -32, 18, 3, 4);
      sign(
        p,
        "SUR  •  DİYARBAKIR",
        0,
        8.4,
        -29.9,
        10,
        1.42,
        "#473f39",
        "#ffdca2",
      );
      oval(p, 0x737774, 32, 9, -18, 9, 7, 9);
      box(p, stone, 32, 4, -18, 18, 10, 18);
      solid(32, -18, 18, 18);
      for (let x of [21, 43]) {
        cyl(p, stone, x, 12, -18, 1, 24);
        cyl(p, 0xd6c6a9, x, 19, -18, 1.54, 0.65);
        mesh(p, new T.ConeGeometry(1.1, 6, 16), 0x52565b, x, 27, -18);
      }
    }
    if (t === 1) {
      box(p, 0x928675, X + 94, 4, 89, 34, 8, 34);
      solid(X + 94, 89, 34, 34);
      for (let j = 0; j < 13; j++)
        cyl(p, ink, X + 76, 3, 74 + j * 2.5, 0.12, 6);
      for (let j = 0; j < 5; j++) {
        let x = X + 27 + j * 12;
        for (let i of [-1, 1]) rod(p, ink, x + i * 3, 0, -202, x, 8, -202, 0.3);
        box(p, 0x953722, x, 8, -202, 13, 0.77, 0.9).rotation.z = 0.23;
        box(p, ink, x + 6, 8, -202, 1, 4, 1);
        cyl(p, ink, x + 6, 4, -202, 0.1, 8);
      }
    }
    if (t === 2) {
      for (let i of [-1, 1]) {
        let x = X + 72 * i;
        for (let a of [-1, 1]) box(p, 0xd2c4b9, x, 28, 260 + a * 6, 3, 57, 3);
        box(p, 0x99473e, x, 52, 260, 3, 3, 14);
      }
      box(p, 0x73747a, X, 12, 260, 440, 2, 14);
      for (let j = -140; j <= 140; j += 5) {
        let h = 14 + 38 * ((abs(j) - 72) / 72) ** 2;
        cyl(p, ink, X + j, (12 + h) / 2, 254, 0.12, h - 12);
        rod(
          p,
          ink,
          X + j,
          h,
          254,
          X + j + 5,
          14 + 38 * ((abs(j + 5) - 72) / 72) ** 2,
          254,
          0.29,
        );
      }
      cyl(p, 0x9d8270, X - 105, 18, 195, 6, 36);
      mesh(p, new T.ConeGeometry(7, 16, 24), 0x475360, X - 105, 44, 195);
      cyl(p, 0xdbba94, X - 105, 32, 195, 7, 2);
    }
    bake(p);
    for (let [type, u, z] of [
      [0, 4, 7],
      [1, -4, -12],
      [2, -4, -21],
      [3, 55, 32],
      [0, 124, -81],
      [1, -65, 100],
    ]) {
      let o = vehicle(type, type === 3 ? 0xffac15 : white);
      o.position.set(X + u, 0.04, z);
      scene.add(o);
      cars.push({ o, type });
    }
    for (let j = 0; j < 8; j++) {
      let o = vehicle(
        j % 4 === 0 ? 3 : 0,
        [0xf4b215, 0xb23b31, 0x365271, white][j % 4],
      );
      scene.add(o);
      traffic.push({ o, X, j });
    }
    for (let j = 0; j < 33; j++) {
      let o = human([0x693837, 0x2a615b, 0xc18a49, 0xcfc4a5, ink][j % 5]);
      scene.add(o);
      people.push({
        o,
        X,
        j,
        z: j === 3 ? -4 : j === 4 ? 16 : rnd() * 330 - 165,
        dir: j % 2 ? 1 : -1,
        x: X + ((j % 7) - 3) * 60 + (j % 2 ? 7 : -7),
      });
    }
  }
}
