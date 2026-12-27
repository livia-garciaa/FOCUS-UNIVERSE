const Statistics = (() => {
  const date = new Intl.DateTimeFormat("pt-BR");
  const time = new Intl.DateTimeFormat("pt-BR", { hour: "2-digit", minute: "2-digit" });
  const days = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"];

  function startOfDay(value) {
    const day = new Date(value);
    day.setHours(0, 0, 0, 0);
    return day;
  }

  // Usar o calendário local evita deslocar uma sessão para outro dia por causa do fuso.
  function monday(value) {
    const day = startOfDay(value);
    day.setDate(day.getDate() - (day.getDay() + 6) % 7);
    return day;
  }

  function duration(minutes, compact = false) {
    if (minutes < 60) return minutes + (compact ? "m" : " min");
    const rest = minutes % 60;
    return Math.floor(minutes / 60) + "h" + (rest ? (compact ? "" : " ") + String(rest).padStart(2, "0") : "");
  }

  function summary(history, now = Date.now()) {
    const today = startOfDay(now);
    const week = monday(now);
    const daily = Array(7).fill(0);
    let total = 0;
    let first = today;
    for (const item of history) {
      const day = startOfDay(item.end);
      if (day < first) first = day;
      total += item.duration;
      if (+monday(day) === +week) daily[(day.getDay() + 6) % 7] += item.duration;
    }
    const elapsed = Math.round((today - first) / 86400000) + 1;
    const index = (today.getDay() + 6) % 7;
    return {
      total, daily, index, today: daily[index], week: daily.reduce((a, b) => a + b, 0),
      average: Math.round(total / elapsed)
    };
  }

  function empty(icon, message) {
    return `<div class="empty"><svg class="icon" aria-hidden="true"><use href="#i-${icon}"/></svg>${message}</div>`;
  }

  function render(history) {
    const data = summary(history);
    const metrics = [
      ["Foco total", duration(data.total)], ["Hoje", duration(data.today)],
      ["Esta semana", duration(data.week)], ["Sessões concluídas", history.length],
      ["Média diária", duration(data.average)]
    ];
    document.querySelector("#metrics").innerHTML = metrics.map(([title, value]) =>
      `<div><span>${title}</span><strong>${value}</strong></div>`).join("");
    const graph = document.querySelector("#week");
    graph.style.display = data.week ? "grid" : "block";
    const peak = Math.max(...data.daily);
    graph.innerHTML = !peak ? empty("stats", "Nenhuma sessão de foco concluída nesta semana.") :
      data.daily.map((minutes, i) => {
        const height = 145 * minutes / peak;
        return `<div class="day ${i === data.index ? "today" : ""}">
          <span>${duration(minutes, true)}</span>
          <svg viewBox="0 0 34 150" aria-hidden="true">
            <rect x="2" y="${150 - height}" width="30" height="${height}" rx="5"/>
          </svg>${days[i]}</div>`;
      }).join("");
  }

  function filter(history, period, from, to, now = Date.now()) {
    const today = startOfDay(now);
    let start = 0;
    let end = Infinity;
    if (period === "today") start = +today;
    if (period === "week") start = +monday(now);
    if (period === "month") start = +today.setDate(1);
    if (period === "custom") {
      if (from) start = new Date(from + "T00:00:00").getTime();
      if (to) end = new Date(to + "T23:59:59.999").getTime();
    }
    return history.filter(item => item.end >= start && item.end <= end);
  }

  function renderHistory(history) {
    const period = document.querySelector("#period").value;
    const from = document.querySelector("#from").value;
    const to = document.querySelector("#to").value;
    document.querySelector("#dates").hidden = period !== "custom";
    document.querySelector("#clear").disabled = !history.length;
    const records = document.querySelector("#records");
    if (period === "custom" && from && to && from > to) {
      records.innerHTML = empty("history", "A data inicial deve vir antes ou no mesmo dia da data final.");
      return;
    }
    const items = filter(history, period, from, to);
    records.innerHTML = !items.length ? empty("history", "Nenhuma sessão de foco neste período.") :
      `<table aria-label="Sessões de foco concluídas"><thead><tr><th>Data</th><th>Término</th><th>Duração</th><th aria-label="Ações"></th></tr></thead>
      <tbody>${items.map(item => {
        const day = date.format(item.end);
        const hour = time.format(item.end);
        return `<tr><td>${day}</td><td>${hour}</td><td>${duration(item.duration)}</td>
          <td><button class="remove" data-end="${item.end}" aria-label="Excluir foco de ${day} às ${hour}">
          <svg class="icon" aria-hidden="true"><use href="#i-trash"/></svg></button></td></tr>`;
      }).join("")}</tbody></table>`;
  }
  return { summary, render, renderHistory, filter };
})();
