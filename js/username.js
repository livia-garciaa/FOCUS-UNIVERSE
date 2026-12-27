// O cadastro e a gravação do perfil usam as mesmas regras.
const Username = {
  normalize(value) {
    return value.normalize("NFC").toLowerCase();
  },

  error(value) {
    if (typeof value !== "string") return "Informe o nome de usuário.";
    const user = value.normalize("NFC");
    if (!/^[A-Za-zÀ-ÖØ-öø-ÿ0-9_.-]*$/u.test(user)) {
      return "Use apenas letras latinas, números de 0 a 9 e os sinais - _ . Não use espaços.";
    }
    if (user.length < 3 || user.length > 24) return "Use de 3 a 24 caracteres.";
    if (!/[A-Za-zÀ-ÖØ-öø-ÿ0-9]/u.test(user)) return "Inclua pelo menos uma letra ou um número.";
    return "";
  }
};

