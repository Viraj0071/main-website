/* ============================================================================
   LYCHEEMC PLAYER PROFILE & BATTLE CARD COMPARE SCRIPT (profile.html only)
   ============================================================================ */
(function () {
  const CFG = window.LYCHEEMC_CONFIG;
  const SHARED = window.LYCHEEMC_SHARED;
  const STATS = window.LYCHEEMC_STATS;

  const params = new URLSearchParams(window.location.search);
  const currentIgn = (params.get('ign') || 'SYUKA1x').trim();

  let compareTargetIgn = null;
  let compareSearch = '';

  function resolvePlayer() {
    return STATS.getPlayerByIgn(currentIgn) || {
      username: currentIgn,
      money: 0, kills: 0, deaths: 0, mob_kills: 0, points: 0, server_rank: 'VISITOR',
      playtime_minutes: 0, blocks_mined: 0, blocks_placed: 0, player_level: 1, votes_total: 0,
      world: 'lychee_spawn', first_join: 'Not Ranked Yet', is_online: false, rank: '-'
    };
  }

  function renderProfile() {
    const found = resolvePlayer();
    document.title = `${found.username} • LycheeMC Profile`;
    const quickChips = STATS.statsState.players.slice(0, 9);

    const mount = document.getElementById('profileMount');
    if (!mount) return;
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
            <span>JOINED: ${SHARED.esc(found.first_join)}</span>
            <span>&bull;</span>
            <span>WORLD: ${SHARED.esc(found.world)}</span>
            <span>&bull;</span>
            <span class="pill-badge pill-yellow" style="padding:3px 10px;">LEVEL ${found.player_level}</span>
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
        <div class="profile-stat-card" style="background:#FFF7D1;"><div style="font-size:11px; font-weight:900; letter-spacing:.1em; color:var(--ink-muted);">NET WORTH</div><div style="font-size:28px; font-weight:900; margin-top:6px;">${STATS.formatCurrency(found.money)}</div></div>
        <div class="profile-stat-card" style="background:#FFE4E6;"><div style="font-size:11px; font-weight:900; letter-spacing:.1em; color:var(--ink-muted);">PLAYER KILLS</div><div style="font-size:28px; font-weight:900; margin-top:6px;">${SHARED.formatInt(found.kills)}</div></div>
        <div class="profile-stat-card" style="background:#E0F7FF;"><div style="font-size:11px; font-weight:900; letter-spacing:.1em; color:var(--ink-muted);">PLAYTIME</div><div style="font-size:24px; font-weight:900; margin-top:8px;">${STATS.formatPlaytime(found.playtime_minutes)}</div></div>
        <div class="profile-stat-card"><div style="font-size:11px; font-weight:900; letter-spacing:.1em; color:var(--ink-muted);">BLOCKS MINED</div><div style="font-size:28px; font-weight:900; margin-top:6px;">${STATS.formatCompact(found.blocks_mined)}</div></div>
        <div class="profile-stat-card"><div style="font-size:11px; font-weight:900; letter-spacing:.1em; color:var(--ink-muted);">DEATHS</div><div style="font-size:28px; font-weight:900; margin-top:6px;">${SHARED.formatInt(found.deaths)}</div></div>
        <div class="profile-stat-card" style="background:#F3E8FF;"><div style="font-size:11px; font-weight:900; letter-spacing:.1em; color:var(--ink-muted);">MOB KILLS</div><div style="font-size:28px; font-weight:900; margin-top:6px;">${SHARED.formatInt(found.mob_kills)}</div></div>
        <div class="profile-stat-card" style="background:#DCFFF0;"><div style="font-size:11px; font-weight:900; letter-spacing:.1em; color:var(--ink-muted);">TOTAL VOTES</div><div style="font-size:28px; font-weight:900; margin-top:6px;">${SHARED.formatInt(found.votes_total)}</div></div>
        <div class="profile-stat-card" style="background:#FFF0F7;"><div style="font-size:11px; font-weight:900; letter-spacing:.1em; color:var(--ink-muted);">FIRST JOINED</div><div style="font-size:22px; font-weight:900; margin-top:9px;">${SHARED.esc(found.first_join)}</div></div>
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
      ['Leaderboard Rank', pA.rank, pB.rank, `#${pA.rank}`, `#${pB.rank}`, true],
      ['Net Worth', pA.money, pB.money, STATS.formatCurrency(pA.money), STATS.formatCurrency(pB.money), false],
      ['Player Kills', pA.kills, pB.kills, SHARED.formatInt(pA.kills), SHARED.formatInt(pB.kills), false],
      ['Deaths', pA.deaths, pB.deaths, SHARED.formatInt(pA.deaths), SHARED.formatInt(pB.deaths), true],
      ['K/D Ratio', pA.kills / Math.max(1, pA.deaths), pB.kills / Math.max(1, pB.deaths), (pA.kills / Math.max(1, pA.deaths)).toFixed(2), (pB.kills / Math.max(1, pB.deaths)).toFixed(2), false],
      ['Mob Kills', pA.mob_kills, pB.mob_kills, SHARED.formatInt(pA.mob_kills), SHARED.formatInt(pB.mob_kills), false],
      ['Blocks Mined', pA.blocks_mined, pB.blocks_mined, STATS.formatCompact(pA.blocks_mined), STATS.formatCompact(pB.blocks_mined), false],
      ['Playtime', pA.playtime_minutes, pB.playtime_minutes, STATS.formatPlaytime(pA.playtime_minutes), STATS.formatPlaytime(pB.playtime_minutes), false],
      ['Player Level', pA.player_level, pB.player_level, `Lvl ${pA.player_level}`, `Lvl ${pB.player_level}`, false],
      ['Total Votes', pA.votes_total, pB.votes_total, SHARED.formatInt(pA.votes_total), SHARED.formatInt(pB.votes_total), false]
    ] : [];

    let winsA = 0, winsB = 0;
    rows.forEach(([, vA, vB, , , low]) => {
      if (vA === vB) return;
      if (low ? vA < vB : vA > vB) winsA++; else winsB++;
    });
    const pctA = Math.round((winsA / Math.max(1, winsA + winsB)) * 100);

    body.innerHTML = `
      <div style="margin-bottom:14px;">
        <input type="search" class="neo-input" id="compareOpponentSearch" value="${SHARED.esc(compareSearch)}" placeholder="Pick or search opponent IGN...">
        <div style="display:flex; flex-wrap:wrap; gap:7px; margin-top:10px;">
          ${candidates.map(c => `<button type="button" class="quick-chip ${pB && c.username === pB.username ? 'active' : ''}" data-pick-opponent="${SHARED.esc(c.username)}">${STATS.safeHelmImg(c.username, c.username)}<span>${SHARED.esc(c.username)}</span></button>`).join('')}
        </div>
      </div>
      ${pB ? `
        <div class="vs-header-grid">
          <div>${STATS.safeHelmImg(pA.username, pA.username, 'legend-avatar')}<div style="font-weight:900; font-size:18px;">${SHARED.esc(pA.username)}</div><div style="font-size:12px; font-weight:800; color:var(--lychee-berry);">${winsA}W &bull; ${pctA}%</div></div>
          <div class="vs-badge">VS</div>
          <div>${STATS.safeHelmImg(pB.username, pB.username, 'legend-avatar')}<div style="font-weight:900; font-size:18px;">${SHARED.esc(pB.username)}</div><div style="font-size:12px; font-weight:800; color:var(--ink-soft);">${winsB}W &bull; ${100 - pctA}%</div></div>
        </div>
        <div class="ratio-bar"><div style="width:${pctA}%; background:var(--candy-mint);"></div><div style="width:${100 - pctA}%; background:var(--lychee-pink);"></div></div>
        <div>
          ${rows.map(([label, vA, vB, dA, dB, low]) => {
            const aWin = vA !== vB && (low ? vA < vB : vA > vB);
            const bWin = vA !== vB && !aWin;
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
    ctx.fillText(`LYCHEEMC BATTLE CARD: ${pA.username} VS ${pB.username}`, 34, 60);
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
    a.download = `lycheemc-vs-${pA.username}-${pB.username}.png`;
    a.click();
    SHARED.showToast('Downloaded Battle Card PNG!');
  }

  document.getElementById('closeCompareBtn')?.addEventListener('click', () => SHARED.closeModal('compareModal'));
  renderProfile();
  STATS.fetchRemoteLeaderboard().then(renderProfile);
})();
