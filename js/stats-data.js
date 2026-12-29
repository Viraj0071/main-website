/* ============================================================================
   GLOWCRYSTAL PLAYER ROSTER, STATS & VOTE TRACKER MODULE
   Loaded ONLY by pages that need leaderboard/profile/vote data.
   ============================================================================ */
(function () {
  const CFG = window.GLOWCRYSTAL_CONFIG;
  const SHARED = window.GLOWCRYSTAL_SHARED;

  const STORAGE_KEYS = {
    voterIgn: 'glowcrystal_voter_ign',
    voteCooldowns: 'glowcrystal_vote_cooldowns_v1',
    localVotes: 'glowcrystal_local_vote_counts_v1'
  };

  const SVG_FALLBACK_HELM =
    'data:image/svg+xml;utf8,' +
    encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="8" fill="#FFE3F0"/><rect x="14" y="18" width="12" height="10" fill="#2A0820"/><rect x="38" y="18" width="12" height="10" fill="#2A0820"/><rect x="22" y="36" width="20" height="8" fill="#FF2E5B"/></svg>'
    );

  let basePlayers = [];
  const statsState = { players: [], source: 'live-only', hasLeaderboardApi: false };

  function hasStat(v) {
    return v !== null && v !== undefined && Number.isFinite(Number(v));
  }

  function computeScore(p) {
    if (!p.hasPluginStats) {
      return (p.is_online ? 100 : 0) + (p.votes_total || 0) * 25;
    }
    return Math.round(
      (p.money || 0) / 10000 +
      (p.kills || 0) * 8 +
      (p.playtime_minutes || 0) * 0.4 +
      (p.votes_total || 0) * 25 +
      (p.points || 0) * 0.5
    );
  }

  function loadJsonStorage(key) {
    try { return JSON.parse(localStorage.getItem(key) || '{}'); } catch (_) { return {}; }
  }

  function getVoterIGN() {
    return (localStorage.getItem(STORAGE_KEYS.voterIgn) || '').trim();
  }

  function setVoterIGN(ign) {
    const clean = (ign || '').trim().replace(/[^a-zA-Z0-9_.*-]/g, '').slice(0, 20);
    localStorage.setItem(STORAGE_KEYS.voterIgn, clean);
    rebuildPlayersList();
    return clean;
  }

  function getCooldownRemainingMs(siteId) {
    const ign = getVoterIGN().toLowerCase() || 'guest';
    const map = loadJsonStorage(STORAGE_KEYS.voteCooldowns);
    const last = map[`${ign}::${siteId}`] || 0;
    const elapsed = Date.now() - last;
    const dayMs = 24 * 60 * 60 * 1000;
    return elapsed < dayMs ? dayMs - elapsed : 0;
  }

  function recordVote(siteId) {
    const ign = getVoterIGN() || 'GuestPlayer';
    if (!getVoterIGN()) setVoterIGN(ign);
    const remaining = getCooldownRemainingMs(siteId);
    if (remaining > 0) return { recorded: false, remainingMs: remaining, ign };

    const cooldowns = loadJsonStorage(STORAGE_KEYS.voteCooldowns);
    cooldowns[`${ign.toLowerCase()}::${siteId}`] = Date.now();
    localStorage.setItem(STORAGE_KEYS.voteCooldowns, JSON.stringify(cooldowns));

    const localVotes = loadJsonStorage(STORAGE_KEYS.localVotes);
    localVotes[ign] = (localVotes[ign] || 0) + 1;
    localStorage.setItem(STORAGE_KEYS.localVotes, JSON.stringify(localVotes));

    rebuildPlayersList();
    return { recorded: true, totalLocalVotes: localVotes[ign], ign };
  }

  function rebuildPlayersList() {
    const localVotes = loadJsonStorage(STORAGE_KEYS.localVotes);
    const onlineSet = new Set((SHARED.live.mc.onlinePlayers || []).map(p => (p.username || '').toLowerCase()));
    const map = new Map();

    basePlayers.forEach(raw => {
      const p = { ...raw, hasPluginStats: raw.hasPluginStats !== false };
      p.is_online = onlineSet.has(p.username.toLowerCase()) || Boolean(raw.is_online);
      Object.entries(localVotes).forEach(([vIgn, count]) => {
        if (vIgn.toLowerCase() === p.username.toLowerCase()) {
          p.votes_total = (raw.votes_total || 0) + count;
        }
      });
      p.score = raw.score || computeScore(p);
      map.set(p.username.toLowerCase(), p);
    });

    (SHARED.live.mc.onlinePlayers || []).forEach(live => {
      const key = (live.username || '').toLowerCase();
      if (key && !map.has(key)) {
        const added = {
          username: live.username,
          hasPluginStats: false,
          money: null, kills: null, deaths: null, mob_kills: null, points: null,
          server_rank: 'ONLINE', playtime_minutes: null, blocks_mined: null, blocks_placed: null,
          player_level: null, votes_total: localVotes[live.username] || 0,
          farming_wins: null, farming_points: null, world: 'Live Server', first_join: 'Online Now', is_online: true
        };
        added.score = computeScore(added);
        map.set(key, added);
      }
    });

    Object.entries(localVotes).forEach(([vIgn, count]) => {
      const key = vIgn.toLowerCase();
      if (!map.has(key)) {
        const voterObj = {
          username: vIgn,
          hasPluginStats: false,
          money: null, kills: null, deaths: null, mob_kills: null, points: null,
          server_rank: 'VOTER', playtime_minutes: null, blocks_mined: null, blocks_placed: null,
          player_level: null, votes_total: count, farming_wins: null, farming_points: null,
          world: 'Vote Tracker', first_join: 'Browser Vote', is_online: onlineSet.has(key)
        };
        voterObj.score = computeScore(voterObj);
        map.set(key, voterObj);
      }
    });

    const list = Array.from(map.values()).sort((a, b) => b.score - a.score);
    list.forEach((p, idx) => { p.rank = idx + 1; });
    statsState.players = list;
  }

  async function fetchRemoteLeaderboard() {
    const endpoint = CFG.api.leaderboardUrl || CFG.api.votesUrl;
    if (!endpoint) {
      rebuildPlayersList();
      return statsState.players;
    }
    try {
      const data = await SHARED.fetchJsonWithTimeout(endpoint, 8000);
      if (Array.isArray(data.players) && data.players.length) {
        basePlayers = data.players.map(p => ({ ...p, hasPluginStats: Boolean(CFG.api.leaderboardUrl) }));
        statsState.source = 'live-api';
        statsState.hasLeaderboardApi = Boolean(CFG.api.leaderboardUrl);
      }
    } catch (_) {
      statsState.source = 'live-only';
      statsState.hasLeaderboardApi = false;
    }
    rebuildPlayersList();
    return statsState.players;
  }

  function formatCompact(n) {
    const num = Number(n || 0);
    if (num >= 1e9) return (num / 1e9).toFixed(1) + 'B';
    if (num >= 1e6) return (num / 1e6).toFixed(1) + 'M';
    if (num >= 1e3) return (num / 1e3).toFixed(1) + 'K';
    return String(Math.round(num));
  }

  function formatCurrency(n) { return '$' + formatCompact(n); }
  function fmtCurrencyOrDash(n) { return hasStat(n) ? formatCurrency(n) : '—'; }
  function fmtIntOrDash(n) { return hasStat(n) ? SHARED.formatInt(n) : '—'; }
  function fmtCompactOrDash(n) { return hasStat(n) ? formatCompact(n) : '—'; }
  function fmtPlaytimeOrDash(mins) { return hasStat(mins) ? formatPlaytime(mins) : '—'; }

  function formatPlaytime(mins) {
    const m = Math.max(0, Math.round(mins || 0));
    return `${Math.floor(m / 1440)}D ${Math.floor((m % 1440) / 60)}H ${m % 60}M`;
  }

  function formatPlaytimeShort(mins) {
    const m = Math.max(0, Math.round(mins || 0));
    return `${Math.floor(m / 1440)}d ${Math.floor((m % 1440) / 60)}h`;
  }

  function safeHelmImg(ign, alt, cls = '') {
    const clean = encodeURIComponent((ign || 'Steve').replace(/^\./, ''));
    const primary = `https://mc-heads.net/avatar/${clean}/64`;
    const secondary = `https://minotar.net/helm/${clean}/64.png`;
    return `<img src="${primary}" alt="${SHARED.esc(alt || ign)}" class="${cls}" data-fb1="${secondary}" data-fb2="${SVG_FALLBACK_HELM}" onerror="if(!this.dataset.step){this.dataset.step='1';this.src=this.dataset.fb1;}else if(this.dataset.step==='1'){this.dataset.step='2';this.src=this.dataset.fb2;}" loading="lazy">`;
  }

  function safeBodyImg(ign) {
    const clean = encodeURIComponent((ign || 'Steve').replace(/^\./, ''));
    const primary = `https://visage.surgeplay.com/full/512/${clean}`;
    const secondary = `https://mc-heads.net/avatar/${clean}/180`;
    return `<img src="${primary}" alt="${SHARED.esc(ign)} Skin" style="max-height:210px; width:auto; filter:drop-shadow(0 8px 0 rgba(42,8,32,0.28));" data-fb1="${secondary}" data-fb2="${SVG_FALLBACK_HELM}" onerror="if(!this.dataset.step){this.dataset.step='1';this.src=this.dataset.fb1;}else if(this.dataset.step==='1'){this.dataset.step='2';this.src=this.dataset.fb2;}">`;
  }

  function getNetworkSummaryMetrics() {
    const apiActive = statsState.hasLeaderboardApi;
    const list = statsState.players;
    const totals = list.reduce(
      (acc, p) => {
        acc.money += p.money || 0;
        acc.points += p.points || 0;
        acc.kills += p.kills || 0;
        acc.playtime += p.playtime_minutes || 0;
        acc.mob_kills += p.mob_kills || 0;
        acc.blocks_mined += p.blocks_mined || 0;
        acc.blocks_placed += p.blocks_placed || 0;
        acc.deaths += p.deaths || 0;
        return acc;
      },
      { money: 0, points: 0, kills: 0, playtime: 0, mob_kills: 0, blocks_mined: 0, blocks_placed: 0, deaths: 0 }
    );
    const mcOnline = SHARED.live.mc.playersOnline || 0;
    const dcTotal = SHARED.live.discord.total || 0;
    const playerLabel = apiActive ? SHARED.formatInt(list.length) : SHARED.formatInt(mcOnline);
    const playerSummary = apiActive
      ? `${SHARED.formatInt(list.length)} Tracked Players on API`
      : `${SHARED.formatInt(mcOnline)} MC Online Now • ${SHARED.formatInt(dcTotal)} Discord Members`;

    return [
      { key: 'players', label: 'MC ONLINE NOW', value: playerLabel, icon: 'users', bg: '#DCFFF0', summary: playerSummary },
      { key: 'discord', label: 'DISCORD MEMBERS', value: SHARED.formatInt(dcTotal), icon: 'users', bg: '#E0F7FF', summary: `${SHARED.formatInt(SHARED.live.discord.online || 0)} Online • ${SHARED.formatInt(dcTotal)} Total Discord Members` },
      { key: 'money', label: 'MONEY', value: apiActive ? formatCurrency(totals.money) : '—', icon: 'wallet', bg: '#FFF7D1', summary: apiActive ? `${formatCurrency(totals.money)} Total Economy` : 'Connect Paper Stats API in js/config.js to show live economy totals' },
      { key: 'points', label: 'POINTS', value: apiActive ? formatCompact(totals.points) : '—', icon: 'star', bg: '#FFEDD5', summary: apiActive ? `${formatCompact(totals.points)} Total Score Points` : 'Connect Paper Stats API in js/config.js to show player points' },
      { key: 'kills', label: 'KILLS', value: apiActive ? SHARED.formatInt(totals.kills) : '—', icon: 'swords', bg: '#FFE4E6', summary: apiActive ? `${SHARED.formatInt(totals.kills)} Total PvP Eliminations` : 'Connect Paper Stats API in js/config.js to show live PvP kills' },
      { key: 'playtime', label: 'PLAYTIME', value: apiActive ? formatPlaytimeShort(totals.playtime) : '—', icon: 'clock', bg: '#E0F7FF', summary: apiActive ? `${formatPlaytimeShort(totals.playtime)} Total Time Played` : 'Connect Paper Stats API in js/config.js to show live playtime' },
      { key: 'mob_kills', label: 'MOB KILLS', value: apiActive ? formatCompact(totals.mob_kills) : '—', icon: 'ghost', bg: '#F3E8FF', summary: apiActive ? `${formatCompact(totals.mob_kills)} Mobs Defeated` : 'Connect Paper Stats API in js/config.js to show mob kills' },
      { key: 'blocks_mined', label: 'BLOCKS MINED', value: apiActive ? formatCompact(totals.blocks_mined) : '—', icon: 'pickaxe', bg: '#F1F5F9', summary: apiActive ? `${formatCompact(totals.blocks_mined)} Blocks Mined` : 'Connect Paper Stats API in js/config.js to show blocks mined' },
      { key: 'deaths', label: 'DEATHS', value: apiActive ? SHARED.formatInt(totals.deaths) : '—', icon: 'skull', bg: '#FCE7F3', summary: apiActive ? `${SHARED.formatInt(totals.deaths)} Total Respawns` : 'Connect Paper Stats API in js/config.js to show player deaths' }
    ];
  }

  function getPlayerByIgn(ign) {
    if (!ign) return null;
    const key = ign.trim().toLowerCase();
    return statsState.players.find(p => p.username.toLowerCase() === key) || null;
  }

  function getTopVoters(limit = 5) {
    return [...statsState.players]
      .filter(p => (p.votes_total || 0) > 0)
      .sort((a, b) => (b.votes_total || 0) - (a.votes_total || 0) || b.score - a.score)
      .slice(0, limit);
  }

  function profileHref(ign) {
    return `${CFG.pages.profile}?ign=${encodeURIComponent(ign)}`;
  }

  rebuildPlayersList();
  SHARED.onStatusUpdate(() => rebuildPlayersList());

  window.GLOWCRYSTAL_STATS = {
    statsState,
    hasStat,
    fetchRemoteLeaderboard,
    getNetworkSummaryMetrics,
    getPlayerByIgn,
    getTopVoters,
    getVoterIGN,
    setVoterIGN,
    getCooldownRemainingMs,
    recordVote,
    formatCompact,
    formatCurrency,
    formatPlaytime,
    fmtCurrencyOrDash,
    fmtIntOrDash,
    fmtCompactOrDash,
    fmtPlaytimeOrDash,
    safeHelmImg,
    safeBodyImg,
    profileHref
  };
})();
