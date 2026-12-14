document.addEventListener("DOMContentLoaded", () => {
  /* =========================================================
     1. ENTRY CURTAIN: DRAG TO TOP
     ========================================================= */
  const entryCurtain = document.getElementById("entryCurtain");
  const dragHandle = document.getElementById("dragHandle");
  const dragProgress = document.getElementById("dragProgress");
  const mainNav = document.getElementById("mainNav");

  let isDragging = false;
  let startY = 0;
  let currentDeltaY = 0;
  let isUnlocked = false;

  function unlockEntry() {
    if (isUnlocked) return;
    isUnlocked = true;
    entryCurtain.classList.remove("dragging");
    entryCurtain.style.transform = "";
    entryCurtain.classList.add("unlocked");
    document.body.classList.remove("locked");
  }

  function onDragStart(clientY) {
    if (isUnlocked) return;
    isDragging = true;
    startY = clientY;
    currentDeltaY = 0;
    entryCurtain.classList.add("dragging");
  }

  function onDragMove(clientY) {
    if (!isDragging || isUnlocked) return;
    currentDeltaY = Math.max(0, startY - clientY);
    const threshold = window.innerHeight * 0.24;
    const pct = Math.min(100, (currentDeltaY / threshold) * 100);

    entryCurtain.style.transform = `translateY(-${currentDeltaY}px)`;
    dragProgress.style.width = `${pct}%`;

    if (currentDeltaY >= threshold) {
      isDragging = false;
      unlockEntry();
    }
  }

  function onDragEnd() {
    if (!isDragging || isUnlocked) return;
    isDragging = false;
    entryCurtain.classList.remove("dragging");

    if (currentDeltaY < 8) {
      unlockEntry();
      return;
    }

    entryCurtain.style.transform = "translateY(0)";
    dragProgress.style.width = "0%";
  }

  dragHandle.addEventListener("mousedown", (e) => onDragStart(e.clientY));
  window.addEventListener("mousemove", (e) => onDragMove(e.clientY));
  window.addEventListener("mouseup", onDragEnd);

  dragHandle.addEventListener("touchstart", (e) => onDragStart(e.touches[0].clientY), { passive: true });
  window.addEventListener("touchmove", (e) => onDragMove(e.touches[0].clientY), { passive: true });
  window.addEventListener("touchend", onDragEnd);

  dragHandle.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      unlockEntry();
    }
  });

  window.addEventListener("scroll", () => {
    if (window.scrollY > window.innerHeight * 0.65) {
      mainNav.classList.add("visible");
    } else {
      mainNav.classList.remove("visible");
    }
  });

  /* =========================================================
     2. SYNC TWIN BOX DIMENSIONS (Exact Replica Sizing)
     ========================================================= */
  const revealBox = document.getElementById("revealBox");
  const detailsBox = document.getElementById("detailsBox");
  const profileImage = document.getElementById("profileImage");
  const revealCanvas = document.getElementById("revealCanvas");
  const ctx = revealCanvas.getContext("2d");
  let isRevealed = false;
  let isGlitching = false;

  function drawInitialVeil() {
    ctx.globalCompositeOperation = "source-over";
    const grad = ctx.createRadialGradient(
      revealCanvas.width / 2,
      revealCanvas.height / 2,
      10,
      revealCanvas.width / 2,
      revealCanvas.height / 2,
      Math.max(revealCanvas.width, revealCanvas.height) * 0.85
    );
    grad.addColorStop(0, "#1c1c24");
    grad.addColorStop(1, "#0d0d11");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, revealCanvas.width, revealCanvas.height);
  }

  function syncTwinBoxesAndCanvas() {
    const rect = revealBox.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      if (window.innerWidth > 860) {
        detailsBox.style.width = `${Math.round(rect.width)}px`;
        detailsBox.style.height = `${Math.round(rect.height)}px`;
      } else {
        detailsBox.style.width = "";
        detailsBox.style.height = "";
      }

      revealCanvas.width = Math.round(rect.width);
      revealCanvas.height = Math.round(rect.height);

      if (!isRevealed && !isGlitching) {
        drawInitialVeil();
      }
    }
  }

  const boxObserver = new ResizeObserver(syncTwinBoxesAndCanvas);
  boxObserver.observe(revealBox);
  profileImage.addEventListener("load", syncTwinBoxesAndCanvas);
  window.addEventListener("resize", syncTwinBoxesAndCanvas);
  syncTwinBoxesAndCanvas();

  /* =========================================================
     3. INTERACTIVE CURSOR GLOW & 3D CARD TILT ADD-ONS
     ========================================================= */
  const revealSection = document.getElementById("revealPage");
  const cursorGlow = document.getElementById("cursorGlow");

  revealSection.addEventListener("mousemove", (e) => {
    const rect = revealSection.getBoundingClientRect();
    cursorGlow.style.left = `${e.clientX - rect.left}px`;
    cursorGlow.style.top = `${e.clientY - rect.top}px`;
  });

  document.querySelectorAll(".tilt-card").forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      if (window.innerWidth <= 860 || isGlitching) return;
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `perspective(900px) rotateY(${x * 6}deg) rotateX(${-y * 6}deg)`;
    });

    card.addEventListener("mouseleave", () => {
      card.style.transform = "perspective(900px) rotateY(0deg) rotateX(0deg)";
    });
  });

  /* =========================================================
     4. AUDIO ENGINE (MP3 + Web Audio Ambient Synth Fallback)
     ========================================================= */
  const bgMusic = document.getElementById("bgMusic");
  const audioToggle = document.getElementById("audioToggle");
  const eqBars = document.getElementById("eqBars");
  const audioLabel = document.getElementById("audioLabel");

  let isMusicPlaying = false;
  let usingSynthFallback = false;
  let audioCtx = null;
  let synthInterval = null;

  function startAmbientSynthFallback() {
    if (synthInterval) return;
    usingSynthFallback = true;
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();

    const chords = [
      [261.63, 329.63, 392.00, 493.88],
      [220.00, 261.63, 329.63, 392.00],
      [174.61, 220.00, 261.63, 329.63],
      [196.00, 246.94, 293.66, 329.63]
    ];
    let step = 0;

    const playChord = () => {
      if (!isMusicPlaying || !audioCtx) return;
      const now = audioCtx.currentTime;
      const freqs = chords[step % chords.length];
      step++;

      freqs.forEach((f) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(f, now);

        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(0.035, now + 0.6);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.8);

        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now);
        osc.stop(now + 2.9);
      });
    };

    playChord();
    synthInterval = setInterval(playChord, 3000);
  }

  function updateAudioUI(playing) {
    isMusicPlaying = playing;
    audioToggle.classList.remove("hidden");
    if (playing) {
      eqBars.classList.remove("paused");
      audioLabel.textContent = "Music On";
    } else {
      eqBars.classList.add("paused");
      audioLabel.textContent = "Paused";
    }
  }

  function playPortfolioMusic() {
    if (isMusicPlaying) return;
    bgMusic.volume = 0.65;
    const playPromise = bgMusic.play();

    if (playPromise !== undefined) {
      playPromise
        .then(() => updateAudioUI(true))
        .catch(() => {
          startAmbientSynthFallback();
          updateAudioUI(true);
        });
    }
  }

  audioToggle.addEventListener("click", () => {
    if (isMusicPlaying) {
      if (usingSynthFallback) {
        clearInterval(synthInterval);
        synthInterval = null;
      } else {
        bgMusic.pause();
      }
      updateAudioUI(false);
    } else {
      if (usingSynthFallback) {
        startAmbientSynthFallback();
        updateAudioUI(true);
      } else {
        playPortfolioMusic();
      }
    }
  });

  /* =========================================================
     5. 5-SECOND CYBER GLITCH & SIGNAL LOCK REVEAL
     ========================================================= */
  const replayRevealBtn = document.getElementById("replayRevealBtn");
  let animFrameId = null;

  function buildTintedLayer(img, width, height, tintColor) {
    const off = document.createElement("canvas");
    off.width = width;
    off.height = height;
    const octx = off.getContext("2d");
    octx.drawImage(img, 0, 0, width, height);
    octx.globalCompositeOperation = "multiply";
    octx.fillStyle = tintColor;
    octx.fillRect(0, 0, width, height);
    return off;
  }

  function triggerCreativeReveal() {
    if (animFrameId) cancelAnimationFrame(animFrameId);

    isRevealed = true;
    isGlitching = true;
    revealBox.classList.add("revealed", "glitching");
    revealBox.style.transform = "";
    replayRevealBtn.classList.add("hidden");
    playPortfolioMusic();

    const w = revealCanvas.width;
    const h = revealCanvas.height;
    const imgReady = profileImage.complete && profileImage.naturalWidth > 0;

    // Pre-render red & cyan chromatic split layers (CORS/file:// safe)
    const redLayer = imgReady ? buildTintedLayer(profileImage, w, h, "#ff1e38") : null;
    const cyanLayer = imgReady ? buildTintedLayer(profileImage, w, h, "#00f0ff") : null;

    const DURATION = 5000; // 5 seconds total glitch sequence
    const startTime = performance.now();

    function renderGlitchFrame(now) {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / DURATION); // 0.0 -> 1.0 over 5s

      ctx.clearRect(0, 0, w, h);

      if (progress < 1) {
        // Decay curve + rhythmic periodic burst spikes
        const baseDecay = Math.pow(1 - progress, 1.35);
        const burstWave = Math.sin(elapsed * 0.014) > 0.72 && progress < 0.88 ? 0.45 : 0;
        const intensity = Math.min(1, baseDecay + burstWave * (1 - progress * 0.7));

        // 1. Dark encrypted veil fades out over the first 2.5 seconds
        const veilAlpha = Math.max(0, 0.88 * Math.pow(1 - progress, 2.2));
        if (veilAlpha > 0.01) {
          ctx.globalCompositeOperation = "source-over";
          ctx.fillStyle = `rgba(10, 10, 14, ${veilAlpha.toFixed(3)})`;
          ctx.fillRect(0, 0, w, h);
        }

        // 2. RGB Chromatic Aberration Ghost Passes
        if (imgReady && intensity > 0.05) {
          const rgbOffset = intensity * 22 * (Math.random() > 0.5 ? 1 : -1);
          ctx.save();
          ctx.globalCompositeOperation = "screen";
          ctx.globalAlpha = Math.min(0.65, intensity * 0.75);
          ctx.drawImage(redLayer, rgbOffset, (Math.random() - 0.5) * 6 * intensity);
          ctx.drawImage(cyanLayer, -rgbOffset, (Math.random() - 0.5) * 6 * intensity);
          ctx.restore();
        }

        // 3. Horizontal Slice Tearing (displacing bands of your real photo)
        if (imgReady && intensity > 0.04) {
          const sliceCount = Math.floor(4 + intensity * 18);
          for (let i = 0; i < sliceCount; i++) {
            const sy = Math.random() * h;
            const sh = 3 + Math.random() * (28 * intensity + 4);
            const dx = (Math.random() - 0.5) * 65 * intensity;

            ctx.save();
            ctx.globalCompositeOperation = "source-over";
            ctx.globalAlpha = 0.88;
            ctx.drawImage(
              profileImage,
              0,
              (sy / h) * profileImage.naturalHeight,
              profileImage.naturalWidth,
              (sh / h) * profileImage.naturalHeight,
              dx,
              sy,
              w,
              sh
            );
            ctx.restore();
          }
        }

        // 4. Random Digital Noise Blocks (crimson, cyan & white)
        const blockCount = Math.floor(intensity * 14);
        for (let b = 0; b < blockCount; b++) {
          const bx = Math.random() * w;
          const by = Math.random() * h;
          const bw = 12 + Math.random() * 85 * intensity;
          const bh = 2 + Math.random() * 10;
          const colors = [
            "rgba(229, 9, 32, 0.55)",
            "rgba(0, 240, 255, 0.45)",
            "rgba(255, 255, 255, 0.5)"
          ];
          ctx.fillStyle = colors[b % colors.length];
          ctx.fillRect(bx, by, bw, bh);
        }

        // 5. CRT Horizontal Scanlines & Moving Sweeper Beam
        ctx.fillStyle = `rgba(0, 0, 0, ${(0.28 * (1 - progress)).toFixed(3)})`;
        for (let y = 0; y < h; y += 4) {
          ctx.fillRect(0, y, w, 1.5);
        }

        const sweepY = ((elapsed * 0.35) % (h + 40)) - 20;
        const sweepGrad = ctx.createLinearGradient(0, sweepY - 14, 0, sweepY + 14);
        sweepGrad.addColorStop(0, "rgba(255, 255, 255, 0)");
        sweepGrad.addColorStop(0.5, `rgba(255, 255, 255, ${(0.28 * (1 - progress * 0.6)).toFixed(3)})`);
        sweepGrad.addColorStop(1, "rgba(255, 255, 255, 0)");
        ctx.fillStyle = sweepGrad;
        ctx.fillRect(0, sweepY - 14, w, 28);

        // 6. Minimalist Signal Lock HUD Readout
        const pct = Math.min(99, Math.floor(progress * 100));
        ctx.save();
        ctx.font = "600 11px 'Space Grotesk', monospace";
        ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
        ctx.textAlign = "left";
        ctx.fillText(`DECRYPTING SIGNAL // ${pct}%`, 14, 24);

        // Thin progress bar along the top edge
        ctx.fillStyle = "#e50920";
        ctx.fillRect(0, 0, w * progress, 3);
        ctx.restore();

        // Stop shaking container during final 0.7s stabilization
        if (progress > 0.86) {
          revealBox.classList.remove("glitching");
        }

        animFrameId = requestAnimationFrame(renderGlitchFrame);
      } else {
        // 5.0s Reached: Final Optical Flash -> Crystal Clear Portrait
        isGlitching = false;
        revealBox.classList.remove("glitching");
        replayRevealBtn.classList.remove("hidden");

        let flashAlpha = 0.75;
        function fadeFlash() {
          ctx.clearRect(0, 0, w, h);
          if (flashAlpha > 0.01) {
            ctx.fillStyle = `rgba(255, 255, 255, ${flashAlpha.toFixed(3)})`;
            ctx.fillRect(0, 0, w, h);
            flashAlpha *= 0.82;
            animFrameId = requestAnimationFrame(fadeFlash);
          } else {
            ctx.clearRect(0, 0, w, h);
          }
        }
        fadeFlash();
      }
    }

    animFrameId = requestAnimationFrame(renderGlitchFrame);
  }

  revealBox.addEventListener("click", (e) => {
    if (e.target === replayRevealBtn || isGlitching) return;
    triggerCreativeReveal();
  });

  replayRevealBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    isRevealed = false;
    isGlitching = false;
    revealBox.classList.remove("revealed", "glitching");
    syncTwinBoxesAndCanvas();
    setTimeout(() => {
      triggerCreativeReveal();
    }, 120);
  });

  /* =========================================================
     6. COPY CONTACT DETAILS TO CLIPBOARD
     ========================================================= */
  const toast = document.getElementById("toast");
  document.querySelectorAll(".copy-chip").forEach((btn) => {
    btn.addEventListener("click", () => {
      const text = btn.getAttribute("data-copy");
      navigator.clipboard.writeText(text).then(() => {
        toast.textContent = `Copied: ${text}`;
        toast.classList.add("show");
        setTimeout(() => toast.classList.remove("show"), 2200);
      });
    });
  });

  /* =========================================================
     7. TECH STACK CATEGORY FILTER
     ========================================================= */
  const filterBtns = document.querySelectorAll(".filter-btn");
  const techCards = document.querySelectorAll(".tech-card");

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");

      const filter = btn.getAttribute("data-filter");
      techCards.forEach((card) => {
        const cat = card.getAttribute("data-category");
        if (filter === "all" || cat === filter) {
          card.classList.remove("hidden-card");
        } else {
          card.classList.add("hidden-card");
        }
      });
    });
  });

  /* =========================================================
     8. CERTIFICATE VIEWER MODAL
     ========================================================= */
  const certModal = document.getElementById("certModal");
  const closeModalBtn = document.getElementById("closeModalBtn");
  const modalTitle = document.getElementById("modalTitle");
  const modalIssuer = document.getElementById("modalIssuer");
  const modalDate = document.getElementById("modalDate");
  const modalCertImg = document.getElementById("modalCertImg");
  const certFallbackBox = document.getElementById("certFallbackBox");
  const fallbackCertName = document.getElementById("fallbackCertName");

  document.querySelectorAll(".view-cert-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const title = btn.getAttribute("data-title");
      const issuer = btn.getAttribute("data-issuer");
      const date = btn.getAttribute("data-date");
      const imgSrc = btn.getAttribute("data-img");

      modalTitle.textContent = title;
      modalIssuer.textContent = issuer;
      modalDate.textContent = `Issued: ${date}`;
      fallbackCertName.textContent = title;

      modalCertImg.style.display = "block";
      certFallbackBox.classList.add("hidden");
      modalCertImg.src = imgSrc;

      modalCertImg.onerror = () => {
        modalCertImg.style.display = "none";
        certFallbackBox.classList.remove("hidden");
      };

      certModal.classList.remove("hidden");
    });
  });

  closeModalBtn.addEventListener("click", () => certModal.classList.add("hidden"));
  certModal.addEventListener("click", (e) => {
    if (e.target === certModal) certModal.classList.add("hidden");
  });
});