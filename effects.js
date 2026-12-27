/* =====================================================
   effects.js
   Extra UI effects for the portfolio:
   1. Sound toggle (WebAudio, off by default)
   2. Scramble text on headings
   3. Glitch on the hero title
   4. 3D tilt on cards
   5. Scroll hint that fades out
   6. Draggable, flippable 3D CV card
   Runs separately from script.js (the frame animation).
   ===================================================== */
(function () {
  // ---------- Helpers ----------
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var canHover = window.matchMedia("(hover: hover)").matches;

  /* =====================================================
     0. LOADER (real frame-loading progress)
     The intro effects (scramble, glitch) start after it closes.
     ===================================================== */
  var loader = document.getElementById("loader");
  var loaderFill = document.getElementById("loader-fill");
  var loaderText = document.getElementById("loader-text");
  var introStarted = false;
  var MIN_FRAMES = 40;    // enough frames to start; the rest keep loading
  var LOADER_TIMEOUT = 8000; // never block the page longer than this

  function startIntro() {
    if (introStarted) return;
    introStarted = true;
    if (loader) {
      loader.classList.add("hide");
      setTimeout(function () { loader.remove(); }, 700);
    }
    startScramble();
    setTimeout(runGlitch, 300);
  }

  if (loader) {
    window.addEventListener("frameprogress", function (e) {
      var d = e.detail;
      var pct = Math.min(100, Math.round((d.done / Math.min(MIN_FRAMES, d.total)) * 100));
      loaderFill.style.width = pct + "%";
      loaderText.textContent = "Loading " + pct + "%";
      if (d.done >= Math.min(MIN_FRAMES, d.total)) startIntro();
    });
    setTimeout(startIntro, LOADER_TIMEOUT);
  }

  /* =====================================================
     1. SOUND TOGGLE (off by default)
     ===================================================== */
  var soundBtn = document.getElementById("sound-toggle");
  var audioCtx = null;
  var soundOn = false;
  var lastTick = 0;

  // Play one short synthesized tone
  function tone(freq, dur, type, vol, slideTo) {
    if (!soundOn || !audioCtx) return;
    var now = audioCtx.currentTime;
    var osc = audioCtx.createOscillator();
    var gain = audioCtx.createGain();
    osc.type = type || "sine";
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + dur);
    gain.gain.setValueAtTime(vol || 0.04, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(now + dur);
  }

  // Soft tick on hover (throttled so it never stacks up)
  function playTick() {
    var now = performance.now();
    if (now - lastTick < 70) return;
    lastTick = now;
    tone(1400, 0.035, "sine", 0.012);
  }

  function playClick() {
    tone(660, 0.07, "sine", 0.035);
  }

  function playFlip() {
    tone(300, 0.25, "sine", 0.04, 620);
  }

  if (soundBtn) {
    soundBtn.addEventListener("click", function () {
      // The audio context must be created from a user click
      if (!audioCtx) {
        var AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) {
          soundBtn.hidden = true;
          return;
        }
        audioCtx = new AC();
      }
      if (audioCtx.state === "suspended") audioCtx.resume();
      soundOn = !soundOn;
      soundBtn.textContent = "Sound: " + (soundOn ? "on" : "off");
      soundBtn.setAttribute("aria-pressed", soundOn ? "true" : "false");
      if (soundOn) {
        tone(660, 0.1, "sine", 0.04);
        setTimeout(function () { tone(880, 0.12, "sine", 0.04); }, 90);
      }
    });
  }

  // Click sound on links and buttons (the toggle handles its own sound)
  document.addEventListener("click", function (e) {
    var el = e.target.closest("a, button");
    if (el && el !== soundBtn) playClick();
  });

  // Hover tick on links, buttons and cards (mouse devices only)
  if (canHover) {
    var lastHover = null;
    var hoverSelector = "a, button, .build-card, .project-card";
    document.addEventListener("mouseover", function (e) {
      var el = e.target.closest(hoverSelector);
      if (el !== lastHover) {
        lastHover = el;
        if (el && el !== soundBtn) playTick();
      }
    });
  }

  /* =====================================================
     2. SCRAMBLE TEXT ON HEADINGS
     ===================================================== */
  var scrambleChars = "01<>/{}[]#$%&*";

  function scramble(el) {
    if (reduceMotion) return;
    var finalText = el.getAttribute("data-final") || el.textContent;
    el.setAttribute("data-final", finalText);

    // Lock the size so the layout does not jump while letters change
    var box = el.getBoundingClientRect();
    el.style.width = box.width + "px";
    el.style.minHeight = box.height + "px";
    el.setAttribute("aria-label", finalText);

    var step = 0;
    var timer = setInterval(function () {
      step++;
      var out = "";
      for (var i = 0; i < finalText.length; i++) {
        var c = finalText.charAt(i);
        if (c === " " || i < step / 2) {
          out += c;
        } else {
          out += scrambleChars.charAt(Math.floor(Math.random() * scrambleChars.length));
        }
      }
      el.textContent = out;

      if (step >= finalText.length * 2) {
        clearInterval(timer);
        el.textContent = finalText;
        el.style.width = "";
        el.style.minHeight = "";
        el.removeAttribute("aria-label");
      }
    }, 22);
  }

  function startScramble() {
    if (!("IntersectionObserver" in window)) return;
    var scrambleObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          scramble(entry.target);
          scrambleObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.6 });

    document.querySelectorAll(".section-heading h2, .eyebrow-text").forEach(function (el) {
      // Headings with styled words inside (like the gradient in "What I Build") stay as they are
      if (el.children.length === 0) scrambleObserver.observe(el);
    });
  }

  /* =====================================================
     3. GLITCH ON THE HERO TITLE
     ===================================================== */
  var heroTitle = document.getElementById("hero-title");

  function runGlitch() {
    if (!heroTitle || reduceMotion) return;
    heroTitle.classList.remove("glitch");
    void heroTitle.offsetWidth; // restart the animation
    heroTitle.classList.add("glitch");
  }

  if (heroTitle) {
    heroTitle.addEventListener("mouseenter", runGlitch);
    heroTitle.addEventListener("animationend", function () {
      heroTitle.classList.remove("glitch");
    });
  }

  /* =====================================================
     4. 3D TILT ON CARDS
     ===================================================== */
  if (canHover && !reduceMotion) {
    document.querySelectorAll(".build-card, .project-card").forEach(function (card) {
      card.classList.add("tilt");

      card.addEventListener("mousemove", function (e) {
        var box = card.getBoundingClientRect();
        var x = (e.clientX - box.left) / box.width - 0.5;
        var y = (e.clientY - box.top) / box.height - 0.5;
        card.style.transform =
          "perspective(900px) rotateY(" + x * 10 + "deg) rotateX(" + -y * 10 + "deg)";
      });

      card.addEventListener("mouseleave", function () {
        card.style.transform = "";
      });
    });
  }

  // If there is no loader on the page, start the intro effects now
  if (!loader) startIntro();

  /* =====================================================
     5. SCROLL HINT (fades out after the first scroll)
     ===================================================== */
  var hint = document.getElementById("scroll-hint");

  function updateHint() {
    if (!hint) return;
    if (window.scrollY > 60) {
      hint.classList.add("hide");
    } else {
      hint.classList.remove("hide");
    }
  }

  window.addEventListener("scroll", updateHint, { passive: true });
  updateHint();

  /* =====================================================
     5b. ACTIVE NAV LINK (follows the section in view)
     ===================================================== */
  var navLinks = document.querySelectorAll(".nav-links a");
  var navTargets = [];
  navLinks.forEach(function (link) {
    var target = document.querySelector(link.getAttribute("href"));
    if (target) navTargets.push({ link: link, el: target });
  });
  var navTicking = false;

  function updateNav() {
    navTicking = false;
    var line = window.innerHeight * 0.35;
    // The section whose top is closest above the line (page order can differ from nav order)
    var current = navTargets[0];
    var bestTop = -Infinity;
    navTargets.forEach(function (t) {
      var top = t.el.getBoundingClientRect().top;
      if (top <= line && top > bestTop) {
        bestTop = top;
        current = t;
      }
    });
    navTargets.forEach(function (t) {
      var on = t === current;
      t.link.classList.toggle("active", on);
      if (on) t.link.setAttribute("aria-current", "true");
      else t.link.removeAttribute("aria-current");
    });
  }

  window.addEventListener("scroll", function () {
    if (!navTicking) {
      navTicking = true;
      requestAnimationFrame(updateNav);
    }
  }, { passive: true });
  updateNav();

  /* =====================================================
     6. 3D CV CARD (drag to spin, flip button)
     ===================================================== */
  var scene = document.getElementById("cv-scene");
  var card = document.getElementById("cv-card");
  var flipBtn = document.getElementById("cv-flip");

  if (scene && card) {
    var rotY = 20;
    var rotX = -8;
    var spinSpeed = reduceMotion ? 0 : 0.25;
    var dragging = false;
    var lastX = 0;
    var lastY = 0;
    var flipTarget = null;
    var idleUntil = 0; // auto-spin stays paused until this time
    var cardVisible = true;

    function drawCard() {
      card.style.transform = "rotateX(" + rotX + "deg) rotateY(" + rotY + "deg)";
    }

    scene.addEventListener("pointerdown", function (e) {
      dragging = true;
      flipTarget = null;
      lastX = e.clientX;
      lastY = e.clientY;
      if (scene.setPointerCapture) scene.setPointerCapture(e.pointerId);
    });

    scene.addEventListener("pointermove", function (e) {
      if (!dragging) return;
      rotY += (e.clientX - lastX) * 0.6;
      rotX -= (e.clientY - lastY) * 0.3;
      rotX = Math.max(-40, Math.min(40, rotX));
      lastX = e.clientX;
      lastY = e.clientY;
      drawCard();
    });

    function endDrag() {
      if (!dragging) return;
      dragging = false;
      idleUntil = performance.now() + 2500;
    }
    scene.addEventListener("pointerup", endDrag);
    scene.addEventListener("pointercancel", endDrag);

    // Flip button: turn to the other face
    if (flipBtn) {
      flipBtn.addEventListener("click", function () {
        flipTarget = (Math.round(rotY / 180) + 1) * 180;
        idleUntil = performance.now() + 3500;
        playFlip();
      });
    }

    // Only animate while the card is on screen
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        cardVisible = entries[0].isIntersecting;
      }).observe(scene);
    }

    function cardLoop(now) {
      if (cardVisible && !dragging) {
        if (flipTarget !== null) {
          var diff = flipTarget - rotY;
          if (reduceMotion || Math.abs(diff) < 0.3) {
            rotY = flipTarget;
            flipTarget = null;
          } else {
            rotY += diff * 0.12;
          }
          rotX += (0 - rotX) * 0.1;
        } else if (now > idleUntil) {
          rotY += spinSpeed;
        }
        drawCard();
      }
      requestAnimationFrame(cardLoop);
    }

    drawCard();
    requestAnimationFrame(cardLoop);
  }
})();
