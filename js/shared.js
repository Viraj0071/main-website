/* ============================================================================
   GLOWCRYSTAL SHARED LAYOUT, HEADER/FOOTER, LIVE COUNTS & UTILITIES
   Loaded by every main website page (~8KB). Heavy page modules are split out.
   ============================================================================ */
(function () {
  const CFG = window.GLOWCRYSTAL_CONFIG;

  const live = {
    mc: {
      loading: true,
      online: true,
      playersOnline: 0,
      maxPlayers: 2026,
      version: CFG.versionLabel,
      motd: 'GlowCrystal [1.21-26.2] • SEASON 3 BEGINS',
      onlinePlayers: [],
      source: 'connecting'
    },
    discord: {
      loading: true,
      online: 0,
      total: 0,
      guildName: 'GlowCrystal - S3 Launched!',
      iconUrl: 'assets/branding/logo-badge.png',
      source: 'connecting'
    }
  };

  const listeners = new Set();

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatInt(n) {
    return Number(n || 0).toLocaleString('en-US');
  }

  function showToast(msg) {
    const toastPill = document.getElementById('toastPill');
    if (!toastPill) return;
    toastPill.textContent = msg;
    toastPill.classList.add('show');
    clearTimeout(toastPill._t);
    toastPill._t = setTimeout(() => toastPill.classList.remove('show'), 2500);
  }

  function copyText(text, customNotice) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        () => showToast(customNotice || `Copied ${text}!`),
        () => fallbackCopy(text, customNotice)
      );
    } else {
      fallbackCopy(text, customNotice);
    }
  }

  function fallbackCopy(text, customNotice) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch (_) {}
    document.body.removeChild(ta);
    showToast(customNotice || `Copied ${text}!`);
  }

  function iconSvg(name) {
    const icons = {
      sparkles: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.9 5.8L20 10.7l-5.8 1.9L12 19l-1.9-6.4L4 10.7l6.1-1.9L12 3z"/></svg>',
      globe: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>',
      shield: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
      copy: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
      check: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
      play: '<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"/></svg>',
      wallet: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="20" height="14" rx="3"/><path d="M16 12h4"/></svg>',
      star: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><polygon points="12 2 15.1 8.3 22 9.3 17 14.1 18.2 21 12 17.8 5.8 21 7 14.1 2 9.3 8.9 8.3 12 2"/></svg>',
      users: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
      swords: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="14.5 17.5 3 6 3 3 6 3 17.5 14.5"/><line x1="13" y1="19" x2="19" y2="13"/><line x1="16" y1="16" x2="20" y2="20"/></svg>',
      clock: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>',
      ghost: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 10h.01"/><path d="M15 10h.01"/><path d="M12 2a8 8 0 0 0-8 8v12l3-3 2.5 2.5L12 19l2.5 2.5L17 19l3 3V10a8 8 0 0 0-8-8z"/></svg>',
      pickaxe: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 5.5L19 10"/><path d="M5 19l9-9"/><path d="M11 4c3 0 6 1.5 8 4-1.5 2-2.5 3-3.5 5"/></svg>',
      layers: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>',
      skull: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="12" r="1"/><circle cx="15" cy="12" r="1"/><path d="M8 20v2h8v-2"/><path d="M12.5 17l-.5-1-.5 1h1z"/><path d="M16 20a2 2 0 0 0 1.56-3.25 8 8 0 1 0-11.12 0A2 2 0 0 0 8 20"/></svg>'
    };
    return icons[name] || icons.sparkles;
  }

  function detectActivePage() {
    const file = (window.location.pathname.split('/').pop() || 'index.html').toLowerCase();
    if (file === '' || file === 'index.html') return 'home';
    if (file.startsWith('leaderboard')) return 'leaderboard';
    if (file.startsWith('profile')) return 'leaderboard';
    if (file.startsWith('patron')) return 'patrons';
    if (file.startsWith('vote')) return 'vote';
    if (file.startsWith('rule')) return 'rules';
    if (file.startsWith('support') || file.startsWith('contact')) return 'support';
    return '';
  }

  function injectChrome() {
    const active = detectActivePage();
    const isHome = active === 'home';
    const P = CFG.pages;

    const headerMount = document.getElementById('siteHeaderMount');
    if (headerMount) {
      headerMount.innerHTML = `
        <header class="site-header ${isHome ? '' : 'is-compact'}" id="siteHeader">
          <div class="nav-shell">
            <div class="nav-bar-full">
              <div style="display:flex; align-items:center; gap:12px;">
                <a href="${P.home}" class="nav-brand">
                  <img src="assets/branding/logo.png" alt="GlowCrystal Logo">
                  <span class="nav-brand-text">GLOWCRYSTAL</span>
                </a>
                <div class="nav-live-pill" id="navLivePill" title="Players Online Now">
                  <span class="pulse-dot green"></span>
                  <span id="navOnlineCount">--</span>
                  <span style="opacity:.75; font-size:11px;">ONLINE</span>
                </div>
              </div>

              <nav aria-label="Main navigation">
                <ul class="nav-links" id="navLinks">
                  <li><a href="${P.home}" class="nav-link ${active === 'home' ? 'active' : ''}">Home</a></li>
                  <li><a href="${P.leaderboard}" class="nav-link ${active === 'leaderboard' ? 'active' : ''}">Leaderboard</a></li>
                  <li><a href="${P.patrons}" class="nav-link ${active === 'patrons' ? 'active' : ''}">Patrons</a></li>
                  <li><a href="${P.vote}" class="nav-link ${active === 'vote' ? 'active' : ''}">Vote</a></li>
                  <li><a href="${P.rules}" class="nav-link ${active === 'rules' ? 'active' : ''}">Rules</a></li>
                  <li><a href="${P.support}" class="nav-link ${active === 'support' ? 'active' : ''}">Support</a></li>
                  <li><a href="${P.client}" target="_blank" rel="noopener noreferrer" class="nav-link">Client</a></li>
                </ul>
              </nav>

              <div class="nav-actions">
                <a href="${P.store}" class="nav-store-btn">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>
                  <span>Store</span>
                </a>
                <button type="button" class="nav-hamburger" id="hamburgerBtn" aria-label="Open menu">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"><line x1="4" y1="6" x2="20" y2="6"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="18" x2="20" y2="18"/></svg>
                </button>
              </div>
            </div>
            <div class="xmas-main-lights" id="xmasMainLights" aria-hidden="true"></div>
            <a href="${P.store}" class="xmas-promo-strip">
              <span>🎄 <strong>CHRISTMAS SALE:</strong> Use code <code>CHRISTMAS25</code> for <strong>25% OFF</strong> on <strong>store.glowcrystal.fun</strong> &rarr;</span>
            </a>
          </div>
        </header>

        <div class="nav-overlay" id="navOverlay" aria-hidden="true">
          <button type="button" class="nav-overlay-close" id="closeOverlayBtn" aria-label="Close navigation menu">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
          <div style="margin-bottom:18px; text-align:center;">
            <img src="assets/branding/logo.png" alt="GlowCrystal" style="width:86px; height:86px; margin:0 auto; filter:drop-shadow(3px 3px 0 #2A0820);">
          </div>
          <div class="nav-overlay-stack">
            <a href="${P.home}" class="nav-overlay-item ${active === 'home' ? 'active' : ''}"><span>Home</span><span>&rarr;</span></a>
            <a href="${P.leaderboard}" class="nav-overlay-item ${active === 'leaderboard' ? 'active' : ''}"><span>Leaderboard</span><span>&rarr;</span></a>
            <a href="${P.patrons}" class="nav-overlay-item ${active === 'patrons' ? 'active' : ''}"><span>Patrons</span><span>&rarr;</span></a>
            <a href="${P.vote}" class="nav-overlay-item ${active === 'vote' ? 'active' : ''}"><span>Vote</span><span>&rarr;</span></a>
            <a href="${P.rules}" class="nav-overlay-item ${active === 'rules' ? 'active' : ''}"><span>Rules</span><span>&rarr;</span></a>
            <a href="${P.support}" class="nav-overlay-item ${active === 'support' ? 'active' : ''}"><span>Support</span><span>&rarr;</span></a>
            <a href="${P.client}" target="_blank" rel="noopener noreferrer" class="nav-overlay-item"><span>GlowCrystal Client</span><span>&nearr;</span></a>
            <a href="${P.store}" class="nav-overlay-item store-highlight"><span>The Store</span><span>&rarr;</span></a>
          </div>
        </div>
      `;
    }

    const footerMount = document.getElementById('siteFooterMount');
    if (footerMount) {
      footerMount.innerHTML = `
        <footer class="site-footer">
          <div class="container">
            <div class="footer-grid">
              <div>
                <a href="${P.home}" style="display:inline-flex; align-items:center; gap:12px;">
                  <img src="assets/branding/logo.png" alt="GlowCrystal Logo" style="width:58px; height:58px; filter:drop-shadow(2px 2px 0 #2A0820);">
                  <div>
                    <div style="font-weight:900; font-size:22px; letter-spacing:-0.02em;">GLOWCRYSTAL</div>
                    <div class="mono" style="font-size:12px; font-weight:700; color:var(--glowcrystal-berry);">${CFG.ip} &bull; Port ${CFG.port}</div>
                  </div>
                </a>
                <p style="margin-top:12px; max-width:390px; color:var(--ink-soft); font-weight:600; font-size:14.5px;">
                  The sweetest Minecraft 1.21+ survival &amp; economy adventure. Built for fun, community events, raiding, custom crates, and fair play across India &amp; Asia.
                </p>
                <div class="social-squares">
                  <a href="${CFG.discord.url}" target="_blank" rel="noopener noreferrer" class="social-square" title="Join GlowCrystal Discord" aria-label="Discord">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994.021-.041.001-.09-.041-.106a13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03z"/></svg>
                  </a>
                  <a href="${P.vote}" class="social-square" title="Vote for GlowCrystal" aria-label="Vote">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
                  </a>
                  <a href="${P.store}" class="social-square" title="GlowCrystal Store" aria-label="Store">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>
                  </a>
                </div>
              </div>

              <div>
                <div class="footer-col-title">Navigation</div>
                <ul class="footer-links">
                  <li><a href="${P.leaderboard}">Legends List</a></li>
                  <li><a href="${P.vote}">Vote &amp; Top Voters</a></li>
                  <li><a href="${P.patrons}">Patrons Hall</a></li>
                  <li><a href="${P.store}">The Store</a></li>
                  <li><a href="${P.support}">Support Hub</a></li>
                </ul>
              </div>

              <div>
                <div class="footer-col-title">Legal &amp; Fair Play</div>
                <ul class="footer-links">
                  <li><a href="${P.rules}">Server Rules</a></li>
                  <li><a href="${P.terms}">Terms of Service</a></li>
                  <li><a href="${P.privacy}">Privacy Policy</a></li>
                </ul>
              </div>
            </div>

            <div class="footer-bottom-bar">
              <div style="display:flex; align-items:center; gap:9px;">
                <span class="pulse-dot red"></span>
                <span>ACTIVE PLAYERS RIGHT NOW: <strong id="footerLivePlayers">--</strong> MC &bull; <strong id="footerLiveDiscord">--</strong> DISCORD</span>
              </div>
              <div>&copy; 2026 GLOWCRYSTAL NETWORK. NOT AN OFFICIAL MINECRAFT PRODUCT.</div>
            </div>
          </div>
        </footer>
        <div class="toast-pill" id="toastPill"></div>
      `;
    }

    const playModalMount = document.getElementById('playModalMount');
    if (playModalMount) {
      playModalMount.innerHTML = `
        <div class="modal-backdrop" id="playModal" role="dialog" aria-modal="true" aria-labelledby="playModalTitle">
          <div class="modal-card">
            <button type="button" class="modal-close-btn" data-close-modal="playModal" aria-label="Close modal">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            </button>
            <div class="pill-badge pill-pink" style="margin-bottom:10px;">CONNECTION MAINFRAME</div>
            <h2 id="playModalTitle" style="font-size:30px; font-weight:900; text-transform:uppercase; letter-spacing:-0.02em;">Start Your Quest</h2>
            <p style="color:var(--ink-soft); font-weight:600; font-size:14px; margin-top:4px;">
              <span id="modalOnlineText">Loading live status...</span> &bull; ${esc(CFG.region)}
            </p>

            <div class="conn-row">
              <div>
                <div style="font-size:11px; font-weight:900; letter-spacing:.1em; color:var(--ink-muted);">JAVA EDITION ADDRESS (<span id="modalVersionText">${esc(CFG.versionLabel)}</span>)</div>
                <div class="mono" style="font-size:19px; font-weight:800;">${CFG.ip}</div>
              </div>
              <button type="button" class="neo-btn neo-btn-red" data-copy="${CFG.ip}">Copy IP</button>
            </div>

            <div class="conn-row">
              <div>
                <div style="font-size:11px; font-weight:900; letter-spacing:.1em; color:var(--ink-muted);">DIRECT IP &amp; PORT (PORT ${CFG.port})</div>
                <div class="mono" style="font-size:17px; font-weight:800;">${CFG.ip}:${CFG.port}</div>
              </div>
              <button type="button" class="neo-btn neo-btn-yellow" data-copy="${CFG.ip}:${CFG.port}">Copy IP:Port</button>
            </div>

            <div class="conn-row">
              <div>
                <div style="font-size:11px; font-weight:900; letter-spacing:.1em; color:var(--ink-muted);">BEDROCK / PORT INFO</div>
                <div class="mono" style="font-size:16px; font-weight:800;">IP: ${CFG.ip} &bull; Port: ${CFG.port}</div>
              </div>
              <button type="button" class="neo-btn neo-btn-white" data-copy="${CFG.port}">Copy Port</button>
            </div>

            <div style="display:flex; gap:12px; flex-wrap:wrap; margin-top:20px;">
              <a href="${CFG.discord.url}" target="_blank" rel="noopener noreferrer" class="neo-btn neo-btn-mint" style="flex:1;">
                Join Discord Community &rarr;
              </a>
              <a href="${P.rules}" class="neo-btn neo-btn-white">Read Rules</a>
            </div>
          </div>
        </div>
      `;
    }

    document.querySelectorAll('[data-store-link]').forEach(el => {
      el.setAttribute('href', P.store);
    });

    bindChromeEvents(isHome);
  }

  function bindChromeEvents(isHome) {
    const siteHeader = document.getElementById('siteHeader');
    const navOverlay = document.getElementById('navOverlay');

    const updateScroll = () => {
      if (!siteHeader) return;
      siteHeader.classList.toggle('is-compact', !isHome || window.scrollY > 110);
    };
    window.addEventListener('scroll', updateScroll, { passive: true });
    updateScroll();

    const toggleOverlay = open => {
      if (!navOverlay) return;
      navOverlay.classList.toggle('open', open);
      navOverlay.setAttribute('aria-hidden', String(!open));
    };

    document.getElementById('hamburgerBtn')?.addEventListener('click', () => toggleOverlay(true));
    document.getElementById('closeOverlayBtn')?.addEventListener('click', () => toggleOverlay(false));

    document.querySelectorAll('[data-close-modal]').forEach(btn => {
      btn.addEventListener('click', () => closeModal(btn.getAttribute('data-close-modal')));
    });

    document.querySelectorAll('.modal-backdrop').forEach(backdrop => {
      if (backdrop.id === 'compareModal') return;
      backdrop.addEventListener('click', e => {
        if (e.target === backdrop) closeModal(backdrop.id);
      });
    });

    document.querySelectorAll('[data-copy]').forEach(btn => {
      btn.addEventListener('click', () => copyText(btn.getAttribute('data-copy')));
    });

    window.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        toggleOverlay(false);
        closeModal('playModal');
        closeModal('galleryModal');
      }
    });
  }

  function openModal(id) {
    document.getElementById(id)?.classList.add('open');
  }

  function closeModal(id) {
    document.getElementById(id)?.classList.remove('open');
  }

  function openPlayModal() {
    const modalOnline = document.getElementById('modalOnlineText');
    const modalVer = document.getElementById('modalVersionText');
    if (modalOnline) {
      modalOnline.textContent = `${formatInt(live.mc.playersOnline)} / ${formatInt(live.mc.maxPlayers)} Players Online`;
    }
    if (modalVer) {
      modalVer.textContent = live.mc.version || CFG.versionLabel;
    }
    openModal('playModal');
  }

  function updateChromeCounts() {
    const mcDisplay = live.mc.loading ? '...' : formatInt(live.mc.playersOnline);
    const dcDisplay = live.discord.loading ? '...' : formatInt(live.discord.online);

    const navCount = document.getElementById('navOnlineCount');
    if (navCount) navCount.textContent = mcDisplay;

    const footMc = document.getElementById('footerLivePlayers');
    const footDc = document.getElementById('footerLiveDiscord');
    if (footMc) footMc.textContent = mcDisplay;
    if (footDc) footDc.textContent = dcDisplay;
  }

  async function fetchJsonWithTimeout(url, timeoutMs = 7500) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch(url, { signal: controller.signal });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } finally {
      clearTimeout(timer);
    }
  }

  async function fetchMcStatus() {
    const fallbackTarget = `${CFG.srvTargetFallback}:${CFG.port}`;
    const endpoints = [
      { type: 'mcstatus', url: `https://api.mcstatus.io/v2/status/java/${encodeURIComponent(CFG.ip)}` },
      { type: 'mcsrvstat', url: `https://api.mcsrvstat.us/3/${encodeURIComponent(CFG.ip)}` },
      { type: 'mcstatus', url: `https://api.mcstatus.io/v2/status/java/${encodeURIComponent(fallbackTarget)}` }
    ];
    for (const ep of endpoints) {
      try {
        const data = await fetchJsonWithTimeout(ep.url, 7000);
        if (ep.type === 'mcstatus' && data && typeof data.online === 'boolean') {
          const list = Array.isArray(data.players?.list)
            ? data.players.list.map(pl => ({ username: pl.name_clean || pl.name_raw || pl.name || 'Player', uuid: pl.uuid || '' }))
            : [];
          live.mc = {
            loading: false,
            online: data.online,
            playersOnline: Number(data.players?.online ?? 0),
            maxPlayers: Number(data.players?.max ?? 2026),
            version: data.version?.name_clean || CFG.versionLabel,
            motd: data.motd?.clean || 'GlowCrystal Season 3',
            onlinePlayers: list,
            source: 'mcstatus.io'
          };
          return live.mc;
        }
        if (ep.type === 'mcsrvstat' && data && typeof data.online === 'boolean') {
          const list = Array.isArray(data.players?.list)
            ? data.players.list.map(pl => ({ username: typeof pl === 'string' ? pl : (pl.name || 'Player'), uuid: typeof pl === 'object' ? (pl.uuid || '') : '' }))
            : [];
          live.mc = {
            loading: false,
            online: data.online,
            playersOnline: Number(data.players?.online ?? 0),
            maxPlayers: Number(data.players?.max ?? 2026),
            version: data.version || CFG.versionLabel,
            motd: Array.isArray(data.motd?.clean) ? data.motd.clean.join(' ') : 'GlowCrystal Season 3',
            onlinePlayers: list,
            source: 'mcsrvstat.us'
          };
          return live.mc;
        }
      } catch (_) {}
    }
    live.mc.loading = false;
    live.mc.source = 'unreachable';
    return live.mc;
  }

  async function fetchDiscordStatus() {
    try {
      const data = await fetchJsonWithTimeout(
        `https://discord.com/api/v10/invites/${encodeURIComponent(CFG.discord.inviteCode)}?with_counts=true`,
        7000
      );
      const guild = data.guild || {};
      const iconUrl = guild.id && guild.icon
        ? `https://cdn.discordapp.com/icons/${guild.id}/${guild.icon}.png?size=128`
        : 'assets/branding/logo-badge.png';
      live.discord = {
        loading: false,
        online: Number(data.approximate_presence_count ?? data.profile?.online_count ?? 0),
        total: Number(data.approximate_member_count ?? data.profile?.member_count ?? 0),
        guildName: guild.name || 'GlowCrystal Discord',
        iconUrl,
        source: 'discord.com'
      };
      return live.discord;
    } catch (_) {
      live.discord.loading = false;
      live.discord.source = 'fallback';
      return live.discord;
    }
  }

  async function pollLiveStatus() {
    await Promise.all([fetchMcStatus(), fetchDiscordStatus()]);
    updateChromeCounts();
    listeners.forEach(fn => {
      try { fn(live); } catch (_) {}
    });
  }

  function onStatusUpdate(fn) {
    listeners.add(fn);
  }

  function initChristmasMainEffects() {
    if ((location.protocol === 'http:' || location.protocol === 'https:') && location.hostname !== 'localhost' && location.hostname !== '127.0.0.1') {
      const p = location.pathname;
      if (p.endsWith('/index.html')) {
        history.replaceState(null, '', p.slice(0, -10) + location.search + location.hash);
      } else if (p.endsWith('.html')) {
        history.replaceState(null, '', p.slice(0, -5) + location.search + location.hash);
      }
    }
    document.documentElement.setAttribute('data-theme', 'dark');

    const lights = document.getElementById('xmasMainLights');
    if (lights && !lights.childElementCount) {
      const colors = ['red', 'gold', 'green', 'cyan'];
      const count = Math.min(44, Math.max(18, Math.floor(window.innerWidth / 34)));
      lights.innerHTML = Array.from({ length: count }, (_, i) => `<span class="xmas-main-bulb ${colors[i % colors.length]}" style="animation-delay:${(i % 4) * 0.35}s"></span>`).join('');
    }

    if (!document.getElementById('xmasMainSnow')) {
      const canvas = document.createElement('canvas');
      canvas.id = 'xmasMainSnow';
      canvas.className = 'xmas-snow-canvas';
      canvas.setAttribute('aria-hidden', 'true');
      document.body.prepend(canvas);
      const ctx = canvas.getContext && canvas.getContext('2d');
      if (ctx) {
        const resize = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; };
        resize();
        window.addEventListener('resize', resize);
        const flakes = Array.from({ length: 55 }, () => ({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          r: 1.2 + Math.random() * 2.4,
          v: 0.4 + Math.random() * 1.0,
          dx: (Math.random() - 0.5) * 0.4
        }));
        const step = () => {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
          for (const f of flakes) {
            ctx.beginPath();
            ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
            ctx.fill();
            f.y += f.v;
            f.x += f.dx;
            if (f.y > canvas.height) { f.y = -4; f.x = Math.random() * canvas.width; }
            if (f.x > canvas.width) f.x = 0;
            if (f.x < 0) f.x = canvas.width;
          }
          requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      }
    }
  }

  function initGlowCrystalAiAssistant() {
    if (document.getElementById('glowcrystalAiRoot')) return;
    const root = document.createElement('div');
    root.id = 'glowcrystalAiRoot';
    root.className = 'glowcrystal-ai-root';
    root.innerHTML = `
      <div class="glowcrystal-ai-panel" id="glowcrystalAiPanel" aria-hidden="true">
        <div class="glowcrystal-ai-head">
          <div style="display:flex; align-items:center; gap:10px;">
            <span class="glowcrystal-ai-avatar">🎄</span>
            <div>
              <div style="font-weight:900; font-size:14px;">GlowCrystalAI Assistant</div>
              <div style="font-size:11px; opacity:.85;">Online &bull; Ask anything about GlowCrystal</div>
            </div>
          </div>
          <button type="button" class="glowcrystal-ai-close" id="glowcrystalAiClose" aria-label="Close AI Assistant">&times;</button>
        </div>
        <div class="glowcrystal-ai-msgs" id="glowcrystalAiMsgs">
          <div class="glowcrystal-ai-msg bot">
            Hey! 👋 I'm <strong>GlowCrystalAI</strong>. Ask me about server IP/port, ranks, <strong>CHRISTMAS25</strong> promo, voting, rules, or live players!
          </div>
        </div>
        <div class="glowcrystal-ai-chips">
          <button type="button" class="glowcrystal-ai-chip" data-ai-q="How do I join?">How to join?</button>
          <button type="button" class="glowcrystal-ai-chip" data-ai-q="Any promo code?">Promo code</button>
          <button type="button" class="glowcrystal-ai-chip" data-ai-q="What ranks are in the store?">Ranks &amp; Store</button>
          <button type="button" class="glowcrystal-ai-chip" data-ai-q="How many players are online?">Players online</button>
        </div>
        <form class="glowcrystal-ai-form" id="glowcrystalAiForm">
          <input type="text" id="glowcrystalAiInput" placeholder="Ask GlowCrystalAI..." autocomplete="off" required>
          <button type="submit">Send</button>
        </form>
      </div>
      <button type="button" class="glowcrystal-ai-fab" id="glowcrystalAiFab" aria-label="Open GlowCrystalAI Assistant">
        <span>🤖</span>
        <span>Ask GlowCrystalAI</span>
      </button>
    `;
    document.body.appendChild(root);

    const panel = document.getElementById('glowcrystalAiPanel');
    const msgs = document.getElementById('glowcrystalAiMsgs');
    const input = document.getElementById('glowcrystalAiInput');
    const toggle = (open) => {
      const next = typeof open === 'boolean' ? open : !panel.classList.contains('open');
      panel.classList.toggle('open', next);
      panel.setAttribute('aria-hidden', next ? 'false' : 'true');
      if (next) setTimeout(() => input && input.focus(), 60);
    };

    const replyFor = (q) => {
      const t = q.toLowerCase();
      if (/ip|join|connect|port|bedrock|java|version|server/.test(t)) {
        return `Connect on <strong>play.glowcrystal.fun</strong> (Port <strong>19132</strong>) using Java or Bedrock <strong>1.21+</strong>!`;
      }
      if (/promo|discount|coupon|christmas|sale|code|25/.test(t)) {
        return `🎄 Use promo code <strong>CHRISTMAS25</strong> in your cart on <a href="https://store.glowcrystal.fun" target="_blank" rel="noopener">store.glowcrystal.fun</a> for <strong>25% OFF</strong> any item!`;
      }
      if (/rank|store|buy|price|key|shard|card|upi|pay/.test(t)) {
        return `Ranks start at <strong>₹49</strong> (PREMIUM ₹49, OCEAN ₹99, COCONUT ₹149, TURTLE ₹199, GLOWCRYSTAL+ ₹249), plus Crate Keys &amp; Shards. Pay via <strong>UPI/FamPay QR</strong> or <strong>Credit/Debit Card</strong> at <a href="https://store.glowcrystal.fun" target="_blank" rel="noopener">store.glowcrystal.fun</a>!`;
      }
      if (/online|player|status|discord|member/.test(t)) {
        return `Right now there are <strong>${formatInt(live.mc.playersOnline)}</strong> players online on <strong>play.glowcrystal.fun</strong> and <strong>${formatInt(live.discord.online)}</strong> active in Discord (${formatInt(live.discord.total)} members).`;
      }
      if (/vote|reward|voter/.test(t)) {
        return `Vote daily on all 5 sites at <a href="/vote">glowcrystal.fun/vote</a> to earn Vote Keys, Coins, XP Boosts &amp; climb the Top Voters board!`;
      }
      if (/rule|grief|hack|xray|ban|trap/.test(t)) {
        return `Hacked clients, x-ray, dupes, and exploits are strictly banned. Griefing and TP trapping are allowed in survival! See full rules at <a href="/rules">glowcrystal.fun/rules</a>.`;
      }
      if (/client|launcher|download|fps|sodium/.test(t)) {
        return `Download <strong>GlowCrystal Client</strong> (auto Java + Sodium FPS + play.glowcrystal.fun pre-pinned) at <a href="https://client.glowcrystal.fun" target="_blank" rel="noopener">client.glowcrystal.fun</a>!`;
      }
      if (/support|help|ticket|staff|bug|refund/.test(t)) {
        return `Need staff help or billing support? Open a ticket on our <a href="${CFG.discord.url}" target="_blank" rel="noopener">Discord</a> or visit <a href="/support">glowcrystal.fun/support</a>.`;
      }
      return `I can help with <strong>IP &amp; Port (19132)</strong>, <strong>CHRISTMAS25 (25% off)</strong>, <strong>Store &amp; Cards/UPI</strong>, <strong>Voting</strong>, <strong>Rules</strong>, and <strong>GlowCrystal Client</strong>. Try asking about one of those!`;
    };

    const sendQ = (text) => {
      const q = String(text || '').trim();
      if (!q) return;
      const uDiv = document.createElement('div');
      uDiv.className = 'glowcrystal-ai-msg user';
      uDiv.textContent = q;
      msgs.appendChild(uDiv);
      const bDiv = document.createElement('div');
      bDiv.className = 'glowcrystal-ai-msg bot';
      bDiv.innerHTML = replyFor(q);
      msgs.appendChild(bDiv);
      msgs.scrollTop = msgs.scrollHeight;
    };

    document.getElementById('glowcrystalAiFab')?.addEventListener('click', () => toggle());
    document.getElementById('glowcrystalAiClose')?.addEventListener('click', () => toggle(false));
    root.querySelectorAll('[data-ai-q]').forEach(btn => {
      btn.addEventListener('click', () => sendQ(btn.getAttribute('data-ai-q')));
    });
    document.getElementById('glowcrystalAiForm')?.addEventListener('submit', e => {
      e.preventDefault();
      sendQ(input.value);
      input.value = '';
    });
  }

  injectChrome();
  initChristmasMainEffects();
  initGlowCrystalAiAssistant();
  updateChromeCounts();
  pollLiveStatus();
  setInterval(pollLiveStatus, CFG.refreshIntervalMs);

  window.GLOWCRYSTAL_SHARED = {
    live,
    esc,
    formatInt,
    iconSvg,
    showToast,
    copyText,
    openModal,
    closeModal,
    openPlayModal,
    fetchJsonWithTimeout,
    onStatusUpdate
  };
})();
