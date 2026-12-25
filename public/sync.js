// Each device stores its last synchronized snapshot. For concurrent changes
// compare local and remote values against this baseline before the next PUT.
const syncId = key + ":sync",
  syncPage =
    ["http:", "https:"].includes(location.protocol) && window.isSecureContext;
function equal(a, b) {
  if (a === b) return true;
  if (
    !a ||
    !b ||
    typeof a !== "object" ||
    typeof b !== "object" ||
    Array.isArray(a) !== Array.isArray(b)
  )
    return false;
  const keys = Object.keys(a);
  return (
    keys.length === Object.keys(b).length &&
    keys.every((k) => Object.hasOwn(b, k) && equal(a[k], b[k]))
  );
}
const clone = (x) => JSON.parse(JSON.stringify(x));
function combineMap(base = {}, local = {}, remote = {}, resolve = (l, r) => l) {
  const result = [];
  for (const k of new Set([
    ...Object.keys(base),
    ...Object.keys(local),
    ...Object.keys(remote),
  ])) {
    const b = base[k],
      l = local[k],
      r = remote[k];
    const v = equal(l, b) ? r : equal(r, b) ? l : resolve(l, r, b);
    if (v !== undefined) result.push([k, v]);
  }
  return Object.fromEntries(result);
}
function combineCounts(l, r, b = {}) {
  if (!l || !r) return l || r;
  return Object.fromEntries(
    Object.keys(l).map((k) => [
      k,
      Math.max(0, l[k] + (r[k] || 0) - (b[k] || 0)),
    ]),
  );
}
function mergeState(base, l, r) {
  const out = { ...r };
  for (const k of ["name", "start", "hours", "introduction"])
    if (l[k] !== base[k]) out[k] = l[k];
  out.theme = l.theme;
  out.speed = l.speed;
  out.logs = combineMap(base.logs, l.logs, r.logs, combineCounts);
  out.skills = combineMap(base.skills, l.skills, r.skills, combineCounts);
  out.done = combineMap(base.done, l.done, r.done, (x, y) =>
    x == null || y == null ? undefined : Math.min(x, y),
  );
  out.drafts = combineMap(base.drafts, l.drafts, r.drafts, (x, y) =>
    x === y ? x : [x, y].filter(Boolean).join("\n\n— Другой вариант —\n\n"),
  );
  out.test = combineMap(base.test, l.test, r.test);
  out.reviews = combineMap(base.reviews, l.reviews, r.reviews, (x, y) => {
    if (!x || !y) return x || y;
    if (x.last === y.last) return x.wrong ? x : y;
    return (x.last || 0) > (y.last || 0) ? x : y;
  });
  const byId = (a) => Object.fromEntries(a.map((x) => [x.id, x]));
  const set = (a) => Object.fromEntries(a.map((x) => [x, true]));
  out.custom = Object.values(
    combineMap(byId(base.custom), byId(l.custom), byId(r.custom)),
  );
  out.marks = Object.keys(
    combineMap(set(base.marks), set(l.marks), set(r.marks)),
  );
  const identify = (e) => e.date + "_" + e.scores.join("_");
  const exams = (a) => Object.fromEntries(a.map((e) => [identify(e), e]));
  out.exams = Object.values(
    combineMap(exams(base.exams), exams(l.exams), exams(r.exams)),
  ).sort((a, b) => a.date - b.date);
  return out;
}
let syncToken = "",
  baseline = null,
  revision = 0,
  syncTime = 0,
  busy = false,
  syncTimer,
  statusText = "",
  cancelSync;
function loadSync() {
  if (!syncPage) return;
  try {
    const s = JSON.parse(localStorage.getItem(syncId));
    if (s?.token && validate(s.base)) {
      syncToken = s.token;
      baseline = s.base;
      revision = s.rev;
      syncTime = s.time;
    }
  } catch {}
}
loadSync();
function syncUI() {
  const last = syncTime
    ? new Date(syncTime).toLocaleString("ru-RU", {
        dateStyle: "short",
        timeStyle: "short",
      })
    : "";
  return `<h3>Синхронизация</h3>${
    !syncPage
      ? '<p class="note">Открой сайт по HTTPS на обоих устройствах. В локальном файле доступен только перенос через резервную копию.</p>'
      : syncToken
        ? `<p class="note">Подключено · ${last}. Изменения хранятся на устройстве до передачи в базу.</p><div class="line wrap">${action("syncNow", "Обновить", "refresh", "secondary")}${action("disconnect", "Отключить", "", "link")}</div>`
        : `<p class="note">Чтобы продолжить на iPhone или ПК, введи один и тот же личный код из Render → Environment → SYNC_KEY на обоих устройствах. Вводи его только на своём сайте. Прогресс и тексты будут храниться в твоей базе. Код останется в этом браузере.</p>
 <label>Код синхронизации<input id="syncSecret" type="password" placeholder="SYNC_KEY" autocomplete="off" autocapitalize="off" spellcheck="false"></label>
 ${action("connect", "Подключить", "refresh", "secondary")}`
  }
 <p id="syncStatus" role="status" class="note">${esc(statusText)}</p>`;
}
function message(t, replace = false) {
  statusText = t;
  if (replace && $("#syncbox")) $("#syncbox").innerHTML = syncUI();
  if ($("#syncStatus")) $("#syncStatus").textContent = t;
}
function queueSync() {
  if (!syncPage || !syncToken || !storageOK || equal(baseline, state)) return;
  clearTimeout(syncTimer);
  syncTimer = setTimeout(() => syncNow(), 2500);
}
async function requestSync(token, patch) {
  const response = await fetch("/api/progress", {
    method: patch ? "PUT" : "GET",
    headers: {
      Authorization: "Bearer " + token,
      "Content-Type": "application/json",
    },
    body: patch ? JSON.stringify(patch) : undefined,
    cache: "no-store",
    redirect: "error",
    signal: cancelSync.signal,
  });
  if (response.status === 401)
    throw Error("Код не подошёл. Проверь SYNC_KEY в Render.");
  if (response.status === 413)
    throw Error("Копия слишком большая. Сохрани файл из настроек.");
  if (response.status === 409) return null;
  if (!response.ok)
    throw Error("Синхронизация недоступна. Проверь базу и настройки Render.");
  const result = await response.json();
  if (
    !Number.isInteger(result.revision) ||
    (!patch && result.revision !== 0 && !validate(result.payload))
  )
    throw Error("Некорректная копия на сервере. Локальные данные сохранены.");
  return result;
}
function remember(token, v, payload, localBefore) {
  if (!validate(payload)) throw Error("Проверка прогресса не пройдена.");
  const current = equal(state, localBefore)
    ? payload
    : mergeState(localBefore, state, payload);
  if (!validate(current))
    throw Error("Сохрани резервную копию и повтори вход.");
  const now = Date.now();
  localStorage.setItem(
    syncId,
    JSON.stringify({ token, base: payload, rev: v, time: now }),
  );
  syncToken = token;
  baseline = clone(payload);
  revision = v;
  syncTime = now;
  if (!equal(current, state)) {
    state = clone(current);
    save();
    if ($("#prefs") && first) {
      const form = $("#prefs");
      form.elements.name.value = state.name;
      form.elements.hours.value = state.hours;
      form.elements.start.value = iso(state.start);
      form.elements.speed.value = state.speed;
      form.elements.dark.checked = state.theme === "dark";
    }
    if (!modal.open || $("#syncbox")) {
      week = wNow();
      render();
    }
  }
  if (!equal(state, baseline)) queueSync();
}
async function syncNow(manual = false, token = syncToken) {
  if (busy || !syncPage || !token || !storageOK) return;
  if (!navigator.onLine) {
    message("Нет сети. Изменения останутся на этом устройстве.");
    return;
  }
  busy = true;
  cancelSync = new AbortController();
  const timeout = setTimeout(() => cancelSync.abort(), 85000);
  const first = !baseline;
  message("Сверяю прогресс…");
  try {
    for (let tries = 0; tries < 4; tries++) {
      const remote = await requestSync(token);
      if (!remote) continue;
      const localBefore = clone(state);
      let out = localBefore;
      if (remote.payload) {
        if (equal(localBefore, remote.payload)) {
          out = remote.payload;
        } else if (first) {
          const changed =
            Object.keys(state.done).length > 4 ||
            Object.keys(state.logs).length ||
            state.custom.length ||
            state.marks.length ||
            Object.keys(state.reviews).length ||
            state.exams.length ||
            Object.keys(state.drafts).length;
          if (
            changed &&
            !confirm(
              "В базе уже есть прогресс. Объединить его с локальными занятиями? Если это две копии одних занятий, время и ответы могут задвоиться.",
            )
          ) {
            message("Подключение отменено. Локальная копия сохранена.");
            return;
          }
          const blank = fresh();
          blank.start = localBefore.start;
          for (const k of Object.keys(blank.done))
            blank.done[k] = localBefore.done[k] ?? today();
          out = changed
            ? mergeState(blank, localBefore, remote.payload)
            : remote.payload;
        } else if (remote.revision !== revision) {
          if (remote.revision < revision)
            throw Error(
              "На сервере более ранняя копия. Скачай резервную копию и проверь базу.",
            );
          out = mergeState(baseline, localBefore, remote.payload);
        }
      } else if (revision > 0)
        throw Error("Данные на сервере не найдены. Проверь подключение базы.");
      if (!validate(out))
        throw Error("Данные не прошли проверку. Сохрани резервную копию.");
      let rev = remote.revision;
      if (!equal(out, remote.payload)) {
        const result = await requestSync(token, {
          revision: rev,
          payload: out,
        });
        if (!result) continue;
        rev = result.revision;
      }
      if (cancelSync.signal.aborted) return;
      remember(token, rev, out, localBefore);
      message("Синхронизировано", true);
      if (manual) toast("Прогресс синхронизирован");
      return;
    }
    throw Error("Одновременно идёт запись. Обнови ещё раз.");
  } catch (err) {
    const text =
      err.name === "TypeError" || err.name === "AbortError"
        ? "Нет связи с сервером. Изменения сохранены на устройстве."
        : err.message;
    message(text);
    if (manual) toast(text);
  } finally {
    busy = false;
    clearTimeout(timeout);
  }
}
function connectSync() {
  const token = $("#syncSecret").value.trim();
  if (!/^[\x21-\x7e]{24,256}$/.test(token))
    return message("Вставь полный код SYNC_KEY, минимум 24 символа.");
  syncNow(true, token);
}
function disconnectSync() {
  if (
    !confirm(
      "Отключить синхронизацию здесь? Локальный прогресс и данные в базе останутся.",
    )
  )
    return;
  cancelSync?.abort();
  clearTimeout(syncTimer);
  localStorage.removeItem(syncId);
  syncToken = "";
  baseline = null;
  revision = syncTime = 0;
  message("Синхронизация отключена", true);
}
window.addEventListener("online", () => syncNow());
window.addEventListener("storage", (e) => {
  if (e.key === syncId) {
    if (!e.newValue) {
      syncToken = "";
      baseline = null;
      revision = 0;
    } else loadSync();
  }
});
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) syncNow();
});
setInterval(() => {
  if (!document.hidden && Date.now() - idle < 180000) syncNow();
}, 60000);
setTimeout(() => syncNow(), 150);
