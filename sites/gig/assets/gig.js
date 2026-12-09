// Mobile menu, header that hides on scroll down, blocks that rise in,
// and the contact form (opens a prepared e-mail until a backend is connected).
document.documentElement.classList.add("js");

const header = document.querySelector(".site-header");
const toggle = document.querySelector(".menu-toggle");
toggle?.addEventListener("click", () => {
  const open = header.classList.toggle("menu-open");
  toggle.setAttribute("aria-expanded", String(open));
});

let lastY = window.scrollY;
window.addEventListener("scroll", () => {
  const y = window.scrollY;
  if (!header.classList.contains("menu-open")) {
    header.classList.toggle("is-hidden", y > lastY && y > 240);
  }
  lastY = y;
}, { passive: true });

if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); }
    }
  }, { rootMargin: "0px 0px -8% 0px" });
  document.querySelectorAll(".reveal").forEach((el) => io.observe(el));
} else {
  document.querySelectorAll(".reveal").forEach((el) => el.classList.add("is-in"));
}

document.querySelectorAll("form[data-mailto]").forEach((form) => {
  form.addEventListener("submit", (ev) => {
    ev.preventDefault();
    if (!form.reportValidity()) return;
    const d = new FormData(form);
    const body = [
      `Name: ${d.get("vorname")} ${d.get("nachname")}`,
      `E-Mail: ${d.get("email")}`,
      `Telefon: ${d.get("telefon") || "-"}`,
      "",
      d.get("nachricht"),
    ].join("\n");
    const subject = `Anfrage über gerlachgroup.de: ${d.get("vorname")} ${d.get("nachname")}`;
    window.location.href = `mailto:${form.dataset.mailto}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    form.querySelector(".form-note")?.removeAttribute("hidden");
  });
});
