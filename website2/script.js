
document.addEventListener("DOMContentLoaded", () => {
  // Automatically update the footer year.
  const yearElement = document.getElementById("currentYear");

  if (yearElement) {
    yearElement.textContent = new Date().getFullYear();
  }

  // Bootstrap mobile navigation: close after choosing a section.
  const navigation = document.getElementById("mainNavigation");
  const navLinks = document.querySelectorAll("#mainNavigation .nav-link");

  if (navigation && window.bootstrap) {
    const collapse = bootstrap.Collapse.getOrCreateInstance(navigation, {
      toggle: false
    });

    navLinks.forEach((link) => {
      link.addEventListener("click", () => {
        if (window.innerWidth < 992 && navigation.classList.contains("show")) {
          collapse.hide();
        }
      });
    });
  }

  // Contact form validation and email handoff.
  const contactForm = document.getElementById("contactForm");
  const formStatus = document.getElementById("formStatus");

  if (contactForm && formStatus) {
    contactForm.addEventListener("submit", (event) => {
      event.preventDefault();
      formStatus.textContent = "";
      formStatus.className = "form-status mt-3";

      if (!contactForm.checkValidity()) {
        contactForm.classList.add("was-validated");
        formStatus.textContent = "Please review the highlighted fields.";
        formStatus.classList.add("error");

        const firstInvalid = contactForm.querySelector(":invalid");
        if (firstInvalid) firstInvalid.focus();

        return;
      }

      const formData = new FormData(contactForm);
      const name = formData.get("name").trim();
      const email = formData.get("email").trim();
      const subject = formData.get("subject");
      const message = formData.get("message").trim();

      // Replace this address with the bakery's real email address.
      const bakeryEmail = "hello@veridiansweets.com";

      const emailSubject = encodeURIComponent(
        `Website inquiry: ${subject}`
      );

      const emailBody = encodeURIComponent(
        `Name: ${name}\nEmail: ${email}\nTopic: ${subject}\n\nMessage:\n${message}`
      );

      formStatus.textContent =
        "Your email app should open with your message ready to send. Please send it there to complete your inquiry.";
      formStatus.classList.add("success");

      window.location.href =
        `mailto:${bakeryEmail}?subject=${emailSubject}&body=${emailBody}`;
    });
  }

  // Subtle service-card keyboard support.
  document.querySelectorAll(".service-card").forEach((card) => {
    card.setAttribute("tabindex", "0");
  });
});
