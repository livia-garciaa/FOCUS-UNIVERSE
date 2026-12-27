// Um único registro mantém o histórico e a troca de etapa na mesma gravação.
const StorageData = (() => {
  const key = "limen.focus-universe.v1";
  const defaults = Object.freeze({
    focus: 25, short: 5, long: 15, cycle: 4, auto: false, alert: true,
    ambience: "off", volume: 35, muted: false, motion: 1
  });
  const modes = ["focus", "short", "long"];
  let warning = "";

  function integer(value, min, max) {
    return Number.isInteger(value) && value >= min && value <= max;
  }

  function validSetting(name, value) {
    if (modes.includes(name)) return integer(value, 1, 180);
    if (name === "cycle") return integer(value, 1, 12);
    if (name === "ambience") return ["off", "white", "brown", "rain", "space"].includes(value);
    if (name === "volume") return integer(value, 0, 100);
    if (name === "motion") return integer(value, 0, 3);
    return typeof defaults[name] === "boolean" && typeof value === "boolean";
  }

  function validTimer(timer, cycle) {
    return modes.includes(timer?.mode) && integer(timer.duration, 1, 180)
      && integer(timer.remaining, 1, timer.duration * 60000)
      && integer(timer.completed, 0, cycle)
      && integer(timer.end, 0, 8640000000000000)
      && typeof timer.started === "boolean" && (!timer.end || timer.started);
  }

  function decode(raw) {
    let data;
    try {
      data = JSON.parse(raw);
    } catch (error) {
      if (!(error instanceof SyntaxError)) throw error;
      warning = "Não foi possível ler os dados locais. Os padrões foram carregados.";
    }
    const settings = { ...defaults };
    if (raw && (!data?.settings || !Array.isArray(data.history) || !validTimer(data.timer, data.settings.cycle))) {
      warning = "Alguns dados locais eram inválidos. Recuperamos os itens válidos.";
    }
    for (const name of Object.keys(defaults)) {
      const value = data?.settings?.[name];
      if (validSetting(name, value)) settings[name] = value;
      else if (raw) warning = "Preferências inválidas foram substituídas pelos padrões.";
    }
    const seen = new Set();
    const history = [];
    if (Array.isArray(data?.history)) {
      for (const item of data.history) {
        if (integer(item?.end, 1, 8640000000000000) && integer(item.duration, 1, 180) && !seen.has(item.end)) {
          seen.add(item.end);
          history.push({ end: item.end, duration: item.duration });
        } else warning = "Registros inválidos ou repetidos foram ignorados.";
      }
    }
    history.sort((a, b) => b.end - a.end);
    const timer = validTimer(data?.timer, settings.cycle) ? data.timer : null;
    return { settings, timer, history };
  }

  // Migração opcional. A versão com login nunca altera o histórico antigo.
  function oldHistory() {
    try {
      return decode(localStorage.getItem(key)).history;
    } catch (error) {
      if (error.name !== "SecurityError") throw error;
      return [];
    }
  }

  function takeWarning() {
    const message = warning;
    warning = "";
    return message;
  }
  return { oldHistory, decode, defaults, validSetting, takeWarning };
})();
