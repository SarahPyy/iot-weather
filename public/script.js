const $ = (id) => document.getElementById(id);
const fmt = (iso) => new Date(iso).toLocaleString("fr-FR");

async function loadCurrent() {
  try {
    const res = await fetch("/api/readings/current");
    if (!res.ok) {
      $("temp").textContent = "--";
      $("hum").textContent = "--";
      $("current-time").textContent = "Aucune donnée";
      return;
    }
    const r = await res.json();
    $("temp").textContent = r.temperature;
    $("hum").textContent = r.humidity;
    $("current-time").textContent = "Mesuré le " + fmt(r.timestamp);
  } catch (e) {
    $("current-time").textContent = "Erreur de chargement";
  }
}

function rowsHtml(readings, withDelete) {
  if (!readings.length) {
    return `<tr><td colspan="${withDelete ? 4 : 3}">Aucune mesure</td></tr>`;
  }
  return readings
    .map(
      (r) => `<tr>
        <td>${fmt(r.timestamp)}</td>
        <td>${r.temperature}</td>
        <td>${r.humidity}</td>
        ${withDelete ? `<td><button class="del" data-id="${r._id}">Supprimer</button></td>` : ""}
      </tr>`
    )
    .join("");
}

async function loadLast24() {
  const res = await fetch("/api/readings/last24");
  const data = await res.json();
  $("last24-body").innerHTML = rowsHtml(data, false);
}

async function loadAll() {
  const res = await fetch("/api/readings");
  const data = await res.json();
  $("all-body").innerHTML = rowsHtml(data, true);
}

async function refreshAll() {
  await Promise.all([loadCurrent(), loadLast24(), loadAll()]);
}

$("fetch-btn").addEventListener("click", async () => {
  const btn = $("fetch-btn");
  btn.disabled = true;
  $("status").textContent = "Collecte en cours...";
  try {
    const res = await fetch("/api/readings/fetch-now", { method: "POST" });
    if (!res.ok) throw new Error();
    $("status").textContent = "Nouvelle mesure enregistrée ";
    await refreshAll();
  } catch (e) {
    $("status").textContent = "Échec de la collecte ";
  } finally {
    btn.disabled = false;
  }
});

$("all-body").addEventListener("click", async (e) => {
  const id = e.target.dataset.id;
  if (!id) return;
  await fetch("/api/readings/" + id, { method: "DELETE" });
  refreshAll();
});

refreshAll();
