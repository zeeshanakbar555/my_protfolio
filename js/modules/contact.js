/**
 * Contact form: validates, then opens the visitor's email app with the
 * message pre-filled. Swap `send()` for Formspree / EmailJS / your own API
 * to send messages without leaving the page.
 */
(function () {
  const App = (window.App = window.App || {});
  const TO = "akbarzeeshan444@gmail.com";

  App.initContact = function () {
    const form = document.querySelector(".contact__form");
    if (!form) return;
    const status = form.querySelector(".contact__status");

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      let valid = true;

      form.querySelectorAll("input, textarea").forEach((field) => {
        const ok = field.value.trim() !== "" && field.checkValidity();
        field.closest(".field").classList.toggle("is-invalid", !ok);
        if (!ok) valid = false;
      });

      if (!valid) {
        status.textContent = "Please fill in all fields.";
        return;
      }

      send(Object.fromEntries(new FormData(form)));
      status.textContent = "Opening your email app…";
      form.reset();
    });

    form.addEventListener("input", (e) => {
      const field = e.target.closest(".field");
      if (field) field.classList.remove("is-invalid");
      status.textContent = "";
    });
  };

  function send({ name, email, message }) {
    const subject = encodeURIComponent(`New project enquiry from ${name}`);
    const body = encodeURIComponent(`${message}\n\n— ${name} (${email})`);
    window.location.href = `mailto:${TO}?subject=${subject}&body=${body}`;
  }
})();
