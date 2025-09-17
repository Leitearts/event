/* script.js
   Handles:
   - countdown
   - nav highlighting (basic)
   - signup form logic (pitch vs attend)
   - form validation
   - modal show/hide
   - contact form basic validation
   - theme toggle (light/dark) persisted in localStorage
*/

/* ---------- Helpers ---------- */
const qs = (sel, root = document) => root.querySelector(sel);
const qsa = (sel, root = document) => Array.from(root.querySelectorAll(sel));

/* ---------- Theme toggle ---------- */
function initTheme() {
  const body = document.body;
  const toggle = qs("#themeToggle");
  const stored = localStorage.getItem("theme");
  if (stored === "light") body.classList.add("light");

  toggle?.addEventListener("click", () => {
    body.classList.toggle("light");
    localStorage.setItem("theme", body.classList.contains("light") ? "light" : "dark");
  });
}

/* ---------- Countdown ---------- */
function initCountdown() {
  const el = qs("#countdown");
  if (!el) return;

  // Event date/time (local)
  const eventDate = new Date("October 25, 2025 18:00:00").getTime();

  function update() {
    const now = Date.now();
    const diff = eventDate - now;

    if (diff <= 0) {
      el.textContent = "🚀 The event is live — see you there!";
      clearInterval(timer);
      return;
    }

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((diff / (1000 * 60)) % 60);
    const seconds = Math.floor((diff / 1000) % 60);

    el.textContent = `${days}d ${hours}h ${minutes}m ${seconds}s`;
  }

  update();
  const timer = setInterval(update, 1000);
}

/* ---------- Nav active highlight (basic) ---------- */
function initNav() {
  const links = qsa(".nav-link");
  // set active based on body class like page-home / page-about
  const cls = document.documentElement.className || "";
  links.forEach(link => {
    if (link.href.includes(location.pathname.split("/").pop())) {
      link.classList.add("active");
    } else {
      // preserve server-side active but don't remove if not found
    }
  });
}

/* ---------- Signup form logic ---------- */
function initSignup() {
  const form = qs("#signupForm");
  if (!form) return;

  const roleInputs = qsa("input[name='role']", form);
  const pitchFields = qs("#pitchFields");
  const pitchInput = qs("#pitchDeck");
  const modal = qs("#successModal");
  const modalClose = qs("#modalClose");
  const shareTwitter = qs("#shareTwitter");
  const shareFacebook = qs("#shareFacebook");

  function togglePitch(show) {
    if (show) {
      pitchFields.classList.remove("hidden");
      pitchFields.setAttribute("aria-hidden", "false");
    } else {
      pitchFields.classList.add("hidden");
      pitchFields.setAttribute("aria-hidden", "true");
      if (pitchInput) pitchInput.value = "";
    }
  }

  roleInputs.forEach(r => r.addEventListener("change", (e) => {
    togglePitch(e.target.value === "pitch");
  }));

  // basic validation
  function showError(fieldId, message) {
    const el = qs(`.error[data-for="${fieldId}"]`);
    if (el) el.textContent = message;
  }
  function clearErrors() {
    qsa(".error").forEach(e => e.textContent = "");
  }

  form.addEventListener("submit", (ev) => {
    ev.preventDefault();
    clearErrors();

    const fullName = qs("#fullName").value.trim();
    const email = qs("#email").value.trim();
    const role = qs("input[name='role']:checked")?.value;
    const deck = pitchInput?.files?.[0];

    let valid = true;
    if (!role) {
      alert("Please choose whether you want to pitch or attend.");
      valid = false;
    }
    if (!fullName) {
      showError("fullName", "Name is required.");
      valid = false;
    }
    if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
      showError("email", "Valid email required.");
      valid = false;
    }

    if (role === "pitch") {
      if (!deck) {
        showError("pitchDeck", "Please upload your pitch deck.");
        valid = false;
      } else if (deck.size > 10 * 1024 * 1024) {
        showError("pitchDeck", "Max file size is 10MB.");
        valid = false;
      } else {
        // optionally validate file type
        const allowed = ["application/pdf", "application/vnd.ms-powerpoint", "application/vnd.openxmlformats-officedocument.presentationml.presentation"];
        if (!allowed.includes(deck.type) && !/\.(pdf|pptx?|PPTX?)$/.test(deck.name)) {
          showError("pitchDeck", "Allowed types: PDF, PPT, PPTX.");
          valid = false;
        }
      }
    }

    if (!valid) return;

    // Here you'd send form data to your backend. For demo we just show modal.
    if (modal) {
      modal.classList.add("show");
      modal.setAttribute("aria-hidden", "false");
      // fill modal message appropriately
      qs("#modalMessage").textContent = role === "pitch"
        ? "Thanks! Your pitch deck is queued. We'll contact shortlisted teams."
        : "Thanks! Your spot is reserved. We emailed a confirmation.";
    }

    // reset form visually
    form.reset();
    togglePitch(false);
  });

  modalClose?.addEventListener("click", () => {
    modal?.classList.remove("show");
    modal?.setAttribute("aria-hidden", "true");
  });

  // share handlers
  const shareText = encodeURIComponent("I just registered for Founders Live Nakuru! Join us Oct 25, 2025 in Nakuru, Kenya.");
  shareTwitter?.addEventListener("click", () => {
    window.open(`https://twitter.com/intent/tweet?text=${shareText}`, "_blank");
  });
  shareFacebook?.addEventListener("click", () => {
    const url = encodeURIComponent(location.href);
    window.open(`https://www.facebook.com/sharer/sharer.php?u=${url}`, "_blank");
  });

  // click outside to close
  window.addEventListener("click", (e) => {
    if (e.target === modal) {
      modal.classList.remove("show");
      modal.setAttribute("aria-hidden", "true");
    }
  });
}

/* ---------- Contact form ---------- */
function initContact() {
  const form = qs("#contactForm");
  if (!form) return;
  form.addEventListener("submit", (ev) => {
    ev.preventDefault();
    const name = qs("#contactName").value.trim();
    const email = qs("#contactEmail").value.trim();
    const msg = qs("#contactMessage").value.trim();
    let ok = true;
    if (!name) { qs('.error[data-for="contactName"]').textContent = "Required."; ok = false; } else qs('.error[data-for="contactName"]').textContent = "";
    if (!email || !/^\S+@\S+\.\S+$/.test(email)) { qs('.error[data-for="contactEmail"]').textContent = "Valid email required."; ok = false; } else qs('.error[data-for="contactEmail"]').textContent = "";
    if (!msg) { qs('.error[data-for="contactMessage"]').textContent = "Message required."; ok = false; } else qs('.error[data-for="contactMessage"]').textContent = "";

    if (!ok) return;
    // Pretend to send
    qs("#contactResponse").textContent = "✅ Message sent. We'll reply within 48 hours.";
    form.reset();
  });
}

/* ---------- Init all ---------- */
document.addEventListener("DOMContentLoaded", () => {
  initTheme();
  initCountdown();
  initNav();
  initSignup();
  initContact();
});
