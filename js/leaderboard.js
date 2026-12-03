/* ============================================================================
   LYCHEEMC LEADERBOARD SCRIPT (leaderboard.html only)
   ============================================================================ */
(function () {
  const SHARED = window.LYCHEEMC_SHARED;
  const STATS = window.LYCHEEMC_STATS;

  const state = {
    selectedMetricKey: 'money',
    tab: 'score',
    page: 1,
    perPage: 10,
    search: '',
    showFarming: false,
    onlineOnly: false,
    preset: null,
    filtersOpen: false
  };

  function getFiltered() {
    let list = [...STATS.statsState.players];
    if (state.onlineOnly) list = list.filter(p => p.is_online);
    if (state.search.trim()) {
      const q = state.search.trim().toLowerCase();
      list = list.filter(p => p.username.toLowerCase().includes(q));
    }

    const sortMap = {
      score: (a, b) => b.score - a.score,
      money: (a, b) => b.money - a.money,
      kills: (a, b) => b.kills - a.kills,
      playtimeMinutes: (a, b) => b.playtime_minutes - a.playtime_minutes,
      votes_total: (a, b) => (b.votes_total || 0) - (a.votes_total || 0),
      farming_wins: (a, b) => (b.farming_wins || 0) - (a.farming_wins || 0),
      farming_points: (a, b) => (b.farming_points || 0) - (a.farming_points || 0),
      player_level: (a, b) => (b.player_level || 0) - (a.player_level || 0),
      newest: (a, b) => b.first_join.localeCompare(a.first_join)
    };
    list.sort(sortMap[state.preset || state.tab] || sortMap.score);
    return list;
  }

  function renderMetrics() {
    const grid = document.getElementById('networkMetricsGrid');
    const summaryEl = document.getElementById('selectedMetricSummary');
    const sourceEl = document.getElementById('lbSourceBadge');
    if (sourceEl) {
      sourceEl.textContent = STATS.statsState.source === 'live-api' ? 'Synced with Live API' : 'Season 3 Roster + Live MC/Discord';
    }
    const metrics = STATS.getNetworkSummaryMetrics();
    const active = metrics.find(m => m.key === state.selectedMetricKey) || metrics[0];
    if (grid) {
      grid.innerHTML = metrics
        .map(m => `
          <button type="button" class="metric-tile ${m.key === state.selectedMetricKey ? 'selected' : ''}" data-metric="${m.key}">
            <div>
              <div style="font-size:11px; font-weight:900; letter-spacing:.09em; color:var(--ink-muted);">${m.label}</div>
              <div style="font-size:21px; font-weight:900; margin-top:2px;">${SHARED.esc(m.value)}</div>
            </div>
            <div class="feature-icon-box" style="width:40px; height:40px; background:${m.bg};">${SHARED.iconSvg(m.icon)}</div>
          </button>`)
        .join('');
      grid.querySelectorAll('[data-metric]').forEach(btn => {
        btn.addEventListener('click', () => {
          state.selectedMetricKey = btn.getAttribute('data-metric');
          renderMetrics();
        });
      });
    }
    if (summaryEl) summaryEl.textContent = active.summary;
  }

  function renderPodium() {
    const podiumEl = document.getElementById('podiumGrid');
    if (!podiumEl) return;
    const top = [...STATS.statsState.players].sort((a, b) => b.score - a.score);
    const [p1, p2, p3] = top;
    if (!p1 || !p2 || !p3) return;
    podiumEl.innerHTML = `
      <a href="${STATS.profileHref(p2.username)}" class="podium-card second">
        <div class="pill-badge pill-white" style="background:#E2E8F0; margin-bottom:10px;">#2 RUNNER UP</div>
        ${STATS.safeHelmImg(p2.username, p2.username, 'legend-avatar')}
        <div style="font-weight:900; font-size:19px;">${SHARED.esc(p2.username)}</div>
        <div style="font-size:13px; font-weight:800; color:var(--ink-soft); margin-top:4px;">${STATS.formatCompact(p2.score)} Score &bull; Lvl ${p2.player_level}</div>
      </a>
      <a href="${STATS.profileHref(p1.username)}" class="podium-card first">
        <div class="pill-badge pill-yellow" style="margin-bottom:10px;">&#128081; #1 CHAMPION</div>
        ${STATS.safeHelmImg(p1.username, p1.username, 'legend-avatar')}
        <div style="font-weight:900; font-size:22px;">${SHARED.esc(p1.username)}</div>
        <div style="font-size:14px; font-weight:800; color:var(--lychee-berry); margin-top:4px;">${STATS.formatCompact(p1.score)} Score &bull; Lvl ${p1.player_level}</div>
      </a>
      <a href="${STATS.profileHref(p3.username)}" class="podium-card third">
        <div class="pill-badge pill-white" style="background:#FDBA74; margin-bottom:10px;">#3 PODIUM</div>
        ${STATS.safeHelmImg(p3.username, p3.username, 'legend-avatar')}
        <div style="font-weight:900; font-size:19px;">${SHARED.esc(p3.username)}</div>
        <div style="font-size:13px; font-weight:800; color:var(--ink-soft); margin-top:4px;">${STATS.formatCompact(p3.score)} Score &bull; Lvl ${p3.player_level}</div>
      </a>
    `;
  }

  function renderTable() {
    const sorted = getFiltered();
    const totalPages = Math.max(1, Math.ceil(sorted.length / state.perPage));
    if (state.page > totalPages) state.page = totalPages;
    const start = (state.page - 1) * state.perPage;
    const rows = sorted.slice(start, start + state.perPage);

    const labelMap = { score: 'Score', money: 'Net Worth', kills: 'Kills', playtimeMinutes: 'Playtime', votes_total: 'Votes' };
    const primaryVal = p => {
      if (state.tab === 'money') return STATS.formatCurrency(p.money);
      if (state.tab === 'kills') return SHARED.formatInt(p.kills);
      if (state.tab === 'playtimeMinutes') return STATS.formatPlaytime(p.playtime_minutes);
      if (state.tab === 'votes_total') return `${SHARED.formatInt(p.votes_total)} votes`;
      return SHARED.formatInt(p.score);
    };

    const headEl = document.getElementById('lbHeaderRow');
    if (headEl) {
      headEl.className = `lb-row ${state.showFarming ? 'with-farming' : ''}`;
      headEl.innerHTML = `
        <div>Rank</div>
        <div>Player</div>
        <div>${labelMap[state.tab] || 'Score'}</div>
        <div class="lb-col-hide-sm">Money</div>
        <div class="lb-col-hide-sm">Kills</div>
        <div class="lb-col-hide-sm">Playtime</div>
        ${state.showFarming ? '<div class="lb-col-hide-sm">Crop Wins</div><div class="lb-col-hide-sm">Crop Pts</div>' : ''}
      `;
    }

    const listEl = document.getElementById('lbTableList');
    if (listEl) {
      listEl.innerHTML = rows.length
        ? rows
            .map((p, i) => `
              <a href="${STATS.profileHref(p.username)}" class="lb-row ${state.showFarming ? 'with-farming' : ''}">
                <div style="font-weight:900;">#${start + i + 1}</div>
                <div class="lb-player-cell">
                  ${STATS.safeHelmImg(p.username, p.username)}
                  <div style="min-width:0;">
                    <div style="font-weight:900; font-size:15px; display:flex; align-items:center; gap:6px;">
                      <span style="overflow:hidden; text-overflow:ellipsis;">${SHARED.esc(p.username)}</span>
                      ${p.is_online ? '<span class="pulse-dot green" title="Online now"></span>' : ''}
                    </div>
                    <div style="font-size:11.5px; font-weight:700; color:var(--ink-muted);">${SHARED.esc(p.server_rank)} &bull; Lvl ${p.player_level}</div>
                  </div>
                </div>
                <div style="font-weight:900; color:var(--lychee-berry);">${SHARED.esc(primaryVal(p))}</div>
                <div class="lb-col-hide-sm" style="font-weight:700;">${STATS.formatCurrency(p.money)}</div>
                <div class="lb-col-hide-sm" style="font-weight:700;">${SHARED.formatInt(p.kills)}</div>
                <div class="lb-col-hide-sm" style="font-weight:700;">${STATS.formatPlaytime(p.playtime_minutes)}</div>
                ${state.showFarming ? `<div class="lb-col-hide-sm" style="font-weight:700;">${SHARED.formatInt(p.farming_wins)}</div><div class="lb-col-hide-sm" style="font-weight:700;">${SHARED.formatInt(p.farming_points)}</div>` : ''}
              </a>`)
            .join('')
        : `<div class="neo-card" style="padding:28px; text-align:center; font-weight:800;">No players matched the current filter. ${state.onlineOnly ? 'Turn off "Online Players Only" to view the full Season 3 roster.' : ''}</div>`;
    }

    document.getElementById('lbPageInfo').textContent = `Page ${state.page} of ${totalPages}`;
    document.getElementById('lbPrevBtn').disabled = state.page <= 1;
    document.getElementById('lbNextBtn').disabled = state.page >= totalPages;

    document.querySelectorAll('[data-lbtab]').forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-lbtab') === state.tab && !state.preset);
    });
    document.querySelectorAll('[data-preset]').forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-preset') === state.preset);
    });
  }

  function bindControls() {
    document.getElementById('lookupPlayerForm')?.addEventListener('submit', e => {
      e.preventDefault();
      const ign = document.getElementById('lookupIgnInput').value.trim();
      if (ign) window.location.href = STATS.profileHref(ign);
    });

    document.querySelectorAll('[data-lbtab]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.tab = btn.getAttribute('data-lbtab');
        state.preset = null;
        state.page = 1;
        renderTable();
      });
    });

    const searchInput = document.getElementById('lbSearchInput');
    searchInput?.addEventListener('input', e => {
      state.search = e.target.value;
      state.page = 1;
      renderTable();
    });

    const filtersBtn = document.getElementById('filtersToggleBtn');
    const filtersPop = document.getElementById('filtersPopover');
    filtersBtn?.addEventListener('click', e => {
      e.stopPropagation();
      state.filtersOpen = !state.filtersOpen;
      filtersPop?.classList.toggle('open', state.filtersOpen);
    });
    filtersPop?.addEventListener('click', e => e.stopPropagation());
    document.addEventListener('click', () => {
      if (state.filtersOpen) {
        state.filtersOpen = false;
        filtersPop?.classList.remove('open');
      }
    });

    document.getElementById('toggleFarmingCheck')?.addEventListener('change', e => {
      state.showFarming = e.target.checked;
      renderTable();
    });
    document.getElementById('toggleOnlineCheck')?.addEventListener('change', e => {
      state.onlineOnly = e.target.checked;
      state.page = 1;
      renderTable();
    });

    document.querySelectorAll('[data-preset]').forEach(btn => {
      btn.addEventListener('click', () => {
        const p = btn.getAttribute('data-preset');
        state.preset = state.preset === p ? null : p;
        state.page = 1;
        renderTable();
      });
    });

    document.getElementById('lbPrevBtn')?.addEventListener('click', () => { state.page = Math.max(1, state.page - 1); renderTable(); });
    document.getElementById('lbNextBtn')?.addEventListener('click', () => { state.page += 1; renderTable(); });

    window.addEventListener('keydown', e => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k' && searchInput) {
        e.preventDefault();
        searchInput.focus();
      }
    });
  }

  bindControls();
  renderMetrics();
  renderPodium();
  renderTable();

  SHARED.onStatusUpdate(() => {
    renderMetrics();
    renderPodium();
    renderTable();
  });
  STATS.fetchRemoteLeaderboard().then(() => {
    renderMetrics();
    renderPodium();
    renderTable();
  });
})();
