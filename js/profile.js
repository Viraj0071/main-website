/* ============================================================================
   GLOWCRYSTAL PLAYER PROFILE & BATTLE CARD COMPARE SCRIPT (profile.html only)
   ============================================================================ */
(function () {
  const CFG = window.GLOWCRYSTAL_CONFIG;
  const SHARED = window.GLOWCRYSTAL_SHARED;
  const STATS = window.GLOWCRYSTAL_STATS;

  const params = new URLSearchParams(window.location.search);
  const requestedIgn = (params.get('ign') || '').trim();

  let compareTargetIgn = null;
  let compareSearch = '';

  function resolvePlayer() {
    const ign = requestedIgn || STATS.statsState.players[0]?.username || '';
    if (!ign) return null;
    return STATS.getPlayerByIgn(ign) || {
      username: ign,
      hasPluginStats: false,
      money: null, kills: null, deaths: null, mob_kills: null, points: null, server_rank: 'MINECRAFT PLAYER',
      playtime_minutes: null, blocks_mined: null, blocks_placed: null, player_level: null, votes_total: 0,
      world: 'play.glowcrystal.fun', first_join: 'Not Synced', is_online: false, rank: '—'
    };
  }

  function renderProfile() {
    const found = resolvePlayer();
    const mount = document.getElementById('profileMount');
    if (!mount) return;
    if (!found) {
      document.title = 'Player Lookup • GlowCrystal Profile';
      mount.innerHTML = `
        <a href="${CFG.pages.leaderboard}" class="page-back-link">&larr; Back to Leaderboard</a>
        <div class="neo-card" style="padding:36px 26px; text-align:center; background:#FFFFFF;">
          <div class="pill-badge pill-pink" style="margin-bottom:10px;">ZERO FAKE STATS • PLAYER LOOKUP</div>
          <h1 class="arcade-title" style="font-size:clamp(28px, 5vw, 44px);">LOOK UP A MINECRAFT PLAYER</h1>
          <p style="max-width:520px; margin:10px auto 20px; color:var(--ink-soft); font-weight:600;">
            Enter any Minecraft IGN below to inspect their skin, live status, and synced server stats when your Paper Stats API is connected.
          </p>
          <form id="profileLookupForm" style="display:flex; gap:10px; max-width:440px; margin:0 auto; flex-wrap:wrap; justify-content:center;">
            <input type="text" class="neo-input" id="profileLookupInput" placeholder="Enter Minecraft IGN..." required style="flex:1; min-width:210px;">
            <button type="submit" class="neo-btn neo-btn-red">View Profile &rarr;</button>
          </form>
        </div>
      `;
      document.getElementById('profileLookupForm')?.addEventListener('submit', e => {
        e.preventDefault();
        const q = document.getElementById('profileLookupInput').value.trim();
        if (q) window.location.href = STATS.profileHref(q);
      });
      return;
    }

    document.title = `${found.username} • GlowCrystal Profile`;
    const quickChips = STATS.statsState.players.slice(0, 9);

    mount.innerHTML = `
      <a href="${CFG.pages.leaderboard}" class="page-back-link">&larr; Back to Leaderboard</a>

      <section class="profile-hero dot-pattern-red">
        <div class="profile-skin-stage">
          ${found.rank === 1 ? '<div class="profile-crown" title="#1 Champion">&#128081;</div>' : ''}
          ${STATS.safeBodyImg(found.username)}
        </div>
        <div>
          <div style="display:flex; flex-wrap:wrap; gap:8px; margin-bottom:12px;">
            ${found.rank === 1 ? '<span class="pill-badge pill-yellow">#1 CHAMPION</span>' : `<span class="pill-badge pill-yellow">RANK #${found.rank}</span>`}
            <span class="pill-badge ${found.is_online ? 'pill-mint' : 'pill-plum'}">${found.is_online ? 'ONLINE NOW' : 'OFFLINE'}</span>
            <span class="pill-badge pill-pink">${SHARED.esc(found.server_rank)}</span>
          </div>
          <h1 class="arcade-title" style="font-size:clamp(34px, 5vw, 56px); word-break:break-word;">${SHARED.esc(found.username)}</h1>
          <div style="display:flex; flex-wrap:wrap; gap:14px; margin-top:14px; font-size:13px; font-weight:800; letter-spacing:.06em; text-transform:uppercase;">
            <span>STATUS: ${SHARED.esc(found.first_join)}</span>
            <span>&bull;</span>
            <span>WORLD: ${SHARED.esc(found.world)}</span>
            <span>&bull;</span>
            <span class="pill-badge pill-yellow" style="padding:3px 10px;">LEVEL ${STATS.hasStat(found.player_level) ? found.player_level : '—'}</span>
          </div>
        </div>
      </section>

      <div class="profile-quick-bar">
        <div class="quick-chips-scroll">
          ${quickChips.map(q => `
            <a href="${STATS.profileHref(q.username)}" class="quick-chip ${q.username.toLowerCase() === found.username.toLowerCase() ? 'active' : ''}">
              ${STATS.safeHelmImg(q.username, q.username)}
              <span>#${q.rank} ${SHARED.esc(q.username)}</span>
            </a>`).join('')}
        </div>
        <button type="button" class="neo-btn neo-btn-yellow" id="openCompareBtn">Compare</button>
        <button type="button" class="neo-btn neo-btn-plum" id="shareProfileBtn">Share</button>
      </div>

      <div class="profile-stats-grid">
        <div class="profile-stat-card" style="background:#FFF7D1;"><div style="font-size:11px; font-weight:900; letter-spacing:.1em; color:var(--ink-muted);">NET WORTH</div><div style="font-size:28px; font-weight:900; margin-top:6px;">${STATS.fmtCurrencyOrDash(found.money)}</div></div>
        <div class="profile-stat-card" style="background:#FFE4E6;"><div style="font-size:11px; font-weight:900; letter-spacing:.1em; color:var(--ink-muted);">PLAYER KILLS</div><div style="font-size:28px; font-weight:900; margin-top:6px;">${STATS.fmtIntOrDash(found.kills)}</div></div>
        <div class="profile-stat-card" style="background:#E0F7FF;"><div style="font-size:11px; font-weight:900; letter-spacing:.1em; color:var(--ink-muted);">PLAYTIME</div><div style="font-size:24px; font-weight:900; margin-top:8px;">${STATS.fmtPlaytimeOrDash(found.playtime_minutes)}</div></div>
        <div class="profile-stat-card"><div style="font-size:11px; font-weight:900; letter-spacing:.1em; color:var(--ink-muted);">BLOCKS MINED</div><div style="font-size:28px; font-weight:900; margin-top:6px;">${STATS.fmtCompactOrDash(found.blocks_mined)}</div></div>
        <div class="profile-stat-card"><div style="font-size:11px; font-weight:900; letter-spacing:.1em; color:var(--ink-muted);">DEATHS</div><div style="font-size:28px; font-weight:900; margin-top:6px;">${STATS.fmtIntOrDash(found.deaths)}</div></div>
        <div class="profile-stat-card" style="background:#F3E8FF;"><div style="font-size:11px; font-weight:900; letter-spacing:.1em; color:var(--ink-muted);">MOB KILLS</div><div style="font-size:28px; font-weight:900; margin-top:6px;">${STATS.fmtIntOrDash(found.mob_kills)}</div></div>
        <div class="profile-stat-card" style="background:#DCFFF0;"><div style="font-size:11px; font-weight:900; letter-spacing:.1em; color:var(--ink-muted);">TOTAL VOTES</div><div style="font-size:28px; font-weight:900; margin-top:6px;">${SHARED.formatInt(found.votes_total || 0)}</div></div>
        <div class="profile-stat-card" style="background:#FFF0F7;"><div style="font-size:11px; font-weight:900; letter-spacing:.1em; color:var(--ink-muted);">STATS SOURCE</div><div style="font-size:19px; font-weight:900; margin-top:11px;">${found.hasPluginStats ? 'Live Paper API' : 'Not Connected Yet'}</div></div>
      </div>
    `;

    document.getElementById('openCompareBtn')?.addEventListener('click', () => openCompare(found));
    document.getElementById('shareProfileBtn')?.addEventListener('click', () => {
      SHARED.copyText(window.location.href, `Copied profile link for ${found.username}!`);
    });
  }

  function openCompare(pA) {
    if (!compareTargetIgn || compareTargetIgn.toLowerCase() === pA.username.toLowerCase()) {
      const other = STATS.statsState.players.find(p => p.username.toLowerCase() !== pA.username.toLowerCase());
      compareTargetIgn = other ? other.username : null;
    }
    renderCompareBody(pA);
    SHARED.openModal('compareModal');
  }

  function renderCompareBody(pA) {
    const body = document.getElementById('compareModalBody');
    if (!body) return;
    const pB = STATS.getPlayerByIgn(compareTargetIgn);
    const q = compareSearch.trim().toLowerCase();
    const candidates = STATS.statsState.players
      .filter(p => p.username.toLowerCase() !== pA.username.toLowerCase())
      .filter(p => !q || p.username.toLowerCase().includes(q))
      .slice(0, 8);

    const rows = pB ? [
      ['Leaderboard Rank', STATS.hasStat(pA.rank) ? pA.rank : null, STATS.hasStat(pB.rank) ? pB.rank : null, `#${pA.rank}`, `#${pB.rank}`, true],
      ['Net Worth', pA.money, pB.money, STATS.fmtCurrencyOrDash(pA.money), STATS.fmtCurrencyOrDash(pB.money), false],
      ['Player Kills', pA.kills, pB.kills, STATS.fmtIntOrDash(pA.kills), STATS.fmtIntOrDash(pB.kills), false],
      ['Deaths', pA.deaths, pB.deaths, STATS.fmtIntOrDash(pA.deaths), STATS.fmtIntOrDash(pB.deaths), true],
      ['Mob Kills', pA.mob_kills, pB.mob_kills, STATS.fmtIntOrDash(pA.mob_kills), STATS.fmtIntOrDash(pB.mob_kills), false],
      ['Blocks Mined', pA.blocks_mined, pB.blocks_mined, STATS.fmtCompactOrDash(pA.blocks_mined), STATS.fmtCompactOrDash(pB.blocks_mined), false],
      ['Playtime', pA.playtime_minutes, pB.playtime_minutes, STATS.fmtPlaytimeOrDash(pA.playtime_minutes), STATS.fmtPlaytimeOrDash(pB.playtime_minutes), false],
      ['Player Level', pA.player_level, pB.player_level, STATS.hasStat(pA.player_level) ? `Lvl ${pA.player_level}` : '—', STATS.hasStat(pB.player_level) ? `Lvl ${pB.player_level}` : '—', false],
      ['Total Votes', pA.votes_total || 0, pB.votes_total || 0, SHARED.formatInt(pA.votes_total || 0), SHARED.formatInt(pB.votes_total || 0), false]
    ] : [];

    let winsA = 0, winsB = 0;
    rows.forEach(([, vA, vB, , , low]) => {
      if (!STATS.hasStat(vA) || !STATS.hasStat(vB) || Number(vA) === Number(vB)) return;
      if (low ? Number(vA) < Number(vB) : Number(vA) > Number(vB)) winsA++; else winsB++;
    });
    const pctA = winsA + winsB > 0 ? Math.round((winsA / (winsA + winsB)) * 100) : 50;

    body.innerHTML = `
      <div style="margin-bottom:14px;">
        <input type="search" class="neo-input" id="compareOpponentSearch" value="${SHARED.esc(compareSearch)}" placeholder="Pick or search opponent IGN...">
        <div style="display:flex; flex-wrap:wrap; gap:7px; margin-top:10px;">
          ${candidates.map(c => `<button type="button" class="quick-chip ${pB && c.username === pB.username ? 'active' : ''}" data-pick-opponent="${SHARED.esc(c.username)}">${STATS.safeHelmImg(c.username, c.username)}<span>${SHARED.esc(c.username)}</span></button>`).join('')}
        </div>
      </div>
      ${pB ? `
        <div class="vs-header-grid">
          <div>${STATS.safeHelmImg(pA.username, pA.username, 'legend-avatar')}<div style="font-weight:900; font-size:18px;">${SHARED.esc(pA.username)}</div><div style="font-size:12px; font-weight:800; color:var(--glowcrystal-berry);">${winsA}W &bull; ${pctA}%</div></div>
          <div class="vs-badge">VS</div>
          <div>${STATS.safeHelmImg(pB.username, pB.username, 'legend-avatar')}<div style="font-weight:900; font-size:18px;">${SHARED.esc(pB.username)}</div><div style="font-size:12px; font-weight:800; color:var(--ink-soft);">${winsB}W &bull; ${100 - pctA}%</div></div>
        </div>
        <div class="ratio-bar"><div style="width:${pctA}%; background:var(--candy-mint);"></div><div style="width:${100 - pctA}%; background:var(--glowcrystal-pink);"></div></div>
        <div>
          ${rows.map(([label, vA, vB, dA, dB, low]) => {
            const cmp = STATS.hasStat(vA) && STATS.hasStat(vB) && Number(vA) !== Number(vB);
            const aWin = cmp && (low ? Number(vA) < Number(vB) : Number(vA) > Number(vB));
            const bWin = cmp && !aWin;
            return `<div class="compare-stat-row"><div class="${aWin ? 'compare-win' : ''}">${SHARED.esc(dA)}</div><div style="font-size:11px; letter-spacing:.08em; text-transform:uppercase; color:var(--ink-muted);">${SHARED.esc(label)}</div><div style="text-align:right;" class="${bWin ? 'compare-win' : ''}">${SHARED.esc(dB)}</div></div>`;
          }).join('')}
        </div>
        <div style="margin-top:18px; display:flex; justify-content:flex-end;">
          <button type="button" class="neo-btn neo-btn-yellow" id="downloadSnapshotBtn">Download Snapshot PNG</button>
        </div>` : '<p style="font-weight:700;">Select an opponent above to view the Battle Card.</p>'
      }
    `;

    document.getElementById('compareOpponentSearch')?.addEventListener('input', e => {
      compareSearch = e.target.value;
      renderCompareBody(pA);
    });
    body.querySelectorAll('[data-pick-opponent]').forEach(btn => {
      btn.addEventListener('click', () => {
        compareTargetIgn = btn.getAttribute('data-pick-opponent');
        renderCompareBody(pA);
      });
    });
    document.getElementById('downloadSnapshotBtn')?.addEventListener('click', () => downloadSnapshot(pA, pB, rows));
  }

  function downloadSnapshot(pA, pB, rows) {
    const canvas = document.createElement('canvas');
    canvas.width = 900;
    canvas.height = 640;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#FFF8FC';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#FF2E5B';
    ctx.fillRect(0, 0, canvas.width, 96);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 34px Lexend, sans-serif';
    ctx.fillText(`GLOWCRYSTAL BATTLE CARD: ${pA.username} VS ${pB.username}`, 34, 60);
    ctx.font = 'bold 20px Lexend, sans-serif';
    rows.forEach(([label, , , dA, dB], idx) => {
      const y = 148 + idx * 46;
      ctx.fillStyle = idx % 2 === 0 ? '#FFE3F0' : '#FFFFFF';
      ctx.fillRect(36, y - 28, 828, 38);
      ctx.strokeStyle = '#2A0820';
      ctx.lineWidth = 2;
      ctx.strokeRect(36, y - 28, 828, 38);
      ctx.fillStyle = '#2A0820';
      ctx.textAlign = 'left'; ctx.fillText(String(dA), 54, y - 2);
      ctx.textAlign = 'center'; ctx.fillText(String(label).toUpperCase(), 450, y - 2);
      ctx.textAlign = 'right'; ctx.fillText(String(dB), 846, y - 2);
    });
    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = `glowcrystal-vs-${pA.username}-${pB.username}.png`;
    a.click();
    SHARED.showToast('Downloaded Battle Card PNG!');
  }

  document.getElementById('closeCompareBtn')?.addEventListener('click', () => SHARED.closeModal('compareModal'));
  renderProfile();
  STATS.fetchRemoteLeaderboard().then(renderProfile);
})();
