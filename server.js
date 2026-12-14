var http = require('http');
var fs = require('fs');
var path = require('path');

var PORT = 3000;
var ROOT = __dirname;

var MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.jpeg': 'image/jpeg',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.ico': 'image/x-icon'
};

function buildProducts(query) {
  var q = encodeURIComponent(query || 'товар');
  var base = 2490 + ((query.length * 370) % 4500);
  return [
    {
      shop: 'Яндекс Маркет',
      title: query + ' — выгодный вариант (проверено Hunter)',
      price: base + ' ₽',
      verdict: 'hunter',
      note: 'Быстрая доставка и честная цена без накрутки перед распродажей.',
      img: 'hunter_default.jpeg',
      url: 'https://yandex.ru' + q
    },
    {
      shop: 'Ozon',
      title: query + ' — популярная модель с высоким рейтингом',
      price: (base + 290) + ' ₽',
      verdict: 'hunter',
      note: 'Хорошие отзывы покупателей, есть оплата с Ozon Картой.',
      img: 'hunter_shock.jpeg',
      url: 'https://ozon.ru' + q
    },
    {
      shop: 'Wildberries',
      title: query + ' — предложение со скидкой кошелька',
      price: (base + 150) + ' ₽',
      verdict: 'critic',
      note: 'Critic предупреждает: проверь платёж кошельком и условия возврата!',
      img: 'critic_default.jpeg',
      url: 'https://wildberries.ru' + q
    },
    {
      shop: 'Мегамаркет',
      title: query + ' — с повышенным кэшбэком СберСпасибо',
      price: (base + 540) + ' ₽',
      verdict: 'hunter',
      note: 'Выгодно, если списывать или копить бонусы Спасибо.',
      img: 'hunter_confused.jpeg',
      url: 'https://megamarket.ru' + q
    },
    {
      shop: 'М.Видео / DNS',
      title: query + ' — официальная гарантия магазина',
      price: (base + 890) + ' ₽',
      verdict: 'critic',
      note: 'Critic: цена выше средней по рынку, бери только если нужна гарантия у дома.',
      img: 'critic_shock.jpeg',
      url: 'https://mvideo.ru' + q
    }
  ];
}

var server = http.createServer(function(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    res.end();
    return;
  }

  if (req.method === 'POST' && req.url === '/api/search') {
    var body = '';
    req.on('data', function(chunk) { body += chunk; });
    req.on('end', function() {
      var parsed = {};
      try { parsed = JSON.parse(body || '{}'); } catch (e) {}
      var q = (parsed.query || 'товар').trim();
      var payload = {
        hunterText: '⚡ Hunter: Нашёл 5 актуальных предложений по запросу «' + q + '»! Лучшая стартовая цена на Яндекс Маркете.',
        criticText: '🛡️ Critic: Я перепроверил карточки — на Wildberries и в рознице внимательно смотри на карту магазина и условия возврата!',
        products: buildProducts(q)
      };
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify(payload));
    });
    return;
  }

  var cleanUrl = req.url.split('?')[0];
  if (cleanUrl === '/') cleanUrl = '/index.html';
  var filePath = path.join(ROOT, cleanUrl);

  fs.readFile(filePath, function(err, data) {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Файл не найден: ' + cleanUrl);
      return;
    }
    var ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
    res.end(data);
  });
});

server.listen(PORT, function() {
  console.log('BattleShop AI server running on http://localhost:' + PORT);
});
