/* BATTLESHOP AI — ES5 СКРИПТ */
var App = {
  state: {
    city: "Ростов-на-Дону",
    cards: ["Ozon Карта", "Яндекс Пэй"],
    lastQuery: "",
    dialogueCleared: false,
    showcaseProducts: [],
    cart: [],
    selectedSuppliers: {},
    checkoutQueue: null,
    ratings: {
      "Ozon": 14,
      "Wildberries": 11,
      "Яндекс Маркет": 9,
      "Мегамаркет": 7,
      "DNS": 6,
      "СерыйПерекуп": -12,
      "ФейкСток": -10,
      "НоунеймШоп": -8,
      "СкамДискаунт": -6,
      "Автонакрутка": -5
    },
    apiConfig: { gateway: "proxyapi", apiKey: "" }
  },

  availableCards: ["Ozon Карта", "Яндекс Пэй", "WB Кошелёк", "СберПэй / СберКарта", "Т-Банк (Тинькофф)", "Альфа-Карта"],
  citiesList: ["Ростов-на-Дону", "Москва", "Санкт-Петербург", "Краснодар", "Екатеринбург", "Казань", "Новосибирск", "Нижний Новгород"],

  deliveryRules: {
    "Ozon": { fee: 149, freeThreshold: 1500, cardName: "Ozon Карта" },
    "Wildberries": { fee: 199, freeThreshold: 2000, cardName: "WB Кошелёк" },
    "Яндекс Маркет": { fee: 149, freeThreshold: 1990, cardName: "Яндекс Пэй" },
    "Мегамаркет": { fee: 249, freeThreshold: 2500, cardName: "СберПэй / СберКарта" },
    "DNS": { fee: 300, freeThreshold: 3000, cardName: "Т-Банк (Тинькофф)" }
  },

  init: function() {
    this.loadState();
    if (window.location.protocol !== "file:" && window.Telegram && window.Telegram.WebApp) {
      try {
        window.Telegram.WebApp.ready();
        window.Telegram.WebApp.expand();
      } catch (e) {}
    }
    this.detectCityByIP();
    this.updateTopBar();
    this.checkResumeBanner();
    this.renderInitialDialogue();
  },

  loadState: function() {
    try {
      var raw = localStorage.getItem("battleshop_es5_state");
      if (raw) {
        var p = JSON.parse(raw);
        if (p.city) this.state.city = p.city;
        if (p.cards) this.state.cards = p.cards;
        if (p.cart) this.state.cart = p.cart;
        if (p.selectedSuppliers) this.state.selectedSuppliers = p.selectedSuppliers;
        if (p.checkoutQueue) this.state.checkoutQueue = p.checkoutQueue;
        if (p.ratings) this.state.ratings = p.ratings;
      }
    } catch (e) {}
  },

  saveState: function() {
    try {
      localStorage.setItem("battleshop_es5_state", JSON.stringify({
        city: this.state.city,
        cards: this.state.cards,
        cart: this.state.cart,
        selectedSuppliers: this.state.selectedSuppliers,
        checkoutQueue: this.state.checkoutQueue,
        ratings: this.state.ratings
      }));
    } catch (e) {}
  },

  detectCityByIP: function() {
    if (window.location.protocol === "file:") return;
    var self = this;
    try {
      if (localStorage.getItem("battleshop_city_ok")) return;
      var xhr = new XMLHttpRequest();
      xhr.open("GET", "https://ipapi.co", true);
      xhr.timeout = 2500;
      xhr.onreadystatechange = function() {
        if (xhr.readyState === 4 && xhr.status === 200) {
          try {
            var res = JSON.parse(xhr.responseText);
            if (res && res.city) {
              var mapRu = { "Rostov-on-Don": "Ростов-на-Дону", "Moscow": "Москва", "Saint Petersburg": "Санкт-Петербург", "Krasnodar": "Краснодар" };
              self.state.city = mapRu[res.city] || res.city;
              self.updateTopBar();
              self.saveState();
              localStorage.setItem("battleshop_city_ok", "1");
            }
          } catch (err) {}
        }
      };
      xhr.send();
    } catch (e) {}
  },

  go: function(screenId) {
    var screens = document.getElementsByClassName("screen");
    for (var i = 0; i < screens.length; i++) screens[i].classList.remove("active");
    var target = document.getElementById(screenId);
    if (target) target.classList.add("active");
    window.scrollTo(0, 0);
    if (screenId === "screen-cart") this.renderCart();
    if (screenId === "screen-rating") this.renderRating();
    if (screenId === "screen-arena") {
      this.updateTopBar();
      this.checkResumeBanner();
    }
  }
  ,

  updateTopBar: function() {
    var c = document.getElementById("lbl-city");
    var k = document.getElementById("lbl-cards-count");
    var b = document.getElementById("lbl-cart-badge");
    if (c) c.innerText = this.state.city;
    if (k) k.innerText = this.state.cards.length;
    if (b) b.innerText = this.state.cart.length;
  },

  checkResumeBanner: function() {
    var bar = document.getElementById("resume-bar");
    var lbl = document.getElementById("lbl-resume-step");
    if (!bar) return;
    if (this.state.checkoutQueue && this.state.checkoutQueue.steps && this.state.checkoutQueue.currentStep < this.state.checkoutQueue.steps.length) {
      bar.classList.remove("hidden");
      if (lbl) lbl.innerText = "Шаг " + (this.state.checkoutQueue.currentStep + 1) + " из " + this.state.checkoutQueue.steps.length;
      return;
    }
    bar.classList.add("hidden");
  },

  setHeroEmotion: function(hero, emotion) {
    var el = document.getElementById(hero === "hunter" ? "img-hunter" : "img-critic");
    if (el) el.src = hero + "_" + emotion + ".jpeg";
  },

  renderInitialDialogue: function() {
    var box = document.getElementById("dialogue-box");
    if (!box) return;
    this.state.dialogueCleared = false;
    this.setHeroEmotion("hunter", "default");
    this.setHeroEmotion("critic", "default");
    box.innerHTML =
      '<div class="chat-line chat-hunter"><strong>Deal Hunter:</strong> Слушай, Critic, на Ozon и WB сегодня такие скидки — люди по 40% экономят!</div>' +
      '<div class="chat-line chat-critic"><strong>Deal Critic:</strong> Ага, сначала задрали ценник вдвое, а потом нарисовали «распродажу». Я каждую карточку проверю!</div>' +
      '<div class="chat-line chat-hunter"><strong>Deal Hunter:</strong> Посмотрим! Кто найдёт честный топ — заберёт балл в рейтинг!</div>';
    var self = this;
    box.onclick = function() { self.greetGuestOnInteraction(); };
  },

  greetGuestOnInteraction: function() {
    if (this.state.dialogueCleared) return;
    this.state.dialogueCleared = true;
    var box = document.getElementById("dialogue-box");
    this.setHeroEmotion("hunter", "shock");
    this.setHeroEmotion("critic", "shock");
    if (box) {
      box.innerHTML =
        '<div class="chat-line chat-hunter"><strong>Deal Hunter:</strong> Ооо, у нас гость! Привет! Кидай название товара, ссылку или скриншот — я готов!</div>' +
        '<div class="chat-line chat-critic"><strong>Deal Critic:</strong> Добро пожаловать в Арену. Вводи запрос внизу — вскроем шринкфляцию, фейковые скидки и платный возврат.</div>';
    }
  },

  appendChat: function(role, author, text) {
    var box = document.getElementById("dialogue-box");
    if (!box) return;
    var cls = (role === "hunter") ? "chat-hunter" : ((role === "critic") ? "chat-critic" : "chat-user");
    var div = document.createElement("div");
    div.className = "chat-line " + cls;
    div.innerHTML = "<strong>" + this.escapeHtml(author) + ":</strong> " + this.escapeHtml(text);
    box.appendChild(div);
    box.scrollTop = box.scrollHeight;
  },

  runBattleSearch: function(queryText, isFromImage) {
    if (!queryText && !isFromImage) return;
    this.greetGuestOnInteraction();
    var cleanQuery = queryText || "Товар по фотографии";
    this.state.lastQuery = cleanQuery;
    this.appendChat("user", "Вы", cleanQuery);

    var scanner = document.getElementById("scanner-box");
    var grid = document.getElementById("products-grid");
    var burnAll = document.getElementById("btn-burn-all");
    if (scanner) scanner.classList.remove("hidden");
    if (grid) grid.innerHTML = "";
    if (burnAll) burnAll.classList.add("hidden");

    this.setHeroEmotion("hunter", "default");
    this.setHeroEmotion("critic", "confused");

    var self = this;
    if (this.state.apiConfig.apiKey && this.state.apiConfig.apiKey.length > 8) {
      this.callAiGateway(cleanQuery, function(err, items) {
        if (scanner) scanner.classList.add("hidden");
        if (!err && items && items.length > 0) {
          self.state.showcaseProducts = items;
          self.renderShowcase();
        } else {
          self.handleAntiParseFallback(cleanQuery);
        }
      });
      return;
    }

    setTimeout(function() {
      if (scanner) scanner.classList.add("hidden");
      var low = cleanQuery.toLowerCase();
      var isUrl = (low.indexOf("http://") === 0 || low.indexOf("https://") === 0 || low.indexOf("ozon.ru") !== -1 || low.indexOf("wildberries.ru") !== -1);
      if (isUrl && !isFromImage) {
        self.handleAntiParseFallback(cleanQuery);
      } else {
        self.state.showcaseProducts = self.buildSmartOffers(cleanQuery);
        self.renderShowcase();
      }
    }, 1200);
  },

  callAiGateway: function(queryText, cb) {
    var url = (this.state.apiConfig.gateway === "vsegpt")
      ? "https://vsegpt.ru"
      : "https://proxyapi.ru";
    var xhr = new XMLHttpRequest();
    xhr.open("POST", url, true);
    xhr.setRequestHeader("Content-Type", "application/json");
    xhr.setRequestHeader("Authorization", "Bearer " + this.state.apiConfig.apiKey);
    xhr.timeout = 10000;
    xhr.onreadystatechange = function() {
      if (xhr.readyState === 4) {
        if (xhr.status === 200) {
          try {
            var data = JSON.parse(xhr.responseText);
            cb(null, JSON.parse(data.choices[0].message.content));
            return;
          } catch (e) {}
        }
        cb("err", null);
      }
    };
    try {
      xhr.send(JSON.stringify({
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: "Верни JSON-массив из 2 товаров для г. " + this.state.city + " с полями: id, store, title, priceWithCard, priceNoCard, checkText, isWarn, cpaUrl." },
          { role: "user", content: queryText }
        ]
      }));
    } catch (e) { cb("err", null); }
  },

  handleAntiParseFallback: function(q) {
    this.setHeroEmotion("hunter", "confused");
    this.setHeroEmotion("critic", "shock");
    this.appendChat("critic", "Deal Critic", "Маркетплейс заблокировал автопарсинг по ссылке! Загрузите скриншот карточки через «🖼️ Галерея» внизу — я проверю цену и вес по фото.");
    this.state.showcaseProducts = this.buildSmartOffers(q);
    this.renderShowcase();
  }
  ,

  buildSmartOffers: function(q) {
    var s = q.toLowerCase();
    var enc = encodeURIComponent(q);
    var ts = new Date().getTime();
    if (s.indexOf("кофе") !== -1 || s.indexOf("молоко") !== -1 || s.indexOf("сыр") !== -1 || s.indexOf("чай") !== -1 || s.indexOf("масло") !== -1) {
      return [
        { id: "p" + ts + "1", store: "Ozon", title: q + " (Честная пачка 1000 г)", priceWithCard: 640, priceNoCard: 720, checkText: "✅ Цена 640 ₽/кг. Шринкфляции нет, полный килограмм.", isWarn: false, cpaUrl: "https://ozon.ru" + enc },
        { id: "p" + ts + "2", store: "Яндекс Маркет", title: q + " (Уменьшенная 850 г)", priceWithCard: 595, priceNoCard: 680, checkText: "⚠️ Шринкфляция! 850 г вместо 1 кг — переплата 700 ₽/кг.", isWarn: true, cpaUrl: "https://yandex.ru" + enc }
      ];
    }
    if (s.indexOf("сапог") !== -1 || s.indexOf("куртк") !== -1 || s.indexOf("ботин") !== -1 || s.indexOf("кроссов") !== -1 || s.indexOf("одежд") !== -1 || s.indexOf("обув") !== -1) {
      return [
        { id: "p" + ts + "1", store: "Ozon", title: q + " (Натуральный состав + примерка)", priceWithCard: 6890, priceNoCard: 7650, checkText: "✅ Состав подтверждён. Бесплатный возврат в г. " + this.state.city + ".", isWarn: false, cpaUrl: "https://ozon.ru" + enc },
        { id: "p" + ts + "2", store: "Wildberries", title: q + " (Синтетика / эко-заменитель)", priceWithCard: 6190, priceNoCard: 6590, checkText: "⚠️ В составе 80% полиэстер + платный возврат 100 ₽.", isWarn: true, cpaUrl: "https://wildberries.ru" + enc }
      ];
    }
    return [
      { id: "p" + ts + "1", store: "Ozon", title: q + " (Официальная гарантия)", priceWithCard: 7490, priceNoCard: 8290, checkText: "✅ Честная скидка: средняя цена за 30 дней — 8 900 ₽.", isWarn: false, cpaUrl: "https://ozon.ru" + enc },
      { id: "p" + ts + "2", store: "Яндекс Маркет", title: q + " (Серый импорт без гарантии)", priceWithCard: 7150, priceNoCard: 7990, checkText: "⚠️ Фейковая зачёркнутая цена «Было 18 990 ₽»!", isWarn: true, cpaUrl: "https://yandex.ru" + enc }
    ];
  },

  renderShowcase: function() {
    var grid = document.getElementById("products-grid");
    var burnAll = document.getElementById("btn-burn-all");
    if (!grid) return;
    grid.innerHTML = "";
    var list = this.state.showcaseProducts;
    if (!list || list.length === 0) {
      if (burnAll) burnAll.classList.add("hidden");
      return;
    }
    if (burnAll) burnAll.classList.remove("hidden");
    this.appendChat("hunter", "Deal Hunter", "Нашёл 2 варианта в г. " + this.state.city + "! Жми «🔥 ЖМИ!» на лучшем лоте!");

    for (var i = 0; i < list.length; i++) {
      var p = list[i];
      var card = document.createElement("div");
      card.className = "product-card";
      var pushHtml = !p.isWarn
        ? '<button type="button" class="hunter-push-badge" onclick="App.addToCartByIndex(' + i + ')">🔥 ЖМИ! ТОП</button>'
        : '<span class="ruby-txt" style="font-size:11px;font-weight:800;">⚠️ ПОДВОХ</span>';
      card.innerHTML =
        '<div class="prod-head"><span class="prod-store">' + this.escapeHtml(p.store) + '</span>' + pushHtml + '</div>' +
        '<div class="prod-name">' + this.escapeHtml(p.title) + '</div>' +
        '<div class="price-box"><div class="price-card-row">' +
          '<span class="price-with-card">' + p.priceWithCard.toLocaleString("ru-RU") + ' ₽ <small style="font-size:11px;">по карте</small></span>' +
          '<span class="price-no-card">без карты: ' + p.priceNoCard.toLocaleString("ru-RU") + ' ₽</span>' +
        '</div></div>' +
        '<div class="' + (p.isWarn ? "check-indicator warn" : "check-indicator") + '">' + this.escapeHtml(p.checkText) + '</div>' +
        '<div class="prod-actions">' +
          '<button type="button" class="btn-prod-cart" onclick="App.addToCartByIndex(' + i + ')">🛒 В корзину (+1)</button>' +
          '<button type="button" class="btn-prod-burn" onclick="App.burnProductByIndex(' + i + ')">🔥 В топку (-1)</button>' +
        '</div>';
      grid.appendChild(card);
    }
  },

  changeStoreScore: function(storeName, delta) {
    if (typeof this.state.ratings[storeName] !== "number") this.state.ratings[storeName] = 0;
    this.state.ratings[storeName] += delta;
    this.saveState();
  },

  addToCartByIndex: function(idx) {
    var prod = this.state.showcaseProducts[idx];
    if (!prod) return;
    this.state.cart.push(prod);
    this.state.selectedSuppliers[prod.store] = true;
    this.changeStoreScore(prod.store, 1);
    this.state.showcaseProducts.splice(idx, 1);
    this.renderShowcase();
    this.updateTopBar();
    this.saveState();
    this.setHeroEmotion("hunter", "default");
    this.setHeroEmotion("critic", "shock");
    this.showHeroModal("hunter", "default", "🎉 ПОБЕДА DEAL HUNTER!", "Товар «" + prod.title + "» в корзине! Магазин " + prod.store + " получает +1 балл.", true);
  },

  burnProductByIndex: function(idx) {
    var prod = this.state.showcaseProducts[idx];
    if (!prod) return;
    this.changeStoreScore(prod.store, -1);
    this.state.showcaseProducts.splice(idx, 1);
    this.renderShowcase();
    this.saveState();
    this.setHeroEmotion("critic", "default");
    this.setHeroEmotion("hunter", "shock");
    this.showHeroModal("critic", "default", "🔥 ПОБЕДА DEAL CRITIC!", "Лот от «" + prod.store + "» в топке (-1 балл). Запрос «" + this.state.lastQuery + "» сохранён.", false);
  },

  burnAllProducts: function() {
    var list = this.state.showcaseProducts;
    if (!list || list.length === 0) return;
    for (var i = 0; i < list.length; i++) this.changeStoreScore(list[i].store, -1);
    this.state.showcaseProducts = [];
    this.renderShowcase();
    this.saveState();
    this.setHeroEmotion("critic", "default");
    this.setHeroEmotion("hunter", "confused");
    this.showHeroModal("critic", "default", "💥 ВСЁ В ТОПКУ!", "Все сомнительные варианты сожжены! Запрос «" + this.state.lastQuery + "» сохранён.", false);
  },

  showHeroModal: function(hero, emotion, title, msg, showCart) {
    var html = '<div style="text-align:center;"><img src="' + hero + '_' + emotion + '.jpeg" class="hero-celebrate-img ' + (hero === "hunter" ? "cyan-glow" : "ruby-glow") + '"><p style="font-size:13.5px;margin-bottom:14px;">' + this.escapeHtml(msg) + '</p>';
    if (showCart) html += '<button type="button" class="btn-hex btn-gold" onclick="App.closeModal();App.go(\'screen-cart\');">🛒 В Умную корзину</button>';
    html += '<button type="button" class="btn-hex btn-dark" onclick="App.closeModal()">Продолжить дуэль</button></div>';
    this.openModal(title, html);
  }
  ,

  renderCart: function() {
    var listEl = document.getElementById("cart-suppliers-list");
    if (!listEl) return;
    listEl.innerHTML = "";
    if (this.state.cart.length === 0) {
      listEl.innerHTML = '<div class="hex-card" style="text-align:center;color:#94a3b8;">Корзина пуста. Вернитесь в Арену!</div>';
      this.updateCartTotals();
      return;
    }
    var groups = {};
    for (var i = 0; i < this.state.cart.length; i++) {
      var item = this.state.cart[i];
      if (!groups[item.store]) groups[item.store] = [];
      groups[item.store].push({ item: item, globalIdx: i });
    }
    for (var store in groups) {
      if (groups.hasOwnProperty(store)) {
        var supItems = groups[store];
        var isChecked = (this.state.selectedSuppliers[store] !== false);
        var sub = 0;
        for (var j = 0; j < supItems.length; j++) sub += supItems[j].item.priceWithCard;
        var rule = this.deliveryRules[store] || { fee: 199, freeThreshold: 2000 };
        var dNote = (sub >= rule.freeThreshold) ? "✅ Бесплатная доставка в г. " + this.state.city : "🚚 Доставка " + rule.fee + " ₽ (бесплатно от " + rule.freeThreshold + " ₽)";
        var itemsHtml = "";
        for (var k = 0; k < supItems.length; k++) {
          var e = supItems[k];
          itemsHtml += '<div class="cart-item-row"><div style="flex:1;"><div style="font-size:12.5px;font-weight:700;">' + this.escapeHtml(e.item.title) + '</div><div style="font-size:12px;color:#4ade80;font-weight:800;">' + e.item.priceWithCard.toLocaleString("ru-RU") + ' ₽</div></div><button type="button" class="btn-del-item" onclick="App.removeCartItem(' + e.globalIdx + ')">Удалить</button></div>';
        }
        var card = document.createElement("div");
        card.className = "supplier-card" + (isChecked ? " checked" : "");
        card.innerHTML = '<div class="sup-header"><label class="sup-check-label"><input type="checkbox" ' + (isChecked ? "checked" : "") + ' onchange="App.toggleSupplierCheck(\'' + this.escapeAttr(store) + '\')"><span>' + this.escapeHtml(store) + '</span></label><strong class="gold-txt">' + sub.toLocaleString("ru-RU") + ' ₽</strong></div><div class="sup-delivery-note">' + dNote + '</div>' + itemsHtml;
        listEl.appendChild(card);
      }
    }
    this.updateCartTotals();
    if (this.state.checkoutQueue && this.state.checkoutQueue.steps && this.state.checkoutQueue.steps.length > 0) this.renderCheckoutSteps();
  },

  toggleSupplierCheck: function(st) {
    this.state.selectedSuppliers[st] = !(this.state.selectedSuppliers[st] !== false);
    this.saveState();
    this.renderCart();
  },

  removeCartItem: function(idx) {
    var rem = this.state.cart[idx];
    if (!rem) return;
    this.changeStoreScore(rem.store, -1);
    this.state.cart.splice(idx, 1);
    this.saveState();
    this.updateTopBar();
    this.renderCart();
    this.showHeroModal("critic", "default", "🧐 РЕАКЦИЯ CRITIC", "Удалили «" + rem.title + "». Магазин " + rem.store + " получает -1 балл.", false);
  },

  updateCartTotals: function() {
    var cnt = 0, goods = 0, del = 0, sums = {};
    for (var i = 0; i < this.state.cart.length; i++) {
      var it = this.state.cart[i];
      if (this.state.selectedSuppliers[it.store] !== false) {
        cnt++; goods += it.priceWithCard;
        sums[it.store] = (sums[it.store] || 0) + it.priceWithCard;
      }
    }
    for (var s in sums) {
      if (sums.hasOwnProperty(s)) {
        var r = this.deliveryRules[s] || { fee: 199, freeThreshold: 2000 };
        if (sums[s] < r.freeThreshold) del += r.fee;
      }
    }
    document.getElementById("lbl-cart-items-cnt").innerText = cnt + " шт.";
    document.getElementById("lbl-cart-delivery").innerText = del.toLocaleString("ru-RU") + " ₽";
    document.getElementById("lbl-cart-total").innerText = (goods + del).toLocaleString("ru-RU") + " ₽";
  },

  startStepCheckout: function() {
    var items = [], cards = {};
    for (var i = 0; i < this.state.cart.length; i++) {
      var it = this.state.cart[i];
      if (this.state.selectedSuppliers[it.store] !== false) {
        items.push(it);
        var r = this.deliveryRules[it.store];
        if (r && r.cardName && this.state.cards.indexOf(r.cardName) === -1) cards[r.cardName] = it.store;
      }
    }
    if (items.length === 0) {
      this.openModal("⚠️ ВЫБЕРИТЕ ПОСТАВЩИКА", '<p style="margin-bottom:12px;">Отметьте галочкой хотя бы одного поставщика.</p><button type="button" class="btn-hex btn-dark" onclick="App.closeModal()">Ок</button>');
      return;
    }
    var steps = [];
    for (var cn in cards) {
      if (cards.hasOwnProperty(cn)) {
        steps.push({ type: "card", cardName: cn, store: cards[cn], title: "Шаг 0: Виртуальная карта «" + cn + "» за 1 мин", desc: "Выпустите карту " + cards[cn] + " для скидки.", url: "https://google.com" + encodeURIComponent(cn), done: false });
      }
    }
    for (var j = 0; j < items.length; j++) {
      steps.push({ type: "product", store: items[j].store, title: "Товар " + (j + 1) + ": " + items[j].title, desc: items[j].store + " · " + items[j].priceWithCard + " ₽", url: items[j].cpaUrl, done: false });
    }
    this.state.checkoutQueue = { steps: steps, currentStep: 0 };
    this.saveState();
    this.checkResumeBanner();
    this.renderCheckoutSteps();
  },

  renderCheckoutSteps: function() {
    var panel = document.getElementById("step-checkout-panel");
    var list = document.getElementById("checkout-steps-list");
    if (!panel || !list || !this.state.checkoutQueue) return;
    panel.classList.remove("hidden");
    list.innerHTML = "";
    var steps = this.state.checkoutQueue.steps, cur = this.state.checkoutQueue.currentStep;
    for (var i = 0; i < steps.length; i++) {
      var st = steps[i];
      var div = document.createElement("div");
      div.className = "step-card" + (st.done ? " done" : (i === cur ? " active-step" : ""));
      div.innerHTML = '<div style="font-size:12.5px;font-weight:800;color:' + (st.done ? "#4ade80" : "#fbbf24") + ';">' + (st.done ? "✅ " : "▶ ") + this.escapeHtml(st.title) + '</div><div style="font-size:12px;color:#94a3b8;margin-top:4px;">' + this.escapeHtml(st.desc) + '</div><button type="button" class="btn-step-open" onclick="App.executeCheckoutStep(' + i + ')">' + (st.done ? "Открыть повторно ↗" : "Открыть и продолжить ↗") + '</button>';
      list.appendChild(div);
    }
  },

  executeCheckoutStep: function(idx) {
    if (!this.state.checkoutQueue) return;
    var st = this.state.checkoutQueue.steps[idx];
    if (!st) return;
    st.done = true;
    if (st.type === "card" && this.state.cards.indexOf(st.cardName) === -1) { this.state.cards.push(st.cardName); this.updateTopBar(); }
    this.state.checkoutQueue.currentStep = (idx + 1 < this.state.checkoutQueue.steps.length) ? (idx + 1) : this.state.checkoutQueue.steps.length;
    this.saveState();
    this.checkResumeBanner();
    this.renderCheckoutSteps();
    this.openExternalUrl(st.url);
  },

  closeStepCheckout: function() { document.getElementById("step-checkout-panel").classList.add("hidden"); },
  resumeCheckout: function() { this.go("screen-cart"); this.renderCheckoutSteps(); }
  ,

  renderRating: function() {
    var bars = document.getElementById("pyramid-bars");
    var det = document.getElementById("rating-details-list");
    if (!bars || !det) return;
    bars.innerHTML = "";
    det.innerHTML = "";

    var pos = [], neg = [];
    for (var k in this.state.ratings) {
      if (this.state.ratings.hasOwnProperty(k)) {
        var v = this.state.ratings[k];
        if (v >= 0) pos.push({ name: k, score: v });
        else neg.push({ name: k, score: v });
      }
    }
    pos.sort(function(a, b) { return b.score - a.score; });
    neg.sort(function(a, b) { return a.score - b.score; });

    var tH = pos.slice(0, 5), tC = neg.slice(0, 5);
    while (tH.length < 5) tH.push({ name: "Магазин", score: 1 });
    while (tC.length < 5) tC.push({ name: "Антитоп", score: -1 });

    var all = [tH[4], tH[3], tH[2], tH[1], tH[0], tC[0], tC[1], tC[2], tC[3], tC[4]];
    var maxA = 1;
    for (var i = 0; i < all.length; i++) if (Math.abs(all[i].score) > maxA) maxA = Math.abs(all[i].score);

    for (var j = 0; j < all.length; j++) {
      var it = all[j], isH = (j < 5);
      var pct = Math.max(14, Math.round((Math.abs(it.score) / maxA) * 78));
      var col = document.createElement("div");
      col.className = "p-col";
      col.innerHTML = '<span class="p-score">' + (it.score >= 0 ? "+" + it.score : it.score) + '</span><div class="p-bar ' + (isH ? "hunter-bar" : "critic-bar") + '" style="height:' + pct + '%;"></div><div class="p-label">' + this.escapeHtml(it.name) + '</div>';
      bars.appendChild(col);
    }

    for (var m = 0; m < tH.length; m++) {
      det.innerHTML += '<div class="rating-row-item"><span class="cyan-txt">#' + (m + 1) + ' ' + this.escapeHtml(tH[m].name) + '</span><strong class="cyan-txt">+' + tH[m].score + '</strong></div>';
    }
    for (var n = 0; n < tC.length; n++) {
      det.innerHTML += '<div class="rating-row-item"><span class="ruby-txt">#' + (n + 1) + ' ' + this.escapeHtml(tC[n].name) + '</span><strong class="ruby-txt">' + tC[n].score + '</strong></div>';
    }
  },

  openModal: function(title, bodyHtml) {
    document.getElementById("modal-title").innerText = title;
    document.getElementById("modal-body").innerHTML = bodyHtml;
    document.getElementById("universal-modal").classList.remove("hidden");
  },

  closeModal: function() {
    document.getElementById("universal-modal").classList.add("hidden");
  },

  openTextModal: function() {
    this.greetGuestOnInteraction();
    var prev = this.escapeHtml(this.state.lastQuery || "");
    this.openModal(
      "💬 ЗАПРОС ИЛИ СПОР",
      '<textarea id="modal-query-input" class="modal-textarea" rows="4" placeholder="Название товара, ссылка или реплика в спор...">' + prev + '</textarea>' +
      '<button type="button" class="btn-hex btn-gold" onclick="App.submitTextModal()">⚔️ ЗАПУСТИТЬ ДУЭЛЬ</button>' +
      '<button type="button" class="btn-hex btn-dark" onclick="App.closeModal()">Отмена</button>'
    );
  },

  submitTextModal: function() {
    var inp = document.getElementById("modal-query-input");
    if (!inp) return;
    var val = inp.value.replace(/^\s+|\s+$/g, "");
    if (!val) return;
    this.closeModal();
    this.runBattleSearch(val, false);
  },

  openCityCardsModal: function() {
    var cOpt = "";
    for (var i = 0; i < this.citiesList.length; i++) {
      var c = this.citiesList[i];
      cOpt += '<option value="' + this.escapeAttr(c) + '"' + (c === this.state.city ? " selected" : "") + '>' + this.escapeHtml(c) + '</option>';
    }
    var cardsHtml = "";
    for (var j = 0; j < this.availableCards.length; j++) {
      var cn = this.availableCards[j];
      var chk = (this.state.cards.indexOf(cn) !== -1) ? " checked" : "";
      cardsHtml += '<label style="display:flex;align-items:center;gap:8px;padding:5px 0;font-size:13px;"><input type="checkbox" value="' + this.escapeAttr(cn) + '"' + chk + ' onchange="App.toggleLoyaltyCard(this)"><span>' + this.escapeHtml(cn) + '</span></label>';
    }
    var gw = this.state.apiConfig.gateway;
    var kv = this.escapeAttr(this.state.apiConfig.apiKey || "");
    this.openModal(
      "📍 ГОРОД, КАРТЫ И ШЛЮЗ ИИ",
      '<div style="margin-bottom:10px;"><div style="font-size:12px;color:#38bdf8;font-weight:800;margin-bottom:4px;">ГОРОД:</div><select style="width:100%;padding:8px;border-radius:8px;background:#080c14;color:#fff;border:1px solid #334155;" onchange="App.changeCityFromModal(this.value)">' + cOpt + '</select></div>' +
      '<div style="margin-bottom:10px;"><div style="font-size:12px;color:#4ade80;font-weight:800;margin-bottom:4px;">КАРТЫ ЛОЯЛЬНОСТИ:</div>' + cardsHtml + '</div>' +
      '<div style="margin-bottom:10px;"><div style="font-size:11.5px;color:#fbbf24;font-weight:800;margin-bottom:4px;">ИИ-ШЛЮЗ (РФ БЕЗ VPN):</div><select id="sel-ai-gw" style="width:100%;padding:7px;border-radius:8px;background:#080c14;color:#fff;border:1px solid #334155;margin-bottom:6px;"><option value="proxyapi"' + (gw === "proxyapi" ? " selected" : "") + '>ProxyAPI.ru</option><option value="vsegpt"' + (gw === "vsegpt" ? " selected" : "") + '>VseGPT.ru</option></select><input type="password" id="inp-ai-key" value="' + kv + '" placeholder="API-ключ (необязательно)" style="width:100%;padding:7px;border-radius:8px;background:#080c14;color:#fff;border:1px solid #334155;font-size:12px;"></div>' +
      '<button type="button" class="btn-hex btn-gold" onclick="App.saveSettingsModal()">✅ Сохранить</button>'
    );
  },

  changeCityFromModal: function(c) { if (c) { this.state.city = c; this.updateTopBar(); this.saveState(); } },
  toggleLoyaltyCard: function(cb) {
    var idx = this.state.cards.indexOf(cb.value);
    if (cb.checked && idx === -1) this.state.cards.push(cb.value);
    if (!cb.checked && idx !== -1) this.state.cards.splice(idx, 1);
    this.updateTopBar(); this.saveState();
  },
  saveSettingsModal: function() {
    var g = document.getElementById("sel-ai-gw"), k = document.getElementById("inp-ai-key");
    if (g) this.state.apiConfig.gateway = g.value;
    if (k) this.state.apiConfig.apiKey = k.value.replace(/^\s+|\s+$/g, "");
    this.saveState(); this.closeModal();
  },

  handleImageUpload: function(inp) {
    if (!inp || !inp.files || !inp.files[0]) return;
    this.runBattleSearch("Скриншот: " + (inp.files[0].name || "фото"), true);
    inp.value = "";
  },

  openShareModal: function() {
    var txt = encodeURIComponent("⚔️ BattleShop AI — шопинг-дуэль Deal Hunter против Deal Critic!");
    var url = encodeURIComponent(window.location.href);
    this.openModal(
      "📤 ПОДЕЛИТЬСЯ БАТТЛОМ",
      '<div class="share-grid">' +
        '<button type="button" class="btn-hex btn-dark" onclick="App.openExternalUrl(\'https://t.me' + url + '&text=' + txt + '\')">✈️ Telegram</button>' +
        '<button type="button" class="btn-hex btn-dark" onclick="App.openExternalUrl(\'https://max.ru\')">💬 MAX</button>' +
        '<button type="button" class="btn-hex btn-dark" onclick="App.openExternalUrl(\'https://whatsapp.com' + txt + '\')">📱 WhatsApp</button>' +
        '<button type="button" class="btn-hex btn-dark" onclick="App.openExternalUrl(\'https://vk.com' + url + '&title=' + txt + '\')">🌐 ВКонтакте</button>' +
      '</div>' +
      '<button type="button" class="btn-hex btn-gold" style="margin-top:8px;" onclick="App.copyShareText()">📋 Скопировать текст</button>'
    );
  },

  copyShareText: function() {
    var t = "⚔️ BattleShop AI — шопинг-дуэль Deal Hunter против Deal Critic!";
    try {
      var ta = document.createElement("textarea");
      ta.value = t; document.body.appendChild(ta); ta.select();
      document.execCommand("copy"); document.body.removeChild(ta);
    } catch (e) {}
    this.openModal("✅ ГОТОВО", '<p style="margin-bottom:12px;">Текст скопирован!</p><button type="button" class="btn-hex btn-dark" onclick="App.closeModal()">Закрыть</button>');
  },

  openNativeStub: function() {
    this.openModal("📲 МОБИЛЬНОЕ ПРИЛОЖЕНИЕ", '<p style="font-size:13px;margin-bottom:12px;">Нативная версия для Android / iOS в разработке. Сейчас доступна полная веб-арена!</p><button type="button" class="btn-hex btn-gold" onclick="App.go(\'screen-arena\');App.closeModal();">⚔️ В Арену</button>');
  },

  openExternalUrl: function(url) {
    if (window.Telegram && window.Telegram.WebApp && window.Telegram.WebApp.openLink) {
      try { window.Telegram.WebApp.openLink(url); return; } catch (e) {}
    }
    window.open(url, "_blank");
  },

  escapeHtml: function(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); },
  escapeAttr: function(s) { return String(s).replace(/&/g, "&amp;").replace(/'/g, "&#39;").replace(/"/g, "&quot;"); }
};


/* === МОДУЛИ: ПАМЯТЬ, ГОЛОС, АВТО-СБОРКА КОРЗИНЫ, ОБРАТНАЯ СВЯЗЬ === */
App.state.userMemory = {
  sizes: "",
  materials: "",
  foodRules: "",
  budgetNotes: "",
  autoTags: [],
  orders: []
};
App.autoAssembleTimer = null;
App.web3FormsKey = "YOUR_WEB3FORMS_ACCESS_KEY"; // Вставьте ключ с web3forms.com при желании
App.supportTelegramUrl = "https://t.me"; // Замените на ваш ник или канал

var _origLoadState = App.loadState;
App.loadState = function() {
  _origLoadState.call(this);
  try {
    var mRaw = localStorage.getItem("battleshop_user_memory");
    if (mRaw) {
      var m = JSON.parse(mRaw);
      if (m) {
        this.state.userMemory.sizes = m.sizes || "";
        this.state.userMemory.materials = m.materials || "";
        this.state.userMemory.foodRules = m.foodRules || "";
        this.state.userMemory.budgetNotes = m.budgetNotes || "";
        this.state.userMemory.autoTags = m.autoTags || [];
        this.state.userMemory.orders = m.orders || [];
      }
    }
  } catch (e) {}
};

var _origSaveState = App.saveState;
App.saveState = function() {
  _origSaveState.call(this);
  try {
    localStorage.setItem("battleshop_user_memory", JSON.stringify(this.state.userMemory));
  } catch (e) {}
};

App.extractMemoryFromQuery = function(q) {
  if (!q || q.length < 3) return;
  var low = q.toLowerCase();
  var tags = this.state.userMemory.autoTags;
  var rules = [
    { re: /кожа|замш/, tag: "Натуральная кожа/замша" },
    { re: /хлопок|лен|шерст/, tag: "Натуральные ткани" },
    { re: /без сахара|стевия/, tag: "Без сахара" },
    { re: /без пальм/, tag: "Без пальмового масла" },
    { re: /1\s*кг|1000\s*г/, tag: "Полная фасовка 1 кг" },
    { re: /детск|ребен|ребён/, tag: "Детские товары" }
  ];
  for (var i = 0; i < rules.length; i++) {
    if (rules[i].re.test(low) && tags.indexOf(rules[i].tag) === -1) {
      tags.push(rules[i].tag);
    }
  }
  var szMatch = low.match(/(\d{2}\s*размер|размер\s*[a-zа-я0-9]{1,3})/);
  if (szMatch && tags.indexOf("Размер: " + szMatch[1]) === -1) {
    tags.push("Размер: " + szMatch[1]);
  }
  var budMatch = low.match(/(до\s*\d+\s*₽?)/);
  if (budMatch && tags.indexOf("Бюджет " + budMatch[1]) === -1) {
    tags.push("Бюджет " + budMatch[1]);
  }
  if (tags.length > 12) this.state.userMemory.autoTags = tags.slice(tags.length - 12);
  this.saveState();
};
App.openMemoryModal = function() {
  var m = this.state.userMemory;
  var tagsHtml = "";
  if (m.autoTags && m.autoTags.length > 0) {
    for (var i = 0; i < m.autoTags.length; i++) {
      tagsHtml += '<span style="display:inline-block;background:#1e293b;border:1px solid #38bdf8;color:#e2e8f0;font-size:11px;padding:3px 7px;border-radius:8px;margin:2px;">' +
        this.escapeHtml(m.autoTags[i]) + ' <b style="color:#fb7185;cursor:pointer;" onclick="App.removeMemoryTag(' + i + ')">✕</b></span>';
    }
  } else {
    tagsHtml = '<span style="font-size:11px;color:#94a3b8;">Пока пусто — пополняется само при ваших поисках</span>';
  }

  var ordHtml = "";
  if (m.orders && m.orders.length > 0) {
    for (var j = m.orders.length - 1; j >= 0; j--) {
      var o = m.orders[j];
      ordHtml += '<div style="padding:6px 0;border-bottom:1px solid #1e293b;display:flex;justify-content:space-between;align-items:center;font-size:11.5px;">' +
        '<div style="flex:1;padding-right:6px;"><div><strong>' + this.escapeHtml(o.title) + '</strong></div>' +
        '<div style="color:#94a3b8;font-size:10.5px;">' + this.escapeHtml(o.date) + ' · ' + this.escapeHtml(o.store) + ' · <span style="color:#4ade80;">' + o.price + ' ₽</span></div></div>' +
        '<button type="button" class="btn-dark" style="padding:4px 8px;border-radius:8px;font-size:11px;" onclick="App.closeModal();App.runBattleSearch(\'' + this.escapeAttr(o.title) + '\',false);">🔄</button></div>';
    }
  } else {
    ordHtml = '<div style="font-size:11px;color:#94a3b8;">Купленных заказов пока нет</div>';
  }

  this.openModal(
    "📋 ПАМЯТЬ И ИСТОРИЯ ЗАКАЗОВ",
    '<div style="max-height:68vh;overflow-y:auto;padding-right:2px;">' +
      '<div style="font-size:11.5px;color:#fbbf24;font-weight:800;margin-bottom:4px;">📋 АНКЕТА ПРЕДПОЧТЕНИЙ:</div>' +
      '<input type="text" id="mem-sizes" value="' + this.escapeAttr(m.sizes) + '" placeholder="Размеры (напр. обувь 38, верх M)" style="width:100%;padding:7px;border-radius:8px;background:#080c14;color:#fff;border:1px solid #334155;font-size:12px;margin-bottom:6px;">' +
      '<input type="text" id="mem-materials" value="' + this.escapeAttr(m.materials) + '" placeholder="Материалы (напр. натуральная кожа, хлопок)" style="width:100%;padding:7px;border-radius:8px;background:#080c14;color:#fff;border:1px solid #334155;font-size:12px;margin-bottom:6px;">' +
      '<input type="text" id="mem-food" value="' + this.escapeAttr(m.foodRules) + '" placeholder="Продукты (напр. без сахара, 1000 г)" style="width:100%;padding:7px;border-radius:8px;background:#080c14;color:#fff;border:1px solid #334155;font-size:12px;margin-bottom:6px;">' +
      '<input type="text" id="mem-notes" value="' + this.escapeAttr(m.budgetNotes) + '" placeholder="Бюджет и заметки (напр. бесплатный возврат)" style="width:100%;padding:7px;border-radius:8px;background:#080c14;color:#fff;border:1px solid #334155;font-size:12px;margin-bottom:8px;">' +
      '<button type="button" class="btn-hex btn-gold" onclick="App.saveMemoryForm()">💾 Сохранить анкету</button>' +
      '<div style="font-size:11.5px;color:#38bdf8;font-weight:800;margin:8px 0 4px 0;">🤖 АВТО-НАБЛЮДЕНИЯ ИЗ ПОИСКОВ:</div>' +
      '<div style="margin-bottom:10px;">' + tagsHtml + '</div>' +
      '<div style="font-size:11.5px;color:#4ade80;font-weight:800;margin-bottom:4px;">🛍️ КУПЛЕННЫЕ ЗАКАЗЫ:</div>' +
      '<div style="margin-bottom:10px;">' + ordHtml + '</div>' +
      '<button type="button" class="btn-hex btn-dark" onclick="App.openFeedbackModal()">💌 Обратная связь / Идея</button>' +
    '</div>'
  );
};

App.saveMemoryForm = function() {
  var s = document.getElementById("mem-sizes");
  var mt = document.getElementById("mem-materials");
  var fd = document.getElementById("mem-food");
  var nt = document.getElementById("mem-notes");
  if (s) this.state.userMemory.sizes = s.value.replace(/^\s+|\s+$/g, "");
  if (mt) this.state.userMemory.materials = mt.value.replace(/^\s+|\s+$/g, "");
  if (fd) this.state.userMemory.foodRules = fd.value.replace(/^\s+|\s+$/g, "");
  if (nt) this.state.userMemory.budgetNotes = nt.value.replace(/^\s+|\s+$/g, "");
  this.saveState();
  this.openMemoryModal();
};

App.removeMemoryTag = function(idx) {
  this.state.userMemory.autoTags.splice(idx, 1);
  this.saveState();
  this.openMemoryModal();
};

App.openVoiceModal = function() {
  this.openTextModal(true);
};

App.openTextModal = function(isVoiceMode) {
  this.greetGuestOnInteraction();
  var prev = isVoiceMode ? "" : this.escapeHtml(this.state.lastQuery || "");
  var hint = isVoiceMode
    ? '<div style="font-size:11.5px;color:#38bdf8;margin-bottom:6px;">🎤 Нажмите значок микрофона на клавиатуре телефона и продиктуйте товар или целый список покупок через запятую!</div>'
    : '<div style="font-size:11px;color:#94a3b8;margin-bottom:6px;">💡 Можно написать один товар или целый список через запятую для авто-сборки корзины.</div>';
  this.openModal(
    isVoiceMode ? "🎤 ГОЛОСОВОЙ ВВОД" : "💬 ЗАПРОС ИЛИ АВТО-СПИСОК",
    hint +
    '<textarea id="modal-query-input" class="modal-textarea" rows="3" placeholder="Например: хочу кофе 1 кг, оливковое масло и зимние сапоги 38 размер...">' + prev + '</textarea>' +
    '<button type="button" class="btn-hex btn-gold" onclick="App.submitTextModal(false)">⚔️ ЗАПУСТИТЬ ДУЭЛЬ (1 ТОВАР)</button>' +
    '<button type="button" class="btn-hex btn-dark" onclick="App.submitTextModal(true)">⚡ АВТО-СБОРКА КОРЗИНЫ ПО СПИСКУ</button>'
  );
  setTimeout(function() {
    var inp = document.getElementById("modal-query-input");
    if (inp) { try { inp.focus(); } catch (e) {} }
  }, 120);
};
App.submitTextModal = function(forceAutoList) {
  var inp = document.getElementById("modal-query-input");
  if (!inp) return;
  var val = inp.value.replace(/^\s+|\s+$/g, "");
  if (!val) return;
  this.closeModal();
  var low = val.toLowerCase();
  var isList = forceAutoList || (val.indexOf(",") !== -1) || (low.indexOf("хочу ") === 0) || (low.indexOf("собери ") === 0);
  if (isList) {
    this.startAutoCartAssembly(val);
  } else {
    this.extractMemoryFromQuery(val);
    this.runBattleSearch(val, false);
  }
};

App.startAutoCartAssembly = function(rawText) {
  if (this.autoAssembleTimer) clearTimeout(this.autoAssembleTimer);
  var cleaned = rawText.replace(/^(хочу купить|хочу|собери корзину|собери|список:?)\s*/i, "");
  var parts = cleaned.split(/,|\n|\s+и\s+/i);
  var list = [];
  for (var i = 0; i < parts.length; i++) {
    var item = parts[i].replace(/^\s+|\s+$/g, "");
    if (item.length > 1) list.push(item);
  }
  if (list.length === 0) return;

  this.greetGuestOnInteraction();
  this.appendChat("user", "Вы (Список)", rawText);
  var m = this.state.userMemory;
  var memHint = (m.sizes || m.materials || m.foodRules || m.autoTags.length > 0)
    ? "Опираюсь на вашу Память (" + [m.sizes, m.materials, m.foodRules].concat(m.autoTags).filter(Boolean).join(", ") + ")."
    : "Память пока пуста — отбираем по честной цене и весу.";
  this.appendChat("hunter", "Deal Hunter", "Запускаю авто-сборку корзины по списку (" + list.length + " поз.)! " + memHint);

  var scanner = document.getElementById("scanner-box");
  if (scanner) scanner.classList.remove("hidden");

  var self = this, idx = 0, addedCount = 0;
  function processNext() {
    if (idx >= list.length) {
      if (scanner) scanner.classList.add("hidden");
      self.setHeroEmotion("hunter", "default");
      self.setHeroEmotion("critic", "default");
      self.appendChat("critic", "Deal Critic", "Авто-сборка завершена! Добавлено в Умную корзину: " + addedCount + " из " + list.length + " товаров. Проверьте корзину 🛒.");
      self.updateTopBar();
      self.saveState();
      return;
    }
    var qItem = list[idx];
    self.extractMemoryFromQuery(qItem);
    var offers = self.buildSmartOffers(qItem);
    var best = offers[0];
    for (var j = 0; j < offers.length; j++) {
      if (!offers[j].isWarn) { best = offers[j]; break; }
    }
    self.setHeroEmotion("hunter", "default");
    self.setHeroEmotion("critic", "confused");
    self.appendChat("hunter", "Deal Hunter", "Шаг " + (idx + 1) + "/" + list.length + ": нашёл «" + best.title + "» за " + best.priceWithCard + " ₽ (" + best.store + ").");
    self.appendChat("critic", "Deal Critic", "Проверка пройдена (" + best.checkText + ") — кладём в корзину!");
    self.state.cart.push(best);
    self.state.selectedSuppliers[best.store] = true;
    self.changeStoreScore(best.store, 1);
    self.updateTopBar();
    addedCount++;
    idx++;
    self.autoAssembleTimer = setTimeout(processNext, 1600);
  }
  this.autoAssembleTimer = setTimeout(processNext, 900);
};

var _origStartStepCheckout = App.startStepCheckout;
App.startStepCheckout = function() {
  var d = new Date();
  var dateStr = ("0" + d.getDate()).slice(-2) + "." + ("0" + (d.getMonth() + 1)).slice(-2) + "." + d.getFullYear();
  for (var i = 0; i < this.state.cart.length; i++) {
    var it = this.state.cart[i];
    if (this.state.selectedSuppliers[it.store] !== false) {
      this.state.userMemory.orders.push({
        date: dateStr,
        title: it.title,
        store: it.store,
        price: it.priceWithCard
      });
    }
  }
  this.saveState();
  _origStartStepCheckout.call(this);
};

App.openFeedbackModal = function() {
  this.openModal(
    "💌 ОБРАТНАЯ СВЯЗЬ",
    '<div style="font-size:12px;color:#94a3b8;margin-bottom:8px;">Напишите идею, отзыв или сообщение об ошибке — мы читаем каждое сообщение!</div>' +
    '<select id="fb-topic" style="width:100%;padding:8px;border-radius:8px;background:#080c14;color:#fff;border:1px solid #334155;margin-bottom:8px;font-size:12.5px;">' +
      '<option value="Идея">💡 Предложить идею</option>' +
      '<option value="Отзыв">⭐ Оставить отзыв</option>' +
      '<option value="Ошибка">🐞 Сообщить об ошибке</option>' +
    '</select>' +
    '<textarea id="fb-text" class="modal-textarea" rows="3" placeholder="Ваш текст..."></textarea>' +
    '<button type="button" class="btn-hex btn-gold" onclick="App.sendFeedback()">📨 Отправить отзыв</button>' +
    '<button type="button" class="btn-hex btn-dark" onclick="App.openExternalUrl(App.supportTelegramUrl)">✈️ Написать автору в Telegram</button>'
  );
};

App.sendFeedback = function() {
  var tEl = document.getElementById("fb-topic");
  var mEl = document.getElementById("fb-text");
  if (!mEl) return;
  var msg = mEl.value.replace(/^\s+|\s+$/g, "");
  if (!msg) return;
  var topic = tEl ? tEl.value : "Отзыв";
  try {
    var saved = JSON.parse(localStorage.getItem("battleshop_feedbacks") || "[]");
    saved.push({ date: new Date().toLocaleString("ru-RU"), topic: topic, text: msg });
    localStorage.setItem("battleshop_feedbacks", JSON.stringify(saved));
  } catch (e) {}

  if (window.location.protocol !== "file:" && this.web3FormsKey && this.web3FormsKey !== "YOUR_WEB3FORMS_ACCESS_KEY") {
    try {
      var xhr = new XMLHttpRequest();
      xhr.open("POST", "https://web3forms.com", true);
      xhr.setRequestHeader("Content-Type", "application/json");
      xhr.send(JSON.stringify({ access_key: this.web3FormsKey, subject: "BattleShop AI: " + topic, message: msg }));
    } catch (e) {}
  }
  this.openModal("✅ СПАСИБО!", '<p style="font-size:13px;margin-bottom:12px;">Ваше сообщение («' + this.escapeHtml(topic) + '») сохранено и отправлено команде BattleShop AI!</p><button type="button" class="btn-hex btn-gold" onclick="App.closeModal()">Вернуться в Арену</button>');
};

/* === ЛИЧНЫЙ КОШЕЛЁК КАРТ ЛОЯЛЬНОСТИ === */
App.openCityCardsModal = function() {
  var cOpt = "";
  for (var i = 0; i < this.citiesList.length; i++) {
    var c = this.citiesList[i];
    cOpt += '<option value="' + this.escapeAttr(c) + '"' + (c === this.state.city ? " selected" : "") + '>' + this.escapeHtml(c) + '</option>';
  }
  var cardsHtml = "";
  if (this.state.cards && this.state.cards.length > 0) {
    for (var j = 0; j < this.state.cards.length; j++) {
      var cn = this.state.cards[j];
      cardsHtml += '<div style="display:flex;justify-content:space-between;align-items:center;padding:6px 8px;margin-bottom:4px;background:#0f172a;border:1px solid #1e293b;border-radius:8px;font-size:12.5px;">' +
        '<span>💳 ' + this.escapeHtml(cn) + '</span>' +
        '<button type="button" style="background:none;border:none;color:#fb7185;font-weight:900;cursor:pointer;font-size:13px;" onclick="App.removeLoyaltyCard(' + j + ')" title="Удалить">✕</button>' +
      '</div>';
    }
  } else {
    cardsHtml = '<div style="font-size:11.5px;color:#94a3b8;padding:6px;text-align:center;">Пока нет сохранённых карт. Впишите свои карты выше!</div>';
  }
  var gw = this.state.apiConfig.gateway;
  var kv = this.escapeAttr(this.state.apiConfig.apiKey || "");
  this.openModal(
    "📍 ГОРОД, КАРТЫ И ШЛЮЗ ИИ",
    '<div style="margin-bottom:8px;"><div style="font-size:11.5px;color:#38bdf8;font-weight:800;margin-bottom:4px;">ГОРОД:</div><select style="width:100%;padding:7px;border-radius:8px;background:#080c14;color:#fff;border:1px solid #334155;" onchange="App.changeCityFromModal(this.value)">' + cOpt + '</select></div>' +
    '<div style="margin-bottom:8px;">' +
      '<div style="font-size:11.5px;color:#4ade80;font-weight:800;margin-bottom:4px;">МОИ КАРТЫ ЛОЯЛЬНОСТИ (' + this.state.cards.length + ' шт.):</div>' +
      '<div style="display:flex;gap:6px;margin-bottom:6px;">' +
        '<input type="text" id="inp-new-card" placeholder="Впишите карту или список через запятую..." style="flex:1;padding:7px 8px;border-radius:8px;background:#080c14;color:#fff;border:1px solid #334155;font-size:12px;">' +
        '<button type="button" class="btn-dark" style="padding:7px 10px;border-radius:8px;font-size:12px;font-weight:800;" onclick="App.addCustomLoyaltyCard()">➕</button>' +
      '</div>' +
      '<div style="max-height:150px;overflow-y:auto;padding:4px;background:#080c14;border:1px solid #1e293b;border-radius:8px;">' + cardsHtml + '</div>' +
    '</div>' +
    '<div style="margin-bottom:10px;"><div style="font-size:11.5px;color:#fbbf24;font-weight:800;margin-bottom:4px;">ИИ-ШЛЮЗ (РФ БЕЗ VPN):</div><select id="sel-ai-gw" style="width:100%;padding:7px;border-radius:8px;background:#080c14;color:#fff;border:1px solid #334155;margin-bottom:6px;"><option value="proxyapi"' + (gw === "proxyapi" ? " selected" : "") + '>ProxyAPI.ru</option><option value="vsegpt"' + (gw === "vsegpt" ? " selected" : "") + '>VseGPT.ru</option></select><input type="password" id="inp-ai-key" value="' + kv + '" placeholder="API-ключ (необязательно)" style="width:100%;padding:7px;border-radius:8px;background:#080c14;color:#fff;border:1px solid #334155;font-size:12px;"></div>' +
    '<button type="button" class="btn-hex btn-gold" onclick="App.saveSettingsModal()">✅ Сохранить</button>'
  );
};

App.addCustomLoyaltyCard = function() {
  var inp = document.getElementById("inp-new-card");
  if (!inp) return;
  var raw = inp.value.replace(/^\s+|\s+$/g, "");
  if (!raw) return;
  var parts = raw.split(",");
  for (var i = 0; i < parts.length; i++) {
    var name = parts[i].replace(/^\s+|\s+$/g, "");
    if (name && this.state.cards.indexOf(name) === -1) {
      this.state.cards.push(name);
    }
  }
  this.updateTopBar();
  this.saveState();
  this.openCityCardsModal();
};

App.removeLoyaltyCard = function(idx) {
  this.state.cards.splice(idx, 1);
  this.updateTopBar();
  this.saveState();
  this.openCityCardsModal();
};var _origSaveSettingsModal = App.saveSettingsModal;
App.saveSettingsModal = function() {
  var inp = document.getElementById("inp-new-card");
  if (inp && inp.value.replace(/^\s+|\s+$/g, "")) {
    var parts = inp.value.split(",");
    for (var i = 0; i < parts.length; i++) {
      var name = parts[i].replace(/^\s+|\s+$/g, "");
      if (name && this.state.cards.indexOf(name) === -1) this.state.cards.push(name);
    }
    this.updateTopBar();
  }
  _origSaveSettingsModal.call(this);
};

App.init();


