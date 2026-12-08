(function ($) {
  "use strict";

  var prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;
  var scrollDuration = prefersReducedMotion ? 0 : 500;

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

  // Magnific Popup
  if ($.fn.magnificPopup) {
    $(".image-link").magnificPopup({ type: "image" });
  }

  // Mobile drawer
  var $drawer = $(".navigation-section");
  var $toggleBtns = $(".toggleBtn");

  function setDrawer(open) {
    if (open) {
      $drawer.removeClass("hidden").attr("aria-hidden", "false");
      // force reflow so transition runs
      void $drawer[0].offsetWidth;
      $drawer.addClass("is-open");
      $("body").addClass("drawer-open");
      $toggleBtns.attr("aria-expanded", "true");
    } else {
      $drawer.removeClass("is-open");
      $("body").removeClass("drawer-open");
      $toggleBtns.attr("aria-expanded", "false");
      window.setTimeout(
        function () {
          if (!$drawer.hasClass("is-open")) {
            $drawer.addClass("hidden").attr("aria-hidden", "true");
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
    if (event.key === "Escape" && $drawer.hasClass("is-open")) {
      setDrawer(false);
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
    $("html, body").animate({ scrollTop: $target.offset().top - 72 }, scrollDuration, function () {
      window.location.hash = hash;
    });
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
  function setFilterActive($link) {
    $(".portfolioFilter > a").removeClass("current");
    $link.addClass("current");
  }

  $(".portfolioFilter > a").on("click", function (event) {
    event.preventDefault();
    var $link = $(this);
    var filter = $link.data("filter");
    setFilterActive($link);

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
    if (prefersReducedMotion) {
      $next.show();
    } else {
      $next.show();
      animateItems($next);
    }
    if ($("#portfolio .p-item:hidden").length === 0) {
      $("#loadMoreContainer").fadeOut("fast");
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

  // Contact form UI-only
  $("#contact-form").on("submit", function (event) {
    event.preventDefault();
  });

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
