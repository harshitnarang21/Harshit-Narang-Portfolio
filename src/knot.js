// Tubular surface around a (2,3) torus knot. Compute the local frame from
// the tangent and its horizontal perpendicular to avoid twisting at the seam.
const vertex = `#version 300 es
precision highp float;
in vec2 uv;
uniform vec3 rotation;
uniform float scrollPhase;
uniform float clock;
out vec2 tex;
out vec3 normal;
out float depth;
mat2 rotate(float a) {
  float s=sin(a), c=cos(a);
  return mat2(c,s,-s,c);
}
vec3 curve(float t) {
  float r=1.64 + .77*cos(3.*t);
  vec3 knot=vec3(r*cos(2.*t),r*sin(2.*t),.98*sin(3.*t));
  vec3 wave=vec3(2.*cos(t),2.*sin(t),.87*sin(4.*t));
  vec3 ring=vec3(2.25*cos(t),2.25*sin(t),0.);
  float morph=.5-.5*cos(scrollPhase*3.);
  return mix(knot,mix(wave,ring,.5-.5*cos(scrollPhase*1.3)),morph);
}
void main(){
  vec2 angle=uv*6.2831853;
  float t=angle.x;
  vec3 tangent=normalize(curve(t+.001)-curve(t-.001));
  vec3 side=normalize(vec3(tangent.y,-tangent.x,0.));
  vec3 n=cos(angle.y)*side+sin(angle.y)*cross(tangent,side);
  vec3 p=curve(t)+n*(.59+.035*sin(6.*t-clock));
  p.yz=rotate(rotation.x)*p.yz;
  n.yz=rotate(rotation.x)*n.yz;
  p.xz=rotate(rotation.y)*p.xz;
  n.xz=rotate(rotation.y)*n.xz;
  p.xy=rotate(rotation.z)*p.xy;
  n.xy=rotate(rotation.z)*n.xy;
  depth=p.z;
  normal=n;
  tex=uv;
  gl_Position=vec4(p.xy/3.15,-p.z*.21,1.);
}`;
const fragment = `#version 300 es
precision highp float;
in vec2 tex;
in vec3 normal;
in float depth;
uniform float clock;
out vec4 pixel;
float ink(float x, float width) {
  float d=abs(fract(x+.5)-.5);
  float aa=max(.0001,fwidth(x));
  return (1.-smoothstep(width-aa*.5,width+aa*.5,d)) * (1.-smoothstep(.65,1.5,aa));
}
void main(){
  vec3 n=normalize(normal);
  float light=dot(n,normalize(vec3(-.42,.78,.57)));
  float gloss=pow(max(0.,dot(n,normalize(vec3(-.26,.55,.88)))),12.);
  float rim=pow(1.-abs(n.z),2.);
  vec3 shadow=vec3(.045,.095,.092);
  vec3 petrol=vec3(.155,.375,.362);
  vec3 paint=mix(shadow,petrol,smoothstep(-.75,.45,light));
  paint=mix(paint,vec3(.73,.79,.74),gloss*.62+rim*.32);
  float u=tex.x*238.-clock*.65;
  float v=tex.y*44.+tex.x*4.;
  float wire=max(ink(u,.093),ink(v,.055)*.88);
  paint=mix(paint,vec3(.83,.87,.80),wire*.67);
  paint=mix(paint,shadow,ink(u-.22,.055)*.52);
  paint*=.87+.12*depth;
  float grain=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);
  pixel=vec4(paint+(grain-.5)*.055,1.);
}`;

function renderer(canvas) {
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: true });
  if (!gl) return null;
  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }
  const vertices = [],
    indices = [];
  const rows = 360,
    cols = 64;
  for (let i = 0; i <= rows; i++) {
    for (let j = 0; j <= cols; j++) {
      vertices.push(i / rows, j / cols);
      if (i < rows && j < cols) {
        const a = i * (cols + 1) + j,
          b = a + cols + 1;
        indices.push(a, b, a + 1, a + 1, b, b + 1);
      }
    }
  }
  function buffer(target, data) {
    const buf = gl.createBuffer();
    gl.bindBuffer(target, buf);
    gl.bufferData(target, data, gl.STATIC_DRAW);
    return buf;
  }
  gl.useProgram(program);
  const points = buffer(gl.ARRAY_BUFFER, new Float32Array(vertices));
  const cells = buffer(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices));
  const uv = gl.getAttribLocation(program, "uv");
  gl.enableVertexAttribArray(uv);
  gl.vertexAttribPointer(uv, 2, gl.FLOAT, false, 0, 0);
  gl.enable(gl.DEPTH_TEST);
  const rotation = gl.getUniformLocation(program, "rotation");
  const phase = gl.getUniformLocation(program, "scrollPhase");
  const clock = gl.getUniformLocation(program, "clock");
  return {
    draw(x, y, z, t, scroll) {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniform3f(rotation, x, y, z);
      gl.uniform1f(clock, t);
      gl.uniform1f(phase, scroll);
      gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0);
    },
    destroy() {
      gl.deleteProgram(program);
      gl.deleteBuffer(points);
      gl.deleteBuffer(cells);
    },
  };
}

// Keep scroll, pointer and time separate so reversing a scroll is continuous.
export function animateKnot(canvas, hit, paused) {
  const surface = renderer(canvas);
  const stage = canvas.parentElement;
  const site = stage.closest(".site");
  const fallback = stage.querySelector("svg");
  let frame,
    last,
    time = 0,
    dx = 0,
    dy = 0,
    mx = 0,
    my = 0,
    px = 0,
    py = 0,
    drag = null;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let homeHeight,
    end,
    depth = 0,
    previousY = -1;
  const clamp = (x) => Math.max(0, Math.min(1, x));
  function render(now) {
    frame = null;
    const still = reduced.matches || paused.current;
    if (!still && last) time += Math.min(now - last, 50) * 0.001;
    last = now;
    const y = Math.max(0, scrollY);
    // Limit redraws when the knot is a faint backdrop and scrolling has stopped.
    if (!still && y === previousY && y > homeHeight && now - last < 32) {
      queue();
      return;
    }
    const away = clamp(y / homeHeight);
    const contact = clamp(
      (y - end + innerHeight * 0.65) / (innerHeight * 0.65),
    );
    depth = still ? 0 : y / innerHeight;
    const fade = still
      ? 1
      : Math.max(1 - 0.88 * clamp(away * 1.5), contact * 0.26);
    const travel = still ? 0 : Math.sin(depth * 1.55);
    const k = still ? 0 : away;
    if (y !== previousY || still || stage.style.position === "absolute") {
      stage.style.position = still ? "absolute" : "fixed";
      stage.style.transform =
        "translate3d(" +
        (-travel * 24 * k - 4 * k) +
        "vw," +
        (-18 * k + 12 * k * Math.sin(depth * 2.7)) +
        "vh,0) scale(" +
        (1 + k * 0.38 + travel * 0.22) +
        ")";
      stage.style.opacity = fade;
      site.style.setProperty("--offset", depth * innerHeight + "px");
      site.style.setProperty("--progress", clamp(y / end));
      site.style.setProperty("--away", k);
      previousY = y;
    }
    if (!still) {
      px += (mx - px) * 0.08;
      py += (my - py) * 0.08;
    }
    const z = 0.26 + time * 0.088 + depth * 1.85 + dx;
    if (surface)
      surface.draw(
        -0.18 + Math.sin(time * 0.42) * 0.17 + py + dy + depth * 0.87,
        0.21 + Math.sin(time * 0.33) * 0.21 + px + depth * 0.78,
        z,
        time + depth * 3,
        depth,
      );
    else
      fallback.style.transform = "rotate(" + z + "rad) rotateX(" + dy + "rad)";
    if (!still && !document.hidden) queue();
  }
  function queue() {
    frame ??= requestAnimationFrame(render);
  }
  function onResize() {
    previousY = -1;
    const size = Math.min(
      1600,
      Math.round(stage.offsetWidth * Math.min(2, devicePixelRatio)),
    );
    if (canvas.width !== size) canvas.width = canvas.height = size;
    homeHeight = hit.closest("section").offsetHeight;
    end = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    queue();
  }
  function pointer(e) {
    if (!drag && (paused.current || reduced.matches)) return;
    if (drag) {
      dx += (e.clientX - drag.x) * 0.009;
      dy += (e.clientY - drag.y) * 0.009;
      drag = { x: e.clientX, y: e.clientY };
    }
    mx = (e.clientX / innerWidth - 0.5) * 0.54;
    my = (e.clientY / innerHeight - 0.5) * 0.54;
    queue();
  }
  function grab(e) {
    hit.setPointerCapture(e.pointerId);
    drag = { x: e.clientX, y: e.clientY };
  }
  function drop() {
    drag = null;
  }
  function turn(e) {
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      dx += e.key === "ArrowLeft" ? -0.25 : 0.25;
      queue();
    }
  }
  const observer = new ResizeObserver(onResize);
  observer.observe(site);
  observer.observe(stage);
  fallback.style.display = surface ? "none" : "block";
  const bindings = [
    [window, "resize", onResize],
    [window, "scroll", queue],
    [window, "pointermove", pointer],
    [hit, "pointerdown", grab],
    [hit, "lostpointercapture", drop],
    [hit, "keydown", turn],
    [reduced, "change", queue],
    [document, "visibilitychange", queue],
    [site, "motionchange", queue],
  ];
  for (const [el, name, handler] of bindings)
    el.addEventListener(name, handler);
  onResize();
  return () => {
    document.documentElement.classList.remove("noMotion");
    observer.disconnect();
    cancelAnimationFrame(frame);
    for (const [el, name, handler] of bindings)
      el.removeEventListener(name, handler);
    surface?.destroy();
  };
}
