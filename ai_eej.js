var E_URL = 'https://kalmyk-eej.' + 'mrtvhtn.workers.dev';
var E_NAME = '';
var E_LESSON = 1;
var E_AUDIO = null;

var E_CHAT = [
  {
    role: 'eej',
    kal: '👵🏻 Мендвт! Мини нерн Ээҗ. Тана нерн кемб?',
    ru: 'Здравствуйте! Меня зовут Ээҗ. А как зовут тебя? С кем я имею честь говорить? Нажми на микрофон 🎙 или напиши своё имя!'
  }
];

function kalmykToPhonetic(text) {
  var s = String(text || '').replace(/[*#_`~👵🏻🎙🔊]/g, '');
  var map = [
    [/Мендвт/gi, 'Мэндвт'], [/Менд/gi, 'Мэнд'],
    [/Мини нерн/gi, 'Мини нэрн'], [/Чини нерн кемб/gi, 'Чини нэрн кэмб'], [/Тана нерн кемб/gi, 'Тана нэрн кэмб'],
    [/Сән бәәнтә/gi, 'Сянь бяянтэ'], [/Сән бәәтн/gi, 'Сянь бяятн'], [/Сән йовтн/gi, 'Сянь ёвтн'],
    [/Йир сән/gi, 'Йир сянь'], [/Сән/gi, 'Сянь'],
    [/Ханҗанав/gi, 'Ханджанав'], [/Ханнав/gi, 'Ханнав'], [/Байрлҗанав/gi, 'Байрлджанав'],
    [/Таньлдсндан байрта бәәнәв/gi, 'Таньлдсндан байрта бяянэв'],
    [/Ээҗ/gi, 'Ээдж'], [/хальмг/gi, 'хальмг'], [/келнәв/gi, 'кэлнэв'], [/даснав/gi, 'даснав']
  ];
  for (var i = 0; i < map.length; i++) s = s.replace(map[i][0], map[i][1]);
  return s.replace(/ә/g, 'я').replace(/Ә/g, 'Я').replace(/ө/g, 'ё').replace(/Ө/g, 'Ё')
          .replace(/ү/g, 'ю').replace(/Ү/g, 'Ю').replace(/җ/g, 'дж').replace(/Җ/g, 'Дж')
          .replace(/ң/g, 'нг').replace(/Ң/g, 'Нг').replace(/һ/g, 'г').replace(/Һ/g, 'Г');
}

function eSpeak(idx) {
  var m = E_CHAT[idx];
  if (!m) return;
  var clean = kalmykToPhonetic(m.ru || '');
  if (E_AUDIO) { E_AUDIO.pause(); E_AUDIO.currentTime = 0; }
  fetch(E_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ tts: clean })
  })
  .then(function(r) { return r.json(); })
  .then(function(d) {
    if (d.audioUrl) {
      E_AUDIO = new Audio(d.audioUrl);
      E_AUDIO.play().catch(function() { fallbackSpeak(clean); });
    } else if (d.audio) {
      E_AUDIO = new Audio('data:audio/flac;base64,' + d.audio);
      E_AUDIO.play().catch(function() { fallbackSpeak(clean); });
    } else {
      fallbackSpeak(clean);
    }
  })
  .catch(function() { fallbackSpeak(clean); });
}

function fallbackSpeak(clean) {
  if (!window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  var u = new SpeechSynthesisUtterance(clean);
  u.lang = 'ru-RU';
  u.rate = 0.9;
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
  if (st) st.textContent = '🎙 Бабушка Ээҗ внимательно слушает...';
  r.onresult = function(e) {
    if (st) st.textContent = '';
    eSend(e.results[0][0].transcript);
  };
  r.onerror = function() {
    if (st) st.textContent = 'Разреши доступ к микрофону в браузере';
  };
  r.start();
}

function eRender() {
  var box = document.getElementById('e_msgs');
  if (!box) return;
  box.innerHTML = E_CHAT.map(function(m, i) {
    if (m.role === 'user') {
      return '<div style="text-align:right;margin:8px 0"><span style="display:inline-block;background:#3182ce;color:#fff;padding:9px 14px;border-radius:16px;font-size:14.5px">' + m.text + '</span></div>';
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
  if (!E_NAME && q.length < 25) {
    E_NAME = q.replace(/меня зовут|мини нерн|я\s+/gi, '').trim();
  }
  E_CHAT.push({ role: 'user', text: q });
  E_CHAT.push({ role: 'eej', kal: '👵🏻 Бабушка Ээҗ слушает...', ru: 'Минуточку, подбираю тёплые слова...' });
  eRender();

  fetch(E_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message: q, childName: E_NAME, lesson: E_LESSON })
  })
  .then(function(r) { return r.json(); })
  .then(function(d) {
    E_CHAT.pop();
    var ans = (d.reply || 'Таньлдсндан байрта бәәнәв! Очень рада знакомству!').replace(/\*\*/g, '');
    E_CHAT.push({ role: 'eej', kal: '👵🏻 Бабушка Ээҗ (Урок ' + E_LESSON + ' из 16)', ru: ans });
    eRender();
    eSpeak(E_CHAT.length - 1);
  })
  .catch(function() {
    E_CHAT.pop();
    var nm = E_NAME || 'мой дорогой друг';
    E_CHAT.push({ role: 'eej', kal: '👵🏻 Бабушка Ээҗ', ru: 'Таньлдсндан байрта бәәнәв, ' + nm + '! Очень рада знакомству! Давай повторим: «Мендвт!» — Здравствуйте!' });
    eRender();
    eSpeak(E_CHAT.length - 1);
  });
}

function toggleEejModal() {
  var m = document.getElementById('eej_modal');
  if (!m) return;
  var show = m.style.display === 'none';
  m.style.display = show ? 'block' : 'none';
  if (show) { eRender(); eSpeak(0); }
}

window.addEventListener('load', function() {
  var nav = document.createElement('div');
  nav.style.cssText = 'max-width:660px;margin:14px auto;text-align:center;font-family:sans-serif';
  var opts = '';
  for (var i = 1; i <= 16; i++) opts += '<option value="' + i + '">Урок ' + i + ' из 16</option>';
  nav.innerHTML = '<div style="display:inline-flex;gap:8px;align-items:center;background:#fffaf0;padding:8px 14px;border-radius:14px;border:1.5px solid #ed8936">'
    + '<span style="font-size:13px;color:#7b341e;font-weight:bold">📚 Программа:</span>'
    + '<select onchange="E_LESSON=Number(this.value)" style="padding:5px 8px;border-radius:8px;border:1px solid #ed8936;background:#fff;color:#7b341e;font-weight:bold">' + opts + '</select>'
    + '<button type="button" onclick="toggleEejModal()" style="padding:6px 12px;border-radius:10px;border:none;background:#ed8936;color:#fff;font-weight:bold;cursor:pointer">👵🏻 Встреча с героем урока</button>'
    + '</div>';
  document.body.appendChild(nav);

  var modal = document.createElement('div');
  modal.id = 'eej_modal';
  modal.style.cssText = 'display:none;max-width:660px;margin:12px auto;padding:18px;border-radius:20px;background:#fff;border:2.5px solid #ed8936;box-shadow:0 8px 24px rgba(0,0,0,0.12);font-family:sans-serif';
  modal.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">'
    + '<div style="display:flex;align-items:center;gap:10px"><span style="font-size:30px">👵🏻</span>'
    + '<div><div style="font-weight:bold;color:#7b341e;font-size:16.5px">Беседа с бабушкой Ээҗ</div>'
    + '<div style="font-size:12px;color:#9c4221">Финальная встреча после урока • Живой голос и текст</div></div></div>'
    + '<button type="button" onclick="toggleEejModal()" style="border:none;background:#feebc8;color:#7b341e;border-radius:8px;padding:5px 10px;font-weight:bold;cursor:pointer">✕</button></div>'
    + '<div id="e_msgs" style="max-height:260px;overflow-y:auto;padding-right:4px;margin-bottom:8px"></div>'
    + '<div id="e_st" style="font-size:12px;color:#2f855a;margin-bottom:4px"></div>'
    + '<form onsubmit="event.preventDefault();eSend()" style="display:flex;gap:6px">'
    + '<button type="button" onclick="eMic()" style="padding:9px 13px;border-radius:12px;border:1.5px solid #ed8936;background:#feebc8;font-size:16px;cursor:pointer">🎙</button>'
    + '<input id="e_inp" placeholder="Назови своё имя или ответь бабушке Ээҗ..." style="flex:1;padding:10px;border-radius:12px;border:1.5px solid #cbd5e0;font-size:14.5px">'
    + '<button type="submit" style="padding:9px 18px;border-radius:12px;border:none;background:#ed8936;color:#fff;font-weight:bold;font-size:15px;cursor:pointer">➤</button>'
    + '</form>';
  document.body.appendChild(modal);
});
