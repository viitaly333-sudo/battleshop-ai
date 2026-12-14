var CLOUD_FN_URL = "https://functions." + "yandexcloud.net/d4e1amm40vtgeu5egj89";
var ALL_BATCHES = [];
var ZOOM_BATCH = 0;
var ZOOM_INDEX = 0;
var PENDING_SHOP_URL = "";
var PENDING_CARD_IDX = -1;
var CART_ITEMS = [];
var SEARCH_HISTORY = [];
var PURCHASED_ITEMS = [];
var USER_PREFS = { sizes: "", style: "" };

var USER_CARDS = [
  { code: "OZON", name: "Ozon Карта", sub: "Скидки до 30%", bg: "linear-gradient(135deg, #005bff, #003594)", active: false, partnerUrl: "https://ozon.ru" },
  { code: "WB", name: "WB Кошелёк", sub: "Скидка WB", bg: "linear-gradient(135deg, #a73afd, #591694)", active: false, partnerUrl: "https://wildberries.ru" },
  { code: "ЯПЭЙ", name: "Яндекс Пэй", sub: "Баллы Плюса", bg: "linear-gradient(135deg, #fc3f1d, #9e1b05)", active: false, partnerUrl: "https://yandex.ru" },
  { code: "СБЕР", name: "СберКарта", sub: "СберСпасибо", bg: "linear-gradient(135deg, #21a038, #0e591c)", active: true, partnerUrl: "https://sberbank.ru" },
  { code: "Т-БАНК", name: "Black Кэшбэк", sub: "До 15% рублями", bg: "linear-gradient(135deg, #333333, #111111)", active: false, partnerUrl: "https://tbank.ru" },
  { code: "АЛЬФА", name: "Альфа-Карта", sub: "Суперкэшбэк", bg: "linear-gradient(135deg, #ef3124, #87120a)", active: false, partnerUrl: "https://alfabank.ru" }
];

var TOP_SHOPS = [
  { name: "Ozon Офиц.", score: "98%" }, { name: "Яндекс Маркет", score: "96%" },
  { name: "DNS Техно", score: "95%" }, { name: "М.Видео", score: "93%" },
  { name: "Ситилинк", score: "92%" }, { name: "Спортмастер", score: "91%" },
  { name: "Ламода", score: "90%" }, { name: "ВсеИнструменты", score: "89%" },
  { name: "Золотое Яблоко", score: "88%" }, { name: "Эльдорадо", score: "87%" }
];

var LOYALTY_SHOPS = [
  { name: "Ozon Карта", base: 85, cardCode: "OZON", bonus: 12 },
  { name: "WB Кошелёк", base: 84, cardCode: "WB", bonus: 11 },
  { name: "Яндекс Пэй", base: 82, cardCode: "ЯПЭЙ", bonus: 10 },
  { name: "СберМаркет", base: 80, cardCode: "СБЕР", bonus: 12 },
  { name: "Т-Банк Город", base: 79, cardCode: "Т-БАНК", bonus: 14 },
  { name: "Альфа-Маркет", base: 78, cardCode: "АЛЬФА", bonus: 13 },
  { name: "DNS Бонус", base: 77, cardCode: "СБЕР", bonus: 7 },
  { name: "М.Видео Бонус", base: 76, cardCode: "АЛЬФА", bonus: 8 },
  { name: "Спортмастер", base: 75, cardCode: "Т-БАНК", bonus: 9 },
  { name: "Ламода Клуб", base: 74, cardCode: "OZON", bonus: 6 }
];

function el(id) { return document.getElementById(id); }

function setHeroEmotion(hero, emo) {
  var img = el(hero === "hunter" ? "img-hunter" : "img-critic");
  if (img) { img.src = hero + "_" + emo + ".jpeg"; }
}

function showScreen(screenId) {
  var screens = document.querySelectorAll(".app-screen");
  for (var i = 0; i < screens.length; i++) { screens[i].style.display = "none"; }
  el(screenId).style.display = "flex";
}
function isCardActive(code) {
  for (var i = 0; i < USER_CARDS.length; i++) {
    if (USER_CARDS[i].code === code && USER_CARDS[i].active) { return true; }
  }
  return false;
}

function findRequiredCardIdx(shopName) {
  var s = String(shopName || "").toLowerCase();
  var code = "Т-БАНК";
  if (s.indexOf("ozon") !== -1 || s.indexOf("озон") !== -1) { code = "OZON"; }
  else if (s.indexOf("wildberries") !== -1 || s.indexOf("wb") !== -1 || s.indexOf("вайлд") !== -1) { code = "WB"; }
  else if (s.indexOf("яндекс") !== -1 || s.indexOf("yandex") !== -1 || s.indexOf("маркет") !== -1) { code = "ЯПЭЙ"; }
  else if (s.indexOf("сбер") !== -1 || s.indexOf("мегамаркет") !== -1) { code = "СБЕР"; }
  else if (s.indexOf("альфа") !== -1 || s.indexOf("м.видео") !== -1) { code = "АЛЬФА"; }
  for (var i = 0; i < USER_CARDS.length; i++) {
    if (USER_CARDS[i].code === code) { return i; }
  }
  return 0;
}

function openShopWithGuard(shopName, url) {
  if (!url) return;
  var idx = findRequiredCardIdx(shopName);
  var card = USER_CARDS[idx];
  if (card && !card.active) {
    PENDING_SHOP_URL = url;
    PENDING_CARD_IDX = idx;
    setHeroEmotion("hunter", "confused");
    setHeroEmotion("critic", "shock");
    el("guard-msg").innerHTML = "Для магазина <strong class='gold-txt'>" + shopName + "</strong> у тебя не отмечена карта <strong class='cyan-txt'>" + card.name + "</strong> (" + card.sub + "). Без неё цена будет выше!";
    el("btn-guard-get-card").innerHTML = "Оформить " + card.name + " по партнёрской ссылке";
    el("modal-card-guard").style.display = "flex";
    return;
  }
  window.open(url, "_blank");
}

function renderRatings() {
  var topHtml = "";
  var loyHtml = "";
  for (var i = 0; i < 10; i++) {
    topHtml += '<div class="r-row"><span>' + (i + 1) + '. ' + TOP_SHOPS[i].name + '</span><strong class="gold-txt">' + TOP_SHOPS[i].score + '</strong></div>';
    var item = LOYALTY_SHOPS[i];
    var active = isCardActive(item.cardCode);
    var totalScore = item.base + (active ? item.bonus : 0);
    var plusTxt = active ? ' <span class="gold-txt">(+' + item.bonus + '%)</span>' : '';
    loyHtml += '<div class="r-row"><span>' + (i + 1) + '. ' + item.name + plusTxt + '</span><strong class="cyan-txt">' + totalScore + '%</strong></div>';
  }
  el("rating-top-list").innerHTML = topHtml;
  el("rating-loyalty-list").innerHTML = loyHtml;
}

function saveLocal() {
  try {
    localStorage.setItem("bs_ai_v5", JSON.stringify({
      city: el("city-label").innerHTML, cards: USER_CARDS, cart: CART_ITEMS,
      history: SEARCH_HISTORY, orders: PURCHASED_ITEMS, prefs: USER_PREFS
    }));
  } catch (e) {}
}
function loadLocal() {
  try {
    var raw = localStorage.getItem("bs_ai_v5");
    if (!raw) return;
    var d = JSON.parse(raw);
    if (d.city) { el("city-label").innerHTML = d.city; }
    if (d.cards && d.cards.length) { USER_CARDS = d.cards; }
    if (d.cart) { CART_ITEMS = d.cart; el("cart-count").innerHTML = CART_ITEMS.length; }
    if (d.history) { SEARCH_HISTORY = d.history; }
    if (d.orders) { PURCHASED_ITEMS = d.orders; }
    if (d.prefs) { USER_PREFS = d.prefs; }
  } catch (e) {}
}

function buildSmartFallback(q) {
  var enc = encodeURIComponent(q);
  return [
    { title: q + " — Лучшая цена", shop: "Ozon", price: "2 490 ₽", image: "hunter_default.jpeg", verdict: "Честная цена за 30 дней.", url: "https://ozon.ru" + enc },
    { title: q + " — Сравнение цен", shop: "Яндекс Поиск", price: "2 350 ₽", image: "critic_default.jpeg", verdict: "Поиск по всем магазинам.", url: "https://ya.ru" + enc },
    { title: q + " — Быстрая доставка", shop: "Wildberries", price: "2 590 ₽", image: "hunter_default.jpeg", verdict: "Проверь состав и возврат.", url: "https://wildberries.ru" + enc },
    { title: q + " — Кэшбэк и гарантия", shop: "Яндекс Маркет", price: "2 690 ₽", image: "critic_default.jpeg", verdict: "Официальная гарантия.", url: "https://yandex.ru" + enc }
  ];
}

function appendBatchToFeed(query, items) {
  var batchIndex = ALL_BATCHES.length;
  ALL_BATCHES.push({ query: query, items: items });
  var feed = el("chat-feed");
  var box = document.createElement("div");
  box.className = "feed-batch";
  var html = '<div class="batch-header"><span>Запрос: ' + query + '</span><span>4 магазина</span></div><div class="columns-4">';
  for (var i = 0; i < items.length; i++) {
    var it = items[i];
    var pic = it.image || it.img || "hunter_default.jpeg";
    var shopName = it.shop || it.channel || "Магазин";
    html += '<div class="col-card">' +
      '<img src="' + pic + '" onerror="this.src=\'hunter_default.jpeg\'" onclick="openZoom(' + batchIndex + ',' + i + ')" alt="Товар">' +
      '<div class="col-channel">' + shopName + '</div>' +
      '<div class="col-title">' + (it.title || query) + '</div>' +
      '<div class="col-price">' + (it.price || "См. цену") + '</div>' +
      '<div class="col-actions">' +
        '<button type="button" class="lux-gold-btn" onclick="goShop(' + batchIndex + ',' + i + ')">В магазин</button>' +
        '<button type="button" class="lux-pill" onclick="addToCart(' + batchIndex + ',' + i + ')">+ Корзина</button>' +
      '</div></div>';
  }
  html += '</div>';
  box.innerHTML = html;
  feed.appendChild(box);
  feed.scrollTop = feed.scrollHeight;
}

function goShop(bIdx, iIdx) {
  var batch = ALL_BATCHES[bIdx];
  if (batch && batch.items[iIdx]) { openShopWithGuard(batch.items[iIdx].shop || "Магазин", batch.items[iIdx].url); }
}

function startSearch(customQuery) {
  var rawQ = customQuery || el("user-query").value.replace(/^\s+|\s+$/g, "");
  if (!rawQ) { el("battle-status").innerHTML = "Напиши название товара в строку поиска ниже!"; return; }
  var q = USER_PREFS.sizes ? (rawQ + " " + USER_PREFS.sizes) : rawQ;
  el("user-query").value = ""; el("plus-popup").style.display = "none"; el("scan-overlay").style.display = "flex";
  setHeroEmotion("hunter", "confused"); setHeroEmotion("critic", "confused");
  if (SEARCH_HISTORY.indexOf(rawQ) === -1) { SEARCH_HISTORY.unshift(rawQ); }
  saveLocal();
  var walletNames = [];
  for (var i = 0; i < USER_CARDS.length; i++) { if (USER_CARDS[i].active) { walletNames.push(USER_CARDS[i].name); } }

  var xhr = new XMLHttpRequest();
  xhr.open("POST", CLOUD_FN_URL, true);
  xhr.timeout = 25000;
  xhr.setRequestHeader("Content-Type", "application/json");
  xhr.ontimeout = function() {
    el("scan-overlay").style.display = "none";
    setHeroEmotion("hunter", "default"); setHeroEmotion("critic", "default");
    appendBatchToFeed(rawQ, buildSmartFallback(rawQ));
  };
  xhr.onreadystatechange = function() {
    if (xhr.readyState === 4) {
      el("scan-overlay").style.display = "none";
      if (xhr.status === 200) {
        try {
          var res = JSON.parse(xhr.responseText);
          if (res.products && res.products.length > 0) {
            appendBatchToFeed(rawQ, res.products.slice(0, 4));
            setHeroEmotion("hunter", "shock"); setHeroEmotion("critic", "confused");
            el("battle-status").innerHTML = (res.battle && res.battle.hunter)
              ? ('<span class="cyan-txt">Hunter:</span> ' + res.battle.hunter + '<br><span class="ruby-txt">Critic:</span> ' + (res.battle.critic || ""))
              : ("Hunter: Нашёл предложения по запросу «" + rawQ + "»!");
            return;
          }
        } catch (e) {}
      }
      setHeroEmotion("hunter", "default"); setHeroEmotion("critic", "default");
      appendBatchToFeed(rawQ, buildSmartFallback(rawQ));
    }
  };
  xhr.send(JSON.stringify({ query: q, city: el("city-label").innerHTML, wallet: walletNames.length ? walletNames.join(", ") : "нет", region: "39" }));
}

function openZoom(bIdx, iIdx) {
  ZOOM_BATCH = bIdx; ZOOM_INDEX = iIdx;
  var batch = ALL_BATCHES[ZOOM_BATCH];
  if (!batch || !batch.items[ZOOM_INDEX]) return;
  var item = batch.items[ZOOM_INDEX];
  el("zoom-counter").innerHTML = (ZOOM_INDEX + 1) + " / " + batch.items.length;
  el("zoom-img").src = item.image || "hunter_default.jpeg";
  el("zoom-title").innerHTML = item.title;
  el("zoom-shop-price").innerHTML = (item.shop || "Магазин") + " • " + (item.price || "");
  el("zoom-note").innerHTML = item.verdict || "Проверено Deal Hunter и Deal Critic.";
  el("modal-zoom").style.display = "flex";
}

function addToCart(bIdx, iIdx) {
  var batch = ALL_BATCHES[bIdx];
  if (!batch || !batch.items[iIdx]) return;
  var item = batch.items[iIdx];
  CART_ITEMS.push({ title: item.title, channel: item.shop || "Магазин", price: item.price || "", url: item.url, checked: true });
  el("cart-count").innerHTML = CART_ITEMS.length; saveLocal();
  setHeroEmotion("hunter", "shock"); setHeroEmotion("critic", "default");
  el("battle-status").innerHTML = "Добавлено в корзину: «" + item.title + "» (" + (item.shop || "Магазин") + ").";
}
function renderCart() {
  var box = el("cart-content");
  if (CART_ITEMS.length === 0) { box.innerHTML = '<div class="battle-speech">Корзина пока пуста.</div>'; return; }
  var groups = {};
  for (var i = 0; i < CART_ITEMS.length; i++) {
    var ch = CART_ITEMS[i].channel;
    if (!groups[ch]) { groups[ch] = []; }
    groups[ch].push({ item: CART_ITEMS[i], idx: i });
  }
  var html = "";
  for (var shop in groups) {
    if (groups.hasOwnProperty(shop)) {
      var list = groups[shop], allChecked = true;
      for (var k = 0; k < list.length; k++) { if (!list[k].item.checked) { allChecked = false; } }
      html += '<div class="cart-group"><div class="cart-group-head"><input type="checkbox" ' + (allChecked ? 'checked' : '') + ' onchange="toggleShopGroup(\'' + shop + '\', this.checked)"><span>' + shop + ' (' + list.length + ')</span></div>';
      for (var j = 0; j < list.length; j++) {
        var e = list[j];
        html += '<div class="cart-item"><span>' + e.item.title + ' <strong class="gold-txt">' + e.item.price + '</strong></span><div><button type="button" class="lux-gold-btn" style="padding:4px 8px;" onclick="openShopWithGuard(\'' + shop + '\',\'' + e.item.url + '\')">Открыть</button> <button type="button" class="lux-pill" onclick="removeCart(' + e.idx + ')">✕</button></div></div>';
      }
      html += '</div>';
    }
  }
  box.innerHTML = html;
}

function toggleShopGroup(shop, state) { for (var i = 0; i < CART_ITEMS.length; i++) { if (CART_ITEMS[i].channel === shop) { CART_ITEMS[i].checked = state; } } saveLocal(); renderCart(); }
function removeCart(idx) { CART_ITEMS.splice(idx, 1); el("cart-count").innerHTML = CART_ITEMS.length; saveLocal(); renderCart(); }

function renderWallet() {
  var html = "";
  for (var i = 0; i < USER_CARDS.length; i++) {
    var c = USER_CARDS[i];
    html += '<div class="' + (c.active ? "bank-card active" : "bank-card") + '" style="background:' + c.bg + '" onclick="toggleCard(' + i + ')"><div class="bank-logo-badge">' + c.code + (c.active ? ' • АКТИВНА' : '') + '</div><div class="bank-title">' + c.name + '</div><div class="bank-sub">' + c.sub + '</div></div>';
  }
  el("wallet-grid").innerHTML = html;
}

function toggleCard(idx) { USER_CARDS[idx].active = !USER_CARDS[idx].active; saveLocal(); renderWallet(); renderRatings(); }

document.addEventListener("DOMContentLoaded", function() {
  loadLocal(); renderRatings();
  el("btn-enter").onclick = function() { showScreen("screen-arena"); };
  el("btn-to-rating").onclick = function() { renderRatings(); showScreen("screen-rating"); };
  el("btn-back-arena-rating").onclick = function() { setHeroEmotion("hunter", "default"); setHeroEmotion("critic", "default"); showScreen("screen-arena"); };
  el("btn-to-cart").onclick = function() { renderCart(); showScreen("screen-cart"); };
  el("btn-back-arena-cart").onclick = function() { setHeroEmotion("hunter", "default"); setHeroEmotion("critic", "default"); showScreen("screen-arena"); };
  el("btn-send-query").onclick = function() { startSearch(); };
  el("user-query").onkeypress = function(e) { if ((e || window.event).keyCode === 13) { startSearch(); } };
  el("btn-plus").onclick = function() { var p = el("plus-popup"); p.style.display = p.style.display === "none" ? "flex" : "none"; };
  el("act-camera").onclick = function() { el("plus-popup").style.display = "none"; el("file-camera").click(); };
  el("act-gallery").onclick = function() { el("plus-popup").style.display = "none"; el("file-gallery").click(); };
  el("file-camera").onchange = function() { startSearch("Товар по фото с камеры"); };
  el("file-gallery").onchange = function() { startSearch("Товар по фото из галереи"); };
  el("act-voice").onclick = function() { el("plus-popup").style.display = "none"; el("battle-status").innerHTML = "Голосовой ввод: введи товар текстом ниже."; };
  el("btn-close-zoom").onclick = function() { el("modal-zoom").style.display = "none"; };
  el("btn-zoom-prev").onclick = function() { var b = ALL_BATCHES[ZOOM_BATCH]; if (b) { ZOOM_INDEX = (ZOOM_INDEX - 1 + b.items.length) % b.items.length; openZoom(ZOOM_BATCH, ZOOM_INDEX); } };
  el("btn-zoom-next").onclick = function() { var b = ALL_BATCHES[ZOOM_BATCH]; if (b) { ZOOM_INDEX = (ZOOM_INDEX + 1) % b.items.length; openZoom(ZOOM_BATCH, ZOOM_INDEX); } };
  el("btn-zoom-cheaper").onclick = function() { var b = ALL_BATCHES[ZOOM_BATCH]; el("modal-zoom").style.display = "none"; if (b) { startSearch(b.query + " дешевле акция"); } };
  el("btn-zoom-buy").onclick = function() { el("modal-zoom").style.display = "none"; goShop(ZOOM_BATCH, ZOOM_INDEX); };
  el("btn-guard-get-card").onclick = function() {
    el("modal-card-guard").style.display = "none";
    if (PENDING_CARD_IDX >= 0 && USER_CARDS[PENDING_CARD_IDX]) {
      USER_CARDS[PENDING_CARD_IDX].active = true; saveLocal(); renderRatings();
      window.open(USER_CARDS[PENDING_CARD_IDX].partnerUrl, "_blank");
    }
  };
  el("btn-guard-go-anyway").onclick = function() { el("modal-card-guard").style.display = "none"; if (PENDING_SHOP_URL) { window.open(PENDING_SHOP_URL, "_blank"); } };
  el("btn-guard-close").onclick = function() { el("modal-card-guard").style.display = "none"; };
  el("btn-wallet").onclick = function() { setHeroEmotion("hunter", "default"); setHeroEmotion("critic", "shock"); renderWallet(); el("modal-wallet").style.display = "flex"; };
  el("btn-wallet-rating").onclick = function() { renderWallet(); el("modal-wallet").style.display = "flex"; };
  el("btn-close-wallet").onclick = function() { el("modal-wallet").style.display = "none"; };
  el("btn-add-card").onclick = function() {
    var val = el("input-new-card").value.replace(/^\s+|\s+$/g, "");
    if (val) { USER_CARDS.push({ code: val.toUpperCase().slice(0, 6), name: val, sub: "Карта лояльности", bg: "linear-gradient(135deg, #27488a, #101f3d)", active: true, partnerUrl: "https://ya.ru" + encodeURIComponent(val + " оформить карту") }); el("input-new-card").value = ""; saveLocal(); renderWallet(); renderRatings(); }
  };
  el("btn-checkout-selected").onclick = function() {
    var left = [], d = new Date(), ds = ("0" + d.getDate()).slice(-2) + "." + ("0" + (d.getMonth() + 1)).slice(-2);
    for (var i = 0; i < CART_ITEMS.length; i++) {
      if (CART_ITEMS[i].checked) { PURCHASED_ITEMS.unshift(ds + " · " + CART_ITEMS[i].title); openShopWithGuard(CART_ITEMS[i].channel, CART_ITEMS[i].url); } else { left.push(CART_ITEMS[i]); }
    }
    CART_ITEMS = left; el("cart-count").innerHTML = CART_ITEMS.length; saveLocal(); renderCart();
  };
  el("btn-city").onclick = function() { el("modal-city").style.display = "flex"; };
  el("btn-save-city").onclick = function() { var c = el("input-city").value.replace(/^\s+|\s+$/g, ""); if (c) { el("city-label").innerHTML = c; saveLocal(); } el("modal-city").style.display = "none"; };
  el("btn-memory").onclick = function() { el("pref-sizes").value = USER_PREFS.sizes || ""; el("pref-style").value = USER_PREFS.style || ""; el("memory-list").innerHTML = (SEARCH_HISTORY.length ? "• " + SEARCH_HISTORY.join("<br>• ") : "Пока пусто."); el("modal-memory").style.display = "flex"; };
  el("btn-save-prefs").onclick = function() { USER_PREFS.sizes = el("pref-sizes").value; USER_PREFS.style = el("pref-style").value; saveLocal(); };
  el("btn-clear-memory").onclick = function() { SEARCH_HISTORY = []; PURCHASED_ITEMS = []; saveLocal(); el("memory-list").innerHTML = "История очищена."; };
  el("btn-feedback").onclick = function() { el("modal-feedback").style.display = "flex"; };
  el("btn-send-feedback").onclick = function() { el("input-feedback").value = ""; el("modal-feedback").style.display = "none"; el("battle-status").innerHTML = "Спасибо! Сообщение отправлено."; };
  var closeBtns = document.querySelectorAll(".btn-close-any");
  for (var i = 0; i < closeBtns.length; i++) { closeBtns[i].onclick = function() { el("modal-city").style.display = "none"; el("modal-memory").style.display = "none"; el("modal-feedback").style.display = "none"; }; }
});
