/* ============================================================================
   LYCHEEMC HOMEPAGE SCRIPT (index.html only)
   ============================================================================ */
(function () {
  const CFG = window.LYCHEEMC_CONFIG;
  const SHARED = window.LYCHEEMC_SHARED;
  const STATS = window.LYCHEEMC_STATS;

  const GALLERY_SLIDES = [
    { id: 1, title: 'Lychee Crate Plaza', image: 'assets/gallery/crate-plaza.jpg', desc: 'Spin Arcane, Matrix, and Monthly Crate Keys under glowing sakura blossoms right in the heart of Season 3 Spawn.' },
    { id: 2, title: 'Cherry Blossom Spawn Hub', image: 'assets/gallery/spawn-hub.jpg', desc: 'Explore cozy player shops, starter quests, and bustling market stalls along the turquoise spawn canal.' },
    { id: 3, title: 'Season 3 Adventure Arena', image: 'assets/gallery/adventure-arena.jpg', desc: 'Test your 1.21+ PvP skills, earn MCTiers rankings, and duel friends in the bright sunny colosseum.' }
  ];

  let galleryIndex = 0;
  let openFaqIndex = 0;
  let ambientPlaying = false;
  let ambientCtx = null;
  let ambientTimer = null;

  function toggleAmbient() {
    const btn = document.getElementById('ambientToggleBtn');
    if (ambientPlaying) {
      ambientPlaying = false;
      clearInterval(ambientTimer);
      ambientTimer = null;
      if (ambientCtx) { ambientCtx.close().catch(() => {}); ambientCtx = null; }
      if (btn) { btn.textContent = 'Ambient'; btn.className = 'neo-btn neo-btn-white'; }
      return;
    }
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      const ctx = new AudioCtx();
      ambientCtx = ctx;
      ambientPlaying = true;
      const notes = [523.25, 659.25, 783.99, 987.77, 1046.5];
      let step = 0;
      const chime = () => {
        if (!ambientPlaying || !ambientCtx) return;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = notes[step % notes.length];
        step++;
        gain.gain.setValueAtTime(0.0001, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.045, ctx.currentTime + 0.12);
        gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.8);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 1.9);
      };
      chime();
      ambientTimer = setInterval(chime, 2100);
      if (btn) { btn.textContent = 'Ambient: On'; btn.className = 'neo-btn neo-btn-mint'; }
    } catch (_) {
      SHARED.showToast('Audio playback not supported in this browser.');
    }
  }

  function renderGallery() {
    const slide = GALLERY_SLIDES[galleryIndex % GALLERY_SLIDES.length];
    const imgEl = document.getElementById('gallerySlideImg');
    const titleEl = document.getElementById('gallerySlideTitle');
    if (imgEl) {
      imgEl.classList.add('is-switching');
      setTimeout(() => {
        imgEl.src = slide.image;
        imgEl.alt = slide.title;
        imgEl.classList.remove('is-switching');
      }, 110);
    }
    if (titleEl) titleEl.textContent = slide.title;
    document.querySelectorAll('.gallery-dot').forEach((dot, idx) => {
      dot.classList.toggle('active', idx === galleryIndex);
    });
  }

  function renderTop5Legends() {
    const grid = document.getElementById('homeLegendsGrid');
    if (!grid) return;
    const top5 = STATS.statsState.players.slice(0, 5);
    if (!top5.length) {
      grid.innerHTML = `
        <div class="neo-card" style="grid-column:1 / -1; padding:32px 24px; text-align:center; background:#FFFFFF;">
          <div class="pill-badge pill-mint" style="margin-bottom:10px;">ZERO FAKE STATS • LIVE DATA ONLY</div>
          <h3 style="font-size:24px; font-weight:900; text-transform:uppercase;">No Ranked Players Recorded Yet</h3>
          <p style="max-width:540px; margin:10px auto 20px; color:var(--ink-soft); font-weight:600; font-size:14.5px;">
            Only real players online on <strong>${SHARED.esc(CFG.ip)}</strong>, live voters, or synced Paper stats appear here. Join the server or log your daily vote to claim the first spot!
          </p>
          <div style="display:flex; gap:12px; justify-content:center; flex-wrap:wrap;">
            <button type="button" class="neo-btn neo-btn-red" id="emptyLegendsPlayBtn">How to Join &rarr;</button>
            <a href="${CFG.pages.vote}" class="neo-btn neo-btn-yellow">Vote for #1 Spot</a>
          </div>
        </div>
      `;
      document.getElementById('emptyLegendsPlayBtn')?.addEventListener('click', SHARED.openPlayModal);
      return;
    }

    grid.innerHTML = top5
      .map((p, idx) => `
        <a href="${STATS.profileHref(p.username)}" class="legend-card ${idx === 0 ? 'rank-1' : ''}">
          <div class="legend-rank-chip" style="background:${idx === 0 ? '#FFD93D' : idx === 1 ? '#E2E8F0' : idx === 2 ? '#FDBA74' : '#FFE3F0'};">
            #${idx + 1} ${idx === 0 ? 'CHAMPION' : 'LEGEND'}
          </div>
          ${STATS.safeHelmImg(p.username, p.username, 'legend-avatar')}
          <div class="legend-name">${SHARED.esc(p.username)}</div>
          <div class="legend-stats-mini">
            ${p.hasPluginStats
              ? `<div class="legend-stat-pill"><span>Balance</span><span>${STATS.fmtCurrencyOrDash(p.money)}</span></div>
                 <div class="legend-stat-pill"><span>Kills</span><span>${STATS.fmtIntOrDash(p.kills)}</span></div>
                 <div class="legend-stat-pill"><span>Playtime</span><span>${STATS.fmtPlaytimeOrDash(p.playtime_minutes)}</span></div>`
              : `<div class="legend-stat-pill"><span>Status</span><span>${p.is_online ? 'ONLINE NOW' : SHARED.esc(p.server_rank)}</span></div>
                 <div class="legend-stat-pill"><span>Votes</span><span>${SHARED.formatInt(p.votes_total || 0)}</span></div>`
            }
          </div>
          <div class="legend-details-link">Profile Details &rarr;</div>
        </a>`
      )
      .join('');
  }

  function updateHomeLiveCounts() {
    const mc = SHARED.live.mc;
    const dc = SHARED.live.discord;
    const mcDisplay = mc.loading ? '...' : SHARED.formatInt(mc.playersOnline);
    const dcOnDisplay = dc.loading ? '...' : SHARED.formatInt(dc.online);
    const dcTotDisplay = dc.loading ? '...' : SHARED.formatInt(dc.total);

    const el = id => document.getElementById(id);
    if (el('heroMcCount')) el('heroMcCount').textContent = mcDisplay;
    if (el('heroDcOnline')) el('heroDcOnline').textContent = dcOnDisplay;
    if (el('heroDcTotal')) el('heroDcTotal').textContent = dcTotDisplay;
    if (el('heroBadgeTag')) el('heroBadgeTag').textContent = `${CFG.tagline} \u2022 JAVA ${mc.version || CFG.versionLabel}`;
    if (el('heroIpMeta')) el('heroIpMeta').textContent = `SERVER IP \u2022 ${mc.online ? 'ONLINE' : 'CHECKING'} (${mcDisplay}/${SHARED.formatInt(mc.maxPlayers)})`;
    if (el('dcWidgetOnline')) el('dcWidgetOnline').textContent = dcOnDisplay;
    if (el('dcWidgetTotal')) el('dcWidgetTotal').textContent = dcTotDisplay;
    if (el('dcGuildName')) el('dcGuildName').textContent = dc.guildName || 'LycheeMC';
    if (el('dcExtraCount')) el('dcExtraCount').textContent = dc.total > 3 ? `+${SHARED.formatInt(dc.total - 3)} community members` : 'Live Discord community';

    const dcIcon = el('dcGuildIcon');
    if (dcIcon && dc.iconUrl) dcIcon.src = dc.iconUrl;

    const avatarsWrap = el('heroOnlineAvatars');
    if (avatarsWrap) {
      const online = (mc.onlinePlayers || []).slice(0, 4);
      const extra = Math.max(0, (mc.playersOnline || 0) - online.length);
      avatarsWrap.innerHTML = online.length
        ? `<div class="avatar-stack">${online.map(p => STATS.safeHelmImg(p.username, p.username)).join('')}</div>${extra > 0 ? `<span class="avatar-more-pill">+${extra} MORE</span>` : ''}`
        : `<span class="avatar-more-pill">${mc.playersOnline > 0 ? `${mcDisplay} online now` : 'Ready to join'}</span>`;
    }
  }

  function initStaticSections() {
    const featGrid = document.getElementById('homeFeaturesGrid');
    if (featGrid) {
      featGrid.innerHTML = CFG.features
        .map(f => `
          <div class="neo-card feature-card">
            <div class="feature-icon-box" style="background:${f.color};">${SHARED.iconSvg(f.icon)}</div>
            <div><h3>${SHARED.esc(f.title)}</h3><p>${SHARED.esc(f.desc)}</p></div>
          </div>`)
        .join('');
    }

    const faqList = document.getElementById('homeFaqList');
    if (faqList) {
      const renderFaq = () => {
        faqList.innerHTML = CFG.faq
          .map((item, idx) => `
            <div class="faq-item ${openFaqIndex === idx ? 'open' : ''}">
              <button type="button" class="faq-trigger" data-faq="${idx}" aria-expanded="${openFaqIndex === idx}">
                <span>${SHARED.esc(item.q)}</span><span class="faq-chevron">&#9662;</span>
              </button>
              <div class="faq-body">${SHARED.esc(item.a)}</div>
            </div>`)
          .join('');
        faqList.querySelectorAll('[data-faq]').forEach(btn => {
          btn.addEventListener('click', () => {
            const i = Number(btn.getAttribute('data-faq'));
            openFaqIndex = openFaqIndex === i ? -1 : i;
            renderFaq();
          });
        });
      };
      renderFaq();
    }

    const dotsWrap = document.getElementById('galleryDots');
    if (dotsWrap) {
      dotsWrap.innerHTML = GALLERY_SLIDES
        .map((s, i) => `<button type="button" class="gallery-dot ${i === 0 ? 'active' : ''}" data-slide="${i}" aria-label="Slide ${i + 1}: ${SHARED.esc(s.title)}"></button>`)
        .join('');
      dotsWrap.querySelectorAll('[data-slide]').forEach(dot => {
        dot.addEventListener('click', () => { galleryIndex = Number(dot.getAttribute('data-slide')); renderGallery(); });
      });
    }

    document.getElementById('galleryPrevBtn')?.addEventListener('click', () => {
      galleryIndex = (galleryIndex - 1 + GALLERY_SLIDES.length) % GALLERY_SLIDES.length;
      renderGallery();
    });
    document.getElementById('galleryNextBtn')?.addEventListener('click', () => {
      galleryIndex = (galleryIndex + 1) % GALLERY_SLIDES.length;
      renderGallery();
    });
    document.getElementById('galleryDetailBtn')?.addEventListener('click', () => {
      const s = GALLERY_SLIDES[galleryIndex % GALLERY_SLIDES.length];
      document.getElementById('galleryModalImg').src = s.image;
      document.getElementById('galleryModalTitle').textContent = s.title;
      document.getElementById('galleryModalDesc').textContent = s.desc;
      SHARED.openModal('galleryModal');
    });
    document.getElementById('ambientToggleBtn')?.addEventListener('click', toggleAmbient);

    const copyCard = document.getElementById('heroCopyIpCard');
    const copyBtn = document.getElementById('heroCopyBtn');
    if (copyCard && copyBtn) {
      const doCopy = () => {
        SHARED.copyText(CFG.ip, `Copied ${CFG.ip} (Port ${CFG.port})`);
        copyBtn.classList.add('copied');
        copyBtn.innerHTML = SHARED.iconSvg('check');
        setTimeout(() => { copyBtn.classList.remove('copied'); copyBtn.innerHTML = SHARED.iconSvg('copy'); }, 1800);
      };
      copyCard.addEventListener('click', doCopy);
      copyCard.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); doCopy(); } });
    }

    document.getElementById('heroPlayBtn')?.addEventListener('click', SHARED.openPlayModal);
    document.getElementById('soonPlayModalBtn')?.addEventListener('click', SHARED.openPlayModal);

    const clientTabs = document.querySelectorAll('.client-tab-btn');
    const clientDlBtn = document.getElementById('clientPromoDownloadBtn');
    const clientDlLabel = document.getElementById('clientPromoDownloadLabel');
    const clientMeta = document.getElementById('clientPromoMeta');
    clientTabs.forEach(tab => {
      tab.addEventListener('click', () => {
        clientTabs.forEach(t => {
          const active = t === tab;
          t.classList.toggle('active', active);
          t.setAttribute('aria-selected', String(active));
        });
        if (clientDlBtn && tab.dataset.clientUrl) clientDlBtn.href = tab.dataset.clientUrl;
        if (clientDlLabel && tab.dataset.clientLabel) clientDlLabel.textContent = tab.dataset.clientLabel;
        if (clientMeta && tab.dataset.clientMeta) clientMeta.innerHTML = tab.dataset.clientMeta;
      });
    });

    const profBtns = document.querySelectorAll('.client-prof-btn');
    const previewStage = document.getElementById('clientPreviewStage');
    const previewJvm = document.getElementById('clientPreviewJvm');
    const previewName = document.getElementById('clientPreviewName');
    const previewNote = document.getElementById('clientPreviewNote');
    profBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        profBtns.forEach(b => {
          const active = b === btn;
          b.classList.toggle('active', active);
          b.setAttribute('aria-selected', String(active));
        });
        if (previewStage) {
          previewStage.classList.add('is-switching');
          setTimeout(() => {
            if (previewJvm && btn.dataset.profJvm) previewJvm.innerHTML = btn.dataset.profJvm;
            if (previewName && btn.dataset.profName) previewName.textContent = btn.dataset.profName;
            if (previewNote && btn.dataset.profNote) previewNote.textContent = btn.dataset.profNote;
            previewStage.classList.remove('is-switching');
          }, 120);
        }
      });
    });
  }

  initStaticSections();
  renderGallery();
  renderTop5Legends();
  updateHomeLiveCounts();

  SHARED.onStatusUpdate(() => {
    updateHomeLiveCounts();
    renderTop5Legends();
  });

  STATS.fetchRemoteLeaderboard().then(renderTop5Legends);
})();
