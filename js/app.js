// Os scripts usam defer no HTML. Aqui, a página e os outros módulos já estão prontos.
const $ = selector => document.querySelector(selector);
const all = selector => document.querySelectorAll(selector);
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
// Antes da autenticação, só a abertura e suas animações estão ativas.
let state = StorageData.decode(null);
let profile = null;
let pendingSave = null;
let saveError = "";
let page = "timer";
let wakeUp;
let messageTimeout;
let previousSession;
let today = new Date().toDateString();
let audioReady = false;

function notify(message) {
  clearTimeout(messageTimeout);
  $("#notice").textContent = message;
  messageTimeout = setTimeout(() => { $("#notice").textContent = ""; }, 4800);
}

function showStorageWarning() {
  const message = StorageData.takeWarning();
  if (message) notify(message);
}

function confirmAction(title, explanation, action, callback) {
  const dialog = $("#confirmation");
  $("#question").textContent = title;
  $("#explanation").textContent = explanation;
  $(".dialog-actions span").textContent = action;
  dialog.returnValue = "cancel";
  dialog.onclose = () => {
    if (dialog.returnValue === "ok") callback();
  };
  dialog.showModal();
}

function drawTicks() {
  let lines = "";
  for (let i = 0; i < 60; i++) {
    const angle = i * Math.PI / 30;
    const point = r => [200 + r * Math.sin(angle), 200 - r * Math.cos(angle)].join(" ");
    lines += "M" + point(179) + "L" + point(i % 5 ? 174 : 169);
  }
  $("#ticks").setAttribute("d", lines);
}

function setIcon(button, name, label) {
  button.querySelector("use").setAttribute("href", "#i-" + name);
  if (label) {
    button.title = label;
    button.setAttribute("aria-label", label);
  }
}

function updateCycle() {
  const { completed, mode } = state.timer;
  const { cycle } = state.settings;
  const index = Math.min(cycle, completed + (mode === "focus" ? 1 : 0));
  $("#session").textContent = mode === "focus" ? `Sessão ${index} de ${cycle}` : Timer.names[mode];
  const dots = $("#dots");
  dots.setAttribute("aria-label", `${completed} de ${cycle} focos concluídos neste ciclo`);
  dots.title = dots.getAttribute("aria-label");
  dots.replaceChildren();
  for (let i = 0; i < cycle; i++) {
    const dot = document.createElement("i");
    if (i < completed) dot.className = "done";
    else if (i === completed && mode === "focus") dot.className = "current";
    dots.append(dot);
  }
}

function updateTimer() {
  const timer = state.timer;
  const left = Timer.remaining(timer);
  const value = Timer.format(left);
  const fraction = Math.min(1, left / (timer.duration * 60000));
  if ($("#time").textContent !== value || !previousSession) {
    $("#time").textContent = value;
    const [min, sec] = value.split(":").map(Number);
    $("#time").setAttribute("aria-label", `${min} minutos e ${sec} segundos`);
    $("#time").classList.toggle("wide", value.length > 5);
  }
  document.title = value + " · " + Timer.names[timer.mode] + " | Focus Universe";
  $("#progress").style.strokeDashoffset = 1 - fraction;
  $("#tip").setAttribute("transform", `rotate(${360 * fraction} 200 200)`);
  const session = [timer.mode, timer.completed, state.settings.cycle, timer.started, !!timer.end].join();
  if (session !== previousSession) {
    previousSession = session;
    for (const button of all("[data-mode]")) {
      button.setAttribute("aria-pressed", button.dataset.mode === timer.mode);
    }
    $("#toggle span").textContent = timer.end ? "Pausar" : timer.started ? "Continuar" : "Iniciar";
    setIcon($("#toggle"), timer.end ? "pause" : "play");
    updateCycle();
  }
  clearTimeout(wakeUp);
  if (timer.end) {
    // Agenda a próxima virada de segundo. Em segundo plano, o prazo continua absoluto.
    wakeUp = setTimeout(tick, Math.max(15, (left % 1000 || 1000) + 3));
  } else {
    wakeUp = setTimeout(tick, 60000);
  }
}

function refreshReports() {
  if (page === "stats") Statistics.render(state.history);
  if (page === "history") Statistics.renderHistory(state.history);
}

function save() {
  if (!profile) return;
  const task = profile.save(state);
  pendingSave = task;
  return task.then(() => {
    if (pendingSave === task) {
      pendingSave = null;
      saveError = "";
    }
    return true;
  }, error => {
    if (pendingSave === task) {
      pendingSave = null;
      saveError = Profiles.message(error);
      notify(saveError);
    }
    return false;
  });
}

function tick() {
  if (!profile) return;
  const now = Date.now();
  if (state.timer.end && state.timer.end <= now) {
    const previous = state.timer.mode;
    if (Timer.finish(state, now)) {
      save();
      if (state.settings.alert) Sound.chime();
      notify(Timer.names[previous] + " terminou. Próxima etapa · " + Timer.names[state.timer.mode]);
      document.dispatchEvent(new Event("stagefinished"));
    }
    refreshReports();
  }
  const day = new Date(now).toDateString();
  if (today !== day) {
    today = day;
    refreshReports();
  }
  updateTimer();
}

function timerAction(action) {
  const initial = state.timer;
  function apply() {
    tick();
    if (initial !== state.timer) return;
    action();
    save();
    updateTimer();
  }
  if (initial.started) {
    confirmAction("Interromper esta etapa?", "O tempo desta etapa será descartado e não entrará no histórico.", "Interromper", apply);
  } else apply();
}

$("#toggle").onclick = () => {
  const current = state.timer;
  tick();
  if (current !== state.timer) return;
  Timer.toggle(current);
  save();
  updateTimer();
};
$("#reset").onclick = () => timerAction(() => Timer.prepare(state, state.timer.mode));
$("#skip").onclick = () => timerAction(() => Timer.skip(state));
for (const button of all("[data-mode]")) {
  button.onclick = () => {
    const mode = button.dataset.mode;
    if (state.timer.mode !== mode) timerAction(() => Timer.prepare(state, mode));
  };
}

for (const button of all("[data-page]")) {
  button.onclick = () => {
    if (!profile) return;
    page = button.dataset.page;
    for (const view of all(".page")) view.hidden = view.id !== page;
    $("nav [aria-current]").removeAttribute("aria-current");
    button.setAttribute("aria-current", "page");
    refreshReports();
    window.scrollTo(0, 0);
  };
}

for (const input of all("#period, #dates input")) input.onchange = refreshReports;
$("#records").onclick = event => {
  const button = event.target.closest("[data-end]");
  if (!button) return;
  const end = Number(button.dataset.end);
  confirmAction("Excluir esta sessão?", "O foco será removido do histórico e das estatísticas.", "Excluir", () => {
    state.history = state.history.filter(item => item.end !== end);
    save();
    refreshReports();
    $("#period").focus();
    notify("Sessão excluída.");
  });
};
$("#clear").onclick = () => {
  confirmAction("Limpar todo o histórico?", "Todas as sessões serão excluídas, inclusive as que estão fora do filtro. Esta ação é permanente.", "Limpar", () => {
    state.history = [];
    save();
    refreshReports();
    $("#period").focus();
    notify("Histórico apagado.");
  });
};

// O painel rápido e as configurações usam os mesmos controles e os mesmos valores.
for (const holder of all("#soundPanel, #soundSettings")) {
  holder.append($("#audioControls").content.cloneNode(true));
}

function updateMotion() {
  const intensity = reducedMotion.matches ? 0 : state.settings.motion;
  document.body.classList.toggle("still", !intensity);
  $("#reduced").hidden = !reducedMotion.matches;
  Sky.motion(intensity, !profile);
}
reducedMotion.addEventListener("change", updateMotion);

function updateSettings() {
  const settings = state.settings;
  for (const input of all("[data-key]")) {
    const value = settings[input.dataset.key];
    if (input.type === "checkbox") input.checked = value;
    else input.value = value;
  }
  for (const label of all(".percentage")) label.textContent = settings.volume + "%";
  for (const button of all(".mute")) {
    setIcon(button, settings.muted ? "mute" : "volume", settings.muted ? "Reativar ambiente" : "Silenciar ambiente");
    button.setAttribute("aria-pressed", settings.muted);
  }
  const select = $("#soundPanel select");
  const active = settings.ambience !== "off" && !settings.muted && settings.volume > 0;
  $("#soundButton span").textContent = active ? select.selectedOptions[0].text : "Som ambiente";
  setIcon($("#soundButton"), settings.muted ? "mute" : "sound");
  Sound.update(settings);
}

function changeSetting(key, value, persist = true) {
  state.settings[key] = value;
  if (key === "motion") updateMotion();
  if (key === "volume" && value > 0) state.settings.muted = false;
  if (key === "ambience" && value !== "off") state.settings.muted = false;
  Timer.configure(state);
  if (persist) save();
  updateSettings();
  updateTimer();
}
for (const input of all("[data-key]")) {
  const key = input.dataset.key;
  // O som acompanha o movimento. Só salvamos o volume final.
  const sliding = input.type === "range";
  const event = sliding ? "input" : "change";
  if (sliding) input.addEventListener("change", save);
  input.addEventListener(event, () => {
    let value = input.value;
    if (input.type === "checkbox") value = input.checked;
    else if (key !== "ambience") value = Number(input.value);
    if (!StorageData.validSetting(key, value)) {
      input.value = state.settings[key];
      notify(`Digite um número inteiro entre ${input.min} e ${input.max}.`);
      return;
    }
    changeSetting(key, value, !sliding);
  });
  if (input.type === "number") {
    input.onkeydown = event => { if (event.key === "Enter") input.blur(); };
  }
}
for (const button of all(".mute")) button.onclick = () => changeSetting("muted", !state.settings.muted);

$("#defaults").onclick = () => {
  confirmAction("Restaurar configurações?", "Seu histórico e o tempo de uma etapa já iniciada serão preservados.", "Restaurar", () => {
    state.settings = { ...StorageData.defaults };
    Timer.configure(state);
    updateMotion();
    updateSettings();
    save();
    updateTimer();
    notify("Configurações padrão restauradas.");
  });
};

function enableAudio() {
  if (audioReady) return;
  audioReady = Sound.unlock();
  if (audioReady) Sound.update(state.settings);
  else notify("O navegador não oferece suporte à Web Audio API.");
}
document.addEventListener("click", enableAudio, { capture: true, once: true });
document.addEventListener("keydown", enableAudio, { once: true });

function showSoundPanel(open) {
  $("#soundPanel").hidden = !open;
  $("#soundButton").setAttribute("aria-expanded", open);
}
$("#soundButton").onclick = () => showSoundPanel($("#soundPanel").hidden);
document.addEventListener("click", event => {
  if (!event.target.closest(".sound-picker")) showSoundPanel(false);
});
document.addEventListener("focusin", event => {
  if (!event.target.closest(".sound-picker")) showSoundPanel(false);
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && !$("#soundPanel").hidden) {
    showSoundPanel(false);
    $("#soundButton").focus();
  }
});

$("#fullscreen").hidden = !document.fullscreenEnabled;
$("#fullscreen").onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch (error) {
    if (!(error instanceof TypeError) && error.name !== "NotAllowedError") throw error;
    notify("O navegador bloqueou a tela cheia.");
  }
};
document.addEventListener("fullscreenchange", () => {
  const expanded = document.fullscreenElement;
  setIcon($("#fullscreen"), expanded ? "shrink" : "expand", expanded ? "Sair da tela cheia" : "Tela cheia");
});

function loadPage() {
  clearTimeout(wakeUp);
  $("header").hidden = $(".utilities").hidden = !profile;
  $("#welcome").hidden = !!profile;
  document.body.classList.toggle("opening", !profile);
  showSoundPanel(false);
  updateMotion();
  updateSettings();
  if (!profile) {
    for (const view of all(".page")) view.hidden = true;
    document.title = "Focus Universe | LIMEN";
    previousSession = null;
    return;
  }
  $('[data-page="timer"]').click();
  if (!state.timer) {
    Timer.prepare(state, "focus");
    save();
  }
  showStorageWarning();
  tick();
}

window.addEventListener("beforeunload", event => {
  if (profile && (pendingSave || saveError)) {
    event.preventDefault();
    event.returnValue = true;
  }
});
document.addEventListener("visibilitychange", () => { if (!document.hidden) tick(); });
window.addEventListener("pageshow", event => { if (!event.persisted) tick(); });
drawTicks();
loadPage();
