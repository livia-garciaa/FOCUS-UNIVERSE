// Interface de cadastro e entrada. A criptografia fica em profiles.js.
(() => {
  const dialog = $("#accountDialog");
  const form = $("#accountForm");
  const password = $("#password");
  const username = $("#username");
  let creating = false;
  let busy = false;
  let oldHistory = [];


  function reveal(visible) {
    password.type = visible ? "text" : "password";
    setIcon($("#reveal"), visible ? "hidden" : "eye", visible ? "Ocultar senha" : "Mostrar senha");
  }

  function showError(text) {
    $("#accountError").textContent = text;
    if (text && dialog.open) $("#accountError").scrollIntoView({ block: "nearest" });
  }

  function userError(text) {
    $("#userError").textContent = text;
    username.setAttribute("aria-invalid", String(!!text));
    if (text) username.focus();
  }

  username.addEventListener("input", () => userError(""));

  function setBusy(value) {
    busy = value;
    for (const button of all("#accountDialog button")) button.disabled = value;
    form.inert = value;
    dialog.setAttribute("aria-busy", value);
    $("#submitAccount span").textContent = value ? "Aguarde…" : creating ? "Criar cadastro" : "Entrar";
  }

  function showForm(register) {
    creating = register;
    dialog.classList.toggle("registering", register);
    showError("");
    userError("");
    form.reset();
    reveal(false);
    $("#accountTitle").textContent = register ? "Criar cadastro" : "Entrar";
    $("#accountIntro").textContent = register
      ? "Use um apelido. Não pedimos e-mail."
      : "Entre com o perfil salvo neste navegador.";
    $("#nameRow").hidden = $("#purposeRow").hidden = !register;
    $("#displayName").disabled = $("#purpose").disabled = !register;
    $("#displayName").required = register;
    oldHistory = register ? StorageData.oldHistory() : [];
    $("#copyRow").hidden = !oldHistory.length;
    $("#userGuide").hidden = !register;
    username.placeholder = register ? "Exemplo: lua.azul_27" : "Seu usuário";
    password.autocomplete = register ? "new-password" : "current-password";
    password.placeholder = register ? "Pelo menos 8 caracteres" : "Sua senha";
    $("#localNote").textContent = register
      ? "Seu perfil fica só neste navegador. Limpar os dados do site apaga o cadastro e o histórico."
      : "Use o mesmo aparelho e navegador em que criou seu perfil. Não há recuperação de senha.";
    $("#submitAccount span").textContent = register ? "Criar cadastro" : "Entrar";
    $("#switchAccount").textContent = register ? "Já tenho cadastro. Entrar" : "Criar cadastro";
    if (dialog.open) {
      (register ? $("#displayName") : username).focus();
      dialog.scrollTop = 0;
    }
  }

  function showProfile() {
    $("#accountTitle").textContent = profile.info.name;
    $("#identity").textContent = "@" + profile.info.username + " · " + profile.info.purpose;
    const last = state.history[0];
    $("#lastFocus").textContent = last
      ? new Date(last.end).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" }) + " · " + last.duration + " min"
      : "Você ainda não concluiu um foco neste perfil.";
    $("#saveStatus").textContent = "O progresso fica neste navegador. Ao sair, a etapa em andamento será pausada.";
    $("#discardProfile").hidden = !saveError;
    showError(saveError);
  }

  function openPanel() {
    dialog.classList.remove("registering");
    form.hidden = !!profile;
    $("#profileInfo").hidden = !profile;
    if (profile) showProfile();
    else showForm(false);
    dialog.showModal();
    dialog.scrollTop = 0;
    if (!profile) username.focus();
  }

  function clearPanel() {
    oldHistory = [];
    form.reset();
    password.value = "";
    reveal(false);
    for (const id of ["accountTitle", "identity", "lastFocus", "accountError"]) {
      $("#" + id).textContent = "";
    }
  }

  // Limpa inclusive o conteúdo de telas ocultas antes de trocar de perfil.
  function changeProfile(next) {
    profile?.release();
    profile = next;
    pendingSave = null;
    saveError = "";
    state = profile ? profile.data : StorageData.decode(null);
    $("#accountButton span").textContent = profile ? profile.info.name : "";
    $("#accountButton").setAttribute("aria-label", profile ? "Meu perfil, " + profile.info.name : "Meu perfil");
    $("#period").value = "all";
    $("#from").value = $("#to").value = "";
    for (const node of all("#records, #metrics, #week")) node.replaceChildren();
    dialog.close();
    clearPanel();
    if ($("#confirmation").open) $("#confirmation").close("cancel");
    loadPage();
    window.scrollTo(0, 0);
    (profile ? $("#toggle") : $("#enter")).focus({ preventScroll: true });
  }

  function pauseCurrent() {
    tick();
    if (state.timer.end) Timer.toggle(state.timer);
    updateTimer();
  }

  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    const user = (creating ? username.value : username.value.trim()).normalize("NFC");
    const name = $("#displayName").value.trim();
    if (creating && !name) return showError("Informe um nome ou apelido.");
    const problem = creating ? Username.error(user) : "";
    if (problem) return userError(problem);
    if (creating && (password.value.length < 8 || !password.value.trim())) {
      return showError("Escolha uma senha de pelo menos 8 caracteres, com algo além de espaços.");
    }

    let registration = null;
    if (creating) {
      const data = StorageData.decode(null);
      Timer.prepare(data, "focus");
      if ($("#copyHistory").checked) data.history = oldHistory.slice();
      registration = { info: { name, username: user, purpose: $("#purpose").value }, data };
    }

    showError("");
    setBusy(true);
    try {
      const next = await Profiles.open(user, password.value, registration);
      changeProfile(next);
      notify(creating ? "Cadastro criado. Seu progresso será salvo neste perfil." : "Perfil aberto. Seu progresso foi restaurado.");
    } catch (error) {
      if (error.field === "username") userError(Profiles.message(error));
      else showError(Profiles.message(error));
    } finally {
      if (!creating || !$("#userError").textContent) password.value = "";
      reveal(false);
      setBusy(false);
      if ($("#userError").textContent) username.focus();
    }
  }

  async function logout() {
    setBusy(true);
    const running = !!state.timer.end;
    pauseCurrent();
    try {
      if ((running || pendingSave || saveError) && !await save()) {
        showProfile();
        return;
      }
      changeProfile(null);
      notify("Perfil salvo. Você saiu do Focus Universe.");
    } finally {
      setBusy(false);
    }
  }

  $("#enter").onclick = openPanel;
  $("#accountButton").onclick = openPanel;
  // O último foco pode mudar enquanto a pessoa consulta o próprio perfil.
  document.addEventListener("stagefinished", () => {
    if (!dialog.open) return;
    if (profile) showProfile();
  });
  $("#switchAccount").onclick = () => showForm(!creating);
  $("#reveal").onclick = () => reveal(password.type === "password");
  $("#closeAccount").onclick = () => dialog.close();
  $("#myHistory").onclick = () => {
    dialog.close();
    $("#period").value = "all";
    $('[data-page="history"]').click();
  };
  form.onsubmit = submit;
  $("#logout").onclick = logout;
  $("#discardProfile").onclick = () => changeProfile(null);
  dialog.oncancel = event => { if (busy) event.preventDefault(); };
  dialog.onclose = () => {
    if (!dialog.open) clearPanel();
  };

  // Um perfil aberto não deve reaparecer ao voltar pelo histórico do navegador.
  window.addEventListener("pagehide", () => {
    if (profile) profile.release();
  });
  window.addEventListener("pageshow", event => {
    if (event.persisted && profile) changeProfile(null);
  });
})();
