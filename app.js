var CLOUD_FN_URL = "https://" + "functions.yandexcloud.net/" + "d4e1amm40vtgeu5egj89";
var STORAGE_KEY = "dsh_phone_v42";
var YANDEX_CLID = "15681720";
var CURRENT_REGION_ID = "39";

var URL_TRAVEL = "https://" + "travel.yandex.ru" + "/--/yARAfnUiBrVLws";
var URL_KINO = "https://" + "www.kinopoisk.ru" + "/special/new/?type=cpa_kp_45_perf&utm_source=DI&utm_medium=paid_performance&utm_content=goal-KP&utm_campaign=MSCAMP-1257&promocode=BATTLEREST&clid=15682119";
var URL_AFISHA = "https://" + "afisha.yandex.ru" + "/?promocode=VFLG4733";

var CURRENT_ORDER = null;
var CURRENT_MODE = "ПОКУПКИ";
var CURRENT_TOPIC_VIEW = "ПОКУПКИ";
var WALLET_TAB = "cards";
var PENDING_UPLOAD_TARGET = "home";
var ARCHIVED_ORDERS = [];
var ZOOM_ITEMS = [];
var ZOOM_INDEX = 0;
var USER_PREFS = { phone: "", name: "", notes: [] };

var TOPIC_LIST = ["ПОКУПКИ", "ТАКСИ И КУРЬЕР", "АПТЕКА / 103", "КИНО И ИГРЫ", "В ГОРОДЕ", "ПУТЕШЕСТВИЯ", "ДОКУМЕНТЫ", "АВТО"];
var TOPIC_VAULTS = {
  "ПОКУПКИ": { notes: [], items: [] }, "ТАКСИ И КУРЬЕР": { notes: [], items: [] },
  "АПТЕКА / 103": { notes: [], items: [] }, "КИНО И ИГРЫ": { notes: [], items: [] },
  "В ГОРОДЕ": { notes: [], items: [] }, "ПУТЕШЕСТВИЯ": { notes: [], items: [] },
  "ДОКУМЕНТЫ": { notes: [], items: [] }, "АВТО": { notes: [], items: [] }
};

var TOPIC_QUESTIONS = {
  "ПОКУПКИ": ["Какие бренды одежды, обуви или техники предпочитаете?", "Есть ли пищевые аллергии или стоп-ингредиенты?"],
  "ТАКСИ И КУРЬЕР": ["Какие частые адреса нужны (школа, родители, вокзал)?", "Нужно ли детское кресло или тариф Комфорт?"],
  "АПТЕКА / 103": ["Есть ли аллергия на лекарства или действующие вещества?", "Какие препараты всегда держите в домашней аптечке?"],
  "КИНО И ИГРЫ": ["Какие жанры кино нравятся и какой возраст детей?", "Какие подписки (Кинопоиск, Иви, Окко) уже оплачены?"],
  "В ГОРОДЕ": ["Какую кухню и средний чек предпочитаете?", "Какие районы города удобны для встреч и отдыха?"],
  "ПУТЕШЕСТВИЯ": ["Какой состав туристов и предпочтения по отелям?", "Есть ли мильные программы или особые требования в дорогу?"],
  "ДОКУМЕНТЫ": ["На какие покупки нужно помнить срок гарантии?", "Какие шаблоны заявлений или договоров держите под рукой?"],
  "АВТО": ["Марка, модель, год выпуска и VIN автомобиля?", "Вязкость масла, размер шин и дата окончания ОСАГО / ТО?"]
};

var MODE_BANNERS = {
  "ПОКУПКИ": "shop_bg.jpeg", "ТАКСИ И КУРЬЕР": "taxi_bg.jpeg", "АПТЕКА / 103": "med_bg.jpeg",
  "КИНО И ИГРЫ": "kino_bg.jpeg", "В ГОРОДЕ": "city_bg.jpeg", "ПУТЕШЕСТВИЯ": "travel_bg.jpeg",
  "ДОКУМЕНТЫ": "docs_bg.jpeg", "АВТО": "garage_bg.jpeg", "ЧЕКИ": "shop_bg.jpeg"
};
var SCREEN_HELPS = {
  home: "Напиши или надиктуй любой запрос — от лекарств до шин. Или открой каплю-папку внизу, чтобы записать свои правила или вложить фото/документ в память.",
  search: "Листай 5 найденных вариантов вправо-влево. Нажми «Открыть» на карточке, чтобы увидеть разбор Охотника и Критика, или уточни запрос в строке ниже.",
  zoom: "Здесь полный разбор товара от Охотника и Критика. Задай свой вопрос по этому товару внизу или прикрепи фото/документ через «+».",
  profile: "Впиши сюда всё, что важно помнить: адреса, размеры, аллергии, предпочтения или прикрепи фото/документ через «+».",
  wallet: "Отметь активные карты для расчёта кэшбэка, удаляй ненужные карты крестиком и забирай партнёрские промокоды во вкладке «Собрать халяву».",
  archive: "Автоматический журнал всех твоих запросов. Нажми «Открыть», чтобы вернуться к любому прошлому поиску.",
  rating: "Честный рейтинг магазинов, которые не прячут цены и соблюдают правила возврата."
};

var CLOSED_DOMAINS = ["wildberries.ru", "wb.ru", "avito.ru", "detmir.ru", "letu.ru", "goldapple.ru", "eldorado.ru"];
var USER_CARDS = [
  { id: "c1", type: "debit", name: "Ozon Карта", cats: "Маркетплейсы 25% • Все покупки 1%", barcode: "", active: true },
  { id: "c2", type: "debit", name: "Т-Банк Black", cats: "Аптеки 7% • Рестораны 10% • АЗС 5%", barcode: "", active: true },
  { id: "c3", type: "debit", name: "Альфа-Карта", cats: "Супермаркеты 5% • Техника 5% • Кино 5%", barcode: "", active: false },
  { id: "c6", type: "bonus", name: "Магнит Плюс", cats: "Супермаркеты Магнит • Бонусы", barcode: "2900481920415", active: true },
  { id: "c7", type: "bonus", name: "Лукойл Заправься", cats: "Баллы на АЗС", barcode: "7005918273645", active: true }
];var DEFAULT_PERKS = [
  { title: "Яндекс Плюс + Кинопоиск (45 дней)", desc: "Промокод: BATTLEREST — фильмы, музыка и кэшбэк Плюса", code: "BATTLEREST", url: URL_KINO },
  { title: "Яндекс Афиша: скидка на билеты", desc: "Промокод: VFLG4733 — кино, театр, концерты", code: "VFLG4733", url: URL_AFISHA },
  { title: "Яндекс Путешествия: отели и билеты", desc: "Бронирование отелей, авиа и ж/д с кэшбэком Плюса", code: "", url: URL_TRAVEL },
  { title: "Яндекс Маркет: товары с кэшбэком Плюса", desc: "Партнёрская витрина выгодных предложений", code: "", url: "https://" + "market.yandex.ru" + "/?clid=" + YANDEX_CLID }
];
var ACTIVE_PERKS = DEFAULT_PERKS.slice(0);


var TOP_SHOPS = [
  { name: "Ozon Офиц.", score: "98%" }, { name: "Яндекс Маркет", score: "96%" },
  { name: "DNS Техно", score: "95%" }, { name: "М.Видео", score: "93%" },
  { name: "Ситилинк", score: "92%" }, { name: "Спортмастер", score: "91%" },
  { name: "Ламода", score: "90%" }, { name: "ВсеИнструменты", score: "89%" },
  { name: "Аптека.ру", score: "88%" }, { name: "Яндекс Путешествия", score: "87%" }
];

function el(id) { return document.getElementById(id); }
function bindClick(id, fn) { if (el(id)) { el(id).onclick = fn; } }
function getTodayStr() { var d = new Date(); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
function toggleDrawer(id) { var d = el(id); if (d) { d.style.display = (d.style.display === "none" || !d.style.display) ? "flex" : "none"; } }
function togglePlusMenu(id) { var p = el(id); if (!p) return; var vis = (p.style.display === "grid"); var all = document.querySelectorAll(".plus-grid-popup"); for (var i = 0; i < all.length; i++) { all[i].style.display = "none"; } p.style.display = vis ? "none" : "grid"; }
function copyPromoCode(c, btn) {
  var ok = false;
  try {
    var ta = document.createElement("textarea"); ta.value = c; ta.style.position = "fixed"; ta.style.opacity = "0";
    document.body.appendChild(ta); ta.select(); ok = document.execCommand("copy"); document.body.removeChild(ta);
  } catch (e) {}
  if (!ok && navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(c); }
  if (btn) { var old = btn.innerText; btn.innerText = "✓ Скопировано"; setTimeout(function() { btn.innerText = old; }, 1600); }
}
function toggleHelp(key) {
  var box = el("help-" + key); if (!box) return;
  if (box.style.display === "block") { box.style.display = "none"; return; }
  var txt = (key === "topic") ? ("Ответь на вопросы или прикрепи фото/скан документа через «+» внизу — мы сохраним это в папку «" + CURRENT_TOPIC_VIEW + "» и учтём при поиске.") : (SCREEN_HELPS[key] || "");
  box.innerHTML = "<strong class='gold-txt'>💡 Подсказка дуэта:</strong> " + txt; box.style.display = "block";
}
function saveLocal() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      city: el("city-label") ? el("city-label").innerText : "Ростов-на-Дону", regionId: CURRENT_REGION_ID,
      prefs: USER_PREFS, cards: USER_CARDS, perks: ACTIVE_PERKS, vaults: TOPIC_VAULTS, archive: ARCHIVED_ORDERS.slice(0, 30)
    }));
  } catch (e) {}
}
function loadLocal() {
  try {
    var raw = localStorage.getItem(STORAGE_KEY); if (!raw) return;
    var data = JSON.parse(raw);
    if (data.city && el("city-label")) { el("city-label").innerText = data.city; }
    if (data.regionId) { CURRENT_REGION_ID = data.regionId; }
    if (data.prefs) { USER_PREFS = data.prefs; }
    if (data.cards && data.cards.length) { USER_CARDS = data.cards; }
    if (data.perks) { ACTIVE_PERKS = data.perks; }
    if (data.vaults) { TOPIC_VAULTS = data.vaults; }
    if (data.archive) { ARCHIVED_ORDERS = data.archive; }
  } catch (e) {}
}
function normalizeCityAndRegion(rawCity, cb) {
  var c = String(rawCity || "").replace(/^\s+|\s+$/g, ""); if (!c) return;
  var low = c.toLowerCase().replace(/[^а-яёa-z0-9]/g, "");
  var quick = [
    { keys: ["ростов", "ростав", "рнд"], name: "Ростов-на-Дону", reg: "39" },
    { keys: ["москв", "маскв", "мск"], name: "Москва", reg: "213" },
    { keys: ["петербург", "питер", "спб"], name: "Санкт-Петербург", reg: "2" },
    { keys: ["краснодар"], name: "Краснодар", reg: "35" },
    { keys: ["екатеринбург", "екб"], name: "Екатеринбург", reg: "54" },
    { keys: ["казан"], name: "Казань", reg: "43" },
    { keys: ["новосибирск", "нск"], name: "Новосибирск", reg: "65" }
  ];
  for (var i = 0; i < quick.length; i++) {
    for (var k = 0; k < quick[i].keys.length; k++) {
      if (low.indexOf(quick[i].keys[k]) !== -1) { CURRENT_REGION_ID = quick[i].reg; if (cb) cb(quick[i].name); return; }
    }
  }
  var xhr = new XMLHttpRequest(); xhr.open("POST", CLOUD_FN_URL, true); xhr.timeout = 8000; xhr.setRequestHeader("Content-Type", "application/json");
  xhr.onreadystatechange = function() {
    if (xhr.readyState === 4) {
      if (xhr.status === 200) { try { var res = JSON.parse(xhr.responseText); if (res.city) { CURRENT_REGION_ID = res.region || "39"; if (cb) cb(res.city); return; } } catch (e) {} }
      if (cb) cb(c);
    }
  };
  xhr.send(JSON.stringify({ resolveCity: c }));
}
function detectUserCityAuto(btn) {
  if (!navigator.geolocation) { alert("Геолокация не поддерживается браузером."); return; }
  var oldTxt = btn ? btn.innerText : ""; if (btn) btn.innerText = "⏳ Определяем город...";
  navigator.geolocation.getCurrentPosition(function(pos) {
    var url = "https://" + "nominatim.openstreetmap.org" + "/reverse?format=json&lat=" + pos.coords.latitude + "&lon=" + pos.coords.longitude + "&accept-language=ru";
    var xhr = new XMLHttpRequest(); xhr.open("GET", url, true);
    xhr.onreadystatechange = function() {
      if (xhr.readyState === 4) {
        if (btn) btn.innerText = oldTxt;
        if (xhr.status === 200) {
          try {
            var d = JSON.parse(xhr.responseText), a = d.address || {}, raw = a.city || a.town || a.village || a.state || "";
            if (raw) { normalizeCityAndRegion(raw, function(cleanCity) { el("city-label").innerText = cleanCity; if (el("input-city")) el("input-city").value = cleanCity; saveLocal(); el("modal-city").style.display = "none"; }); }
          } catch (e) {}
        }
      }
    };
    xhr.send();
  }, function() { if (btn) btn.innerText = oldTxt; alert("Разрешите доступ к геолокации в браузере."); }, { timeout: 7000 });
}

function enableDragAndWheel(selector) {
  var list = document.querySelectorAll(selector);
  for (var i = 0; i < list.length; i++) {
    (function(box) {
      if (box.getAttribute("data-drag-init")) return;
      box.setAttribute("data-drag-init", "1");
      var isDown = false, startX = 0, scrollStart = 0, moved = false;
      box.onmousedown = function(e) { isDown = true; moved = false; startX = e.pageX - box.offsetLeft; scrollStart = box.scrollLeft; };
      box.onmouseleave = function() { isDown = false; }; box.onmouseup = function() { isDown = false; };
      box.onmousemove = function(e) { if (!isDown) return; var x = e.pageX - box.offsetLeft; if (Math.abs(x - startX) > 4) { moved = true; e.preventDefault(); } box.scrollLeft = scrollStart - (x - startX) * 1.4; };
      box.addEventListener("click", function(e) { if (moved) { e.stopPropagation(); moved = false; } }, true);
      var onWheelFn = function(e) { var delta = e.deltaY || e.detail || 0; if (delta !== 0) { box.scrollLeft += (e.detail ? delta * 24 : delta); e.preventDefault(); } };
      box.addEventListener("wheel", onWheelFn, false); box.addEventListener("DOMMouseScroll", onWheelFn, false);
    })(list[i]);
  }
}

function setZoomDialogue(hEmo, hTxt, cEmo, cTxt) {
  if (el("zoom-img-hunter") && hEmo) { el("zoom-img-hunter").src = "hunter_" + hEmo + ".jpeg"; }
  if (el("zoom-img-critic") && cEmo) { el("zoom-img-critic").src = "critic_" + cEmo + ".jpeg"; }
  if (hTxt && el("zoom-hunter-speech")) { el("zoom-hunter-speech").innerHTML = hTxt; }
  if (cTxt && el("zoom-critic-speech")) { el("zoom-critic-speech").innerHTML = cTxt; }
}
function showScreen(id) { var s = document.querySelectorAll(".app-screen"); for (var i = 0; i < s.length; i++) { s[i].style.display = "none"; } if (el(id)) { el(id).style.display = "flex"; } }
function goHomeAny() { var m = document.querySelectorAll(".modal-backdrop"); for (var i = 0; i < m.length; i++) { m[i].style.display = "none"; } var p = document.querySelectorAll(".plus-grid-popup"); for (var j = 0; j < p.length; j++) { p[j].style.display = "none"; } archiveCurrentBeforeNew(); showScreen("screen-home"); }
function autoResizeCapsule(ta) { if (!ta) return; ta.style.height = "22px"; var h = ta.scrollHeight; ta.style.height = (h > 96 ? 96 : (h < 22 ? 22 : h)) + "px"; }
function detectAutoModeFromQuery(rawQ) {
  var q = " " + String(rawQ || "").toLowerCase() + " ";
  if (q.indexOf("такси") !== -1 || q.indexOf("курьер") !== -1 || q.indexOf("домой") !== -1) return "ТАКСИ И КУРЬЕР";
  if (q.indexOf("аптек") !== -1 || q.indexOf("лекар") !== -1 || q.indexOf("таблет") !== -1 || q.indexOf("капли в нос") !== -1 || q.indexOf("спрей в нос") !== -1 || q.indexOf("мазь") !== -1 || q.indexOf("сироп от") !== -1 || q.indexOf("витамин") !== -1 || q.indexOf("103") !== -1) return "АПТЕКА / 103";
  if (q.indexOf("кино") !== -1 || q.indexOf("фильм") !== -1 || q.indexOf("сериал") !== -1 || q.indexOf("игр") !== -1) return "КИНО И ИГРЫ";
  if (q.indexOf("ресторан") !== -1 || q.indexOf("кафе") !== -1 || q.indexOf("театр") !== -1 || q.indexOf("концерт") !== -1) return "В ГОРОДЕ";
  if (q.indexOf(" тур") !== -1 || q.indexOf("путёв") !== -1 || q.indexOf("путев") !== -1 || q.indexOf("отел") !== -1 || q.indexOf("авиа") !== -1 || q.indexOf("билет") !== -1) return "ПУТЕШЕСТВИЯ";
  if (q.indexOf("договор") !== -1 || q.indexOf("претенз") !== -1 || q.indexOf("жалоб") !== -1 || q.indexOf("документ") !== -1) return "ДОКУМЕНТЫ";
  if (q.indexOf("авто") !== -1 || q.indexOf("машин") !== -1 || q.indexOf("штраф") !== -1 || q.indexOf("осаго") !== -1 || q.indexOf("азс") !== -1 || q.indexOf("дтп") !== -1 || q.indexOf("шин") !== -1) return "АВТО";
  return "ПОКУПКИ";
}
function openTopicVault(topicName, bgFile) {
  CURRENT_TOPIC_VIEW = topicName || "ПОКУПКИ";
  if (!TOPIC_VAULTS[CURRENT_TOPIC_VIEW]) { TOPIC_VAULTS[CURRENT_TOPIC_VIEW] = { notes: [], items: [] }; }
  el("topic-modal-title").innerHTML = CURRENT_TOPIC_VIEW;
  if (bgFile && el("topic-bg-img")) { el("topic-bg-img").src = bgFile; }
  el("help-topic").style.display = "none"; renderTopicVaultBody(); el("modal-topic").style.display = "flex";
}
function fillQuestionToTopic(qText) { var inp = el("topic-note-input"); if (inp) { inp.value = qText + " "; inp.focus(); } }
function renderTopicVaultBody() {
  var v = TOPIC_VAULTS[CURRENT_TOPIC_VIEW] || { notes: [], items: [] }, qs = TOPIC_QUESTIONS[CURRENT_TOPIC_VIEW] || [], html = '<div class="dossier-section"><div class="gold-txt"><b>На какие вопросы ответить (нажми, чтобы вписать):</b></div>';
  for (var q = 0; q < qs.length; q++) { html += '<button type="button" class="q-chip" onclick="fillQuestionToTopic(\'' + qs[q].replace(/'/g, "") + '\')">💬 ' + qs[q] + '</button>'; }
  html += '</div>';
  if (v.notes.length) {
    html += '<div class="dossier-section"><div class="cyan-txt"><b>Твоя память раздела (учитывается в поиске):</b></div>';
    for (var n = 0; n < v.notes.length; n++) {
      var item = v.notes[n], txt = (typeof item === "string") ? item : (item.text || ""), imgTag = (typeof item === "object" && item.image) ? ('<img src="' + item.image + '" class="vault-thumb" alt="Вложение">') : '';
      html += '<div style="display:flex;justify-content:space-between;gap:6px;padding:5px 0;border-bottom:1px solid rgba(255,255,255,0.12);"><div>• ' + txt + imgTag + '</div><span style="cursor:pointer;color:#ff758f;" onclick="deleteTopicNote(' + n + ')">✕</span></div>';
    }
    html += '</div>';
  }
  for (var i = 0; i < v.items.length; i++) {
    var it = v.items[i];
    html += '<div class="arch-row"><div><strong class="gold-txt">🛒 ' + it.shop + '</strong><br>' + it.title + (it.price ? (' — <b>' + it.price + '</b>') : '') + '</div><div style="display:flex;flex-direction:column;gap:4px;"><button type="button" class="lux-gold-btn" onclick="executeOrder(\'' + String(it.rawQ || it.title).replace(/'/g, "") + '\', \'' + CURRENT_TOPIC_VIEW + '\')">Найти</button><button type="button" class="lens-pill" onclick="deleteTopicItem(' + i + ')">✕</button></div></div>';
  }
  el("topic-vault-body").innerHTML = html;
}
function saveTopicNote(attachedImg, autoLabel) { var inp = el("topic-note-input"), val = autoLabel || (inp && inp.value.replace(/^\s+|\s+$/g, "")) || ""; if (!val && !attachedImg) return; if (!TOPIC_VAULTS[CURRENT_TOPIC_VIEW]) { TOPIC_VAULTS[CURRENT_TOPIC_VIEW] = { notes: [], items: [] }; } TOPIC_VAULTS[CURRENT_TOPIC_VIEW].notes.unshift({ text: val || "Вложенный файл/фото", image: attachedImg || "" }); if (inp && !autoLabel) { inp.value = ""; } saveLocal(); renderTopicVaultBody(); }
function deleteTopicNote(idx) { TOPIC_VAULTS[CURRENT_TOPIC_VIEW].notes.splice(idx, 1); saveLocal(); renderTopicVaultBody(); }
function deleteTopicItem(idx) { TOPIC_VAULTS[CURRENT_TOPIC_VIEW].items.splice(idx, 1); saveLocal(); renderTopicVaultBody(); }
function cycleSearchTopic() {
  if (!CURRENT_ORDER) return;
  var oldT = CURRENT_ORDER.mode || "ПОКУПКИ", pos = 0;
  for (var i = 0; i < TOPIC_LIST.length; i++) { if (TOPIC_LIST[i] === oldT) { pos = (i + 1) % TOPIC_LIST.length; break; } }
  CURRENT_ORDER.mode = TOPIC_LIST[pos]; CURRENT_MODE = CURRENT_ORDER.mode;
  el("search-topic-badge").innerHTML = CURRENT_MODE;
  if (MODE_BANNERS[CURRENT_MODE]) { el("search-bg-img").src = MODE_BANNERS[CURRENT_MODE]; }
}
function isUrlClosedStore(urlStr) { var u = String(urlStr || "").toLowerCase(); for (var i = 0; i < CLOSED_DOMAINS.length; i++) { if (u.indexOf(CLOSED_DOMAINS[i]) !== -1) return true; } return false; }
function recommendBestCard(categoryText) {
  var txt = String(categoryText || "").toLowerCase(), best = null;
  for (var i = 0; i < USER_CARDS.length; i++) {
    var c = USER_CARDS[i]; if (!c.active || c.type === "bonus") continue;
    var cats = c.cats.toLowerCase();
    if ((txt.indexOf("аптек") !== -1 || txt.indexOf("лекар") !== -1 || txt.indexOf("нос") !== -1) && cats.indexOf("аптек") !== -1) return c;
    if ((txt.indexOf("азс") !== -1 || txt.indexOf("авто") !== -1) && cats.indexOf("азс") !== -1) return c;
    if ((txt.indexOf("ресторан") !== -1 || txt.indexOf("кафе") !== -1) && cats.indexOf("ресторан") !== -1) return c;
    if ((txt.indexOf("ozon") !== -1 || txt.indexOf("маркет") !== -1) && cats.indexOf("маркетплейс") !== -1) return c;
    if (!best) best = c;
  }
  return best || USER_CARDS[0] || { name: "Карта с кэшбэком", cats: "Базовый кэшбэк" };
}
function appendPartnerParams(rawUrl) {
  var u = String(rawUrl || ""); if (!u) return u;
  var sep = (u.indexOf("?") === -1) ? "?" : "&";
  if (u.indexOf("market.yandex.ru") !== -1 && u.indexOf("clid=") === -1) return u + sep + "clid=" + YANDEX_CLID;
  if (u.indexOf("travel.yandex.ru") !== -1 && u.indexOf("affiliate_clid=") === -1 && u.indexOf("/--/") === -1) return u + sep + "affiliate_clid=" + YANDEX_CLID + "&utm_source=distribution&utm_medium=cpa";
  return u;
}
function buildSmartStoreUrl(item) {
  var u = String((item && item.url) || "").replace(/^\s+|\s+$/g, "");
  if (u && u.indexOf("http") === 0) return appendPartnerParams(u);
  var q = encodeURIComponent((item && item.title) || (CURRENT_ORDER && CURRENT_ORDER.rawQ) || "");
  var sh = String((item && item.shop) || "").toLowerCase();
  if (CURRENT_MODE === "ПУТЕШЕСТВИЯ" || sh.indexOf("путешеств") !== -1) return URL_TRAVEL;
  if (CURRENT_MODE === "КИНО И ИГРЫ" || sh.indexOf("кинопоиск") !== -1) return URL_KINO;
  if (CURRENT_MODE === "В ГОРОДЕ" || sh.indexOf("афиш") !== -1) return URL_AFISHA;
  if (sh.indexOf("маркет") !== -1 || sh.indexOf("yandex") !== -1) return "https://" + "market.yandex.ru" + "/search?text=" + q + "&clid=" + YANDEX_CLID;
  return "https://" + "www.ozon.ru" + "/search/?text=" + q;
}
function renderSingleOrder(orderObj) {
  CURRENT_ORDER = orderObj; var mName = orderObj.mode || CURRENT_MODE || "ПОКУПКИ"; CURRENT_MODE = mName;
  el("modal-topic").style.display = "none"; el("modal-search").style.display = "flex"; el("search-topic-badge").innerHTML = mName;
  if (MODE_BANNERS[mName] && el("search-bg-img")) { el("search-bg-img").src = MODE_BANNERS[mName]; }
  if (el("search-refine-input")) { el("search-refine-input").value = orderObj.rawQ || ""; autoResizeCapsule(el("search-refine-input")); }
  var box = el("active-task-box"), items = (orderObj.items || []).slice(0, 5), fallbackArt = MODE_BANNERS[mName] || "shop_bg.jpeg", stripHtml = '<div class="carousel-strip">';
  for (var i = 0; i < items.length; i++) {
    var it = items[i], closed = it.isClosedStore || isUrlClosedStore(it.url); it.isClosedStore = closed;
    var pic = closed ? "closed_store.jpeg" : (it.image || fallbackArt), priceLine = closed ? '<div class="carousel-closed-note">Боится конкуренции: нет файлов</div>' : '<div class="carousel-price">' + (it.price || "См. цену") + '</div>';
    stripHtml += '<div class="carousel-card" onclick="openZoom(' + i + ')"><img src="' + pic + '" onerror="this.src=\'' + fallbackArt + '\'" class="carousel-pic" alt="Вариант"><div class="carousel-shop">' + (it.shop || "Площадка") + '</div><div class="carousel-title">' + (it.title || orderObj.rawQ) + '</div>' + priceLine + '<button type="button" class="lux-gold-btn">Открыть</button></div>';
  }
  box.innerHTML = stripHtml + '</div>'; enableDragAndWheel(".carousel-strip");
}
function getContextNotesForMode(modeName) {
  var v = TOPIC_VAULTS[modeName] || { notes: [] }, list = [];
  if (USER_PREFS.notes && USER_PREFS.notes.length) { for (var p = 0; p < USER_PREFS.notes.length; p++) { var pn = USER_PREFS.notes[p]; list.push(typeof pn === "string" ? pn : (pn.text || "")); } }
  for (var i = 0; i < v.notes.length; i++) { var it = v.notes[i]; list.push(typeof it === "string" ? it : (it.text || "")); }
  return list.length ? (" Личная память пользователя: " + list.join("; ")) : "";
}
function openZoom(iIdx) {
  if (!CURRENT_ORDER || !CURRENT_ORDER.items) return;
  ZOOM_ITEMS = CURRENT_ORDER.items.slice(0, 5); ZOOM_INDEX = iIdx;
  var item = ZOOM_ITEMS[ZOOM_INDEX]; if (!item) return;
  var closed = item.isClosedStore || isUrlClosedStore(item.url), card = recommendBestCard((item.title || "") + " " + (item.shop || ""));
  el("zoom-counter").innerText = "Вариант " + (ZOOM_INDEX + 1) + " из " + ZOOM_ITEMS.length;
  el("zoom-img").src = closed ? "closed_store.jpeg" : (item.image || MODE_BANNERS[CURRENT_MODE] || "shop_bg.jpeg");
  if (el("zoom-bg-full")) { el("zoom-bg-full").src = MODE_BANNERS[CURRENT_MODE] || "shop_bg.jpeg"; }
  el("zoom-title").innerText = item.title;
  el("zoom-shop-price").innerText = (item.shop || "Площадка") + " • " + (closed ? "Цена скрыта" : (item.price || ""));
  el("zoom-pay-advice").innerHTML = closed ? "Закрытый магазин: сделай скриншот товара и загрузи через «+»." : ("<b>Карта оплаты:</b> " + card.name + " (" + card.cats + ")");
  if (el("btn-zoom-buy")) { el("btn-zoom-buy").href = buildSmartStoreUrl(item); }
  var p = document.querySelectorAll(".plus-grid-popup"); for (var j = 0; j < p.length; j++) { p[j].style.display = "none"; }
  el("modal-zoom").style.display = "flex"; runZoomDebate();
}
function runZoomDebate() {
  var it = ZOOM_ITEMS[ZOOM_INDEX]; if (!it) return;
  var card = recommendBestCard((it.title || "") + " " + (it.shop || ""));
  if (it.isClosedStore) { setZoomDialogue("win", "Это закрытый магазин (" + it.shop + ") — цены снаружи он прячет!", "smug", "Спроси в строке ниже «найди в открытых магазинах» — и мы подберём открытые площадки!"); return; }
  setZoomDialogue("shock", "Разбираю «" + it.title + "» (" + (it.price || "") + ")...", "ok", "Сверяю состав, отзывы и твои заметки из памяти...");
  var xhr = new XMLHttpRequest(); xhr.open("POST", CLOUD_FN_URL, true); xhr.timeout = 20000; xhr.setRequestHeader("Content-Type", "application/json");
  xhr.onreadystatechange = function() {
    if (xhr.readyState === 4) {
      if (xhr.status === 200) { try { var res = JSON.parse(xhr.responseText); if (res.battle && (res.battle.hunter || res.battle.critic)) { setZoomDialogue("win", res.battle.hunter || ("Берём «" + it.title + "»!"), "ok", (res.battle.critic || "") + "\n\n💳 Выгодная карта: " + card.name + "."); return; } } catch (e) {} }
      setZoomDialogue("win", "Выгодный вариант «" + it.title + "» в " + it.shop + " (" + (it.price || "см. цену") + "). Оплата картой " + card.name + " даст кэшбэк.", "ok", (it.verdict || "Проверь объём/вес упаковки, срок годности/гарантии и условия возврата.") + getContextNotesForMode(CURRENT_MODE));
    }
  };
  xhr.send(JSON.stringify({ query: "Полный разбор плюсов и подвохов: " + it.title + " | Магазин: " + it.shop + " | Цена: " + (it.price || "") + getContextNotesForMode(CURRENT_MODE), mode: CURRENT_MODE || "ПОКУПКИ", city: el("city-label").innerText, isPro: true, region: CURRENT_REGION_ID }));
}
function askZoomQuestion(imgBase64) {
  var it = ZOOM_ITEMS[ZOOM_INDEX], inp = el("zoom-qa-input");
  var q = (inp && inp.value.replace(/^\s+|\s+$/g, "")) || (imgBase64 ? "Сравни этот товар с моим вложением" : "");
  if (!it || !q) return;
  if (inp) { inp.value = ""; autoResizeCapsule(inp); }
  setZoomDialogue("shock", "Отвечаю на вопрос: «" + q + "»...", "ok", "Сверяю детали по «" + it.title + "»...");
  var xhr = new XMLHttpRequest(); xhr.open("POST", CLOUD_FN_URL, true); xhr.timeout = 20000; xhr.setRequestHeader("Content-Type", "application/json");
  xhr.onreadystatechange = function() {
    if (xhr.readyState === 4) {
      if (xhr.status === 200) { try { var res = JSON.parse(xhr.responseText); if (res.battle) { setZoomDialogue("win", res.battle.hunter || "По этому вопросу вариант выглядит достойно.", "ok", res.battle.critic || "Рекомендую перепроверить карточку продавца."); return; } } catch (e) {} }
      setZoomDialogue("win", "По «" + it.title + "»: цена и площадка (" + it.shop + ") конкурентные.", "ok", "Уточни характеристики в описании продавца на странице товара.");
    }
  };
  xhr.send(JSON.stringify({ query: "Вопрос по товару: " + it.title + " (" + (it.price || "") + ", " + it.shop + ") | Вопрос пользователя: " + q + getContextNotesForMode(CURRENT_MODE), mode: CURRENT_MODE || "ПОКУПКИ", city: el("city-label").innerText, image: imgBase64 || "", isPro: true, region: CURRENT_REGION_ID }));
}
function saveZoomItemToCart() { var it = ZOOM_ITEMS[ZOOM_INDEX]; if (!it) return; var t = CURRENT_MODE || "ПОКУПКИ"; if (!TOPIC_VAULTS[t]) { TOPIC_VAULTS[t] = { notes: [], items: [] }; } TOPIC_VAULTS[t].items.unshift({ time: getTodayStr(), rawQ: it.title, title: it.title, shop: it.shop || "Магазин", price: it.price || "", url: buildSmartStoreUrl(it), verdict: it.verdict || "" }); saveLocal(); setZoomDialogue("win", "Сохранил «" + it.title + "» в папку «" + t + "»!", "ok", "Товар добавлен в твою тематическую корзину."); }
function archiveCurrentBeforeNew() { if (CURRENT_ORDER) { ARCHIVED_ORDERS.unshift(CURRENT_ORDER); CURRENT_ORDER = null; updateArchCounters(); saveLocal(); } }
function updateArchCounters() { if (el("arch-count")) { el("arch-count").innerText = ARCHIVED_ORDERS.length; } }
function buildFallbackPurchase(rawQ, timeStr, modeName) {
  var enc = encodeURIComponent(rawQ), isMed = (modeName === "АПТЕКА / 103"), b = MODE_BANNERS[modeName] || "shop_bg.jpeg";
  var s1 = isMed ? { shop: "Аптека.ру", url: "https://" + "apteka.ru" + "/search/?q=" + enc, v: "Сверь дозировку." } : { shop: "Яндекс Маркет", url: "https://" + "market.yandex.ru" + "/search?text=" + enc + "&clid=" + YANDEX_CLID, v: "Сравни цены продавцов и баллы Плюса." };
  var s2 = isMed ? { shop: "Здравсити", url: "https://" + "zdravcity.ru" + "/search/?q=" + enc, v: "Проверь наличие." } : { shop: "Ozon", url: "https://" + "www.ozon.ru" + "/search/?text=" + enc, v: "Кэшбэк Ozon Картой." };
  return { time: timeStr, rawQ: rawQ, mode: modeName || "ПОКУПКИ", items: [{ title: rawQ + " — Оптимальный выбор", shop: s1.shop, price: "Сравнить цену", image: b, verdict: s1.v, url: s1.url }, { title: rawQ + " — Быстрая доставка", shop: s2.shop, price: "Проверить акцию", image: "combo_win.jpeg", verdict: s2.v, url: s2.url }] };
}
function executeOrder(customText, forcedMode, imgBase64) {
  var homeBox = el("home-query"), rawQ = (customText || (homeBox && homeBox.value) || "").replace(/^\s+|\s+$/g, "");
  if (!rawQ && !imgBase64) return;
  if (homeBox) { homeBox.value = ""; autoResizeCapsule(homeBox); }
  var pops = document.querySelectorAll(".plus-grid-popup"); for (var i = 0; i < pops.length; i++) { pops[i].style.display = "none"; }
  archiveCurrentBeforeNew();
  var d = new Date(), ts = ("0" + d.getHours()).slice(-2) + ":" + ("0" + d.getMinutes()).slice(-2), modeTitle = forcedMode || detectAutoModeFromQuery(rawQ) || "ПОКУПКИ";
  CURRENT_MODE = modeTitle; el("scan-overlay").style.display = "flex";
  var xhr = new XMLHttpRequest(); xhr.open("POST", CLOUD_FN_URL, true); xhr.timeout = 30000; xhr.setRequestHeader("Content-Type", "application/json");
  xhr.onreadystatechange = function() {
    if (xhr.readyState === 4) {
      el("scan-overlay").style.display = "none";
      if (xhr.status === 200) { try { var res = JSON.parse(xhr.responseText); if (res.products && res.products.length > 0) { renderSingleOrder({ time: ts, rawQ: rawQ, mode: modeTitle, items: res.products.slice(0, 5) }); return; } } catch (e) {} }
      renderSingleOrder(buildFallbackPurchase(rawQ, ts, modeTitle));
    }
  };
  xhr.send(JSON.stringify({ query: rawQ + getContextNotesForMode(modeTitle), mode: modeTitle, city: el("city-label").innerText, image: imgBase64 || "", isPro: true, region: CURRENT_REGION_ID }));
}
function executeRefineOrder() { var box = el("search-refine-input"), q = (box && box.value.replace(/^\s+|\s+$/g, "")) || ""; if (q) { executeOrder(q, CURRENT_MODE); } }
function triggerFileUpload(target, kind) { PENDING_UPLOAD_TARGET = target; var pops = document.querySelectorAll(".plus-grid-popup"); for (var i = 0; i < pops.length; i++) { pops[i].style.display = "none"; } var inp = el("universal-file-input"); if (!inp) return; inp.value = ""; if (kind === "camera") { inp.setAttribute("accept", "image/*"); inp.setAttribute("capture", "environment"); } else if (kind === "image") { inp.setAttribute("accept", "image/*"); inp.removeAttribute("capture"); } else { inp.setAttribute("accept", "image/*,.pdf,.doc,.docx,.txt"); inp.removeAttribute("capture"); } inp.click(); }
function switchWalletTab(tab) { WALLET_TAB = tab; el("tab-wallet-cards").className = "top-pill-btn" + (tab === "cards" ? " active-tab" : ""); el("tab-wallet-perks").className = "top-pill-btn" + (tab === "perks" ? " active-tab" : ""); renderWalletBody(); }
function addNewUserCard() { var n = el("new-card-name").value.replace(/^\s+|\s+$/g, ""), c = el("new-card-cats").value.replace(/^\s+|\s+$/g, ""), b = el("new-card-barcode").value.replace(/\D/g, ""); if (!n) return; USER_CARDS.unshift({ id: "c" + new Date().getTime(), type: b ? "bonus" : "debit", name: n, cats: c || (b ? "Бонусная карта" : "Кэшбэк 1%"), barcode: b, active: true }); el("wallet-add-drawer").style.display = "none"; saveLocal(); renderWalletBody(); }
function deleteUserCard(idx) { USER_CARDS.splice(idx, 1); saveLocal(); renderWalletBody(); }
function deletePerkItem(idx) { ACTIVE_PERKS.splice(idx, 1); saveLocal(); renderWalletBody(); }function collectFreshPerks() {
  var city = (el("city-label") && el("city-label").innerText) || "Ростов-на-Дону";
  var box = el("wallet-body");
  if (box) { box.innerHTML = '<div class="empty-task-hint">⚡ Охотник собирает партнёрские акции и промокоды...</div>'; }
  var existing = {};
  for (var i = 0; i < ACTIVE_PERKS.length; i++) { existing[ACTIVE_PERKS[i].title] = true; }
  for (var d = 0; d < DEFAULT_PERKS.length; d++) {
    if (!existing[DEFAULT_PERKS[d].title]) {
      ACTIVE_PERKS.push({ title: DEFAULT_PERKS[d].title, desc: DEFAULT_PERKS[d].desc, code: DEFAULT_PERKS[d].code, url: DEFAULT_PERKS[d].url });
    }
  }
  var xhr = new XMLHttpRequest();
  xhr.open("POST", CLOUD_FN_URL, true);
  xhr.timeout = 25000;
  xhr.setRequestHeader("Content-Type", "application/json");
  xhr.onreadystatechange = function() {
    if (xhr.readyState === 4) {
      if (xhr.status === 200) {
        try {
          var res = JSON.parse(xhr.responseText), list = res.products || [];
          for (var k = 0; k < list.length; k++) {
            var it = list[k], t = it.title || "";
            if (t && !existing[t]) {
              ACTIVE_PERKS.unshift({ title: t, desc: (it.shop || "Партнёр") + (it.price ? (" • " + it.price) : ""), code: "", url: buildSmartStoreUrl(it) });
            }
          }
        } catch (e) {}
      }
      saveLocal();
      renderWalletBody();
    }
  };
  xhr.send(JSON.stringify({ query: "Актуальные скидки, промокоды и акции на Яндекс Маркет, Яндекс Путешествия, Кинопоиск, Афиша, Аптека.ру в городе " + city, mode: "ПОКУПКИ", city: city, isPro: true, region: CURRENT_REGION_ID }));
}
 function renderWalletBody() {
  var dr = el("wallet-add-drawer"); if (dr && !dr.innerHTML) { dr.innerHTML = '<input id="new-card-name" type="text" placeholder="Название (Сбер, Пятёрочка)"><input id="new-card-cats" type="text" placeholder="Кэшбэк (Аптеки 5%, АЗС 7%)"><input id="new-card-barcode" type="text" placeholder="Номер штрихкода"><button type="button" class="lux-gold-btn" onclick="addNewUserCard()">Добавить карту</button>'; }
  var box = el("wallet-body"); if (!box) return; var html = "";
  if (WALLET_TAB === "perks") {
    html += '<button type="button" class="lux-gold-btn" style="width:100%;margin-bottom:6px;padding:9px;" onclick="collectFreshPerks()">⚡ Собрать партнёрские акции ИИ</button>';
    if (!ACTIVE_PERKS.length) { html += '<div class="empty-task-hint">Список акций пуст. Нажмите кнопку выше, чтобы собрать свежие предложения.</div>'; }
    for (var p = 0; p < ACTIVE_PERKS.length; p++) { var pk = ACTIVE_PERKS[p], copyBtn = pk.code ? ('<button type="button" class="lens-pill" style="margin-bottom:4px;white-space:nowrap;" onclick="copyPromoCode(\'' + pk.code + '\', this)">📋 ' + pk.code + '</button>') : ''; html += '<div class="arch-row"><div><strong class="gold-txt">🎁 ' + pk.title + '</strong><br>' + pk.desc + '</div><div style="display:flex;align-items:center;gap:5px;"><div style="display:flex;flex-direction:column;">' + copyBtn + '<a href="' + appendPartnerParams(pk.url) + '" target="_blank" class="lux-gold-btn">Забрать</a></div><button type="button" class="del-card-btn" onclick="deletePerkItem(' + p + ')">✕</button></div></div>'; }
  } else {
    if (!USER_CARDS.length) { html = '<div class="empty-task-hint">В сейфе нет карт. Нажмите «+ Карта».</div>'; }
    for (var i = 0; i < USER_CARDS.length; i++) { var c = USER_CARDS[i], bc = c.barcode ? ('<div style="margin-top:4px;font-family:monospace;letter-spacing:2px;background:#fff;color:#000;padding:2px 6px;border-radius:4px;display:inline-block;">||| ' + c.barcode + ' |||</div>') : ''; html += '<div class="arch-row"><div><strong class="gold-txt">' + c.name + '</strong><br>' + c.cats + bc + '</div><div style="display:flex;gap:5px;align-items:center;"><button type="button" class="lux-gold-btn" onclick="USER_CARDS[' + i + '].active=!USER_CARDS[' + i + '].active;saveLocal();renderWalletBody();">' + (c.active ? "Вкл" : "Выкл") + '</button><button type="button" class="del-card-btn" onclick="deleteUserCard(' + i + ')">✕</button></div></div>'; }
  }
  box.innerHTML = html;
}
function renderProfileNotes() { var box = el("profile-notes-list"); if (!box) return; if (!USER_PREFS.notes) { USER_PREFS.notes = []; } if (!USER_PREFS.notes.length) { box.innerHTML = '<div class="empty-task-hint">Впиши любые данные: адреса, размеры, аллергии, номера авто или прикрепи фото/документ через «+».</div>'; return; } var h = ""; for (var i = 0; i < USER_PREFS.notes.length; i++) { var it = USER_PREFS.notes[i], txt = (typeof it === "string") ? it : (it.text || ""), img = (typeof it === "object" && it.image) ? ('<img src="' + it.image + '" class="vault-thumb" alt="Фото">') : ''; h += '<div class="arch-row"><div>• ' + txt + img + '</div><button type="button" class="del-card-btn" onclick="deleteProfileNote(' + i + ')">✕</button></div>'; } box.innerHTML = h; }
function addProfileNote(attachedImg, autoLabel) { var inp = el("prof-custom-input"), val = autoLabel || (inp && inp.value.replace(/^\s+|\s+$/g, "")) || ""; if (!val && !attachedImg) return; if (!USER_PREFS.notes) { USER_PREFS.notes = []; } USER_PREFS.notes.unshift({ text: val || "Вложенный файл/фото", image: attachedImg || "" }); if (inp && !autoLabel) { inp.value = ""; } saveLocal(); renderProfileNotes(); }
function deleteProfileNote(idx) { USER_PREFS.notes.splice(idx, 1); saveLocal(); renderProfileNotes(); }
function renderRatings() { var box = el("rating-list-box"); if (!box) return; var h = ""; for (var i = 0; i < TOP_SHOPS.length; i++) { h += '<div class="arch-row"><span><b>' + (i + 1) + '. ' + TOP_SHOPS[i].name + '</b></span><span class="gold-txt"><b>' + TOP_SHOPS[i].score + '</b></span></div>'; } box.innerHTML = h; }
function compressImageFile(file, cb) { if (!file.type || file.type.indexOf("image/") !== 0) { cb("", file.name || "Документ"); return; } var reader = new FileReader(); reader.onload = function(ev) { var img = new Image(); img.onload = function() { var cvs = document.createElement("canvas"), maxW = 800, scale = img.width > maxW ? (maxW / img.width) : 1; cvs.width = Math.round(img.width * scale); cvs.height = Math.round(img.height * scale); cvs.getContext("2d").drawImage(img, 0, 0, cvs.width, cvs.height); cb(cvs.toDataURL("image/jpeg", 0.75), file.name || "Фото"); }; img.src = ev.target.result; }; reader.readAsDataURL(file); }
function startVoiceForInput(inputId, autoSearch, isZoomQa) { var SR = window.SpeechRecognition || window.webkitSpeechRecognition; if (!SR) { alert("Голосовой ввод не поддерживается браузером."); return; } var rec = new SR(); rec.lang = "ru-RU"; rec.onresult = function(ev) { var t = ev.results[0][0].transcript; if (t && el(inputId)) { el(inputId).value = t; autoResizeCapsule(el(inputId)); if (isZoomQa) { askZoomQuestion(); } else if (autoSearch) { executeOrder(t, CURRENT_MODE); } } }; rec.start(); }
function setSplashState(pct, label) { var fill = el("splash-progress-fill"), txt = el("splash-status"), btn = el("btn-enter-arena"); if (fill) { fill.style.width = pct + "%"; } if (txt && label) { txt.innerText = label; } if (pct >= 100 && btn) { btn.disabled = false; if (txt) { txt.innerText = "Арена готова к работе"; } } }
document.addEventListener("DOMContentLoaded", function() {
  loadLocal(); updateArchCounters(); enableDragAndWheel(".topic-strip");
  bindClick("btn-enter-arena", function() { var splash = el("splash-screen"); if (splash) { splash.className = "splash-overlay splash-hidden"; setTimeout(function() { splash.style.display = "none"; }, 450); } });
  if (el("home-query")) { el("home-query").onkeydown = function(e) { if (e.keyCode === 13 && !e.shiftKey) { e.preventDefault(); executeOrder(); } }; }
  if (el("search-refine-input")) { el("search-refine-input").onkeydown = function(e) { if (e.keyCode === 13 && !e.shiftKey) { e.preventDefault(); executeRefineOrder(); } }; }
  if (el("zoom-qa-input")) { el("zoom-qa-input").onkeydown = function(e) { if (e.keyCode === 13 && !e.shiftKey) { e.preventDefault(); askZoomQuestion(); } }; }
  if (el("topic-note-input")) { el("topic-note-input").onkeydown = function(e) { if (e.keyCode === 13 && !e.shiftKey) { e.preventDefault(); saveTopicNote(); } }; }
  if (el("prof-custom-input")) { el("prof-custom-input").onkeydown = function(e) { if (e.keyCode === 13) { e.preventDefault(); addProfileNote(); } }; }
  bindClick("btn-voice", function() { startVoiceForInput("home-query", true, false); });
  if (el("universal-file-input")) { el("universal-file-input").onchange = function(e) { var f = e.target.files && e.target.files[0]; if (!f) return; compressImageFile(f, function(b64, fname) { if (PENDING_UPLOAD_TARGET === "topic") { var nt = (el("topic-note-input") && el("topic-note-input").value.replace(/^\s+|\s+$/g, "")) || ("Файл/фото: " + fname); saveTopicNote(b64, nt); if (el("topic-note-input")) { el("topic-note-input").value = ""; } } else if (PENDING_UPLOAD_TARGET === "profile") { addProfileNote(b64, "Файл/фото: " + fname); } else if (PENDING_UPLOAD_TARGET === "zoom") { askZoomQuestion(b64); } else { executeOrder("Найди товар или разбери документ: " + fname, CURRENT_MODE, b64); } }); }; }
  bindClick("btn-profile", function() { el("prof-phone").value = USER_PREFS.phone || ""; el("prof-name").value = USER_PREFS.name || ""; el("help-profile").style.display = "none"; renderProfileNotes(); el("modal-profile").style.display = "flex"; });
  bindClick("btn-save-profile", function() { USER_PREFS.phone = el("prof-phone").value; USER_PREFS.name = el("prof-name").value; addProfileNote(); saveLocal(); el("modal-profile").style.display = "none"; });
  bindClick("btn-to-rating", function() { renderRatings(); showScreen("screen-rating"); }); bindClick("btn-back-arena-rating", function() { goHomeAny(); });
  bindClick("btn-wallet", function() { el("wallet-add-drawer").style.display = "none"; switchWalletTab("cards"); el("modal-wallet").style.display = "flex"; }); bindClick("btn-close-wallet", function() { el("modal-wallet").style.display = "none"; });
  bindClick("btn-archive", function() { var html = ARCHIVED_ORDERS.length ? "" : '<div class="empty-task-hint">Архив пуст.</div>'; for (var i = 0; i < ARCHIVED_ORDERS.length; i++) { html += '<div class="arch-row"><div><strong class="gold-txt">' + ARCHIVED_ORDERS[i].time + ' · ' + ARCHIVED_ORDERS[i].mode + '</strong><br>' + ARCHIVED_ORDERS[i].rawQ + '</div><button type="button" class="lens-pill" onclick="el(\'modal-archive\').style.display=\'none\';renderSingleOrder(ARCHIVED_ORDERS[' + i + ']);">Открыть</button></div>'; } el("archive-list").innerHTML = html; el("modal-archive").style.display = "flex"; });
  bindClick("btn-close-archive", function() { el("modal-archive").style.display = "none"; }); bindClick("btn-clear-archive", function() { ARCHIVED_ORDERS = []; updateArchCounters(); saveLocal(); el("archive-list").innerHTML = '<div class="empty-task-hint">Очищено.</div>'; });
  bindClick("btn-close-zoom", function() { el("modal-zoom").style.display = "none"; }); bindClick("btn-zoom-prev", function() { if (ZOOM_ITEMS.length) { ZOOM_INDEX = (ZOOM_INDEX - 1 + ZOOM_ITEMS.length) % ZOOM_ITEMS.length; openZoom(ZOOM_INDEX); } }); bindClick("btn-zoom-next", function() { if (ZOOM_ITEMS.length) { ZOOM_INDEX = (ZOOM_INDEX + 1) % ZOOM_ITEMS.length; openZoom(ZOOM_INDEX); } });
  bindClick("btn-city", function() { if (el("input-city")) el("input-city").value = el("city-label").innerText; el("modal-city").style.display = "flex"; });
  bindClick("btn-auto-city", function() { detectUserCityAuto(el("btn-auto-city")); });
  bindClick("btn-save-city", function() { var c = el("input-city").value.replace(/^\s+|\s+$/g, ""); if (c) { normalizeCityAndRegion(c, function(clean) { el("city-label").innerText = clean; saveLocal(); el("modal-city").style.display = "none"; }); } else { el("modal-city").style.display = "none"; } });
  var cBtns = document.querySelectorAll(".btn-close-any"); for (var j = 0; j < cBtns.length; j++) { cBtns[j].onclick = function() { el("modal-city").style.display = "none"; el("modal-profile").style.display = "none"; }; }
  var p = 0, t = setInterval(function() { p += 25; if (p === 25) setSplashState(25, "Подключаем сейф карт..."); else if (p === 50) setSplashState(50, "Сверяем открытые площадки..."); else if (p === 75) setSplashState(75, "Будим Охотника и Критика..."); else if (p >= 100) { setSplashState(100); clearInterval(t); } }, 180);
});
