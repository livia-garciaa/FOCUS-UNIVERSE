const Timer = (() => {
  const names = { focus: "Foco", short: "Pausa curta", long: "Pausa longa" };

  function prepare(state, mode, completed = state.timer?.completed || 0) {
    const duration = state.settings[mode];
    if (mode === "focus" && completed >= state.settings.cycle) completed = 0;
    state.timer = { mode, duration, remaining: duration * 60000, end: 0, started: false, completed };
  }

  // Quando o relógio corre, o prazo é fixo. Os intervalos só atualizam a tela.
  function remaining(timer, now = Date.now()) {
    return timer.end ? Math.max(0, timer.end - now) : timer.remaining;
  }

  function toggle(timer, now = Date.now()) {
    if (timer.end) {
      timer.remaining = Math.max(1, Math.min(timer.duration * 60000, remaining(timer, now)));
      timer.end = 0;
    } else {
      timer.started = true;
      timer.end = now + timer.remaining;
    }
  }

  function skip(state) {
    prepare(state, state.timer.mode === "focus" ? "short" : "focus");
  }

  function finish(state, now = Date.now()) {
    const timer = state.timer;
    if (!timer.end || now < timer.end) return false;
    if (timer.mode === "focus") {
      // A data de conclusão permanece a mesma se duas abas acordarem juntas.
      if (!state.history.some(item => item.end === timer.end)) {
        state.history.unshift({ end: timer.end, duration: timer.duration });
      }
      const count = timer.completed + 1;
      prepare(state, count >= state.settings.cycle ? "long" : "short", count);
    } else {
      prepare(state, "focus");
    }
    // Após uma suspensão, só inicia a próxima etapa no momento da retomada.
    if (state.settings.auto) toggle(state.timer, now);
    return true;
  }

  function configure(state) {
    const timer = state.timer;
    if (timer.completed >= state.settings.cycle) {
      timer.completed = timer.mode === "focus" ? 0 : state.settings.cycle;
    }
    if (!timer.started) prepare(state, timer.mode);
  }

  function format(milliseconds) {
    const seconds = Math.ceil(milliseconds / 1000);
    return [Math.floor(seconds / 60), seconds % 60].map(n => String(n).padStart(2, "0")).join(":");
  }
  return { names, prepare, remaining, toggle, skip, finish, configure, format };
})();
