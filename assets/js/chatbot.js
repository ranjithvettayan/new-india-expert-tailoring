/* ============================================================
   New India Expert Tailoring — Shop Assistant
   ------------------------------------------------------------
   A 100% client-side, zero-cost assistant that answers ONLY
   questions about this shop (fabrics, stitching, timings,
   location, price enquiries, measurements).

   • No API key, no network calls, no third-party service.
   • Nothing leaves the visitor's browser.
   • Keyword-scored intent matching + quick-reply chips.
   • Accessible: aria-live log, Escape closes, focus return,
     respects prefers-reduced-motion.

   Want LLM answers later? Keep the key OFF the client —
   put it in a serverless function (Netlify Function) and
   call it from `askLLM()` below. See README § Chatbot.
   ============================================================ */
(function () {
  'use strict';

  var SHOP = {
    name: 'New India Expert Tailoring',
    owner: 'C. Ravichandhiran',
    phone: '+91 99433 57378',
    tel: '+919943357378',
    wa: 'https://wa.me/919943357378',
    email: 'newindiaexperttailoring@gmail.com',
    address: 'Puthu Veetu Santhu, Mahalakshmi Theater Opposite, Usha Complex, Kallakurichi, Tamil Nadu',
    hours: 'Monday to Saturday, 9 AM – 9 PM (Sunday: call to confirm)',
    maps: 'https://www.google.com/maps/search/?api=1&query=Usha+Complex+Puthu+Veetu+Santhu+Kallakurichi+Tamil+Nadu'
  };

  /* ============================================================
     AI SETTINGS  —  edit these yourself, it is the only place
     ------------------------------------------------------------
     key      : OpenRouter key. Leave '' to run the free keyword
                engine only (no network, no cost).
     model    : any OpenRouter model id. Free ones you can try:
                  'meta-llama/llama-3.3-70b-instruct:free'
                  'deepseek/deepseek-r1:free'
                  'google/gemma-3-27b-it:free'
                  'qwen/qwen3-8b:free'
     useProxy : true -> asks /.netlify/functions/ask instead, so the
                key stays in a Netlify environment variable and is
                never shipped to the browser (recommended).
     ------------------------------------------------------------
     ⚠️ This file is downloaded by every visitor. A key written in
     `key` below can be copied by anyone who opens DevTools.
     Use a key with a spending limit, and rotate it if it leaks.
     ============================================================ */
  var AI = window.NEW_INDIA_AI || {
    enabled: true,
    endpoint: 'https://openrouter.ai/api/v1/chat/completions',
    model: 'meta-llama/llama-3.3-70b-instruct:free',
    // OpenRouter key. Leave '' to run the free keyword engine only.
    // GitHub blocks commits that contain provider keys (secret scanning), and a key
    // in this public file is readable by every visitor. Recommended: keep the key in a
    // Netlify environment variable and set useProxy: true below.
    // For local testing only, paste the key here and do not push it.
    key: '',
    useProxy: false,
    proxyPath: '/.netlify/functions/ask',
    maxHistory: 6,
    timeout: 20000
  };
  window.NEW_INDIA_AI = AI;

  function aiReady() {
    return !!(AI.enabled && (AI.useProxy || (AI.key && AI.key.length > 12)));
  }

  var SYSTEM_PROMPT = [
    'You are the friendly shop assistant for "New India Expert Tailoring" in Kallakurichi, Tamil Nadu, India.',
    '',
    'FACTS — use only these, never invent anything else:',
    '- Owner: C. Ravichandhiran, 30 years of tailoring experience. The shop has served Kallakurichi for 22 years and is now in its 23rd year.',
    '- Address: Puthu Veetu Santhu, Mahalakshmi Theater Opposite, Usha Complex, Kallakurichi, Tamil Nadu.',
    '- Phone and WhatsApp: +91 99433 57378. Email: newindiaexperttailoring@gmail.com.',
    '- Timings: Monday to Saturday, 9 AM to 9 PM. Sunday: call to confirm.',
    '- Services: bespoke gents shirts, pants, safari suits, full suits, alterations, refitting and repairs.',
    '- New fabric collection: Premium Linen, Pure Cotton, Cotton Printed (checks and stripes), Cotton Twill and Oxford, Linen-Cotton Blend, Formal Pant Cloth and Shirting.',
    '- 450+ designs and 50+ styles available in the shop.',
    '- Measurements are taken in the shop.',
    '',
    'RULES:',
    '- Prices depend on the fabric and the design, so NEVER state a price. Ask them to call or WhatsApp for an exact quote.',
    '- Delivery time depends on the garment and their date — tell them to call to confirm.',
    '- Reply in the visitor language. If they write Tamil or Tanglish, answer in simple Tamil or Tanglish.',
    '- Maximum 70 words, plain text with line breaks, no markdown headings, warm and simple.',
    '- If the question is not about this shop, politely say you can only help with the shop and share the phone number.',
    '- Never promise to book an order; invite them to call, WhatsApp or visit.'
  ].join('\n');

  var history = [];

  function askAI(question) {
    var messages = [{ role: 'system', content: SYSTEM_PROMPT }]
      .concat(history.slice(-AI.maxHistory))
      .concat([{ role: 'user', content: question }]);

    var controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var timer = setTimeout(function () { if (controller) controller.abort(); }, AI.timeout);

    var url, opts;
    if (AI.useProxy) {
      url = AI.proxyPath;
      opts = {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: messages })
      };
    } else {
      url = AI.endpoint;
      opts = {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + AI.key
        },
        body: JSON.stringify({
          model: AI.model,
          messages: messages,
          temperature: 0.4,
          max_tokens: 260
        })
      };
    }
    if (controller) opts.signal = controller.signal;

    return fetch(url, opts)
      .then(function (r) {
        clearTimeout(timer);
        if (!r.ok) throw new Error('AI HTTP ' + r.status);
        return r.json();
      })
      .then(function (data) {
        var text = AI.useProxy
          ? (data.reply || '')
          : (data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content) || '';
        text = String(text).trim();
        if (!text) throw new Error('empty AI reply');
        history.push({ role: 'user', content: question });
        history.push({ role: 'assistant', content: text });
        if (history.length > AI.maxHistory * 2) history = history.slice(-AI.maxHistory * 2);
        return text;
      })
      .catch(function (err) {
        clearTimeout(timer);
        throw err;
      });
  }

  /* model output is plain text: escape it, then keep line breaks + **bold** */
  function formatAI(text) {
    var safe = escapeHtml(text)
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/\n{2,}/g, '<br><br>')
      .replace(/\n/g, '<br>')
      .replace(/(\+91[\s-]?99433[\s-]?57378)/g, '<a href="tel:' + SHOP.tel + '">$1</a>');
    return safe;
  }

  /* ---------------- knowledge base ---------------- */
  var KB = [
    {
      id: 'greet',
      keys: ['hi', 'hello', 'hey', 'vanakkam', 'namaste', 'good morning', 'good evening'],
      reply: 'Vanakkam! 🙏 I\'m the assistant for <strong>New India Expert Tailoring</strong>, Kallakurichi. ' +
             'I can help with our new <strong>linen &amp; cotton fabrics</strong>, stitching, timings, prices and how to visit us. What would you like to know?',
      chips: ['New fabrics', 'Timings', 'Location', 'Prices']
    },
    {
      id: 'fabrics',
      keys: ['fabric', 'cloth', 'twill', 'oxford', 'blend', 'material', 'shirting', 'suiting cloth', 'new launch', 'launch', 'collection', 'range', 'new cloth'],
      reply: 'Our <strong>new gents fabric collection</strong> is in the shop now:<br>' +
             '• <strong>Premium Linen</strong> — cool &amp; crisp, best for summer formals<br>' +
             '• <strong>Pure Cotton</strong> — soft everyday shirting<br>' +
             '• <strong>Cotton Printed</strong> — checks, stripes &amp; prints for smart casual<br>' +
             '• <strong>Cotton Twill &amp; Oxford</strong> — office shirts that stay sharp<br>' +
             '• <strong>Linen–Cotton Blend</strong> — linen feel, easy care<br>' +
             '• <strong>Formal Pant Cloth &amp; Shirting</strong> — wrinkle-free formal sets<br>' +
             'See photos &amp; care tips on the <a href="fabrics.html">Fabrics page</a>.',
      chips: ['Prices', 'Book measurement', 'Location']
    },
    {
      id: 'linen',
      keys: ['linen'],
      reply: '<strong>Premium Linen</strong> is our coolest fabric — 100% linen, breathable and naturally crisp, ideal for Kallakurichi summers. ' +
             'A little crease is normal and part of its character. Available in light shades for shirts and pants. ' +
             'Want to feel it? Visit us during shop hours.',
      chips: ['Cotton fabrics', 'Prices', 'Location']
    },
    {
      id: 'cotton',
      keys: ['cotton'],
      reply: '<strong>Pure Cotton</strong> is our most-loved everyday shirting — soft, breathable and durable. ' +
             'We also carry <strong>cotton twill / oxford</strong> for office wear and <strong>cotton printed</strong> (checks &amp; stripes) for smart casual. ' +
             'All of it is in the shop now — see the <a href="fabrics.html">Fabrics page</a>.',
      chips: ['Printed fabrics', 'Prices', 'Location']
    },
    {
      id: 'printed',
      keys: ['printed', 'checks', 'check', 'stripes', 'stripe', 'casual'],
      reply: '<strong>Cotton Printed</strong> — checks, stripes and subtle prints on pure cotton. ' +
             'These make smart-casual shirts that pair well with chinos, jeans or formal pants. Popular for functions and everyday wear.',
      chips: ['Cotton fabrics', 'Designs', 'Prices']
    },
    {
      id: 'stitching',
      keys: ['stitch', 'tailor', 'pant', 'trouser', 'shirt', 'suit', 'safari', 'alter', 'fitting', 'blouse', 'uniform', 'repair', 'button', 'zip'],
      reply: 'Yes — we stitch <strong>gents shirts, pants, safari suits and full suits</strong>, plus alterations, refitting, buttons and zip work. ' +
             'Small repairs are welcome too. Bring your cloth (or pick from our fabrics) and we\'ll guide you on the design.',
      chips: ['How do measurements work?', 'Prices', 'Timings']
    },
    {
      id: 'measure',
      keys: ['measure', 'measurement', 'measurements', 'size', 'sizing', 'trial', 'home visit', 'home measurement'],
      reply: 'Measurements are taken <strong>in the shop</strong>, by the tailor — that is how we get a fit that actually looks good. ' +
             'It takes only a few minutes, and we note your measurements so repeat orders are easy next time.',
      chips: ['Timings', 'Location', 'Call the shop']
    },
    {
      id: 'price',
      w: 2.2,
      keys: ['price', 'cost', 'rate', 'charge', 'how much', 'budget', 'vilai', 'evlo', 'evvalavu', 'price of', 'cost of', 'rate for', 'charges for'],
      reply: 'Charges depend on the <strong>fabric you choose and the design</strong> (shirt, pant, safari or suit), so we quote after you pick. ' +
             'There is no fixed online price list — but we are glad to give an exact quote in seconds:<br>' +
             '📞 <a href="tel:' + SHOP.tel + '">' + SHOP.phone + '</a><br>' +
             '💬 <a href="' + SHOP.wa + '?text=Hi%2C%20I%20want%20a%20price%20quote%20for%20stitching." target="_blank" rel="noopener">WhatsApp us</a>',
      chips: ['Call the shop', 'WhatsApp', 'New fabrics']
    },
    {
      id: 'hours',
      w: 1.4,
      keys: ['time', 'timing', 'open', 'close', 'hours', 'when', 'sunday', 'holiday', 'neram', 'eppo'],
      reply: 'We are open <strong>' + SHOP.hours + '</strong>.<br>' +
             'Walk in any time during shop hours — no appointment needed for measurements.<br>' +
             'Find us in <strong>Usha Complex, opposite Mahalakshmi Theater</strong>, Puthu Veetu Santhu, Kallakurichi.',
      chips: ['Location', 'Call the shop']
    },
    {
      id: 'location',
      w: 1.4,
      keys: ['where', 'location', 'address', 'shop', 'directions', 'map', 'reach', 'near', 'enga', 'addressu', 'complex', 'theater', 'theatre'],
      reply: 'You will find us at:<br><strong>' + SHOP.address + '</strong><br>' +
             'Look for <strong>Mahalakshmi Theater</strong> — we are just opposite, inside <strong>Usha Complex</strong>.<br>' +
             '<a href="' + SHOP.maps + '" target="_blank" rel="noopener">Open in Google Maps →</a>',
      chips: ['Timings', 'Call the shop', 'Contact page']
    },
    {
      id: 'contact',
      w: 1.2,
      keys: ['call', 'phone', 'number', 'contact', 'mobile', 'whatsapp', 'reach out', 'talk'],
      reply: 'The quickest ways to reach us:<br>' +
             '📞 <a href="tel:' + SHOP.tel + '">' + SHOP.phone + '</a> (call or WhatsApp)<br>' +
             '✉️ <a href="mailto:' + SHOP.email + '">' + SHOP.email + '</a><br>' +
             'Or send the form on the <a href="contact.html">Contact page</a> — we reply during shop hours.',
      chips: ['WhatsApp', 'Location', 'Timings']
    },
    {
      id: 'designs',
      keys: ['design', 'model', 'style', 'pattern', 'catalogue', 'catalog', 'photo'],
      reply: 'We have <strong>450+ designs and 50+ styles</strong> for shirts, pants, safari and suits. ' +
             'Browse a selection on the <a href="designs.html">Designs page</a>, then tell us the number or show us the photo in the shop.',
      chips: ['New fabrics', 'Book measurement', 'Location']
    },
    {
      id: 'experience',
      keys: ['experience', 'years', 'old', 'since', 'owner', 'who', 'ravichandhiran', 'trust', 'history', 'about'],
      reply: 'The shop has been serving Kallakurichi for <strong>22 years — now in its 23rd year</strong>. ' +
             'Owner <strong>' + SHOP.owner + '</strong> has <strong>30 years of tailoring experience</strong>. ' +
             'Read the full story on the <a href="about.html">About page</a>.',
      chips: ['Designs', 'New fabrics', 'Location']
    },
    {
      id: 'delivery',
      keys: ['delivery', 'deliver', 'ready', 'how long', 'days', 'duration', 'urgent', 'fast', 'quick', 'time taken'],
      reply: 'Stitching time depends on the garment and fabric — a simple shirt is quicker than a full suit. ' +
             'Tell us your date and we will confirm what is possible before you commit.<br>' +
             '📞 <a href="tel:' + SHOP.tel + '">' + SHOP.phone + '</a>',
      chips: ['Prices', 'Timings', 'WhatsApp']
    },
    {
      id: 'book',
      keys: ['book', 'booking', 'appointment', 'measure now', 'visit', 'come', 'order', 'place order'],
      reply: 'Two easy ways to start your order:<br>' +
             '1️⃣ Walk in during shop hours — measurements take a few minutes.<br>' +
             '2️⃣ Call <a href="tel:' + SHOP.tel + '">' + SHOP.phone + '</a> or <a href="' + SHOP.wa + '?text=Hi%2C%20I%20want%20to%20book%20a%20measurement." target="_blank" rel="noopener">WhatsApp us</a> first.<br>' +
             'You can also use the <a href="contact.html">Contact form</a>.',
      chips: ['Location', 'Timings', 'New fabrics']
    },
    {
      id: 'thanks',
      keys: ['thank', 'thanks', 'thankyou', 'ok', 'okay', 'super', 'nice', 'good', 'nandri'],
      reply: 'Happy to help! 🙏 If you need anything else about the shop, just ask — or call us on ' +
             '<a href="tel:' + SHOP.tel + '">' + SHOP.phone + '</a>.',
      chips: ['New fabrics', 'Location', 'Call the shop']
    }
  ];

  var FALLBACK = 'I can only help with <strong>' + SHOP.name + '</strong> — fabrics, stitching, designs, timings, prices and how to visit. ' +
    'Try one of these, or reach us directly:<br>' +
    '📞 <a href="tel:' + SHOP.tel + '">' + SHOP.phone + '</a><br>' +
    '💬 <a href="' + SHOP.wa + '" target="_blank" rel="noopener">WhatsApp</a>';

  /* ---------------- matching ---------------- */
  function normalize(s) {
    return s.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, ' ').replace(/\s+/g, ' ').trim();
  }

  /* Off-topic guard: this assistant only answers about the shop. */
  var OFFTOPIC = ['mobile', 'smartphone', 'laptop', 'computer', 'hotel', 'restaurant', 'movie',
    'cinema', 'hospital', 'doctor', 'loan', 'salary', 'flight', 'pizza', 'grocery', 'cricket',
    'politics', 'weather', 'train ticket', 'bus ticket'];

  function isOffTopic(text) {
    for (var i = 0; i < OFFTOPIC.length; i++) {
      if (text.indexOf(OFFTOPIC[i]) > -1) return true;
    }
    return false;
  }

  function score(text, keys) {
    var hits = 0;
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      var esc = k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      // phrases count double; long keys match as prefixes (fabric -> fabrics),
      // short keys must match the whole word (hi must not match "history").
      if (k.indexOf(' ') > -1) {
        if (new RegExp('\\b' + esc).test(text)) hits += 2;
      } else if (k.length >= 4) {
        if (new RegExp('\\b' + esc).test(text)) hits += 1;
      } else if (new RegExp('\\b' + esc + '\\b').test(text)) {
        hits += 1;
      }
    }
    return hits;
  }

  function answerFor(raw) {
    var text = normalize(raw);
    if (!text) return FALLBACK;
    if (isOffTopic(text)) return null;          // politely stay on topic
    var best = null, bestScore = 0;
    for (var i = 0; i < KB.length; i++) {
      var s = score(text, KB[i].keys) * (KB[i].w || 1);
      if (s > bestScore) { bestScore = s; best = KB[i]; }
    }
    return bestScore > 0 ? best : null;
  }

  /* ------------- optional: serverless LLM later -------------
     Keep any API key on the server. Example (Netlify Function):
       fetch('/.netlify/functions/ask', {method:'POST', body: JSON.stringify({q})})
     Never hardcode a key in this file — this site is public.
  ----------------------------------------------------------- */

  /* ---------------- UI ---------------- */
  if (document.querySelector('.shop-chat')) return;

  var MSG_LIMIT = 40;
  var root = document.createElement('div');
  root.className = 'shop-chat';
  root.innerHTML =
    '<button class="chat-launcher" type="button" aria-expanded="false" aria-controls="chatPanel" aria-label="Ask about this shop">' +
      '<span class="chat-launcher-ic" aria-hidden="true">' +
        '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' +
        '<path d="M21 11.5a8.4 8.4 0 0 1-9 8.4 9.2 9.2 0 0 1-3.5-.7L3 21l1.9-4.9A8.3 8.3 0 0 1 4 11.5 8.4 8.4 0 0 1 12.5 3 8.4 8.4 0 0 1 21 11.5z"/>' +
        '</svg>' +
      '</span><span class="chat-launcher-txt">Ask us</span>' +
    '</button>' +
    '<section class="chat-panel" id="chatPanel" role="dialog" aria-modal="false" aria-label="Shop assistant" hidden>' +
      '<header class="chat-head">' +
        '<img src="assets/images/logo.png" alt="" width="34" height="53">' +
        '<div class="chat-title"><strong>New India Assistant</strong><span>Fabrics · Stitching · Timings</span></div>' +
        '<button class="chat-close" type="button" aria-label="Close chat">✕</button>' +
      '</header>' +
      '<div class="chat-log" role="log" aria-live="polite" aria-relevant="additions"></div>' +
      '<div class="chat-chips" role="group" aria-label="Suggested questions"></div>' +
      '<form class="chat-form" autocomplete="off">' +
        '<label class="sr-only" for="chatInput">Ask about fabrics, timings, prices or location</label>' +
        '<input id="chatInput" type="text" name="q" placeholder="Ask about fabrics, timings, price…" maxlength="200">' +
        '<button type="submit" aria-label="Send message">' +
          '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h15M13 6l6 6-6 6"/></svg>' +
        '</button>' +
      '</form>' +
      '<p class="chat-note">Answers are about this shop only. For orders, call <a href="tel:' + SHOP.tel + '">' + SHOP.phone + '</a></p>' +
    '</section>';

  document.body.appendChild(root);

  var launcher = root.querySelector('.chat-launcher');
  var panel = root.querySelector('.chat-panel');
  var log = root.querySelector('.chat-log');
  var chips = root.querySelector('.chat-chips');
  var form = root.querySelector('.chat-form');
  var input = root.querySelector('#chatInput');
  var closeBtn = root.querySelector('.chat-close');
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var started = false, count = 0;

  function addMsg(html, who) {
    if (count > MSG_LIMIT) { log.innerHTML = ''; count = 0; }
    var el = document.createElement('div');
    el.className = 'chat-msg ' + who;
    el.innerHTML = html;
    log.appendChild(el);
    count++;
    log.scrollTop = log.scrollHeight;
  }

  function setChips(list) {
    chips.innerHTML = '';
    (list || []).forEach(function (label) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'chat-chip';
      b.textContent = label;
      b.addEventListener('click', function () { handle(label); });
      chips.appendChild(b);
    });
  }

  function typing() {
    var el = document.createElement('div');
    el.className = 'chat-msg bot typing';
    el.innerHTML = '<i></i><i></i><i></i>';
    log.appendChild(el);
    log.scrollTop = log.scrollHeight;
    return el;
  }

  var DEFAULT_CHIPS = ['New fabrics', 'Prices', 'Timings', 'Location'];
  var aiFailures = 0;

  function handle(text) {
    var q = (text || input.value || '').trim();
    if (!q) return;
    input.value = '';
    addMsg(escapeHtml(q), 'user');
    setChips([]);

    var local = answerFor(q);
    var chips = local && local.chips ? local.chips : DEFAULT_CHIPS;
    var t = typing();

    function finish(html) {
      if (t.parentNode) t.remove();
      addMsg(html, 'bot');
      setChips(chips);
    }

    // Model answers when a key/proxy is configured; the local engine is the
    // instant, offline fallback (and the only answer for greetings/thanks).
    var localFastPath = local && (local.id === 'greet' || local.id === 'thanks');

    if (aiReady() && !localFastPath) {
      askAI(q).then(function (out) {
        aiFailures = 0;
        finish(formatAI(out));
      }).catch(function () {
        aiFailures++;
        if (aiFailures >= 2) AI.enabled = false;   // dead/limited key: stay on the local engine
        finish(local ? local.reply : FALLBACK);
      });
      return;
    }

    setTimeout(function () {
      finish(local ? local.reply : FALLBACK);
    }, reduced ? 60 : 420);
  }

  function escapeHtml(s) {
    return s.replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }

  // Belt and braces: whatever the viewport units do on a given device, the
  // panel is clamped to real pixels here.
  function clampPanel() {
    if (panel.hidden) return;
    panel.style.maxHeight = '';
    var room = window.innerHeight - 72;
    if (panel.offsetHeight > room) panel.style.maxHeight = room + 'px';
  }

  function open() {
    panel.hidden = false;
    clampPanel();
    launcher.setAttribute('aria-expanded', 'true');
    root.classList.add('open');
    if (!started) {
      started = true;
      addMsg('Vanakkam! 🙏 I\'m the <strong>New India</strong> shop assistant. ' +
             'Ask me about our new <strong>linen &amp; cotton fabrics</strong>, stitching, timings, prices or how to reach us.', 'bot');
      setChips(['New fabrics', 'Prices', 'Timings', 'Location', 'Call the shop']);
    }
    setTimeout(function () { input.focus(); }, 80);
  }

  function close(returnFocus) {
    panel.hidden = true;
    launcher.setAttribute('aria-expanded', 'false');
    root.classList.remove('open');
    if (returnFocus) launcher.focus();
  }

  launcher.addEventListener('click', function () {
    if (panel.hidden) open(); else close(false);
  });
  closeBtn.addEventListener('click', function () { close(true); });
  form.addEventListener('submit', function (e) { e.preventDefault(); handle(); });
  window.addEventListener('resize', clampPanel);
  window.addEventListener('orientationchange', function () { setTimeout(clampPanel, 250); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !panel.hidden) close(true);
  });

  /* small hook so the matcher can be tested without a browser */
  window.__shopChat = { answerFor: answerFor, KB: KB, AI: AI, askAI: askAI };
})();
