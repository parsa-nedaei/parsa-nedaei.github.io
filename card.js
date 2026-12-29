const $ = id => document.getElementById(id);
const el = (tag, text, cls) => { const e = document.createElement(tag); e.textContent = text; if (cls) e.className = cls; return e; };

$("name").textContent = CONFIG.name;
$("avatar").firstElementChild.textContent = CONFIG.name.slice(0, 1);
const img = new Image();
img.alt = "Photo of " + CONFIG.name;
img.onload = () => $("avatar").replaceChildren(img);   // keeps the initial if the file is missing
img.src = CONFIG.photo;
$("interests").append(...CONFIG.interests.map(t => el("li", t)));
$("education").append(...CONFIG.education.map(([degree, place]) => {
  const d = el("div", degree, "edu"); d.append(el("small", place)); return d;
}));
$("links").append(...CONFIG.links.map(([label, url]) => {
  const a = el(url ? "a" : "span", "", label === "CV" ? "cv" : "");
  a.append(el("b", label), el("i", url ? "↗" : "+"));
  if (url) { a.href = url; a.target = "_blank"; a.rel = "noopener"; }
  return a;
}));

/* holographic foil */
const FRAG = `precision highp float;
varying vec2 v; uniform vec2 tilt; uniform vec2 dir;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return .55*noise(p)+.3*noise(p*2.1)+.15*noise(p*4.3);}
void main(){
  vec2 p=vec2(v.x,v.y*1.63);
  float warp=fbm(p*1.7+tilt*.35);
  // red, green and blue halos: each is a soft band that shifts with the viewing angle
  // the light follows the cursor; the bands lie across the direction it moved in
  vec2 light=vec2(.5,.82)+vec2(tilt.x*.9,-tilt.y*1.3);
  float d=dot(p-light,dir)+(warp-.5)*.3;
  vec3 o=d-vec3(-.17,0.,.17);
  vec3 halo=exp(-o*o*24.);
  vec3 o2=d-vec3(.65,.79,.93), o3=d-vec3(-.93,-.79,-.65);
  halo+=.3*(exp(-o2*o2*32.)+exp(-o3*o3*32.));
  vec3 col=halo/(max(halo.r,max(halo.g,halo.b))+.001);   // flake tint
  float band=exp(-d*d*9.);
  vec3 c=halo*.2+vec3(.01)+vec3(.022)*exp(-d*d*14.);
  // tiny flakes, each lighting up at its own angle
  vec2 cell=floor(p*170.);
  float a=hash(cell)*6.2832+dot(tilt,vec2(7.,5.));
  float flake=step(.965,hash(cell+7.))*pow(max(0.,sin(a)),12.);
  c+=col*flake*(.012+.14*band);
  c+=(hash(v*913.)-.5)/255.;
  gl_FragColor=vec4(c,1.);
}`;
function foil(canvas) {
  const gl = canvas.getContext("webgl");
  if (!gl) { canvas.remove(); return null; }   // card stays plain black
  const prog = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, "attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0,1);}"], [gl.FRAGMENT_SHADER, FRAG]]) {
    const o = gl.createShader(type); gl.shaderSource(o, src); gl.compileShader(o); gl.attachShader(prog, o);
  }
  gl.linkProgram(prog); gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,3,-1,-1,3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  canvas.width = 700; canvas.height = 1140;
  gl.viewport(0, 0, 700, 1140);
  const t = gl.getUniformLocation(prog, "tilt"), n = gl.getUniformLocation(prog, "dir");
  return (x, y, a) => { gl.uniform2f(t, x, y); gl.uniform2f(n, Math.cos(a), Math.sin(a)); gl.drawArrays(gl.TRIANGLES, 0, 3); };
}
const foils = [...document.querySelectorAll("canvas")].map(foil);

/* motion */
const card = $("card"), scene = card.parentElement;
const front = card.querySelector(".front"), back = card.querySelector(".back");
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const clamp = v => Math.min(.5, Math.max(-.5, v));

let angle = 0, spin = 0, target = 0;        // rotation around the vertical axis (degrees)
let x = 0, y = 0, vx = 0, vy = 0;           // tilt, -0.5..0.5
let pointer = null, sensor = null;          // where the tilt comes from
let drag = null, last = 0;
let band = .5;                             // direction of the halo bands (radians)

function render() {
  card.style.transform = `rotateX(${-y*18}deg) rotateY(${angle + x*22}deg)`;
  const showFront = Math.cos((angle + x*22) * Math.PI/180) >= 0;
  front.style.visibility = showFront ? "visible" : "hidden";
  back.style.visibility = showFront ? "hidden" : "visible";
  front.inert = !showFront; back.inert = showFront;
  // the foil also reacts while the card spins
  const off = ((angle % 180) + 270) % 180 - 90;    // degrees away from facing you
  const lx = x + off/120;
  if (Math.hypot(lx, y) > .03) {                   // near the centre, keep the last direction
    let turn = Math.atan2(-y, lx) - band;
    turn -= Math.PI * Math.round(turn / Math.PI);  // shortest way round (a band has no front or back)
    band += turn * .08;                            // smaller = lazier rotation
  }
  foils.forEach(draw => draw && draw(lx, y, band));
}

/* drag to spin, click to flip */
card.addEventListener("pointerdown", e => {
  if (e.button) return;
  drag = { id: e.pointerId, x: e.clientX, y: e.clientY, lastX: e.clientX, lastT: e.timeStamp, moved: false };
  spin = 0;
});
card.addEventListener("pointermove", e => {
  const r = scene.getBoundingClientRect();
  if (e.pointerType === "mouse") pointer = [clamp((e.clientX-r.left)/r.width - .5), clamp((e.clientY-r.top)/r.height - .5)];
  if (!drag || e.pointerId !== drag.id) return;
  if (!drag.moved) {
    if (Math.abs(e.clientX - drag.x) < 8) return;
    drag.moved = true; card.setPointerCapture(e.pointerId); card.classList.add("dragging");
  }
  const d = (e.clientX - drag.lastX) * .6, dt = Math.max(e.timeStamp - drag.lastT, 8) / 1000;
  angle += d; spin = d / dt;
  drag.lastX = e.clientX; drag.lastT = e.timeStamp;
});
function release(e) {
  if (!drag || e.pointerId !== drag.id) return;
  if (drag.moved) {
    if (e.timeStamp - drag.lastT > 100) spin = 0;          // held still before letting go
    spin = Math.max(-1500, Math.min(1500, spin));
    target = Math.round((angle + spin*.3) / 180) * 180;    // settle on a side
  } else if (e.type === "pointerup" && !e.target.closest("a")) {
    target += 180;
  }
  if (e.type === "pointercancel") target = Math.round(angle / 180) * 180;
  drag = null; card.classList.remove("dragging");
}
card.addEventListener("pointerup", release);
card.addEventListener("pointercancel", release);
card.addEventListener("pointerleave", () => { pointer = null; if (drag && !drag.moved) drag = null; });
card.addEventListener("keydown", e => {
  if (e.target === card && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); target += 180; }
});

/* phone motion sensor */
let base = null;
function onTilt(e) {
  if (e.gamma === null || e.beta === null) return;
  if (!base) base = [e.gamma, e.beta];
  // the resting position slowly follows how you hold the phone
  base[0] += (e.gamma - base[0]) * .005; base[1] += (e.beta - base[1]) * .005;
  sensor = [clamp((e.gamma - base[0]) / 40), clamp((e.beta - base[1]) / 40)];
}
const Orientation = window.DeviceOrientationEvent;
if (Orientation && !calm && matchMedia("(pointer: coarse)").matches) {   // phones and tablets
  if (typeof Orientation.requestPermission === "function") {   // iPhone and iPad ask first
    const button = $("motion");
    button.hidden = false;
    button.addEventListener("click", async () => {
      try {
        if (await Orientation.requestPermission() === "granted") addEventListener("deviceorientation", onTilt);
      } catch (err) { console.warn(err); }
      button.hidden = true;
    });
  } else addEventListener("deviceorientation", onTilt);
}

render();
requestAnimationFrame(function step(now) {
  const dt = Math.min(Math.max(now - last, 0) / 1000, .033); last = now;
  const idle = calm ? [0, 0] : [Math.sin(now/2600)*.18, Math.sin(now/3700)*.12];
  const [tx, ty] = pointer || sensor || idle;
  vx += ((tx-x)*90 - vx*15) * dt; x += vx*dt;
  vy += ((ty-y)*90 - vy*15) * dt; y += vy*dt;
  if (!drag || !drag.moved) {
    spin += ((target-angle)*60 - spin*11) * dt; angle += spin*dt;
  }
  render();
  requestAnimationFrame(step);
});
