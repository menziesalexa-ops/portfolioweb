const form = document.querySelector("#contactForm");

if (form) {
  const feedback = document.querySelector("#feedback");
  const nameInput = document.querySelector("#name");
  const emailInput = document.querySelector("#email");
  const messageInput = document.querySelector("#message");

  function showFeedback(text, type) {
    feedback.textContent = text;
    feedback.classList.remove("error", "success");
    if (type) {
      feedback.classList.add(type);
    }
  }

  function showError(text, field) {
    showFeedback(text, "error");
    field.setAttribute("aria-invalid", "true");
    field.focus();
  }


  form.addEventListener("submit", function (event) {
    event.preventDefault();

    const name = nameInput.value.trim();
    const email = emailInput.value.trim();
    const message = messageInput.value.trim();

    showFeedback("", null);
    [nameInput, emailInput, messageInput].forEach(function (field) {
      field.removeAttribute("aria-invalid");
    });

    if (name === "") {
      showError("Please enter your name.", nameInput);
    } else if (email === "") {
      showError("Please enter your email address.", emailInput);
    } else if (!isValidEmail(email)) {
      showError("Please enter a valid email address, like name@example.com.", emailInput);
    } else if (message === "") {
      showError("Please enter a message.", messageInput);
    } else {
      showFeedback("Thanks, " + name + "! Your form passed validation.", "success");
      form.reset();
      document.querySelector("#referral-field").hidden = true;
    }
  });

  form.addEventListener("input", function (event) {
    if (feedback.classList.contains("error")) {
      showFeedback("", null);
    }
    event.target.removeAttribute("aria-invalid");
  });

  const newCustomer = document.querySelector("#new-customer");
  const referralField = document.querySelector("#referral-field");

  newCustomer.addEventListener("change", function () {
    referralField.hidden = !newCustomer.checked;
  });
}

/* - 2. Gallery filter - */
const filterBar = document.querySelector(".filter-bar");

if (filterBar) {
  const filterButtons = filterBar.querySelectorAll(".filter-btn");
  const galleryItems = document.querySelectorAll(".gallery-item");
  const filterStatus = document.querySelector("#filterStatus");

  // Filter Counter //
  filterButtons.forEach(function (button) {
    const category = button.dataset.filter;
    const total = category === "all"
      ? galleryItems.length
      : document.querySelectorAll('.gallery-item[data-category="' + category + '"]').length;
    button.textContent += " (" + total + ")";
  });

  function applyFilter(category) {
    let shown = 0;

    galleryItems.forEach(function (item) {
      const matches = category === "all" || item.dataset.category === category;
      item.hidden = !matches;
      if (matches) {
        shown++;
      }
    });

    filterButtons.forEach(function (button) {
      button.setAttribute("aria-pressed", button.dataset.filter === category);
    });

    filterStatus.textContent = category === "all"
      ? "Showing all " + galleryItems.length + " images"
      : "Showing " + shown + " of " + galleryItems.length + " images";
  }

  filterBar.addEventListener("click", function (event) {
    const button = event.target.closest(".filter-btn");
    if (button) {
      applyFilter(button.dataset.filter);
    }
  });

  filterBar.hidden = false;  
  applyFilter("all");
}

/* - 3. Lightbox  - */
const galleryImages = document.querySelectorAll(".gallery-item img");

if (galleryImages.length > 0) {
  let visibleImages = []; 
  let currentIndex = 0;

  const dialog = document.createElement("dialog");
  dialog.className = "lightbox";
  dialog.setAttribute("aria-label", "Enlarged image");
  dialog.innerHTML =
    '<button type="button" class="lightbox-close" aria-label="Close enlarged image">&times;</button>' +
    '<img alt="">' +
    '<p class="lightbox-caption"></p>' +
    '<div class="lightbox-nav">' +
      '<button type="button" class="lightbox-prev" aria-label="Previous image">&larr; Previous</button>' +
      '<span class="lightbox-count"></span>' +
      '<button type="button" class="lightbox-next" aria-label="Next image">Next &rarr;</button>' +
    '</div>';
  document.body.appendChild(dialog);

  const bigImage = dialog.querySelector("img");
  const caption = dialog.querySelector(".lightbox-caption");
  const count = dialog.querySelector(".lightbox-count");

  function showImage(index) {
    currentIndex = (index + visibleImages.length) % visibleImages.length;
    const image = visibleImages[currentIndex];
    const figcaption = image.closest("figure").querySelector("figcaption");

    bigImage.src = image.src;
    bigImage.alt = image.alt;
    caption.textContent = figcaption ? figcaption.textContent : "";
    count.textContent = (currentIndex + 1) + " of " + visibleImages.length;
  }

  function openLightbox(image) {
    visibleImages = Array.from(galleryImages).filter(function (img) {
      return !img.closest(".gallery-item").hidden;
    });
    showImage(visibleImages.indexOf(image));
    if (!dialog.open) {
      dialog.showModal();
    }
  }

  galleryImages.forEach(function (image) {
    image.tabIndex = 0;                       
    image.setAttribute("role", "button");
    image.title = "Click to enlarge";

    image.addEventListener("click", function () {
      openLightbox(image);
    });
    image.addEventListener("keydown", function (event) {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openLightbox(image);
      }
    });
  });

  dialog.querySelector(".lightbox-close").addEventListener("click", function () {
    dialog.close();
  });
  dialog.querySelector(".lightbox-prev").addEventListener("click", function () {
    showImage(currentIndex - 1);
  });
  dialog.querySelector(".lightbox-next").addEventListener("click", function () {
    showImage(currentIndex + 1);
  });

  dialog.addEventListener("keydown", function (event) {
    if (event.key === "ArrowLeft") {
      showImage(currentIndex - 1);
    } else if (event.key === "ArrowRight") {
      showImage(currentIndex + 1);
    }
  });

  dialog.addEventListener("click", function (event) {
    if (event.target === dialog) {
      dialog.close();
    }
  });
}

/* - 4. Back-to-top button - */
const topButton = document.createElement("button");
topButton.type = "button";
topButton.className = "back-to-top";
topButton.setAttribute("aria-label", "Back to top");
topButton.innerHTML = "&uarr;";
document.body.appendChild(topButton);

window.addEventListener("scroll", function () {
  topButton.classList.toggle("visible", window.scrollY > 400);
});

topButton.addEventListener("click", function () {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
});
