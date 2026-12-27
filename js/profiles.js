// Cada perfil é criptografado antes de ser salvo neste navegador.
const Profiles = (() => {
  const encoder = new TextEncoder();
  const prefix = "limen.profile.v1.";
  const denied = "Confira o usuário e a senha. Se os dados foram alterados, o perfil não poderá ser aberto.";

  class ProfileError extends Error {
    constructor(text, field) {
      super(text);
      this.field = field;
    }
  }

  function duplicate() {
    return new ProfileError("Esse nome de usuário já existe neste navegador. Escolha outro.", "username");
  }

  function message(error) {
    if (error instanceof ProfileError) return error.message;
    if (error.name === "SecurityError") return "O navegador bloqueou o armazenamento local. Libere os dados deste site para usar perfis.";
    if (error.name === "QuotaExceededError") return "O navegador está sem espaço para salvar. Libere espaço e tente novamente.";
    if (error.name === "OperationError") return "O navegador não conseguiu criptografar os dados. Tente novamente.";
    throw error;
  }

  // O armazenamento local aceita texto. Base64 representa os bytes como texto.
  function pack(buffer) {
    const bytes = new Uint8Array(buffer);
    let text = "";
    for (let i = 0; i < bytes.length; i += 8192) {
      text += String.fromCharCode(...bytes.subarray(i, i + 8192));
    }
    return btoa(text);
  }

  function unpack(text) {
    return Uint8Array.from(atob(text), letter => letter.charCodeAt(0));
  }

  async function derive(password, salt) {
    const material = await crypto.subtle.importKey("raw", encoder.encode(password), "PBKDF2", false, ["deriveKey"]);
    return crypto.subtle.deriveKey(
      { name: "PBKDF2", salt, iterations: 600000, hash: "SHA-256" },
      material, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]
    );
  }

  function parse(raw) {
    try {
      const data = JSON.parse(raw);
      if (typeof data?.salt === "string" && typeof data.iv === "string" && typeof data.body === "string") {
        const salt = unpack(data.salt);
        const iv = unpack(data.iv);
        const body = unpack(data.body);
        if (salt.length === 16 && iv.length === 12 && body.length > 16) return { salt, iv, body };
      }
    } catch (error) {
      if (!(error instanceof SyntaxError) && error.name !== "InvalidCharacterError") throw error;
    }
    throw new ProfileError("O registro do perfil está danificado. Os dados existentes foram preservados.");
  }

  async function decrypt(record, key, id) {
    try {
      const params = { name: "AES-GCM", iv: record.iv, additionalData: encoder.encode(id) };
      const plain = await crypto.subtle.decrypt(params, key, record.body);
      const { info, data } = JSON.parse(new TextDecoder().decode(plain));
      if (!info?.name || !info.username || !info.purpose || !data) throw new ProfileError(denied);
      return { info, data: StorageData.decode(JSON.stringify(data)) };
    } catch (error) {
      if (error.name === "OperationError" || error instanceof SyntaxError) throw new ProfileError(denied);
      throw error;
    }
  }

  // Impede que duas abas alterem o mesmo perfil ao mesmo tempo.
  function reserve(id, creating) {
    if (!navigator.locks) return () => {};
    return new Promise((resolve, reject) => {
      navigator.locks.request(id, { ifAvailable: true }, lock => {
        if (!lock) {
          if (creating) return reject(duplicate());
          reject(new ProfileError("Este perfil está em uso em outra aba. Saia dele lá para entrar aqui."));
          return;
        }
        // A aba conserva o acesso até chamar a função de liberação ou ser fechada.
        return new Promise(release => resolve(release));
      }).catch(reject);
    });
  }

  async function open(username, password, registration) {
    if (!window.crypto?.subtle) {
      throw new ProfileError("A criptografia está indisponível. Abra o site por HTTPS ou use o Live Server em localhost.");
    }
    if (registration) {
      const problem = Username.error(username);
      if (problem) throw new ProfileError(problem, "username");
    }
    const normalized = Username.normalize(username);
    const id = prefix + pack(await crypto.subtle.digest("SHA-256", encoder.encode(normalized)));
    const release = await reserve(id, !!registration);
    try {
      let raw = localStorage.getItem(id);
      if (registration && raw !== null) throw duplicate();
      if (!registration && raw === null) throw new ProfileError(denied);
      const record = registration ? null : parse(raw);
      const salt = record?.salt ?? crypto.getRandomValues(new Uint8Array(16));
      const key = await derive(password, salt);
      const { info, data } = registration ?? await decrypt(record, key, id);

      async function seal(plain) {
        const iv = crypto.getRandomValues(new Uint8Array(12));
        const params = { name: "AES-GCM", iv, additionalData: encoder.encode(id) };
        const body = await crypto.subtle.encrypt(params, key, plain);
        return { salt: pack(salt), iv: pack(iv), body: pack(body) };
      }

      // A fila mantém as gravações na ordem das alterações.
      let queue = Promise.resolve();
      function save(state) {
        const plain = encoder.encode(JSON.stringify({ info, data: state }));
        async function write() {
          const payload = await seal(plain);
          if (localStorage.getItem(id) !== raw) {
            if (registration && raw === null) throw duplicate();
            throw new ProfileError("Os dados mudaram em outra aba. Entre novamente para usar a versão salva.");
          }
          const next = JSON.stringify(payload);
          localStorage.setItem(id, next);
          raw = next;
        }
        // Uma nova tentativa também pode prosseguir após um erro de espaço em disco.
        queue = queue.then(write, write);
        return queue;
      }
      if (registration) await save(data);
      password = null;
      return { id, info, data, save, release };
    } catch (error) {
      release();
      throw error;
    }
  }

  return { open, message };
})();
