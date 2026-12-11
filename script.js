/* Doctor Digital ID - reads everything from config.js (window.DOCTOR_CONFIG) */
(function () {
  "use strict";

  var C = window.DOCTOR_CONFIG || {};
  var S = C.schedule || {};
  var $ = function (id) { return document.getElementById(id); };
  var pad = function (n) { return String(n).padStart(2, "0"); };

  // ================= SMALL HELPERS =================
  function esc(v) {
    return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function pageUrl() { return location.href.split("#")[0]; }
  function digits(v) { return String(v || "").replace(/\D/g, ""); }

  var toastEl = $("qtoast");
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("is-show");
    clearTimeout(toast.t);
    toast.t = setTimeout(function () { toastEl.classList.remove("is-show"); }, 2400);
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    return new Promise(function (ok, no) {
      var ta = document.createElement("textarea");
      ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      var done = false;
      try { done = document.execCommand("copy"); } catch (e) {}
      document.body.removeChild(ta);
      done ? ok() : no();
    });
  }

  // ================= POPUP =================
  var modal = $("qmodal"), mTitle = $("qmodalTitle"), mBody = $("qmodalBody");
  function openModal(title, html) {
    mTitle.textContent = title;
    mBody.innerHTML = html;
    modal.hidden = false;
    document.body.style.overflow = "hidden";
  }
  function closeModal() { modal.hidden = true; document.body.style.overflow = ""; }
  $("qmodalClose").addEventListener("click", closeModal);
  modal.addEventListener("click", function (e) { if (e.target === modal) closeModal(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !modal.hidden) closeModal(); });

  // ================= PROFILE =================
  function renderProfile() {
    document.title = (C.name || "Doctor") + " | " + (C.badge || "Digital ID");
    $("badge").textContent = C.badge || "Digital ID";
    $("docName").textContent = C.name || "";
    $("docSpecialty").textContent = C.specialty || "";
    $("docTagline").textContent = C.tagline || "";
    $("docRating").textContent = C.rating || "";
    $("docRatingCount").textContent = C.ratingCount ? "(" + C.ratingCount + ")" : "";
    $("docBio").textContent = C.bio || "";
    $("aboutTitle").textContent = C.aboutTitle || "About Doctor";
    $("aboutText").textContent = C.about || "";
    $("clinicName").textContent = C.clinicName || "";
    $("clinicAddress").textContent = C.clinicAddress || "";
    $("clinicHours").textContent = C.clinicHours || "";
    $("fbTitle").textContent = C.feedbackTitle || "Share Your Experience";
    $("fbSub").textContent = C.feedbackSub || "";
    $("callBtn").href = "tel:" + (C.phone || "");
    $("mapBtn").href = C.mapUrl || "#";
    $("mapBtn2").href = C.mapUrl || "#";
    $("dockCall").href = "tel:" + (C.phone || "");
    if (C.whatsapp) $("dockWa").href = "https://wa.me/" + digits(C.whatsapp) + "?text=" + encodeURIComponent(C.waMessage || "");
    else $("dockWa").remove();
    $("copyright").textContent = "© " + new Date().getFullYear() + " " + (C.name || "") + " · Digital ID";

    // photo with fallback avatar
    var img = $("profileImage");
    var avatar = "data:image/svg+xml;utf8," + encodeURIComponent(
      "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 200'><rect width='200' height='200' fill='#dff3ef'/>" +
      "<circle cx='100' cy='78' r='36' fill='#1ba39c'/><path d='M30 200c0-44 31-70 70-70s70 26 70 70z' fill='#1ba39c'/></svg>");
    img.onerror = function () { img.onerror = null; img.src = avatar; };
    img.src = C.photo || avatar;

    if (C.logo) {
      var l = document.createElement("img");
      l.alt = "Logo"; l.src = C.logo;
      l.onerror = function () { l.remove(); };
      var bl = $("brandLogo");
      bl.innerHTML = ""; bl.appendChild(l);
    }

    // stats
    var stats = $("stats");
    stats.innerHTML = (C.stats || []).map(function (s, i) {
      return '<div class="info-box' + (i === 2 ? " smile-box" : "") + '">' +
        '<div class="info-icon"><i class="fa-solid ' + esc(s.icon || "fa-star") + '"></i></div>' +
        '<p class="info-number">' + (s.icon === "fa-indian-rupee-sign" ? "₹" : "") + esc(s.value) + "</p>" +
        '<p class="info-label">' + esc(s.label) + "</p></div>";
    }).join("");

    // social tiles
    var soc = C.social || {};
    var defs = [
      ["instagram", "Instagram", "fa-brands fa-instagram", soc.instagram],
      ["facebook", "Facebook", "fa-brands fa-facebook-f", soc.facebook],
      ["linkedin", "LinkedIn", "fa-brands fa-linkedin-in", soc.linkedin],
      ["youtube", "YouTube", "fa-brands fa-youtube", soc.youtube],
      ["x", "X", "fa-brands fa-x-twitter", soc.x],
      ["telegram", "Telegram", "fa-brands fa-telegram", soc.telegram],
      ["whatsapp", "WhatsApp", "fa-brands fa-whatsapp",
        C.whatsapp ? "https://wa.me/" + digits(C.whatsapp) + "?text=" + encodeURIComponent(C.waMessage || "") : ""],
      ["email", "Email", "fa-solid fa-envelope", C.email ? "mailto:" + C.email : ""]
    ];
    $("socialTiles").innerHTML = defs.filter(function (d) { return d[3]; }).map(function (d) {
      var ext = /^https?:/.test(d[3]) ? ' target="_blank" rel="noopener noreferrer"' : "";
      return '<a href="' + esc(d[3]) + '" class="tile tile--' + d[0] + '"' + ext + '>' +
        '<span class="tile__icon"><i class="' + d[2] + '"></i></span><span class="tile__label">' + d[1] + "</span></a>";
    }).join("");
  }

  // ================= APPOINTMENT REQUEST (no server needed) =================
  // How it works: the patient picks a day + time, and WhatsApp opens with the request ready to send to the doctor.
  // Slots stay greyed out when: they are in the past, in the lunch break, listed in config.js "blockedSlots",
  // or already requested from THIS phone. The doctor confirms every request on WhatsApp.
  var S = C.schedule || {};
  var state = { date: null, time: null };
  var MINE_KEY = "doctorRequests:" + (C.name || "doctor");

  var pad = function (n) { return String(n).padStart(2, "0"); };
  var toISO = function (d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); };
  var toMin = function (t) { var p = t.split(":"); return +p[0] * 60 + +p[1]; };
  var fromMin = function (m) { return pad(Math.floor(m / 60)) + ":" + pad(m % 60); };
  function label12(t) { var p = t.split(":"), h = +p[0]; return (h % 12 || 12) + ":" + p[1] + (h >= 12 ? " PM" : " AM"); }
  function prettyDate(iso) { var p = iso.split("-"); return new Date(+p[0], +p[1] - 1, +p[2]).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric" }); }
  function isPast(iso, t) { var p = iso.split("-"), q = t.split(":"); return new Date(+p[0], +p[1] - 1, +p[2], +q[0], +q[1]) <= new Date(); }

  function allSlots() {
    var out = [], step = S.slotMinutes || 30, brk = S.breaks || [];
    for (var t = toMin(S.start || "10:00"); t + step <= toMin(S.end || "18:00"); t += step) {
      var inBreak = brk.some(function (b) { return t < toMin(b.to) && t + step > toMin(b.from); });
      if (!inBreak) out.push(fromMin(t));
    }
    return out;
  }

  // ----- requests saved on this phone -----
  function mineGet() { try { return JSON.parse(localStorage.getItem(MINE_KEY)) || []; } catch (e) { return []; } }
  function mineSet(l) { try { localStorage.setItem(MINE_KEY, JSON.stringify(l.slice(0, 20))); } catch (e) {} }

  // ----- which times are unavailable on a day -----
  function takenOn(iso) {
    var out = [], blocked = (C.blockedSlots || {})[iso];
    if (blocked === "all") return allSlots();
    if (Array.isArray(blocked)) out = out.concat(blocked);
    mineGet().forEach(function (r) { if (r.date === iso) out.push(r.time); });
    return out;
  }
  function freeCount(iso) {
    var taken = takenOn(iso);
    return allSlots().filter(function (t) { return !isPast(iso, t) && taken.indexOf(t) < 0; }).length;
  }

  function renderDates() {
    var wrap = $("dates"), keep = wrap.scrollLeft;
    wrap.innerHTML = "";
    var today = new Date(); today.setHours(0, 0, 0, 0);
    var off = S.offDays || [], first = null;
    for (var i = 0; i < (S.daysAhead || 14); i++) {
      var d = new Date(today); d.setDate(today.getDate() + i);
      var iso = toISO(d), isOff = off.indexOf(d.getDay()) > -1, free = isOff ? 0 : freeCount(iso);
      var b = document.createElement("button");
      b.type = "button"; b.className = "date"; b.dataset.iso = iso; b.disabled = free === 0;
      b.title = isOff ? "Doctor not available" : free === 0 ? "No slots left" : free + " slots left";
      b.innerHTML = "<small>" + d.toLocaleDateString("en-IN", { weekday: "short" }) + "</small><b>" + d.getDate() + "</b>";
      b.addEventListener("click", (function (x) { return function () { state.date = x; state.time = null; refresh(); }; })(iso));
      wrap.appendChild(b);
      if (!first && free > 0) first = iso;
    }
    wrap.scrollLeft = keep;
    if (!state.date || !wrap.querySelector('[data-iso="' + state.date + '"]:not(:disabled)')) { state.date = first; state.time = null; }
    refresh();
  }

  function refresh() {
    document.querySelectorAll(".date").forEach(function (b) { b.classList.toggle("selected", b.dataset.iso === state.date); });
    renderSlots();
    var btn = $("bookBtn"), label = btn.querySelector("span");
    if (state.date && state.time) { btn.disabled = false; label.textContent = "Request " + prettyDate(state.date) + " · " + label12(state.time); }
    else { btn.disabled = true; label.textContent = "Select a date & time"; }
  }

  function renderSlots() {
    var box = $("slots");
    box.innerHTML = "";
    if (!state.date) { box.innerHTML = '<p class="empty">No slots available in the coming days. Please call the clinic.</p>'; return; }
    var taken = takenOn(state.date);
    var groups = { Morning: [], Afternoon: [], Evening: [] };
    allSlots().forEach(function (t) {
      var h = toMin(t) / 60;
      (h < 12 ? groups.Morning : h < 16 ? groups.Afternoon : groups.Evening).push(t);
    });
    Object.keys(groups).forEach(function (name) {
      if (!groups[name].length) return;
      var title = document.createElement("div"); title.className = "group-title"; title.textContent = name;
      var grid = document.createElement("div"); grid.className = "slot-grid";
      groups[name].forEach(function (t) {
        var s = document.createElement("button");
        s.type = "button"; s.textContent = label12(t);
        s.className = "slot" + (state.time === t ? " selected" : "");
        s.disabled = taken.indexOf(t) > -1 || isPast(state.date, t);
        s.addEventListener("click", function () { state.time = t; refresh(); });
        grid.appendChild(s);
      });
      box.appendChild(title); box.appendChild(grid);
    });
  }

  // ----- "Your requests" cards (with Cancel) -----
  function waLink(text) { return "https://wa.me/" + digits(C.whatsapp) + "?text=" + encodeURIComponent(text); }

  function renderMine() {
    var live = mineGet().filter(function (r) { return !isPast(r.date, r.time); });
    mineSet(live);
    $("myBookings").innerHTML = live.map(function (r) {
      return '<div class="mine"><div><strong>Your request</strong><span>' + esc(prettyDate(r.date)) + " · " + esc(label12(r.time)) +
        '</span></div><button type="button" class="mine__cancel" data-id="' + esc(r.id) + '">Cancel</button></div>';
    }).join("");
  }
  $("myBookings").addEventListener("click", function (e) {
    var btn = e.target.closest("[data-id]");
    if (!btn) return;
    var rec = mineGet().filter(function (r) { return r.id === btn.dataset.id; })[0];
    if (!rec || !window.confirm("Cancel this appointment request?")) return;
    mineSet(mineGet().filter(function (r) { return r.id !== rec.id; }));
    renderMine(); renderDates();
    toast("Cancelled. Please tell the doctor on WhatsApp.");
    if (C.whatsapp) window.open(waLink("Hello Doctor, please cancel my appointment on " + prettyDate(rec.date) + " at " + label12(rec.time) + ". Name: " + rec.name), "_blank", "noopener");
  });

  // ----- booking form -----
  function openBookingForm() {
    openModal("Confirm Appointment Request",
      '<div class="bk-sum">' + esc(prettyDate(state.date)) + " · " + esc(label12(state.time)) + "</div>" +
      '<form class="bk-form" id="bkForm" novalidate>' +
        '<label>Patient name<input id="bkName" type="text" placeholder="Full name" autocomplete="name" maxlength="60" /></label>' +
        '<label>Mobile number<input id="bkPhone" type="tel" placeholder="10-digit mobile" inputmode="numeric" maxlength="10" autocomplete="tel" /></label>' +
        '<label>Reason <span class="optional">(optional)</span><textarea id="bkReason" rows="2" maxlength="200" placeholder="e.g. chest pain, follow-up"></textarea></label>' +
        '<p class="bk-err" id="bkErr" hidden></p>' +
        '<div class="bk-row"><button type="button" class="bk-ghost" id="bkCancel">Back</button>' +
        '<button type="submit" class="qbtn" style="border:0;cursor:pointer;font-family:inherit"><i class="fa-brands fa-whatsapp"></i> Send on WhatsApp</button></div>' +
      "</form>");
    $("bkPhone").addEventListener("input", function (e) { e.target.value = e.target.value.replace(/\D/g, ""); });
    $("bkCancel").addEventListener("click", closeModal);
    $("bkForm").addEventListener("submit", submitBooking);
    setTimeout(function () { $("bkName").focus(); }, 60);
  }

  function submitBooking(e) {
    e.preventDefault();
    var name = $("bkName").value.trim(), phone = $("bkPhone").value.trim(), reason = $("bkReason").value.trim();
    var err = $("bkErr");
    function fail(m) { err.textContent = m; err.hidden = false; }
    if (name.length < 2) return fail("Please enter the patient name.");
    if (!/^[6-9]\d{9}$/.test(phone)) return fail("Enter a valid 10-digit mobile number.");
    if (!C.whatsapp) return fail("Doctor's WhatsApp number is not set in config.js.");

    var rec = { id: "r" + Date.now(), date: state.date, time: state.time, name: name, phone: phone };
    var list = mineGet(); list.unshift(rec); mineSet(list);

    var msg = "*New Appointment Request*\nPatient: " + name + "\nMobile: " + phone + "\nDate: " + prettyDate(rec.date) +
      "\nTime: " + label12(rec.time) + (reason ? "\nReason: " + reason : "") + "\n\nPlease confirm. Thank you.";
    window.open(waLink(msg), "_blank", "noopener");

    openModal("Request Sent",
      '<div class="qmodal__center"><div class="bk-tick"><i class="fa-solid fa-check"></i></div>' +
      '<div class="bk-sum">' + esc(prettyDate(rec.date)) + " · " + esc(label12(rec.time)) + "</div>" +
      "<p>WhatsApp opened with your request. <b>Tap Send</b> in WhatsApp - the appointment is confirmed when the doctor replies.</p>" +
      '<div class="bk-row"><a class="bk-ghost" href="' + esc(waLink(msg)) + '" target="_blank" rel="noopener">Open WhatsApp again</a>' +
      '<button type="button" class="qbtn" id="bkDone" style="border:0;cursor:pointer;font-family:inherit">Done</button></div></div>');
    $("bkDone").addEventListener("click", closeModal);
    state.time = null;
    renderMine(); renderDates();
  }

  // ================= SAVE & SHARE =================
  function saveContact() {
    var lines = ["BEGIN:VCARD", "VERSION:3.0", "N:;" + C.name + ";;;", "FN:" + C.name, "TITLE:" + (C.specialty || ""),
      "ORG:" + (C.clinicName || ""), "TEL;TYPE=WORK,VOICE:" + (C.phone || "")];
    if (C.email) lines.push("EMAIL:" + C.email);
    if (C.clinicAddress) lines.push("ADR;TYPE=WORK:;;" + C.clinicAddress + ";;;;");
    if (C.mapUrl) lines.push("URL:" + C.mapUrl);
    if (/^https?:/.test(pageUrl())) lines.push("URL:" + pageUrl());
    lines.push("END:VCARD");
    var a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([lines.join("\r\n")], { type: "text/vcard;charset=utf-8" }));
    a.download = (C.name || "doctor").replace(/[^\w]+/g, "-") + ".vcf";
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
    toast("Contact file downloaded");
  }
  function copyLink() {
    copyText(pageUrl()).then(function () { toast("Link copied"); }, function () { toast("Copy failed"); });
  }
  function share() {
    var d = { title: C.name, text: "Digital ID of " + C.name + " (" + C.specialty + ")", url: pageUrl() };
    if (navigator.share) navigator.share(d).catch(function () {}); else copyLink();
  }
  function showQr() {
    var src = "https://api.qrserver.com/v1/create-qr-code/?size=240x240&margin=8&data=" + encodeURIComponent(pageUrl());
    openModal("Scan QR code",
      '<div class="qmodal__center"><img src="' + src + '" alt="QR code" width="240" height="240">' +
      "<p>Scan to open this digital card on another phone.</p>" +
      '<a class="qbtn" href="' + src + '" download="doctor-qr.png" target="_blank" rel="noopener">Download QR</a></div>');
  }
  var actions = { save: saveContact, share: share, copy: copyLink, qr: showQr };
  $("tools").addEventListener("click", function (e) {
    var b = e.target.closest("[data-action]");
    if (b && actions[b.getAttribute("data-action")]) actions[b.getAttribute("data-action")]();
  });

  // ================= FEEDBACK =================
  (function () {
    var form = $("feedbackForm");
    var stars = [].slice.call(form.querySelectorAll(".star"));
    var hint = $("ratingHint"), text = $("reviewText"), nameIn = $("reviewerName"), status = $("feedbackStatus"), list = $("reviewList");
    var KEY2 = "doctorReviews:" + (C.name || "doctor");
    var words = { 1: "poor", 2: "fair", 3: "good", 4: "very good", 5: "excellent" };
    var rating = 0, edited = false;

    function sel(n) { return [].slice.call(form.querySelectorAll('input[name="' + n + '"]:checked')).map(function (i) { return i.value; }); }
    function say(m, color) { status.textContent = m; status.style.color = color || "#b45309"; }

    function sentence() {
      if (edited) return;
      var pos = sel("positive"), imp = sel("improvement"), parts = [];
      if (rating) parts.push("My experience with " + C.name + " was " + words[rating]);
      else if (pos.length) parts.push("My experience with " + C.name + " was good");
      if (pos.length) {
        var l = pos.length === 1 ? pos[0] : pos.slice(0, -1).join(", ") + " and " + pos[pos.length - 1];
        parts.push("I especially appreciated the " + l);
      }
      var s = parts.length ? parts.join(". ") + "." : "";
      if (imp.length) s += (s ? " " : "") + "I would appreciate " + imp.join(" and ") + " in the future.";
      text.value = s;
    }

    function setRating(r) {
      rating = r;
      stars.forEach(function (s) { s.classList.toggle("active", +s.dataset.rating <= r); });
      hint.textContent = r ? r + " out of 5 stars - " + words[r] : "Tap a star to rate";
      sentence();
    }
    stars.forEach(function (s) { s.addEventListener("click", function () { edited = false; setRating(+s.dataset.rating); }); });
    form.querySelectorAll('input[type="checkbox"]').forEach(function (i) { i.addEventListener("change", function () { edited = false; sentence(); }); });
    text.addEventListener("input", function () { edited = true; });

    function get() { try { var v = JSON.parse(localStorage.getItem(KEY2) || "[]"); return Array.isArray(v) ? v : []; } catch (e) { return []; } }
    function render() {
      var r = get();
      if (!r.length) { list.innerHTML = '<p class="empty-reviews">Your feedback will appear here after submission.</p>'; return; }
      list.innerHTML = r.slice(0, 5).map(function (x) {
        var n = Math.max(0, Math.min(5, +x.rating || 0)), d = new Date(x.date);
        return '<article class="review-card"><div class="review-card-top"><span class="review-author">' + esc(x.name || "Guest") +
          '</span><span class="review-stars">' + "★".repeat(n) + "☆".repeat(5 - n) + "</span></div>" +
          '<p class="review-copy">' + esc(x.text) + '</p><p class="review-date">' + (isNaN(d) ? "" : d.toLocaleDateString()) + "</p></article>";
      }).join("");
    }

    // only official Google review links are accepted
    function googleUrl() {
      try {
        var u = new URL((C.googleReview || "").trim());
        return u.protocol === "https:" && (u.hostname === "g.page" || u.hostname === "search.google.com" || u.hostname === "www.google.com" || u.hostname === "maps.app.goo.gl") ? u.href : "";
      } catch (e) { return ""; }
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!rating) return say("Please select a star rating first.");
      var t = text.value.trim();
      if (!t) { text.focus(); return say("Please select a suggestion or write your review."); }

      var all = get();
      all.unshift({ name: nameIn.value.trim() || "Guest", rating: rating, text: t, date: new Date().toISOString() });
      try { localStorage.setItem(KEY2, JSON.stringify(all.slice(0, 30))); } catch (x) {}
      render();

      var g = googleUrl();
      if (g) {
        copyText(t).then(function () {
          say("Review copied. Google opens next - paste it there and tap Post.", "#16734a");
          setTimeout(function () { window.open(g, "_blank", "noopener"); }, 1800);
        }, function () { say("Thank you! Your feedback is saved.", "#16734a"); });
      } else {
        say("Thank you for your feedback!", "#16734a");
      }
      form.reset(); edited = false; setRating(0);
    });

    render(); setRating(0);
  })();

  // ================= SCROLL EFFECTS =================
  (function () {
    var bar = $("scrollProgress"), top = $("toTop"), dock = $("dock"), root = document.documentElement, tick = false;
    var calm = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    function upd() {
      var max = root.scrollHeight - root.clientHeight, y = window.pageYOffset || 0;
      bar.style.transform = "scaleX(" + (max > 0 ? Math.min(y / max, 1) : 0) + ")";
      top.classList.toggle("is-show", y > 480);
      dock.classList.toggle("is-show", y > 420);
      tick = false;
    }
    window.addEventListener("scroll", function () { if (!tick) { tick = true; requestAnimationFrame(upd); } }, { passive: true });
    top.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: calm ? "auto" : "smooth" }); });
    var items = document.querySelectorAll(".reveal");
    if ("IntersectionObserver" in window && !calm) {
      var io = new IntersectionObserver(function (en) {
        en.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add("is-in"); io.unobserve(x.target); } });
      }, { threshold: 0.08, rootMargin: "0px 0px -4% 0px" });
      items.forEach(function (el) { io.observe(el); });
    } else items.forEach(function (el) { el.classList.add("is-in"); });
    upd();
  })();

  // ================= INIT =================
  $("bookBtn").addEventListener("click", function () { if (state.date && state.time) openBookingForm(); });
  var cl = $("cancelLookup"); if (cl && cl.parentNode) cl.parentNode.remove();
  renderProfile();
  renderMine();
  renderDates();
  setInterval(function () { renderMine(); renderDates(); }, 60000);   // past times grey out as the day goes on
})();
