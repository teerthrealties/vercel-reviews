(() => {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const config = window.TeerthConfig || {};
  const endpoint = config.endpoint || "/api/enquiry";

  const header = document.querySelector(".site-header");
  const navToggle = document.querySelector(".nav-toggle");
  const nav = document.querySelector(".site-nav");

  const setHeaderState = () => {
    if (header) header.classList.toggle("is-scrolled", window.scrollY > 24);
  };
  setHeaderState();
  window.addEventListener("scroll", setHeaderState, { passive: true });

  if (navToggle && nav) {
    navToggle.addEventListener("click", () => {
      const open = navToggle.getAttribute("aria-expanded") !== "true";
      navToggle.setAttribute("aria-expanded", String(open));
      nav.classList.toggle("is-open", open);
      document.body.style.overflow = open ? "hidden" : "";
    });
    nav.addEventListener("click", event => {
      if (event.target.closest("a")) {
        navToggle.setAttribute("aria-expanded", "false");
        nav.classList.remove("is-open");
        document.body.style.overflow = "";
      }
    });
    document.addEventListener("keydown", event => {
      if (event.key === "Escape" && nav.classList.contains("is-open")) {
        navToggle.setAttribute("aria-expanded", "false");
        nav.classList.remove("is-open");
        document.body.style.overflow = "";
        navToggle.focus();
      }
    });
  }

  const revealItems = [...document.querySelectorAll(".reveal")];
  if (reducedMotion.matches || !("IntersectionObserver" in window)) {
    revealItems.forEach(item => item.classList.add("is-visible"));
  } else {
    const revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.14, rootMargin: "0px 0px -6%" });
    revealItems.forEach(item => revealObserver.observe(item));
  }

  const countItems = [...document.querySelectorAll("[data-count]")];
  const animateCount = item => {
    const target = Number(item.dataset.count);
    const decimals = (item.dataset.count.split(".")[1] || "").length;
    const prefix = item.dataset.prefix || "";
    const suffix = item.dataset.suffix || "";
    const duration = 1300;
    const start = performance.now();
    const draw = now => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      item.textContent = `${prefix}${(target * eased).toFixed(decimals)}${suffix}`;
      if (progress < 1) requestAnimationFrame(draw);
    };
    requestAnimationFrame(draw);
  };
  if (reducedMotion.matches || !("IntersectionObserver" in window)) {
    countItems.forEach(item => {
      item.textContent = `${item.dataset.prefix || ""}${item.dataset.count}${item.dataset.suffix || ""}`;
    });
  } else {
    const countObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCount(entry.target);
          countObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.55 });
    countItems.forEach(item => countObserver.observe(item));
  }

  const parallaxItems = [...document.querySelectorAll("[data-parallax]")];
  let parallaxFrame = 0;
  const updateParallax = () => {
    parallaxFrame = 0;
    parallaxItems.forEach(item => {
      const rect = item.parentElement.getBoundingClientRect();
      const speed = Number(item.dataset.parallax || 18);
      const offset = (window.innerHeight / 2 - (rect.top + rect.height / 2)) * (speed / 100);
      item.style.setProperty("--parallax-y", `${offset.toFixed(1)}px`);
    });
  };
  if (!reducedMotion.matches && parallaxItems.length) {
    window.addEventListener("scroll", () => {
      if (!parallaxFrame) parallaxFrame = requestAnimationFrame(updateParallax);
    }, { passive: true });
    updateParallax();
  }

  document.querySelectorAll("[data-marquee]").forEach(marquee => {
    const track = marquee.querySelector(".marquee-track");
    if (!track || reducedMotion.matches) return;
    const clone = track.cloneNode(true);
    clone.setAttribute("aria-hidden", "true");
    marquee.appendChild(clone);
  });

  if (!reducedMotion.matches && window.matchMedia("(pointer: fine)").matches) {
    document.querySelectorAll("[data-tilt]").forEach(item => {
      item.addEventListener("pointermove", event => {
        const rect = item.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - .5;
        const y = (event.clientY - rect.top) / rect.height - .5;
        item.style.transform = `perspective(900px) rotateX(${(-y * 5).toFixed(2)}deg) rotateY(${(x * 6).toFixed(2)}deg)`;
      });
      item.addEventListener("pointerleave", () => {
        item.style.transform = "";
      });
    });

    document.querySelectorAll("[data-magnetic]").forEach(item => {
      item.addEventListener("pointermove", event => {
        const rect = item.getBoundingClientRect();
        item.style.setProperty("--magnetic-x", `${((event.clientX - rect.left - rect.width / 2) * .16).toFixed(1)}px`);
        item.style.setProperty("--magnetic-y", `${((event.clientY - rect.top - rect.height / 2) * .16).toFixed(1)}px`);
      });
      item.addEventListener("pointerleave", () => {
        item.style.setProperty("--magnetic-x", "0px");
        item.style.setProperty("--magnetic-y", "0px");
      });
    });
  }

  document.querySelectorAll("[data-accordion-trigger]").forEach(trigger => {
    trigger.addEventListener("click", () => {
      const expanded = trigger.getAttribute("aria-expanded") === "true";
      const panel = document.getElementById(trigger.getAttribute("aria-controls"));
      trigger.setAttribute("aria-expanded", String(!expanded));
      if (panel) panel.hidden = expanded;
    });
  });

  document.querySelectorAll("[data-rail]").forEach(rail => {
    const prev = document.querySelector(`[data-rail-prev="${rail.id}"]`);
    const next = document.querySelector(`[data-rail-next="${rail.id}"]`);
    const move = direction => {
      const amount = rail.querySelector("article, .card, li")?.getBoundingClientRect().width || 320;
      rail.scrollBy({ left: direction * (amount + 16), behavior: reducedMotion.matches ? "auto" : "smooth" });
    };
    if (prev) prev.addEventListener("click", () => move(-1));
    if (next) next.addEventListener("click", () => move(1));
  });

  const markLoaded = image => {
    const slot = image.closest(".image-slot");
    if (slot) slot.classList.add("is-loaded");
  };
  document.querySelectorAll("img[data-slot-image]").forEach(image => {
    if (image.complete && image.naturalWidth) markLoaded(image);
    image.addEventListener("load", () => markLoaded(image), { once: true });
    image.addEventListener("error", () => {
      const slot = image.closest(".image-slot");
      if (slot) slot.classList.remove("is-loaded");
    });
  });

  const showFormError = (form, message) => {
    const alert = form.querySelector("[data-form-alert]");
    if (alert) alert.textContent = message;
    const invalid = [...form.querySelectorAll(":invalid")];
    invalid.forEach(field => field.setAttribute("aria-invalid", "true"));
    if (invalid[0]) invalid[0].focus();
  };

  document.querySelectorAll("form[data-enquiry-form]").forEach(form => {
    form.setAttribute("novalidate", "");
    form.addEventListener("input", event => {
      const field = event.target;
      if (field.matches(":invalid")) field.removeAttribute("aria-invalid");
      const alert = form.querySelector("[data-form-alert]");
      if (alert) alert.textContent = "";
    });

    form.addEventListener("submit", async event => {
      event.preventDefault();
      const alert = form.querySelector("[data-form-alert]");
      const success = document.querySelector(`[data-form-success="${form.id}"]`);
      if (alert) alert.textContent = "";
      if (!form.checkValidity()) {
        showFormError(form, "Please complete the required fields before sending your enquiry.");
        return;
      }

      const submit = form.querySelector("[type=submit]");
      const originalLabel = submit?.textContent;
      if (submit) {
        submit.disabled = true;
        submit.textContent = "Sending enquiry";
      }

      const data = Object.fromEntries(new FormData(form).entries());
      try {
        const response = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json", "Accept": "application/json" },
          body: JSON.stringify(data)
        });
        if (!response.ok) throw new Error(`Enquiry endpoint returned ${response.status}`);
        const firstName = String(data.fullName || data.name || data.firstName || "").trim().split(/\s+/)[0];
        if (success) {
          const greeting = success.querySelector("[data-success-name]");
          if (greeting) greeting.textContent = firstName || "there";
          success.hidden = false;
          success.setAttribute("tabindex", "-1");
          success.focus();
        }
        form.hidden = true;
      } catch (error) {
        const phone = form.dataset.fallbackPhone || "+91 91124 00500";
        showFormError(form, `We could not send the enquiry. Please call ${phone} or use WhatsApp on +91 91582 00820.`);
      } finally {
        if (submit) {
          submit.disabled = false;
          submit.textContent = originalLabel;
        }
      }
    });
  });
})();
