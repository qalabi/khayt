/* خيط + المنتدى: تسجيل دخول حقيقي على سوبابيز (إيميل/باسورد + جوجل).
   القراية مفتوحة للزائر. الكتابة والتفاعل بحساب مسجّل.
   بيستخدم نفس عميل سوبابيز اللي الصفحة بتستخدمه لو اتبعت في init، وإلا بيعمل واحد. */
(function () {
  'use strict';
  var SB = { url: 'https://bwsjwluapsvwlrpvdiex.supabase.co', key: 'sb_publishable_uO8NzkAgx_l5BPnpuIHIlw_iplUiGKM' };
  var L = function (ar, en) { return (document.documentElement.lang === 'en') ? en : ar; };
  var S = { client: null, session: null, profile: null, cbs: [] };

  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }

  function css() {
    if (document.getElementById('ka-css')) return;
    var st = el('style'); st.id = 'ka-css';
    st.textContent = ''
      + '.ka-back{position:fixed;inset:0;background:rgba(14,21,38,.55);backdrop-filter:blur(3px);z-index:9500;display:flex;align-items:center;justify-content:center;padding:16px}'
      + '.ka-back[hidden]{display:none}'
      + '.ka-card{background:#fff;color:#1A2130;border-radius:16px;box-shadow:0 20px 60px rgba(10,15,30,.35);width:min(420px,100%);max-height:92dvh;overflow:auto;font:15px/1.6 "IBM Plex Sans Arabic","Segoe UI",system-ui,sans-serif}'
      + '.ka-hd{display:flex;align-items:center;justify-content:space-between;padding:14px 16px;border-bottom:1px solid #E6E1D8}'
      + '.ka-hd b{font-size:16px}'
      + '.ka-x{border:0;background:transparent;font-size:18px;cursor:pointer;color:#6B7280}'
      + '.ka-bd{padding:14px 16px 18px}'
      + '.ka-tabs{display:flex;gap:6px;margin-bottom:12px}'
      + '.ka-tab{flex:1;border:1px solid #E6E1D8;background:#FBF9F5;border-radius:10px;padding:8px;font:700 13px inherit;cursor:pointer;color:#4d525c}'
      + '.ka-tab.on{background:#0E1526;color:#fff;border-color:#0E1526}'
      + '.ka-f{display:block;margin-bottom:10px;font-size:12.5px;color:#6B7280}'
      + '.ka-f input{display:block;width:100%;margin-top:4px;border:1px solid #D3D3CD;border-radius:10px;padding:9px 11px;font:inherit;font-size:14px;color:#1A2130;background:#fff}'
      + '.ka-go{width:100%;border:0;border-radius:10px;background:#0E1526;color:#fff;padding:11px;font:700 14px inherit;cursor:pointer}'
      + '.ka-go:disabled{opacity:.6}'
      + '.ka-gg{width:100%;border:1px solid #D3D3CD;border-radius:10px;background:#fff;color:#1A2130;padding:10px;font:700 13.5px inherit;cursor:pointer;margin-top:8px;display:flex;align-items:center;justify-content:center;gap:8px}'
      + '.ka-or{text-align:center;color:#9AA1AE;font-size:12px;margin:12px 0 2px}'
      + '.ka-msg{font-size:12.5px;margin-top:10px;min-height:18px;color:#C0483C}'
      + '.ka-msg.ok{color:#0F8A5F}'
      + '.ka-who{display:flex;align-items:center;gap:10px;margin-bottom:12px}'
      + '.ka-av{width:44px;height:44px;border-radius:50%;display:grid;place-items:center;color:#fff;font-weight:700;background:#1F2B49}'
      + '.ka-mine{max-height:220px;overflow:auto;border-top:1px solid #EFEAE1;margin-top:12px;padding-top:8px}'
      + '.ka-mine div{font-size:13px;padding:5px 0;border-bottom:1px dashed #EFEAE1;color:#4d525c}'
      + '.ka-note{font-size:11.5px;color:#9AA1AE;margin-top:8px;text-align:center}';
    document.head.appendChild(st);
  }

  function back() {
    var b = document.getElementById('ka-back');
    if (b) return b;
    css();
    b = el('div', 'ka-back'); b.id = 'ka-back'; b.hidden = true;
    b.innerHTML = '<div class="ka-card" role="dialog" aria-modal="true" id="ka-card"></div>';
    b.addEventListener('click', function (e) { if (e.target === b) close(); });
    document.body.appendChild(b);
    return b;
  }

  function close() { var b = document.getElementById('ka-back'); if (b) b.hidden = true; }

  function authCard(mode, msg) {
    var card = document.getElementById('ka-card');
    var isUp = mode === 'up';
    card.innerHTML = '<div class="ka-hd"><b>' + esc(L('الدخول لحسابك', 'Sign in to your account')) + '</b><button class="ka-x" type="button" aria-label="×">✕</button></div>'
      + '<div class="ka-bd">'
      + '<div class="ka-tabs"><button type="button" class="ka-tab ' + (isUp ? '' : 'on') + '" data-mode="in">' + esc(L('دخول', 'Sign in')) + '</button>'
      + '<button type="button" class="ka-tab ' + (isUp ? 'on' : '') + '" data-mode="up">' + esc(L('حساب جديد', 'New account')) + '</button></div>'
      + (isUp ? '<label class="ka-f">' + esc(L('الاسم اللي يظهر', 'Display name')) + '<input id="ka-name" maxlength="40" autocomplete="nickname"></label>' : '')
      + '<label class="ka-f">' + esc(L('الإيميل', 'Email')) + '<input id="ka-email" type="email" autocomplete="email" dir="ltr"></label>'
      + '<label class="ka-f">' + esc(L('كلمة المرور', 'Password')) + '<input id="ka-pass" type="password" autocomplete="' + (isUp ? 'new-password' : 'current-password') + '" dir="ltr"></label>'
      + '<button class="ka-go" type="button" id="ka-go">' + esc(isUp ? L('أنشئ الحساب', 'Create account') : L('دخول', 'Sign in')) + '</button>'
      + '<div class="ka-or">' + esc(L('أو', 'or')) + '</div>'
      + '<button class="ka-gg" type="button" id="ka-google"><span style="font-weight:800">G</span> ' + esc(L('سجّل بجوجل', 'Continue with Google')) + '</button>'
      + '<div class="ka-msg' + (msg && msg.ok ? ' ok' : '') + '" id="ka-msg">' + esc(msg ? msg.text : '') + '</div>'
      + '<div class="ka-note">' + esc(L('القراية مفتوحة للجميع. الكتابة والتفاعل بحساب.', 'Reading is open to everyone. Writing and reactions need an account.')) + '</div>'
      + '</div>';

    card.querySelector('.ka-x').onclick = close;
    card.querySelectorAll('[data-mode]').forEach(function (b) {
      b.onclick = function () { authCard(b.getAttribute('data-mode')); };
    });
    card.querySelector('#ka-go').onclick = function () { submit(mode, card); };
    card.querySelector('#ka-google').onclick = function () { google(); };
    card.querySelector('#ka-pass').addEventListener('keydown', function (e) { if (e.key === 'Enter') submit(mode, card); });
  }

  function say(text, ok) {
    var m = document.getElementById('ka-msg');
    if (!m) return;
    m.textContent = text;
    m.className = 'ka-msg' + (ok ? ' ok' : '');
  }

  function errText(e) {
    var m = String((e && e.message) || e || '');
    if (/Invalid login credentials/i.test(m)) return L('الإيميل أو كلمة المرور مش صح.', 'Wrong email or password.');
    if (/Email not confirmed/i.test(m)) return L('لازم تأكّد الإيميل الأول — شوف الرسالة في بريدك.', 'Confirm your email first — check your inbox.');
    if (/already registered|already been registered/i.test(m)) return L('الإيميل ده عليه حساب. جرّب الدخول.', 'That email already has an account. Try signing in.');
    if (/Password should be at least/i.test(m)) return L('كلمة المرور قصيرة — ٦ حروف على الأقل.', 'Password too short — at least 6 characters.');
    if (/Unable to validate email/i.test(m)) return L('اكتب إيميل صحيح.', 'Enter a valid email.');
    if (/rate limit|too many/i.test(m)) return L('محاولات كتير — استنى شوية.', 'Too many attempts — wait a moment.');
    return m || L('حصلت مشكلة، جرّب تاني.', 'Something went wrong, try again.');
  }

  function submit(mode, card) {
    var email = (card.querySelector('#ka-email').value || '').trim();
    var pass = card.querySelector('#ka-pass').value || '';
    var nameEl = card.querySelector('#ka-name');
    var name = nameEl ? (nameEl.value || '').trim() : '';
    var btn = card.querySelector('#ka-go');
    if (!email || !pass) { say(L('اكتب الإيميل وكلمة المرور.', 'Enter email and password.')); return; }
    btn.disabled = true;
    var p = mode === 'up'
      ? S.client.auth.signUp({ email: email, password: pass, options: { data: { display_name: name || email.split('@')[0] }, emailRedirectTo: location.origin + location.pathname } })
      : S.client.auth.signInWithPassword({ email: email, password: pass });
    p.then(function (r) {
      btn.disabled = false;
      if (r.error) { say(errText(r.error)); return; }
      if (mode === 'up' && r.data && r.data.user && !r.data.session) {
        say(L('بعتنالك رسالة تأكيد على ' + email + '. افتحها وبعدها سجّل دخول.', 'We sent a confirmation email to ' + email + '. Open it, then sign in.'), true);
        return;
      }
      say(L('تمام.', 'Done.'), true);
      setTimeout(close, 400);
    }).catch(function (e) { btn.disabled = false; say(errText(e)); });
  }

  function google() {
    S.client.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: location.origin + location.pathname }
    }).then(function (r) {
      if (r && r.error) say(L('جوجل مش متظبّط على المشروع لسه.', 'Google is not configured on the project yet.'));
    }).catch(function () { say(L('جوجل مش متظبّط على المشروع لسه.', 'Google is not configured on the project yet.')); });
  }

  function loadProfile() {
    if (!S.session) { S.profile = null; return Promise.resolve(null); }
    return S.client.from('khayt_profiles').select('*').eq('id', S.session.user.id).maybeSingle()
      .then(function (r) {
        S.profile = r.data || { id: S.session.user.id, display_name: (S.session.user.user_metadata && (S.session.user.user_metadata.display_name || S.session.user.user_metadata.full_name)) || (S.session.user.email || '').split('@')[0], avatar_url: null };
        return S.profile;
      }).catch(function () { return null; });
  }

  function fire() { S.cbs.forEach(function (f) { try { f(S.session, S.profile); } catch (e) {} }); }

  function init(existingClient) {
    css();
    var p = existingClient ? Promise.resolve(existingClient) : import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm').then(function (m) { return m.createClient(SB.url, SB.key); });
    return p.then(function (c) {
      S.client = c;
      return c.auth.getSession();
    }).then(function (r) {
      S.session = (r && r.data) ? r.data.session : null;
      return loadProfile();
    }).then(function () {
      S.client.auth.onAuthStateChange(function (_ev, sess) {
        S.session = sess || null;
        loadProfile().then(fire);
      });
      fire();
      return S;
    });
  }

  function open(mode) { back().hidden = false; authCard(mode || 'in'); }

  function require() {
    if (S.session) return true;
    open('in');
    return false;
  }

  function profileModal() {
    if (!require()) return;
    var name = (S.profile && S.profile.display_name) || L('عضو', 'Member');
    var initials = (name.trim()[0] || '?').toUpperCase();
    back().hidden = false;
    var card = document.getElementById('ka-card');
    card.innerHTML = '<div class="ka-hd"><b>' + esc(L('ملفي', 'My profile')) + '</b><button class="ka-x" type="button" aria-label="×">✕</button></div>'
      + '<div class="ka-bd"><div class="ka-who"><div class="ka-av">' + esc(initials) + '</div><div><b>' + esc(name) + '</b><div style="font-size:12px;color:#6B7280" dir="ltr">' + esc(S.session.user.email || '') + '</div></div></div>'
      + '<label class="ka-f">' + esc(L('الاسم اللي يظهر', 'Display name')) + '<input id="ka-pname" maxlength="40" value="' + esc(name) + '"></label>'
      + '<button class="ka-go" type="button" id="ka-psave">' + esc(L('حفظ الاسم', 'Save name')) + '</button>'
      + '<div class="ka-msg" id="ka-msg"></div>'
      + '<div style="margin-top:14px;font-size:12.5px;color:#6B7280">' + esc(L('رسايلي', 'My messages')) + '</div><div class="ka-mine" id="ka-mine">…</div>'
      + '<button class="ka-gg" type="button" id="ka-out">' + esc(L('تسجيل الخروج', 'Sign out')) + '</button></div>';
    card.querySelector('.ka-x').onclick = close;
    card.querySelector('#ka-out').onclick = function () { S.client.auth.signOut().then(function () { close(); }); };
    card.querySelector('#ka-psave').onclick = function () {
      var v = (document.getElementById('ka-pname').value || '').trim().slice(0, 40);
      if (!v) return;
      S.client.from('khayt_profiles').update({ display_name: v }).eq('id', S.session.user.id).then(function (r) {
        var m = document.getElementById('ka-msg');
        if (r.error) { m.textContent = errText(r.error); return; }
        loadProfile().then(function () { m.className = 'ka-msg ok'; m.textContent = L('اتحفظ.', 'Saved.'); fire(); });
      });
    };
    S.client.from('khayt_messages').select('room,body,created_at').eq('user_id', S.session.user.id).order('created_at', { ascending: false }).limit(30)
      .then(function (r) {
        var host = document.getElementById('ka-mine');
        if (!host) return;
        var rows = (r.data || []);
        host.innerHTML = rows.length ? rows.map(function (m) {
          return '<div><b>#' + esc(m.room) + '</b> — ' + esc(String(m.body || '').slice(0, 90)) + '</div>';
        }).join('') : '<div>' + esc(L('لسه مفيش رسايل.', 'No messages yet.')) + '</div>';
      });
  }

  window.KhaytAuth = {
    init: init,
    open: open,
    close: close,
    require: require,
    profile: profileModal,
    onChange: function (f) { S.cbs.push(f); },
    get session() { return S.session; },
    get user() { return S.session ? S.session.user : null; },
    get displayName() { return (S.profile && S.profile.display_name) || ''; },
    get client() { return S.client; }
  };
})();
