// ============================================================
//  EDIT THIS FILE ONLY - all doctor details live here.
//  index.html / style.css / script.js do not need changes.
// ============================================================
window.DOCTOR_CONFIG = {
  // ---------- Identity ----------
  name: "Dr. Elizabeth Amelia",
  badge: "Digital ID",
  specialty: "Cardiologist",
  tagline: "MBBS, MD (Cardiology)",           // degrees / short line under the name
  bio: "Caring heart specialist helping patients live healthier, longer lives.",
  rating: "4.9",
  ratingCount: "250+ reviews",

  // Put the photo in the images folder (images/doctor.jpg). A placeholder shows if missing.
  photo: "images/doctor.jpg",
  // Optional small round logo at top-left of the banner (leave "" to show a heart icon)
  logo: "",

  // ---------- Contact ----------
  phone: "+919999999999",                      // used by Call Now + Save contact
  whatsapp: "919999999999",                    // country code + number, digits only
  email: "",                                   // optional, leave "" to hide
  waMessage: "Hello Doctor, I would like to know more about your clinic and consultation timings.",

  // ---------- Clinic ----------
  clinicName: "Clinic / Hospital Name",
  clinicAddress: "Full clinic address here",
  clinicHours: "Mon - Sat, 10:00 AM - 6:00 PM",
  mapUrl: "https://maps.app.goo.gl/N2LU3yjJmX49hEb3A?g_st=ic",

  // ---------- About ----------
  aboutTitle: "About Doctor",
  about:
    "Dr. Elizabeth Amelia is a certified cardiologist specializing in heart disorders, " +
    "preventive cardiology and hypertension management. Add more about education, " +
    "registration number, hospitals worked at, awards and treatments offered.",

  stats: [
    { icon: "fa-award",          value: "12+ yrs", label: "Experience" },
    { icon: "fa-users",          value: "2.5k+",   label: "Patients" },
    { icon: "fa-indian-rupee-sign", value: "500",  label: "Consult fee" }
  ],

  // ---------- Social media (leave "" to hide an icon) ----------
  social: {
    instagram: "https://www.instagram.com/",
    facebook:  "https://www.facebook.com/",
    linkedin:  "https://www.linkedin.com/",
    youtube:   "https://www.youtube.com/",
    x:         "",
    telegram:  ""
  },

  // ---------- Appointment schedule ----------
  schedule: {
    daysAhead: 14,                // how many days patients can request ahead
    offDays: [0],                 // 0 = Sunday, 1 = Monday ... 6 = Saturday
    start: "10:00",
    end: "18:00",
    slotMinutes: 30,
    breaks: [{ from: "13:00", to: "14:00" }]   // lunch etc.
  },

  // Slots you want to close (already booked on phone, holiday, surgery...). Update this list any time and re-upload.
  // Use "all" to close a whole day, or a list of times.
  blockedSlots: {
    // "2026-12-20": "all",
    // "2026-12-22": ["10:00", "10:30", "11:00"]
  },

  // ---------- Feedback ----------
  // Optional Google review link (https://g.page/r/xxxx/review). Leave "" to only save feedback on this device.
  googleReview: "",
  feedbackTitle: "Share Your Experience",
  feedbackSub: "Your feedback helps us serve every patient better."
};
