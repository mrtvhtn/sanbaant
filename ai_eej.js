var E_URL = 'https://kalmyk-eej.' + 'mrtvhtn.workers.dev';

var E_CHAT = [
  {
    role: 'eej',
    kal: '👵🏻 Сән хонвч, ачм! Мини нерн Ээҗ.',
    ru: 'Доброе утро, внучок (внученька)! Я твоя бабушка Ээҗ. Нажми на микрофон 🎙 или нажми на любую кнопку ниже — давай поговорим по-калмыцки перед дорогой!'
  }
];

var E_CHIPS = [
  'Мендвт, Ээҗ!',
  'Сән хонвт, Ээҗ!',
  'Чемодан белен (готов)?',
  'Ээҗ, похвали меня по-калмыцки!',
  'Как сказать «книга» и «носки»?'
];

function eSpeak(idx) {
  var m = E_CHAT[idx];
  if (!m || !window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  var u = new SpeechSynthesisUtterance((m.kal || '') + '. ' + (m.ru || ''));
  u.lang = 'ru-RU';
  u.rate = 0.9;
  u.pitch = 1.05;
  window.speechSynthesis.speak(u);
}

function eMic() {
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  var st = document.getElementById('e_st');
  if (!SR) {
    if (st) st.textContent = 'Открой в Chrome или Safari, чтобы говорить голосом';
    return;
  }
  var r = new SR();
  r.lang = 'ru-RU';
  if (st) st.textContent = '🎙 Бабушка Ээҗ внимательно слушает тебя...';
  r.onresult = function(e) {
    if (st) st.textContent = '';
    eSend(e.results[0][0].transcript);
  };
  r.onerror = function() {
    if (st) st.textContent = 'Разреши микрофон в браузере, чтобы поговорить с Ээҗ';
  };
  r.start();
}

function eRender() {
  var box = document.getElementById('e_msgs');
  if (!box) return;
  box.innerHTML = E_CHAT.map(function(m, i) {
    if (m.role === 'user') {
      return '<div style="text-align:right;margin:8px 0">'
        + '<span style="display:inline-block;background:#3182ce;color:#fff;padding:9px 14px;border-radius:16px;font-size:14.5px">'
        + m.text + '</span></div>';
    }
    return '<div style="text-align:left;margin:8px 0;background:#fffaf0;border:1.5px solid #ed8936;padding:11px 14px;border-radius:16px">'
      + '<div style="display:flex;justify-content:space-between;align-items:center">'
      + '<b style="color:#9c4221;font-size:15.5px">' + m.kal + '</b>'
      + '<button type="button" onclick="eSpeak(' + i + ')" style="border:1px solid #ed8936;background:#feebc8;border-radius:10px;padding:3px 9px;cursor:pointer">🔊</button></div>'
      + '<div style="font-size:14px;color:#2d3748;margin-top:5px;line-height:1.45">' + m.ru + '</div></div>';
  }).join('');
  box.scrollTop = box.scrollHeight;
}

function eSend(preset) {
  var inp = document.getElementById('e_inp');
  var q = (preset || (inp ? inp.value : '')).trim();
  if (!q) return;
  if (inp) inp.value = '';
  E_CHAT.push({ role: 'user', text: q });
  E_CHAT.push({ role: 'eej', kal: '👵🏻 Ээҗ улыбается...', ru: 'Бабушка слушает и готовит тёплый ответ...' });
  eRender();

  fetch(E_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message: q })
  })
  .then(function(r) { return r.json(); })
  .then(function(d) {
    E_CHAT.pop();
    var ans = d.reply || 'Сән бәәнт, ачм! Попробуй спросить бабушку ещё раз.';
    E_CHAT.push({ role: 'eej', kal: '👵🏻 Бабушка Ээҗ', ru: ans });
    eRender();
    eSpeak(E_CHAT.length - 1);
  })
  .catch(function() {
    E_CHAT.pop();
    E_CHAT.push({ role: 'eej', kal: '👵🏻 Мендвт!', ru: 'Проверь интернет — бабушка Ээҗ всегда рада тебе!' });
    eRender();
  });
}

window.addEventListener('load', function() {
  var d = document.createElement('div');
  d.style.cssText = 'max-width:660px;margin:24px auto;padding:18px;border-radius:20px;background:#fff;border:2.5px solid #ed8936;box-shadow:0 6px 18px rgba(237,137,54,0.15);font-family:sans-serif';
  var chipsHtml = E_CHIPS.map(function(c, i) {
    return '<button type="button" onclick="eSend(E_CHIPS[' + i + '])" style="margin:3px;padding:6px 11px;border-radius:14px;border:1px solid #ed8936;background:#fffaf0;color:#7b341e;font-size:12.5px;cursor:pointer">' + c + '</button>';
  }).join('');

  d.innerHTML = '<div style="display:flex;align-items:center;gap:10px;margin-bottom:10px">'
    + '<span style="font-size:32px">👵🏻</span>'
    + '<div><div style="font-weight:bold;color:#7b341e;font-size:17px">Поговори с бабушкой Ээҗ!</div>'
    + '<div style="font-size:12.5px;color:#9c4221">Живой калмыцкий диалог для детей • Голос и текст</div></div></div>'
    + '<div id="e_msgs" style="max-height:270px;overflow-y:auto;padding-right:4px;margin-bottom:8px"></div>'
    + '<div id="e_st" style="font-size:12px;color:#2f855a;margin-bottom:4px"></div>'
    + '<div style="margin-bottom:10px">' + chipsHtml + '</div>'
    + '<form onsubmit="event.preventDefault();eSend()" style="display:flex;gap:6px">'
    + '<button type="button" onclick="eMic()" style="padding:9px 13px;border-radius:12px;border:1.5px solid #ed8936;background:#feebc8;font-size:16px;cursor:pointer">🎙</button>'
    + '<input id="e_inp" placeholder="Скажи бабушке Ээҗ или напиши..." style="flex:1;padding:10px;border-radius:12px;border:1.5px solid #cbd5e0;font-size:14.5px">'
    + '<button type="submit" style="padding:9px 18px;border-radius:12px;border:none;background:#ed8936;color:#fff;font-weight:bold;font-size:15px;cursor:pointer">➤</button>'
    + '</form>';
  document.body.appendChild(d);
  eRender();
});
