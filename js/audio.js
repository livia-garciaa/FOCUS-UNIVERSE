// Cada ambiente tem seu próprio ganho (volume). O alerta usa uma saída separada.
const Sound = (() => {
  let context;
  let current;
  let choice = "off";
  const buffers = new Map();

  // Pequenos impactos com alturas e durações diferentes se misturam ao som da chuva.
  function drops(values) {
    const rate = context.sampleRate;
    for (let i = 0; i < values.length; i += Math.floor(rate * (0.002 + Math.random() * 0.016))) {
      const size = rate * (0.018 + Math.random() * 0.055);
      const pitch = 650 + Math.random() * 4100;
      const strength = 0.04 + Math.random() ** 3 * 0.23;
      for (let j = 0; j < size; j++) {
        const t = j / size;
        const wave = Math.sin(2 * Math.PI * pitch * j / rate * (1 + 0.09 * t));
        values[(i + j) % values.length] += strength * wave * Math.sin(t * Math.PI) * Math.exp(-6 * t);
      }
    }
  }

  function unlock() {
    if (!window.AudioContext) return false;
    context ??= new AudioContext();
    if (context.state === "suspended") context.resume();
    return true;
  }

  // Amostras aleatórias em dois comprimentos para evitar um ciclo curto e regular.
  function noise(type, seconds) {
    const key = type + seconds;
    if (buffers.has(key)) return buffers.get(key);
    const buffer = context.createBuffer(1, context.sampleRate * seconds, context.sampleRate);
    const values = buffer.getChannelData(0);
    let previous = 0;
    if (type === "drops") {
      drops(values);
    } else {
      for (let i = 0; i < values.length; i++) {
        const white = Math.random() * 2 - 1;
        previous = previous * 0.985 + white * 0.046;
        values[i] = type === "brown" ? previous : white;
      }
    }
    buffers.set(key, buffer);
    return buffer;
  }

  function create(type) {
    const gain = context.createGain();
    gain.gain.value = 0;
    gain.connect(context.destination);
    const sources = [];

    function layer(color, length, filterType, frequency, resonance, level, speed = 0) {
      const source = context.createBufferSource();
      source.buffer = noise(color, length);
      source.loop = true;
      const filter = context.createBiquadFilter();
      filter.type = filterType;
      filter.frequency.value = frequency;
      filter.Q.value = resonance;
      const volume = context.createGain();
      volume.gain.value = level;
      source.connect(filter).connect(volume).connect(gain);
      if (speed) {
        // Uma oscilação lenta muda o timbre, como rajadas leves de chuva.
        const wave = context.createOscillator();
        const depth = context.createGain();
        depth.gain.value = frequency * 0.27;
        wave.frequency.value = speed;
        wave.connect(depth).connect(filter.frequency);
        wave.start();
        sources.push(wave);
      }
      source.start(0, Math.random() * length);
      sources.push(source);
    }

    if (type === "white") layer("white", 13, "lowpass", 12000, 0, 0.18);
    if (type === "brown") layer("brown", 13, "highpass", 30, 0, 0.9);
    if (type === "rain") {
      layer("drops", 19, "lowpass", 5200, 0.5, 0.85);
      layer("white", 13, "lowpass", 1300, 0.5, 0.55, 0.063);
      layer("white", 17, "bandpass", 3400, 1.3, 0.18, 0.097);
      layer("brown", 13, "bandpass", 380, 1, 0.6, 0.039);
    }
    if (type === "space") {
      layer("brown", 13, "lowpass", 240, 3, 0.65, 0.025);
      layer("white", 17, "bandpass", 415, 32, 1.5, 0.012);
      layer("white", 13, "bandpass", 770, 22, 0.65, 0.018);
    }
    return { gain, sources };
  }

  function update(settings) {
    if (!context) return;
    const now = context.currentTime;
    if (choice !== settings.ambience) {
      if (current) {
        current.gain.gain.setTargetAtTime(0, now, 0.1);
        current.sources.forEach(source => source.stop(now + 0.8));
        const old = current;
        setTimeout(() => old.gain.disconnect(), 1000);
      }
      choice = settings.ambience;
      current = choice === "off" ? null : create(choice);
    }
    const level = settings.muted ? 0 : settings.volume / 100;
    current?.gain.gain.setTargetAtTime(level, now, 0.08);
  }

  function chime() {
    if (context?.state !== "running") return;
    const now = context.currentTime;
    for (const [frequency, volume] of [[590, 0.12], [885, 0.045], [1180, 0.015]]) {
      const tone = context.createOscillator();
      const gain = context.createGain();
      tone.frequency.value = frequency;
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(volume, now + 0.035);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.2);
      tone.connect(gain).connect(context.destination);
      tone.start(now);
      tone.stop(now + 2.3);
    }
  }
  return { unlock, update, chime };
})();
