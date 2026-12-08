(function ($) {
  "use strict";

  var motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  var prefersReducedMotion = motionQuery.matches;
  var scrollDuration = prefersReducedMotion ? 0 : 500;

  if (typeof motionQuery.addEventListener === "function") {
    motionQuery.addEventListener("change", function (event) {
      prefersReducedMotion = event.matches;
      scrollDuration = prefersReducedMotion ? 0 : 500;
    });
  }

  // Theme: light / dark
  function isDark() {
    return document.documentElement.classList.contains("dark");
  }

  function syncThemeToggle() {
    var dark = isDark();
    $(".theme-toggle").attr("aria-pressed", dark ? "true" : "false");
    $(".theme-icon-moon").toggleClass("hidden", dark);
    $(".theme-icon-sun").toggleClass("hidden", !dark);
  }

  function setTheme(mode) {
    var dark = mode === "dark";
    document.documentElement.classList.toggle("dark", dark);
    try {
      localStorage.setItem("theme", dark ? "dark" : "light");
    } catch (e) {}
    syncThemeToggle();
  }

  syncThemeToggle();
  $(document).on("click", ".theme-toggle", function () {
    setTheme(isDark() ? "light" : "dark");
  });

  // Magnific Popup — pass nearby image alt as title when available
  if ($.fn.magnificPopup) {
    $(".image-link").magnificPopup({
      type: "image",
      image: {
        titleSrc: function (item) {
          var $link = item.el;
          var labelledBy = $link.attr("aria-label");
          if (labelledBy) {
            return labelledBy.replace(/^Preview\s+/i, "");
          }
          var $img = $link
            .closest(".p-item")
            .find("img")
            .first();
          return $img.attr("alt") || "";
        },
      },
    });
  }

  // Mobile drawer
  var $drawer = $(".navigation-section");
  var $toggleBtns = $(".toggleBtn");
  var $menuOpenBtn = $('button.toggleBtn[aria-controls="mobile-drawer"]');
  var lastFocusedBeforeDrawer = null;

  function getDrawerFocusables() {
    return $drawer
      .find(
        'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])'
      )
      .filter(":visible");
  }

  function syncMenuOpenLabel(open) {
    $menuOpenBtn.attr("aria-label", open ? "Close menu" : "Open menu");
  }

  function setDrawer(open) {
    if (open) {
      lastFocusedBeforeDrawer = document.activeElement;
      $drawer.removeClass("hidden").attr("aria-hidden", "false");
      // force reflow so transition runs
      void $drawer[0].offsetWidth;
      $drawer.addClass("is-open");
      $("body").addClass("drawer-open");
      $toggleBtns.attr("aria-expanded", "true");
      syncMenuOpenLabel(true);
      window.setTimeout(function () {
        var $focusables = getDrawerFocusables();
        if ($focusables.length) {
          $focusables.first().trigger("focus");
        }
      }, prefersReducedMotion ? 0 : 50);
    } else {
      $drawer.removeClass("is-open");
      $("body").removeClass("drawer-open");
      $toggleBtns.attr("aria-expanded", "false");
      syncMenuOpenLabel(false);
      window.setTimeout(
        function () {
          if (!$drawer.hasClass("is-open")) {
            $drawer.addClass("hidden").attr("aria-hidden", "true");
            if (
              lastFocusedBeforeDrawer &&
              typeof lastFocusedBeforeDrawer.focus === "function"
            ) {
              lastFocusedBeforeDrawer.focus();
            }
          }
        },
        prefersReducedMotion ? 0 : 350
      );
    }
  }

  $toggleBtns.on("click", function () {
    setDrawer(!$drawer.hasClass("is-open"));
  });

  $drawer.on("click", "[data-close-drawer]", function () {
    setDrawer(false);
  });

  $(document).on("keydown", function (event) {
    if (!$drawer.hasClass("is-open")) {
      return;
    }

    if (event.key === "Escape") {
      setDrawer(false);
      return;
    }

    if (event.key !== "Tab") {
      return;
    }

    var $focusables = getDrawerFocusables();
    if (!$focusables.length) {
      return;
    }

    var first = $focusables[0];
    var last = $focusables[$focusables.length - 1];
    var active = document.activeElement;

    if (event.shiftKey && active === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && active === last) {
      event.preventDefault();
      first.focus();
    }
  });

  // Smooth scroll for in-page nav
  $(".nav-link").on("click", function (event) {
    var hash = this.hash;
    if (!hash) {
      return;
    }
    var $target = $(hash);
    if (!$target.length) {
      return;
    }
    event.preventDefault();
    setDrawer(false);
    $("html, body").animate(
      { scrollTop: $target.offset().top - 72 },
      scrollDuration,
      function () {
        window.location.hash = hash;
      }
    );
  });

  function animateItems($items) {
    $items.removeClass("is-entering");
    if (prefersReducedMotion) {
      return;
    }
    $items.each(function (index) {
      var el = this;
      el.style.setProperty("--reveal-delay", Math.min(index, 8) * 45 + "ms");
      // reflow then animate
      void el.offsetWidth;
      $(el).addClass("is-entering");
    });
  }

  // Portfolio filter
  var $filterControls = $(".portfolioFilter").find("[data-filter]");

  function setFilterActive($control) {
    $filterControls.removeClass("current").attr("aria-pressed", "false");
    $control.addClass("current").attr("aria-pressed", "true");
  }

  $filterControls.on("click", function (event) {
    event.preventDefault();
    var $control = $(this);
    var filter = $control.data("filter");
    setFilterActive($control);

    var $items = $("#portfolio .p-item");
    $items.hide();

    if (filter === "*" || filter === undefined) {
      var $initial = $items.slice(0, 16).show();
      animateItems($initial);
      if ($items.length > 16) {
        $("#loadMoreContainer").show();
      } else {
        $("#loadMoreContainer").hide();
      }
    } else {
      var $matched = $items.filter(filter).show();
      animateItems($matched);
      $("#loadMoreContainer").hide();
    }
  });

  // Load more
  $("#portfolio .p-item").hide();
  var $firstBatch = $("#portfolio .p-item").slice(0, 16).show();
  animateItems($firstBatch);

  $("#loadMore").on("click", function (event) {
    event.preventDefault();
    var $next = $("#portfolio .p-item:hidden").slice(0, 4);
    $next.show();
    animateItems($next);
    if ($("#portfolio .p-item:hidden").length === 0) {
      if (prefersReducedMotion) {
        $("#loadMoreContainer").hide();
      } else {
        $("#loadMoreContainer").fadeOut("fast");
      }
    }
  });

  // Counters
  var counterDone = false;

  function enableCounterUp() {
    if (counterDone || !$("#counter").length) {
      return;
    }
    var offsetTop = $("#counter").offset().top - window.innerHeight;
    if ($(window).scrollTop() <= offsetTop) {
      return;
    }
    counterDone = true;
    $(".counter-value").each(function () {
      var $this = $(this);
      var countTo = parseInt($this.attr("data-count"), 10) || 0;
      var duration = prefersReducedMotion
        ? 0
        : parseInt($this.data("duration"), 10) || 800;
      if (duration === 0) {
        $this.text(countTo);
        return;
      }
      $({ countNum: 0 }).animate(
        { countNum: countTo },
        {
          duration: duration,
          easing: "swing",
          step: function () {
            $this.text(Math.floor(this.countNum));
          },
          complete: function () {
            $this.text(countTo);
          },
        }
      );
    });
  }

  enableCounterUp();
  $(window).on("scroll", enableCounterUp);

  // Contact form: validate + open mailto (static-site friendly)
  var $contactForm = $("#contact-form");
  var $formStatus = $("#contact-form-status");
  var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  function clearFieldErrors() {
    $contactForm.find(".field-error").removeClass("field-error");
    $contactForm.find(".field-hint").remove();
    $contactForm.find("[aria-invalid]").removeAttr("aria-invalid");
  }

  function showFieldError($field, message) {
    $field.addClass("field-error").attr("aria-invalid", "true");
    $("<p>")
      .addClass("field-hint")
      .attr("role", "alert")
      .text(message)
      .insertAfter($field);
  }

  function setFormStatus(type, message) {
    if (!$formStatus.length) {
      return;
    }
    $formStatus
      .removeClass("is-error is-success")
      .addClass(type === "success" ? "is-success" : "is-error")
      .text(message)
      .prop("hidden", false);
  }

  $contactForm.on("input change", "input, textarea", function () {
    var $field = $(this);
    $field.removeClass("field-error").removeAttr("aria-invalid");
    $field.next(".field-hint").remove();
    if (
      $formStatus.hasClass("is-error") &&
      !$contactForm.find("[aria-invalid='true']").length
    ) {
      $formStatus.prop("hidden", true).removeClass("is-error is-success").text("");
    }
  });

  $contactForm.on("submit", function (event) {
    event.preventDefault();
    clearFieldErrors();

    var $name = $("#contact-name");
    var $email = $("#contact-email");
    var $phone = $("#contact-phone");
    var $comment = $("#contact-comment");
    var name = $.trim($name.val() || "");
    var email = $.trim($email.val() || "");
    var phone = $.trim($phone.val() || "");
    var comment = $.trim($comment.val() || "");
    var valid = true;
    var firstInvalid = null;

    if (!name) {
      showFieldError($name, "Please enter your name.");
      valid = false;
      firstInvalid = firstInvalid || $name[0];
    }
    if (!email) {
      showFieldError($email, "Please enter your email.");
      valid = false;
      firstInvalid = firstInvalid || $email[0];
    } else if (!emailPattern.test(email)) {
      showFieldError($email, "Please enter a valid email address.");
      valid = false;
      firstInvalid = firstInvalid || $email[0];
    }
    if (!phone) {
      showFieldError($phone, "Please enter your phone number.");
      valid = false;
      firstInvalid = firstInvalid || $phone[0];
    }
    if (!comment) {
      showFieldError($comment, "Please enter a short message.");
      valid = false;
      firstInvalid = firstInvalid || $comment[0];
    }

    if (!valid) {
      setFormStatus(
        "error",
        "Please fix the highlighted fields and try again."
      );
      if (firstInvalid) {
        firstInvalid.focus();
      }
      return;
    }

    var subject = encodeURIComponent("Portfolio contact from " + name);
    var body = encodeURIComponent(
      "Name: " +
        name +
        "\nEmail: " +
        email +
        "\nPhone: " +
        phone +
        "\n\n" +
        comment
    );
    var mailto =
      "mailto:masud.ncse@gmail.com?subject=" + subject + "&body=" + body;

    setFormStatus(
      "success",
      "Looks good — opening your email app to send the message. If nothing opens, email masud.ncse@gmail.com directly."
    );

    window.location.href = mailto;
  });

  // Active nav state while scrolling
  var sectionIds = [
    "intro",
    "portfolio",
    "about",
    "skill",
    "experience",
    "education",
    "training",
    "contact",
  ];

  function updateActiveNav() {
    var scrollPos = $(window).scrollTop() + 96;
    var current = sectionIds[0];
    sectionIds.forEach(function (id) {
      var $section = $("#" + id);
      if ($section.length && $section.offset().top <= scrollPos) {
        current = id;
      }
    });
    $(".nav-link").removeClass("is-active");
    $('.nav-link[href="#' + current + '"]').addClass("is-active");
  }

  updateActiveNav();
  $(window).on("scroll", updateActiveNav);

  // Reveal on scroll (sections + cards) with light stagger
  var revealEls = document.querySelectorAll(".reveal");
  if (prefersReducedMotion) {
    revealEls.forEach(function (el) {
      el.classList.add("is-visible");
    });
  } else if ("IntersectionObserver" in window) {
    var staggerGroups = new WeakMap();
    var observer = new IntersectionObserver(
      function (entries, obs) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) {
            return;
          }
          var el = entry.target;
          var parent = el.parentElement;
          var index = staggerGroups.get(parent) || 0;
          el.style.setProperty("--reveal-delay", Math.min(index, 7) * 70 + "ms");
          staggerGroups.set(parent, index + 1);
          el.classList.add("is-visible");
          obs.unobserve(el);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -48px 0px" }
    );
    revealEls.forEach(function (el) {
      observer.observe(el);
    });
  } else {
    revealEls.forEach(function (el) {
      el.classList.add("is-visible");
    });
  }

  // Footer year safety
  var yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
})(jQuery);
