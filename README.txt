DOCTOR DIGITAL ID  -  simple version (no installing, no server, no database)

FILES
  index.html   the page            (don't need to edit)
  style.css    the design          (don't need to edit)
  script.js    the logic           (don't need to edit)
  config.js    <-- EDIT THIS ONE: doctor name, phone, WhatsApp, clinic, map link, social links, hours
  images/      put doctor.jpg here (the doctor's photo)

MOBILE
  Built mobile-first. On phones, a Call / WhatsApp / Book bar slides up after the first screen.
  Theme colours are the variables at the top of style.css (--teal-* and --coral).

HOW TO TRY IT
  Double-click index.html. It opens in your browser. That's it.

HOW TO PUT IT ONLINE (free, 2 minutes, no commands)
  Option 1 - Netlify Drop:  go to app.netlify.com/drop  and drag this whole folder onto the page. You get a link.
  Option 2 - Vercel / GitHub Pages: upload the folder the same way you hosted the Uravi card.

HOW BOOKING WORKS
  Patient picks a day and time -> WhatsApp opens with the request ready -> patient taps Send -> doctor confirms by reply.
  Times grey out when: they have passed, it's lunch, it's a day off, the doctor listed them in "blockedSlots" in config.js,
  or the same phone already requested them.
  The patient can press Cancel on their request card; WhatsApp opens so the doctor is told.

TO CLOSE A SLOT / DAY (holiday, already booked by phone):
  open config.js, add a line inside blockedSlots, save, and upload the folder again.
      "2026-12-20": "all",                    (whole day)
      "2026-12-22": ["10:00", "10:30"],       (only these times)

NOTE
  This version has no database, so two different patients' phones cannot see each other's requests. The doctor's WhatsApp
  confirmation is what makes an appointment final. If you ever need real shared slots, use the earlier "database" version.
