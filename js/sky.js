const Sky = (() => {
  const nebula = document.querySelector("#nebula");
  const gl = nebula.getContext("webgl2", { alpha: false, antialias: false, depth: false });
  const stars = document.querySelector("#stars");
  const ctx = stars.getContext("2d");
  let intensity = 0;
  let frame;
  let elapsed = 0;
  let last = 0;
  let opening = true;
  const satellite = document.querySelector("#satellite");
  const orbit = document.querySelector(".orbit path");
  const orbitLength = orbit.getTotalLength();

  // A semente fixa deixa o primeiro céu igual a cada visita.
  let seed = 6329;
  function random() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  }

  // Pequeno volume de ruído. Cada ponto guarda quatro valores independentes.
  // Os valores entre pontos vizinhos são interpolados pela placa gráfica.
  const volume = new Uint8Array(64 * 64 * 64 * 4);
  for (let i = 0; i < volume.length; i++) volume[i] = random() * 256;

  function cloudRenderer() {
    if (!gl) return canvasRenderer();

    const program = gl.createProgram();
    function shader(type, source) {
      const part = gl.createShader(type);
      gl.shaderSource(part, source);
      gl.compileShader(part);
      if (!gl.getShaderParameter(part, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(part));
      gl.attachShader(program, part);
      gl.deleteShader(part);
    }

    // A superfície de projeção fica completamente imóvel.
    shader(gl.VERTEX_SHADER, `#version 300 es
      out vec2 uv;
      void main() {
        vec2 p = vec2(gl_VertexID == 1 ? 2 : 0, gl_VertexID == 2 ? 2 : 0);
        uv = p;
        gl_Position = vec4(2.0 * p.x - 1.0, 1.0 - 2.0 * p.y, 0.0, 1.0);
      }`);

    // O tempo percorre o volume de gás em profundidade. Cada escala de detalhe
    // tem seu próprio fluxo. A poeira mais próxima absorve a luz que vem de trás.
    shader(gl.FRAGMENT_SHADER, `#version 300 es
      precision highp float;
      uniform highp sampler3D field;
      uniform float time;
      uniform bool opening;
      uniform bool portrait;
      uniform float curvature;
      in vec2 uv;
      out vec4 color;

      vec4 density(vec3 pos) {
        vec3 f = fract(pos);
        vec3 smoothPos = floor(pos) + f*f*(3.0 - 2.0*f);
        return texture(field, (smoothPos + 0.5) / 64.0) * 2.0 - 1.0;
      }

      vec4 gas(vec2 point, vec3 wind) {
        vec3 p = vec3(point, 8.42) + time * wind;
        vec4 sum = vec4(0.0);
        float weight = 0.65;
        for (int i = 0; i < 7; i++) {
          sum += weight * density(p);
          p.xy = mat2(1.69, 1.22, -1.22, 1.69) * p.xy + vec2(7.4, 12.6);
          p.z += 5.17 + time * 0.018;
          weight *= 0.56;
        }
        return sum;
      }

      // A luz atravessa mais atmosfera perto da borda do planeta.
      // A raiz quadrada comprime as nuvens distantes junto ao horizonte.
      vec3 planet(vec2 screen, vec3 sky) {
        float x = screen.x - 0.5;
        float height = screen.y - 0.75 - x*x * curvature;
        float distanceToSun = x - 0.14 - 0.055 * sin(time * 0.088);
        float daylight = exp(-12.0 * distanceToSun * distanceToSun);
        float dawn = exp(-180.0 * distanceToSun * distanceToSun);
        vec3 air = mix(vec3(0.13,0.06,0.48), vec3(0.51,0.27,0.94), daylight);
        if (height < 0.0) {
          sky += air * (0.32 * exp(height * 11.0) + 0.63 * exp(height * 65.0));
          sky += vec3(0.75,0.51,0.88) * dawn * exp(height * 30.0);
        } else {
          float depth = sqrt(height);
          vec2 ground = vec2(x * (portrait ? 5.0 : 10.0), depth * 7.0) + 12.0;
          vec4 terrain = gas(ground, vec3(0.034,0.0,0.009));
          float cloud = smoothstep(-0.42, 0.78, terrain.r + terrain.g * 0.58);
          float scatter = exp(-height * 19.0) * (0.2 + 0.80 * daylight);
          sky = vec3(0.021,0.015,0.047) + air * exp(-height * 72.0) * 0.66;
          sky += (air + vec3(0.72,0.53,0.45) * dawn) * scatter * (0.12 + cloud * 0.95);
          sky += vec3(0.39,0.27,0.57) * max(0.0,terrain.b - 0.44) * (1.0 - cloud) * exp(-height * 7.0);
        }
        sky += vec3(0.86,0.74,1.0) * exp(-abs(height) * 460.0) * (0.22 + 0.63 * daylight);
        sky += vec3(1.0,0.92,0.84) * exp(-abs(height) * 140.0 - abs(distanceToSun) * 45.0);
        return sky;
      }

      void main() {
        vec2 p = vec2(uv.x * 1.62, uv.y);
        float side = smoothstep(0.08, 0.38, abs(uv.x - 0.5));
        vec4 farGas = gas(p * 3.6, vec3(-0.009, 0.005, 0.038));
        vec4 dust = gas(p * 8.1 + 31.6, vec3(-0.035, 0.016, -0.054));

        // A faixa de gás iluminado se concentra nas laterais.
        float height = uv.y - 0.72 + uv.x * 0.48;
        float lane = height + farGas.x * 0.29 + dust.y * 0.073;
        float haze = exp(-7.0 * lane * lane);
        float core = exp(-43.0 * lane * lane);
        float light = clamp(0.58 + farGas.y * 0.72 + dust.z * 0.53, 0.0, 1.55);
        float edge = abs(dust.x + 0.44 * farGas.z + lane * 1.4);
        float rim = exp(-6.0 * edge);
        float mist = max(0.0, 0.72 + farGas.z + 0.36 * dust.x);
        float opacity = max(0.0, 0.19 + dust.w * 0.9 + farGas.w * 0.4);
        float transmission = exp(-opacity * 1.55);

        vec3 ink = vec3(0.034, 0.030, 0.073);
        vec3 violet = mix(vec3(0.19,0.17,0.67), vec3(0.52,0.18,0.83),
                          smoothstep(-0.5, 0.7, farGas.z - 2.0 * height));
        vec3 back = vec3(0.128,0.076,0.33) * (0.26 + haze) * mist;
        float emission = light * light * (0.53 * haze + 1.36 * core) * (0.61 + rim);
        vec3 litGas = violet * emission + vec3(0.40,0.32,0.46) * emission * emission * 0.23;
        vec3 clouds = (back + litGas) * transmission + vec3(0.066,0.028,0.14) * haze * opacity;
        // Comprime os pontos de luz mais intensos e mantém os tons escuros.
        clouds = clouds / (1.0 + 0.35 * clouds);
        vec3 sky = ink + clouds * (0.045 + side * 0.95);
        if (opening) sky = planet(portrait ? 1.0 - uv.yx : uv, sky);
        color = vec4(sky, 1.0);
      }`);

    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    const clock = gl.getUniformLocation(program, "time");
    const showPlanet = gl.getUniformLocation(program, "opening");
    const portrait = gl.getUniformLocation(program, "portrait");
    const arc = gl.getUniformLocation(program, "curvature");
    gl.bindTexture(gl.TEXTURE_3D, gl.createTexture());
    gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texImage3D(gl.TEXTURE_3D, 0, gl.RGBA8, 64, 64, 64, 0, gl.RGBA, gl.UNSIGNED_BYTE, volume);

    return time => {
      gl.viewport(0, 0, nebula.width, nebula.height);
      gl.uniform1f(clock, time);
      gl.uniform1i(showPlanet, opening);
      gl.uniform1i(portrait, innerWidth <= 560);
      gl.uniform1f(arc, curvature);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
  }

  // O modo 2D atravessa o mesmo volume em uma resolução menor.
  function canvasRenderer() {
    const brush = nebula.getContext("2d");
    const image = brush.createImageData(400, 250);
    const buffer = document.createElement("canvas");
    buffer.width = image.width;
    buffer.height = image.height;
    const layer = buffer.getContext("2d");

    function smooth(t) {
      return t * t * (3 - 2 * t);
    }

    // Os índices se repetem a cada 64 pontos, inclusive na passagem de uma fatia à outra.
    function noise(x, y, z) {
      const left = (Math.floor(x) & 63) * 4;
      const right = (left + 4) % 256;
      const row = Math.floor(y) & 63;
      const plane = Math.floor(z) & 63;
      const u = smooth(x - Math.floor(x));
      const v = smooth(y - Math.floor(y));
      const w = smooth(z - Math.floor(z));
      function line(i) {
        return (1 - u) * volume[i + left] + u * volume[i + right];
      }
      function slice(index) {
        const start = index * 64 * 256;
        return (1 - v) * line(start + row * 256) + v * line(start + ((row + 1) % 64) * 256);
      }
      return ((1 - w) * slice(plane) + w * slice((plane + 1) % 64)) / 255;
    }

    let previous = -1;
    return time => {
      if (time - previous >= 0.08) {
        previous = time;
        for (let y = 0; y < image.height; y++) {
          for (let x = 0; x < image.width; x++) {
            const i = (y * image.width + x) * 4;
            const u = x / image.width;
            const v = y / image.height;
            const gas = noise(u * 7 + v * 3, v * 4 - u * 5, 3.6 + time * 0.065);
            const mist = noise(u * 21 - v * 8 - time * 0.07, v * 12 + u * 9, 28 - time * 0.045);
            const dust = noise(u * 52 + v * 17, v * 35 - u * 16, time * 0.084);
            const grain = noise(u * 139 - v * 24, v * 86 + u * 77, 5 + time * 0.11);
            const d = v - 0.72 + u * 0.48 + (gas - 0.5) * 0.36 + (mist - 0.5) * 0.18;
            const light = Math.exp(-16 * d * d) * (0.12 + (u - 0.5) ** 2 * 4.5);
            const edge = Math.abs(gas + mist * 0.5 - dust * 0.38 + grain * 0.21 - 0.7);
            const glow = light * (0.21 + 1.05 * Math.exp(-6 * edge)) * (0.25 + mist);
            image.data[i] = 9 + glow * 89;
            image.data[i + 1] = 8 + glow * 51;
            image.data[i + 2] = 20 + glow * 178;
            image.data[i + 3] = 255;
          }
        }
        layer.putImageData(image, 0, 0);
      }
      brush.drawImage(buffer, 0, 0, nebula.width, nebula.height);
    };
  }

  // Campo de estrelas com profundidade. As estrelas distantes deslizam mais devagar.
  const points = Array.from({ length: 1900 }, () => ({
    x: random(), y: random(), depth: random() ** 3, phase: random() * 6.28,
    brightness: 0.22 + random() * 0.76
  }));

  // O céu atravessa o horizonte só na abertura. Sem WebGL, um degradê
  // acompanha a mesma curva no segundo Canvas.
  let curvature;
  const horizon = x => 0.75 + (x - 0.5) ** 2 * curvature;
  function simplePlanet(w, h) {
    ctx.save();
    ctx.globalCompositeOperation = "source-over";
    ctx.beginPath();
    ctx.moveTo(0, horizon(0) * h);
    ctx.quadraticCurveTo(w / 2, (1.5 - horizon(0)) * h, w, horizon(1) * h);
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    const shade = ctx.createLinearGradient(0, h * 0.75, 0, h);
    shade.addColorStop(0, "#9671e8");
    shade.addColorStop(0.2, "#27184b");
    shade.addColorStop(1, "#070610");
    ctx.fillStyle = shade;
    ctx.shadowBlur = 35;
    ctx.shadowColor = "#ab88ff";
    ctx.fill();
    ctx.strokeStyle = "#dacaff";
    ctx.stroke();
    ctx.restore();
  }

  // Trilhas curtas e espaçadas. Durante o foco, ficam nos cantos.
  function meteors(w, h) {
    const period = opening ? 5.8 : 21;
    const t = elapsed + (opening ? 0.12 : 9);
    const step = Math.floor(t / period);
    const progress = (t % period) / 1.65;
    if (progress >= 1) return;
    const right = step % 2 === 0;
    const start = right ? 0.97 : 0.33;
    const length = Math.min(w * 0.27, 330);
    const x = start * w - progress * length;
    const y = h * (0.06 + (step % 3) * 0.066) + progress * length * 0.53;
    const tail = length * 0.45;
    const trail = ctx.createLinearGradient(x, y, x + tail, y - tail * 0.53);
    trail.addColorStop(0, "#fffaff");
    trail.addColorStop(0.22, "#b6a0ff88");
    trail.addColorStop(1, "#967aff00");
    ctx.save();
    ctx.globalAlpha = Math.sin(progress * Math.PI) * (opening ? 0.95 : 0.46);
    ctx.shadowBlur = 7;
    ctx.shadowColor = "#b59bff";
    ctx.fillStyle = trail;
    ctx.beginPath();
    ctx.moveTo(x - 0.5, y - 1);
    ctx.lineTo(x + tail, y - tail * 0.53);
    ctx.lineTo(x + 0.5, y + 1);
    ctx.fill();
    ctx.fillStyle = "#fffaff";
    ctx.beginPath();
    ctx.arc(x, y, 1.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function paint() {
    const w = innerWidth;
    const h = innerHeight;
    drawCloud(elapsed);
    ctx.clearRect(0, 0, w, h);
    ctx.globalCompositeOperation = "lighter";
    const count = Math.min(points.length, w * h / (opening ? 530 : 730));
    for (let i = 0; i < count; i++) {
      const p = points[i];
      const distance = elapsed * (0.34 + p.depth * 4.1);
      const x = (p.x * (w + 32) + distance) % (w + 32) - 16;
      const y = h + 16 - (p.y * (h + 32) + distance * 0.48) % (h + 32);
      if (opening && y / h > horizon(x / w) - 0.009) continue;
      const r = 0.36 + p.depth * 0.92;
      const glint = Math.sin(p.phase + elapsed * (0.34 + p.depth * 0.67));
      ctx.globalAlpha = p.brightness * (0.76 + 0.24 * glint);
      ctx.fillStyle = i % 3 ? "#ede6ff" : "#b5c1ff";
      ctx.beginPath();
      ctx.arc(x, y, r, 0, 2 * Math.PI);
      ctx.fill();
      if (p.depth > 0.88 && p.brightness > 0.63) {
        const halo = ctx.createRadialGradient(x, y, 0, x, y, 11);
        halo.addColorStop(0, "#f9f6ff");
        halo.addColorStop(0.12, "#bda4ff90");
        halo.addColorStop(0.34, "#ae91ff32");
        halo.addColorStop(1, "#7c62ff00");
        ctx.fillStyle = halo;
        ctx.fillRect(x - 11, y - 11, 22, 22);
        if (p.brightness > 0.75) {
          ctx.fillStyle = "#e5d8ff99";
          ctx.fillRect(x - 0.35, y - 4.5, 0.7, 9);
          ctx.fillRect(x - 3.5, y - 0.35, 7, 0.7);
        }
      }
    }
    ctx.globalAlpha = 1;
    if (opening) {
      if (!gl) simplePlanet(w, h);
      const phase = (elapsed / 9 + 0.23) % 1;
      const point = orbit.getPointAtLength(orbitLength * phase);
      satellite.setAttribute("cx", point.x);
      satellite.setAttribute("cy", point.y);
      satellite.style.opacity = Math.min(1, phase * 9, (1 - phase) * 9);
    }
    if (intensity) meteors(w, h);
  }

  function resize() {
    const ratio = Math.min(1.6, devicePixelRatio);
    stars.width = innerWidth * ratio;
    stars.height = innerHeight * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    const narrow = innerWidth <= 560;
    curvature = narrow ? 0.28 : innerHeight <= 560 ? 0.34 : 0.65;
    nebula.width = Math.min(narrow ? 900 : 1440, Math.max(800, (narrow ? innerHeight : innerWidth) * ratio));
    nebula.height = Math.min(narrow ? 540 : 900, Math.max(450, (narrow ? innerWidth : innerHeight) * ratio));
    paint();
  }

  function animate(now) {
    const fps = innerWidth < 650 ? 20 : 30;
    if (now - last >= 1000 / fps - 1) {
      const speed = [0, 1, 1.45, 2][intensity];
      elapsed += Math.min(now - last, 100) * speed / 1000;
      last = now;
      paint();
    }
    frame = requestAnimationFrame(animate);
  }

  function motion(value, showWelcome = opening) {
    opening = showWelcome;
    intensity = value;
    cancelAnimationFrame(frame);
    last = performance.now();
    if (!document.hidden) paint();
    if (intensity && !document.hidden) frame = requestAnimationFrame(animate);
  }

  let drawCloud = cloudRenderer();
  nebula.addEventListener("webglcontextlost", event => event.preventDefault());
  nebula.addEventListener("webglcontextrestored", () => {
    drawCloud = cloudRenderer();
    paint();
  });
  window.addEventListener("resize", resize);
  document.addEventListener("visibilitychange", () => motion(intensity));
  resize();
  return { motion };
})();
