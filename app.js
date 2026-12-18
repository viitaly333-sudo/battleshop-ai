var CLOUD_FN_URL = "https://" + "functions.yandexcloud.net/" + "d4e1amm40vtgeu5egj89";
var STORAGE_KEY = "dsh_phone_v6";
var CURRENT_ORDER = null;
var CURRENT_MODE = "ПОКУПКИ";
var CURRENT_TOPIC_VIEW = "ПОКУПКИ";
var WALLET_TAB = "cards";
var ARCHIVED_ORDERS = [];
var ZOOM_ITEMS = [];
var ZOOM_INDEX = 0;
var USER_PREFS = { phone: "", name: "", home: "", work: "", sizes: "", family: "" };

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
  "В ГОРОДЕ": ["Какую кухню и средний чек предпочитаете?", "Какие районы города удобны для встреч и отдыха с ребёнком?"],
  "ПУТЕШЕСТВИЯ": ["Какой состав туристов и предпочтения по отелям?", "Есть ли мильные программы или особые требования в дорогу?"],
  "ДОКУМЕНТЫ": ["На какие покупки нужно помнить срок гарантии?", "Какие шаблоны заявлений или договоров держите под рукой?"],
  "АВТО": ["Марка, модель, год выпуска и VIN автомобиля?", "Вязкость масла, размер шин и дата окончания ОСАГО / ТО?"]
};

var SCREEN_HELPS = {
  home: "Напиши или надиктуй любой запрос — от лекарств до шин. Или открой каплю-папку внизу, чтобы записать свои правила: мы будем учитывать их при каждом поиске.",
  search: "Листай 6 найденных вариантов вправо-влево. Нажми «Открыть» на карточке, чтобы устроить разбор Охотника и Критика, перейти в магазин или отложить товар.",
  zoom: "Жми «⚡ Разбор ИИ» для полной проверки состава, цены и подвохов в одном прокручиваемом окне. Нажми на реплику героя, чтобы прослушать озвучку.",
  profile: "Укажи телефон для синхронизации памяти, адреса Дом/Работа и размеры — мы автоматически подставим их в такси и покупки.",
  wallet: "Отметь активные карты для расчёта кэшбэка, показывай штрихкоды на кассе и забирай бонусы во вкладке «Собрать халяву».",
  archive: "Автоматический журнал всех твоих запросов. Нажми «Открыть», чтобы вернуться к любому прошлому поиску.",
  rating: "Честный рейтинг магазинов, которые не прячут цены и соблюдают правила возврата."
};
var YANDEX_CLID = "15681720";
var URL_TRAVEL = "https://" + "travel.yandex.ru" + "/--/yARAfnUiBrVLws";
var URL_KINO = "https://" + "www.kinopoisk.ru" + "/special/new/?type=cpa_kp_45_perf&utm_source=DI&utm_medium=paid_performance&utm_content=goal-KP&utm_campaign=MSCAMP-1257&promocode=BATTLEREST&clid=15682119";
var URL_AFISHA = "https://" + "4540942.redirect.appmetrica" + "about:sanitized" + "?appmetrica_tracking_id=1038840359259544761&referrer=reattribution%3D1";

var MODE_BANNERS = {
  "ПОКУПКИ": "shop_bg.jpeg", "ТАКСИ И КУРЬЕР": "taxi_bg.jpeg", "АПТЕКА / 103": "med_bg.jpeg",
  "КИНО И ИГРЫ": "kino_bg.jpeg", "В ГОРОДЕ": "city_bg.jpeg", "ПУТЕШЕСТВИЯ": "travel_bg.jpeg",
  "ДОКУМЕНТЫ": "docs_bg.jpeg", "АВТО": "garage_bg.jpeg", "ЧЕКИ": "shop_bg.jpeg"
};
var CLOSED_DOMAINS = ["wildberries.ru", "wb.ru", "avito.ru", "detmir.ru", "letu.ru", "goldapple.ru", "eldorado.ru"];
var USER_CARDS = [
  { id: "c1", type: "debit", name: "Ozon Карта", cats: "Маркетплейсы 25% • Все покупки 1%", barcode: "", active: true },
  { id: "c2", type: "debit", name: "Т-Банк Black", cats: "Аптеки 7% • Рестораны 10% • АЗС 5%", barcode: "", active: true },
  { id: "c3", type: "debit", name: "Альфа-Карта", cats: "Супермаркеты 5% • Техника 5% • Кино 5%", barcode: "", active: false },
  { id: "c6", type: "bonus", name: "Магнит Плюс", cats: "Супермаркеты Магнит • Бонусы", barcode: "2900481920415", active: true },
  { id: "c7", type: "bonus", name: "Лукойл Заправься", cats: "Баллы на АЗС", barcode: "7005918273645", active: true }
];
var ACTIVE_PERKS = [
  { title: "Яндекс Плюс + Кинопоиск (45 дней)", desc: "Промокод: BATTLEREST — фильмы, музыка и кэшбэк Плюса", code: "BATTLEREST", url: URL_KINO },
  { title: "Яндекс Афиша: скидка на билеты", desc: "Промокод: VFLG4733 — кино, театр, концерты", code: "VFLG4733", url: URL_AFISHA },
  { title: "Яндекс Путешествия: отели и билеты", desc: "Бронирование отелей, авиа и ж/д с кэшбэком Плюса", code: "", url: URL_TRAVEL },
  { title: "Аптека.ру: бесплатная доставка", desc: "Заказ лекарств и витаминов в ближайшую аптеку", code: "", url: "https://" + "apteka.ru/" }
];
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
function copyPromoCode(c) { try { navigator.clipboard.writeText(c); alert("Промокод " + c + " скопирован!"); } catch (e) { prompt("Скопируйте промокод:", c); } }
function toggleHelp(key) {
  var box = el("help-" + key); if (!box) return;
  if (box.style.display === "block") { box.style.display = "none"; return; }
  var txt = (key === "topic") ? ("Ответь на вопросы ниже голосом или текстом — мы сохраним это в папку «" + CURRENT_TOPIC_VIEW + "» и учтём при поиске.") : (SCREEN_HELPS[key] || "");
  box.innerHTML = "<strong class='gold-txt'>💡 Подсказка дуэта:</strong> " + txt; box.style.display = "block";
}
function saveLocal() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      city: el("city-label") ? el("city-label").innerText : "Ростов-на-Дону",
      prefs: USER_PREFS, cards: USER_CARDS, vaults: TOPIC_VAULTS, archive: ARCHIVED_ORDERS.slice(0, 30)
    }));
  } catch (e) {}
}
function loadLocal() {
  try {
    var raw = localStorage.getItem(STORAGE_KEY); if (!raw) return;
    var data = JSON.parse(raw);
    if (data.city && el("city-label")) { el("city-label").innerText = data.city; }
    if (data.prefs) { USER_PREFS = data.prefs; }
    if (data.cards && data.cards.length) { USER_CARDS = data.cards; }
    if (data.vaults) { TOPIC_VAULTS = data.vaults; }
    if (data.archive) { ARCHIVED_ORDERS = data.archive; }
  } catch (e) {}
}

function enableDragAndWheel(selector) {
  var list = document.querySelectorAll(selector);
  for (var i = 0; i < list.length; i++) {
    (function(box) {
      if (box.getAttribute("data-drag-init")) return;
      box.setAttribute("data-drag-init", "1");
      var isDown = false, startX = 0, scrollStart = 0, moved = false;
      box.onmousedown = function(e) { isDown = true; moved = false; startX = e.pageX - box.offsetLeft; scrollStart = box.scrollLeft; };
      box.onmouseleave = function() { isDown = false; };
      box.onmouseup = function() { isDown = false; };
      box.onmousemove = function(e) {
        if (!isDown) return;
        var x = e.pageX - box.offsetLeft;
        if (Math.abs(x - startX) > 4) { moved = true; e.preventDefault(); }
        box.scrollLeft = scrollStart - (x - startX) * 1.4;
      };
      box.addEventListener("click", function(e) { if (moved) { e.stopPropagation(); moved = false; } }, true);
      var onWheelFn = function(e) {
        var delta = e.deltaY || e.detail || 0;
        if (delta !== 0) { box.scrollLeft += (e.detail ? delta * 24 : delta); e.preventDefault(); }
      };
      box.addEventListener("wheel", onWheelFn, false);
      box.addEventListener("DOMMouseScroll", onWheelFn, false);
    })(list[i]);
  }
}

function cleanSpeechText(txt) { return String(txt || "").replace(/<[^>]+>/g, " ").replace(/[^\wа-яА-ЯёЁ0-9\s.,!?%-]/g, "").replace(/\s+/g, " "); }
function speakDuel(hLine, cLine) {
  if (!window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  var hC = cleanSpeechText(hLine), cC = cleanSpeechText(cLine);
  if (hC) { var u1 = new SpeechSynthesisUtterance(hC); u1.lang = "ru-RU"; u1.pitch = 0.88; window.speechSynthesis.speak(u1); }
  if (cC) { var u2 = new SpeechSynthesisUtterance(cC); u2.lang = "ru-RU"; u2.pitch = 1.08; window.speechSynthesis.speak(u2); }
}
function speakZoomLine(who) {
  if (who === "hunter" && el("zoom-hunter-speech")) { speakDuel(el("zoom-hunter-speech").innerHTML, ""); }
  if (who === "critic" && el("zoom-critic-speech")) { speakDuel("", el("zoom-critic-speech").innerHTML); }
}
function setZoomDialogue(hEmo, hTxt, cEmo, cTxt, autoSpeak) {
  if (el("zoom-img-hunter") && hEmo) { el("zoom-img-hunter").src = "hunter_" + hEmo + ".jpeg"; }
  if (el("zoom-img-critic") && cEmo) { el("zoom-img-critic").src = "critic_" + cEmo + ".jpeg"; }
  if (hTxt && el("zoom-hunter-speech")) { el("zoom-hunter-speech").innerHTML = hTxt; }
  if (cTxt && el("zoom-critic-speech")) { el("zoom-critic-speech").innerHTML = cTxt; }
  if (autoSpeak) { speakDuel(hTxt, cTxt); }
}
function showScreen(id) { var s = document.querySelectorAll(".app-screen"); for (var i = 0; i < s.length; i++) { s[i].style.display = "none"; } if (el(id)) { el(id).style.display = "flex"; } }
function goHomeAny() {
  var m = document.querySelectorAll(".modal-backdrop"); for (var i = 0; i < m.length; i++) { m[i].style.display = "none"; }
  if (el("plus-popup")) { el("plus-popup").style.display = "none"; }
  archiveCurrentBeforeNew(); showScreen("screen-home");
}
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
  el("help-topic").style.display = "none";
  renderTopicVaultBody();
  el("modal-topic").style.display = "flex";
}

function fillQuestionToTopic(qText) { var inp = el("topic-note-input"); if (inp) { inp.value = qText + " "; inp.focus(); } }

function renderTopicVaultBody() {
  var v = TOPIC_VAULTS[CURRENT_TOPIC_VIEW] || { notes: [], items: [] }, qs = TOPIC_QUESTIONS[CURRENT_TOPIC_VIEW] || [], html = "";
  html += '<div class="dossier-section"><div class="gold-txt"><b>На какие вопросы ответить (нажми, чтобы вписать):</b></div>';
  for (var q = 0; q < qs.length; q++) {
    html += '<button type="button" class="q-chip" onclick="fillQuestionToTopic(\'' + qs[q].replace(/'/g, "") + '\')">💬 ' + qs[q] + '</button>';
  }
  html += '</div>';
  if (v.notes.length) {
    html += '<div class="dossier-section"><div class="cyan-txt"><b>Твоя память раздела (учитывается в поиске):</b></div>';
    for (var n = 0; n < v.notes.length; n++) {
      html += '<div style="display:flex;justify-content:space-between;gap:6px;padding:4px 0;border-bottom:1px solid rgba(255,255,255,0.12);"><span>• ' + v.notes[n] + '</span><span style="cursor:pointer;color:#ff758f;" onclick="deleteTopicNote(' + n + ')">✕</span></div>';
    }
    html += '</div>';
  }
  for (var i = 0; i < v.items.length; i++) {
    var it = v.items[i];
    html += '<div class="arch-row"><div><strong class="gold-txt">🛒 ' + it.shop + '</strong><br>' + it.title + (it.price ? (' — <b>' + it.price + '</b>') : '') + '</div>' +
      '<div style="display:flex;flex-direction:column;gap:4px;"><button type="button" class="lux-gold-btn" onclick="executeOrder(\'' + String(it.rawQ || it.title).replace(/'/g, "") + '\', \'' + CURRENT_TOPIC_VIEW + '\')">Найти</button>' +
      '<button type="button" class="lens-pill" onclick="deleteTopicItem(' + i + ')">✕</button></div></div>';
  }
  el("topic-vault-body").innerHTML = html;
}

function saveTopicNote() { var inp = el("topic-note-input"), val = inp.value.replace(/^\s+|\s+$/g, ""); if (!val) return; TOPIC_VAULTS[CURRENT_TOPIC_VIEW].notes.unshift(val); inp.value = ""; saveLocal(); renderTopicVaultBody(); }
function deleteTopicNote(idx) { TOPIC_VAULTS[CURRENT_TOPIC_VIEW].notes.splice(idx, 1); saveLocal(); renderTopicVaultBody(); }
function deleteTopicItem(idx) { TOPIC_VAULTS[CURRENT_TOPIC_VIEW].items.splice(idx, 1); saveLocal(); renderTopicVaultBody(); }
function dictateToTopic() {
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) { alert("Голосовой ввод не поддерживается браузером."); return; }
  var rec = new SR(); rec.lang = "ru-RU";
  rec.onresult = function(ev) { if (ev.results[0][0].transcript) { el("topic-note-input").value = ev.results[0][0].transcript; saveTopicNote(); } };
  rec.start();
}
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
  return best || USER_CARDS[0];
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
  if (sh.indexOf("аптек") !== -1) return "https://" + "apteka.ru" + "/search/?q=" + q;
  if (sh.indexOf("dns") !== -1) return "https://" + "www.dns-shop.ru" + "/search/?q=" + q;
  if (sh.indexOf("видео") !== -1) return "https://" + "www.mvideo.ru" + "/product-list-page?q=" + q;
  if (sh.indexOf("маркет") !== -1 || sh.indexOf("yandex") !== -1) return "https://" + "market.yandex.ru" + "/search?text=" + q + "&clid=" + YANDEX_CLID;
  if (sh.indexOf("wildberries") !== -1 || sh.indexOf("wb") !== -1) return "https://" + "www.wildberries.ru" + "/catalog/0/search.aspx?search=" + q;
  return "https://" + "www.ozon.ru" + "/search/?text=" + q;
}

function renderSingleOrder(orderObj) {
  CURRENT_ORDER = orderObj;
  var mName = orderObj.mode || CURRENT_MODE || "ПОКУПКИ"; CURRENT_MODE = mName;
  el("modal-topic").style.display = "none"; el("modal-search").style.display = "flex"; el("search-topic-badge").innerHTML = mName;
  if (MODE_BANNERS[mName] && el("search-bg-img")) { el("search-bg-img").src = MODE_BANNERS[mName]; }
  var box = el("active-task-box"), items = orderObj.items || [], fallbackArt = MODE_BANNERS[mName] || "shop_bg.jpeg", stripHtml = '<div class="carousel-strip">';
  for (var i = 0; i < items.length && i < 6; i++) {
    var it = items[i], closed = it.isClosedStore || isUrlClosedStore(it.url); it.isClosedStore = closed;
    var pic = closed ? "closed_store.jpeg" : (it.image || fallbackArt), priceLine = closed ? '<div class="carousel-closed-note">Боится конкуренции: нет файлов</div>' : '<div class="carousel-price">' + (it.price || "См. цену") + '</div>';
    stripHtml += '<div class="carousel-card" onclick="openZoom(' + i + ')"><img src="' + pic + '" onerror="this.src=\'' + fallbackArt + '\'" class="carousel-pic" alt="Вариант"><div class="carousel-shop">' + (it.shop || "Площадка") + '</div><div class="carousel-title">' + (it.title || orderObj.rawQ) + '</div>' + priceLine + '<button type="button" class="lux-gold-btn">Открыть</button></div>';
  }
  stripHtml += '</div>';
  var best = items[0] || {}, bestCard = recommendBestCard(mName + " " + (best.title || ""));
  box.innerHTML = stripHtml + '<div class="critic-check-box"><span class="gold-txt">Карта оплаты:</span> <b>' + bestCard.name + '</b> • Показано 6 вариантов. Нажми «Открыть» для разбора.</div>';
  enableDragAndWheel(".carousel-strip");
}
function openZoom(iIdx) {
  if (!CURRENT_ORDER || !CURRENT_ORDER.items) return;
  ZOOM_ITEMS = CURRENT_ORDER.items; ZOOM_INDEX = iIdx;
  var item = ZOOM_ITEMS[ZOOM_INDEX]; if (!item) return;
  var closed = item.isClosedStore || isUrlClosedStore(item.url), card = recommendBestCard((item.title || "") + " " + (item.shop || ""));
  el("zoom-counter").innerText = "Вариант " + (ZOOM_INDEX + 1) + " из " + ZOOM_ITEMS.length;
  el("zoom-img").src = closed ? "closed_store.jpeg" : (item.image || MODE_BANNERS[CURRENT_MODE] || "shop_bg.jpeg");
  if (el("zoom-bg-full")) { el("zoom-bg-full").src = MODE_BANNERS[CURRENT_MODE] || "shop_bg.jpeg"; }
  el("zoom-title").innerText = item.title;
  el("zoom-shop-price").innerText = (item.shop || "Площадка") + " • " + (closed ? "Цена скрыта" : (item.price || ""));
  el("zoom-pay-advice").innerHTML = closed ? "Закрытый магазин: сделай скриншот товара на их сайте и загрузи через «+»." : ("<b>Карта оплаты:</b> " + card.name + " (" + card.cats + ")");
  if (el("btn-zoom-buy")) { el("btn-zoom-buy").href = buildSmartStoreUrl(item); }
  setZoomDialogue("default", "Нажми «⚡ Разбор ИИ» внизу — сделаем полный разбор с учётом твоей памяти!", "default", item.verdict || "Готов проверить состав, отзывы и подвохи этого варианта.", false);
  el("modal-zoom").style.display = "flex";
}

function getContextNotesForMode(modeName) { var v = TOPIC_VAULTS[modeName] || { notes: [] }; return v.notes.length ? (" Личная память пользователя: " + v.notes.join("; ")) : ""; }

function runZoomDebate() {
  var it = ZOOM_ITEMS[ZOOM_INDEX]; if (!it) return;
  var card = recommendBestCard((it.title || "") + " " + (it.shop || ""));
  if (it.isClosedStore) { setZoomDialogue("win", "Это закрытый магазин (" + it.shop + ") — цены снаружи он прячет!", "smug", "Нажми «🔍 Другие магазины» внизу, чтобы найти этот товар в открытых магазинах!", true); return; }
  setZoomDialogue("shock", "Разбираю «" + it.title + "» (" + (it.price || "") + ")...", "ok", "Сверяю состав, отзывы и твои заметки из папки «" + CURRENT_MODE + "»...", false);
  var xhr = new XMLHttpRequest(); xhr.open("POST", CLOUD_FN_URL, true); xhr.timeout = 20000; xhr.setRequestHeader("Content-Type", "application/json");
  xhr.onreadystatechange = function() {
    if (xhr.readyState === 4) {
      if (xhr.status === 200) {
        try { var res = JSON.parse(xhr.responseText); if (res.battle && (res.battle.hunter || res.battle.critic)) { setZoomDialogue("win", res.battle.hunter || ("Берём «" + it.title + "»!"), "ok", (res.battle.critic || "") + "\n\n💳 Выгодная карта: " + card.name + ".", true); return; } } catch (e) {}
      }
      setZoomDialogue("win", "Выгодный вариант «" + it.title + "» в " + it.shop + " (" + (it.price || "см. цену") + "). Оплата картой " + card.name + " даст максимальный кэшбэк.", "ok", (it.verdict || "Проверь объём/вес упаковки, срок годности/гарантии и условия возврата.") + getContextNotesForMode(CURRENT_MODE), true);
    }
  };
  xhr.send(JSON.stringify({ query: "Полный разбор плюсов и подвохов: " + it.title + " | Магазин: " + it.shop + " | Цена: " + (it.price || "") + getContextNotesForMode(CURRENT_MODE), mode: CURRENT_MODE || "ПОКУПКИ", city: el("city-label").innerText, isPro: true, region: "39" }));
}

function searchItemOtherShops() { var it = ZOOM_ITEMS[ZOOM_INDEX]; if (!it) return; el("modal-zoom").style.display = "none"; executeOrder(it.title + " купить дешевле", CURRENT_MODE || "ПОКУПКИ"); }
function saveZoomItemToCart() {
  var it = ZOOM_ITEMS[ZOOM_INDEX]; if (!it) return;
  var t = CURRENT_MODE || "ПОКУПКИ"; if (!TOPIC_VAULTS[t]) { TOPIC_VAULTS[t] = { notes: [], items: [] }; }
  TOPIC_VAULTS[t].items.unshift({ time: getTodayStr(), rawQ: it.title, title: it.title, shop: it.shop || "Магазин", price: it.price || "", url: buildSmartStoreUrl(it), verdict: it.verdict || "" });
  saveLocal(); setZoomDialogue("win", "Сохранил «" + it.title + "» в папку «" + t + "»!", "ok", "Товар добавлен в твою тематическую корзину.", false);
}
function archiveCurrentBeforeNew() { if (CURRENT_ORDER) { ARCHIVED_ORDERS.unshift(CURRENT_ORDER); CURRENT_ORDER = null; updateArchCounters(); saveLocal(); } }
function updateArchCounters() { if (el("arch-count")) { el("arch-count").innerText = ARCHIVED_ORDERS.length; } }

function buildFallbackPurchase(rawQ, timeStr, modeName) {
  var enc = encodeURIComponent(rawQ), isMed = (modeName === "АПТЕКА / 103"), b = MODE_BANNERS[modeName] || "shop_bg.jpeg";
  var s1 = isMed ? { shop: "Аптека.ру", url: "https://" + "apteka.ru" + "/search/?q=" + enc, v: "Сверь действующее вещество и дозировку." } : { shop: "Яндекс Маркет", url: "https://" + "market.yandex.ru" + "/search?text=" + enc + "&clid=" + YANDEX_CLID, v: "Сравни цены продавцов и баллы Плюса." };
  var s2 = isMed ? { shop: "Здравсити", url: "https://" + "zdravcity.ru" + "/search/?q=" + enc, v: "Проверь наличие в ближайшей аптеке." } : { shop: "Ozon", url: "https://" + "www.ozon.ru" + "/search/?text=" + enc, v: "Бесплатный возврат и кэшбэк Ozon Картой." };
  return {
    time: timeStr, rawQ: rawQ, mode: modeName || "ПОКУПКИ",
    items: [
      { title: rawQ + " — Оптимальный выбор", shop: s1.shop, price: "Сравнить цену", image: b, verdict: s1.v, url: s1.url },
      { title: rawQ + " — Быстрая доставка", shop: s2.shop, price: "Проверить акцию", image: "combo_win.jpeg", verdict: s2.v, url: s2.url },
      { title: rawQ + " — В сетевом магазине", shop: isMed ? "ЕАПТЕКА" : "DNS / М.Видео", price: "Гарантия сети", image: b, verdict: "Официальная гарантия и чек.", url: isMed ? ("https://" + "www.eapteka.ru" + "/search/?q=" + enc) : ("https://" + "www.dns-shop.ru" + "/search/?q=" + enc) },
      { title: rawQ + " — Альтернатива и аналоги", shop: "Яндекс Поиск", price: "Все площадки", image: "rating_bg.jpeg", verdict: "Сравнение предложений по всему городу.", url: "https://" + "yandex.ru" + "/search/?text=" + enc },
      { title: rawQ + " — Выгодный набор / упаковка", shop: "Ozon Выгода", price: "Цена за объём", image: b, verdict: "Critic советует считать цену за 1 мл или 1 грамм.", url: "https://" + "www.ozon.ru" + "/search/?text=" + enc },
      { title: "Wildberries (закрытая площадка)", shop: "Wildberries", price: "Цена скрыта", image: "closed_store.jpeg", isClosedStore: true, verdict: "Данный магазин боится честной конкуренции и не отдаёт цены наружу.", url: "https://" + "www.wildberries.ru" + "/catalog/0/search.aspx?search=" + enc }
    ]
  };
}

function executeOrder(customText, forcedMode, imgBase64) {
  var homeBox = el("home-query"), rawQ = (customText || (homeBox && homeBox.value) || "").replace(/^\s+|\s+$/g, "");
  if (!rawQ && !imgBase64) return;
  if (homeBox) { homeBox.value = ""; autoResizeCapsule(homeBox); }
  if (el("plus-popup")) { el("plus-popup").style.display = "none"; }
  archiveCurrentBeforeNew();
  var d = new Date(), ts = ("0" + d.getHours()).slice(-2) + ":" + ("0" + d.getMinutes()).slice(-2), modeTitle = forcedMode || detectAutoModeFromQuery(rawQ) || "ПОКУПКИ";
  CURRENT_MODE = modeTitle; el("scan-overlay").style.display = "flex";
  var xhr = new XMLHttpRequest(); xhr.open("POST", CLOUD_FN_URL, true); xhr.timeout = 30000; xhr.setRequestHeader("Content-Type", "application/json");
  xhr.onreadystatechange = function() {
    if (xhr.readyState === 4) {
      el("scan-overlay").style.display = "none";
      if (xhr.status === 200) {
        try { var res = JSON.parse(xhr.responseText); if (res.products && res.products.length > 0) { renderSingleOrder({ time: ts, rawQ: rawQ, mode: modeTitle, items: res.products.slice(0, 6) }); return; } } catch (e) {}
      }
      renderSingleOrder(buildFallbackPurchase(rawQ, ts, modeTitle));
    }
  };
  xhr.send(JSON.stringify({ query: rawQ + getContextNotesForMode(modeTitle), mode: modeTitle, city: el("city-label").innerText, image: imgBase64 || "", isPro: true, region: "39" }));
}

function switchWalletTab(tab) { WALLET_TAB = tab; el("tab-wallet-cards").className = "top-pill-btn" + (tab === "cards" ? " active-tab" : ""); el("tab-wallet-perks").className = "top-pill-btn" + (tab === "perks" ? " active-tab" : ""); renderWalletBody(); }
function addNewUserCard() {
  var n = el("new-card-name").value.replace(/^\s+|\s+$/g, ""), c = el("new-card-cats").value.replace(/^\s+|\s+$/g, ""), b = el("new-card-barcode").value.replace(/\D/g, "");
  if (!n) return;
  USER_CARDS.unshift({ id: "c" + new Date().getTime(), type: b ? "bonus" : "debit", name: n, cats: c || (b ? "Бонусная карта" : "Кэшбэк 1%"), barcode: b, active: true });
  el("wallet-add-drawer").style.display = "none"; saveLocal(); renderWalletBody();
}
function renderWalletBody() {
  var dr = el("wallet-add-drawer");
  if (dr && !dr.innerHTML) { dr.innerHTML = '<input id="new-card-name" type="text" placeholder="Название (Сбер, Пятёрочка)"><input id="new-card-cats" type="text" placeholder="Кэшбэк (Аптеки 5%, АЗС 7%)"><input id="new-card-barcode" type="text" placeholder="Номер штрихкода"><button type="button" class="lux-gold-btn" onclick="addNewUserCard()">Добавить карту</button>'; }
  var box = el("wallet-body"); if (!box) return;
  var html = "";
  if (WALLET_TAB === "perks") {
    for (var p = 0; p < ACTIVE_PERKS.length; p++) {
      var pk = ACTIVE_PERKS[p], copyBtn = pk.code ? ('<button type="button" class="lens-pill" style="margin-bottom:4px;" onclick="copyPromoCode(\'' + pk.code + '\')">📋 ' + pk.code + '</button>') : '';
      html += '<div class="arch-row"><div><strong class="gold-txt">🎁 ' + pk.title + '</strong><br>' + pk.desc + '</div><div style="display:flex;flex-direction:column;">' + copyBtn + '<a href="' + pk.url + '" target="_blank" class="lux-gold-btn">Забрать</a></div></div>';
    }
  } else {
    for (var i = 0; i < USER_CARDS.length; i++) {
      var c = USER_CARDS[i], bc = c.barcode ? ('<div style="margin-top:4px;font-family:monospace;letter-spacing:2px;background:#fff;color:#000;padding:2px 6px;border-radius:4px;display:inline-block;">||| ' + c.barcode + ' |||</div>') : '';
      html += '<div class="arch-row"><div><strong class="gold-txt">' + c.name + '</strong><br>' + c.cats + bc + '</div><button type="button" class="lux-gold-btn" onclick="USER_CARDS[' + i + '].active=!USER_CARDS[' + i + '].active;saveLocal();renderWalletBody();">' + (c.active ? "Вкл" : "Выкл") + '</button></div>';
    }
  }
  box.innerHTML = html;
}
function renderRatings() { var box = el("rating-list-box"); if (!box) return; var h = ""; for (var i = 0; i < TOP_SHOPS.length; i++) { h += '<div class="arch-row"><span><b>' + (i + 1) + '. ' + TOP_SHOPS[i].name + '</b></span><span class="gold-txt"><b>' + TOP_SHOPS[i].score + '</b></span></div>'; } box.innerHTML = h; }
function compressImageFile(file, cb) {
  var reader = new FileReader();
  reader.onload = function(ev) {
    var img = new Image();
    img.onload = function() {
      var cvs = document.createElement("canvas"), maxW = 800, scale = img.width > maxW ? (maxW / img.width) : 1;
      cvs.width = Math.round(img.width * scale); cvs.height = Math.round(img.height * scale);
      cvs.getContext("2d").drawImage(img, 0, 0, cvs.width, cvs.height);
      cb(cvs.toDataURL("image/jpeg", 0.75));
    };
    img.src = ev.target.result;
  };
  reader.readAsDataURL(file);
}

function setSplashState(pct, label) {
  var fill = el("splash-progress-fill"), txt = el("splash-status"), btn = el("btn-enter-arena");
  if (fill) { fill.style.width = pct + "%"; }
  if (txt && label) { txt.innerText = label; }
  if (pct >= 100 && btn) { btn.disabled = false; if (txt) { txt.innerText = "Арена готова к работе"; } }
}

document.addEventListener("DOMContentLoaded", function() {
  loadLocal();
  updateArchCounters();
  enableDragAndWheel(".topic-strip");

  bindClick("btn-enter-arena", function() {
    var splash = el("splash-screen");
    if (splash) { splash.className = "splash-overlay splash-hidden"; setTimeout(function() { splash.style.display = "none"; }, 450); }
  });

  if (el("home-query")) { el("home-query").onkeydown = function(e) { if (e.keyCode === 13 && !e.shiftKey) { e.preventDefault(); executeOrder(); } }; }
  bindClick("btn-voice", function() {
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { alert("Голосовой ввод не поддерживается браузером."); return; }
    var rec = new SR(); rec.lang = "ru-RU";
    rec.onresult = function(ev) { if (ev.results[0][0].transcript) { el("home-query").value = ev.results[0][0].transcript; executeOrder(); } };
    rec.start();
  });

  bindClick("act-geo", function() { el("plus-popup").style.display = "none"; el("modal-city").style.display = "flex"; });
  bindClick("act-sos", function() { el("plus-popup").style.display = "none"; window.location.href = "tel:103"; });
  if (el("file-receipt")) { el("file-receipt").onchange = function(e) { if (e.target.files[0]) { compressImageFile(e.target.files[0], function(b64) { executeOrder("Распознай чек и проверь позиции", "ЧЕКИ", b64); }); } }; }
  if (el("file-camera")) { el("file-camera").onchange = function(e) { if (e.target.files[0]) { compressImageFile(e.target.files[0], function(b64) { executeOrder("Разбери фото ценника, договора или блюда", CURRENT_MODE, b64); }); } }; }
  if (el("file-gallery")) { el("file-gallery").onchange = function(e) { if (e.target.files[0]) { compressImageFile(e.target.files[0], function(b64) { executeOrder("Найди товар со скриншота в открытых магазинах", "ПОКУПКИ", b64); }); } }; }

  bindClick("btn-profile", function() {
    el("prof-phone").value = USER_PREFS.phone || ""; el("prof-name").value = USER_PREFS.name || "";
    el("prof-home").value = USER_PREFS.home || ""; el("prof-work").value = USER_PREFS.work || "";
    el("prof-sizes").value = USER_PREFS.sizes || ""; el("prof-family").value = USER_PREFS.family || "";
    el("help-profile").style.display = "none"; el("modal-profile").style.display = "flex";
  });
  bindClick("btn-save-profile", function() {
    USER_PREFS.phone = el("prof-phone").value; USER_PREFS.name = el("prof-name").value;
    USER_PREFS.home = el("prof-home").value; USER_PREFS.work = el("prof-work").value;
    USER_PREFS.sizes = el("prof-sizes").value; USER_PREFS.family = el("prof-family").value;
    saveLocal(); el("modal-profile").style.display = "none";
  });

  bindClick("btn-to-rating", function() { renderRatings(); showScreen("screen-rating"); });
  bindClick("btn-back-arena-rating", function() { goHomeAny(); });
  bindClick("btn-wallet", function() { el("wallet-add-drawer").style.display = "none"; switchWalletTab("cards"); el("modal-wallet").style.display = "flex"; });
  bindClick("btn-close-wallet", function() { el("modal-wallet").style.display = "none"; });
  bindClick("btn-archive", function() {
    var html = ARCHIVED_ORDERS.length ? "" : '<div class="empty-task-hint">Архив пуст.</div>';
    for (var i = 0; i < ARCHIVED_ORDERS.length; i++) { html += '<div class="arch-row"><div><strong class="gold-txt">' + ARCHIVED_ORDERS[i].time + ' · ' + ARCHIVED_ORDERS[i].mode + '</strong><br>' + ARCHIVED_ORDERS[i].rawQ + '</div><button type="button" class="lens-pill" onclick="el(\'modal-archive\').style.display=\'none\';renderSingleOrder(ARCHIVED_ORDERS[' + i + ']);">Открыть</button></div>'; }
    el("archive-list").innerHTML = html; el("modal-archive").style.display = "flex";
  });
  bindClick("btn-close-archive", function() { el("modal-archive").style.display = "none"; });
  bindClick("btn-clear-archive", function() { ARCHIVED_ORDERS = []; updateArchCounters(); saveLocal(); el("archive-list").innerHTML = '<div class="empty-task-hint">Очищено.</div>'; });
  bindClick("btn-close-zoom", function() { el("modal-zoom").style.display = "none"; });
  bindClick("btn-zoom-prev", function() { if (ZOOM_ITEMS.length) { ZOOM_INDEX = (ZOOM_INDEX - 1 + ZOOM_ITEMS.length) % ZOOM_ITEMS.length; openZoom(ZOOM_INDEX); } });
  bindClick("btn-zoom-next", function() { if (ZOOM_ITEMS.length) { ZOOM_INDEX = (ZOOM_INDEX + 1) % ZOOM_ITEMS.length; openZoom(ZOOM_INDEX); } });
  bindClick("btn-city", function() { el("modal-city").style.display = "flex"; });
  bindClick("btn-save-city", function() { var c = el("input-city").value.replace(/^\s+|\s+$/g, ""); if (c) { el("city-label").innerText = c; saveLocal(); } el("modal-city").style.display = "none"; });
  var cBtns = document.querySelectorAll(".btn-close-any"); for (var j = 0; j < cBtns.length; j++) { cBtns[j].onclick = function() { el("modal-city").style.display = "none"; el("modal-profile").style.display = "none"; }; }

  var p = 0, t = setInterval(function() {
    p += 25;
    if (p === 25) { setSplashState(25, "Подключаем сейф карт..."); }
    else if (p === 50) { setSplashState(50, "Сверяем открытые площадки..."); }
    else if (p === 75) { setSplashState(75, "Будим Охотника и Критика..."); }
    else if (p >= 100) { setSplashState(100); clearInterval(t); }
  }, 200);
});
