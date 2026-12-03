/* ============================================================================
   LYCHEEMC PLAYER ROSTER, STATS & VOTE TRACKER MODULE
   Loaded ONLY by pages that need leaderboard/profile/vote data.
   ============================================================================ */
(function () {
  const CFG = window.LYCHEEMC_CONFIG;
  const SHARED = window.LYCHEEMC_SHARED;

  const STORAGE_KEYS = {
    voterIgn: 'lycheemc_voter_ign',
    voteCooldowns: 'lycheemc_vote_cooldowns_v1',
    localVotes: 'lycheemc_local_vote_counts_v1'
  };

  const SVG_FALLBACK_HELM =
    'data:image/svg+xml;utf8,' +
    encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="8" fill="#FFE3F0"/><rect x="14" y="18" width="12" height="10" fill="#2A0820"/><rect x="38" y="18" width="12" height="10" fill="#2A0820"/><rect x="22" y="36" width="20" height="8" fill="#FF2E5B"/></svg>'
    );

  const STARTER_PLAYERS = [
    { username: 'SYUKA1x', money: 48250000, kills: 412, deaths: 49, mob_kills: 4890, points: 8640, server_rank: 'LYCHEE+', playtime_minutes: 18420, blocks_mined: 194500, blocks_placed: 62300, land_claims_total: 24, land_claims_remaining: 9, player_level: 28, votes_total: 84, farming_wins: 14, farming_points: 1820, world: 'lychee_spawn', first_join: '02 Oct 2026', is_online: false },
    { username: 'FandomBlitz', money: 39600000, kills: 538, deaths: 62, mob_kills: 3910, points: 7980, server_rank: 'COCONUT', playtime_minutes: 15910, blocks_mined: 142800, blocks_placed: 48900, land_claims_total: 18, land_claims_remaining: 6, player_level: 25, votes_total: 76, farming_wins: 9, farming_points: 1310, world: 'survival_overworld', first_join: '03 Oct 2026', is_online: false },
    { username: 'BlossomQueen', money: 34120000, kills: 289, deaths: 31, mob_kills: 6120, points: 7450, server_rank: 'OCEAN', playtime_minutes: 14230, blocks_mined: 238400, blocks_placed: 91200, land_claims_total: 22, land_claims_remaining: 4, player_level: 24, votes_total: 92, farming_wins: 21, farming_points: 2740, world: 'cherry_grove', first_join: '04 Oct 2026', is_online: false },
    { username: 'KaitoPvP', money: 27840000, kills: 614, deaths: 88, mob_kills: 3250, points: 6890, server_rank: 'TURTLE', playtime_minutes: 12180, blocks_mined: 96400, blocks_placed: 31800, land_claims_total: 15, land_claims_remaining: 7, player_level: 22, votes_total: 63, farming_wins: 6, farming_points: 820, world: 'pvp_arena', first_join: '05 Oct 2026', is_online: false },
    { username: 'MochiBuilder', money: 24910000, kills: 142, deaths: 24, mob_kills: 4410, points: 6410, server_rank: 'PREMIUM', playtime_minutes: 13650, blocks_mined: 312000, blocks_placed: 144200, land_claims_total: 26, land_claims_remaining: 3, player_level: 21, votes_total: 71, farming_wins: 18, farming_points: 2290, world: 'survival_overworld', first_join: '06 Oct 2026', is_online: false },
    { username: 'AaravSMP', money: 19450000, kills: 326, deaths: 58, mob_kills: 2890, points: 5620, server_rank: 'MEMBER', playtime_minutes: 10240, blocks_mined: 118500, blocks_placed: 42100, land_claims_total: 12, land_claims_remaining: 5, player_level: 19, votes_total: 58, farming_wins: 8, farming_points: 960, world: 'survival_overworld', first_join: '08 Oct 2026', is_online: false },
    { username: 'LycheeBear', money: 16200000, kills: 198, deaths: 41, mob_kills: 3560, points: 5110, server_rank: 'COCONUT', playtime_minutes: 9650, blocks_mined: 134900, blocks_placed: 51400, land_claims_total: 14, land_claims_remaining: 6, player_level: 18, votes_total: 67, farming_wins: 12, farming_points: 1580, world: 'cherry_grove', first_join: '10 Oct 2026', is_online: false },
    { username: 'NetherWisp', money: 14800000, kills: 287, deaths: 63, mob_kills: 4120, points: 4880, server_rank: 'MEMBER', playtime_minutes: 8740, blocks_mined: 164200, blocks_placed: 28400, land_claims_total: 10, land_claims_remaining: 4, player_level: 17, votes_total: 49, farming_wins: 5, farming_points: 610, world: 'world_nether', first_join: '12 Oct 2026', is_online: false },
    { username: 'VexilCraft', money: 11950000, kills: 245, deaths: 55, mob_kills: 2670, points: 4320, server_rank: 'PREMIUM', playtime_minutes: 7920, blocks_mined: 109400, blocks_placed: 39200, land_claims_total: 11, land_claims_remaining: 5, player_level: 16, votes_total: 44, farming_wins: 7, farming_points: 890, world: 'survival_overworld', first_join: '15 Oct 2026', is_online: false },
    { username: 'SakuraFox', money: 9850000, kills: 119, deaths: 28, mob_kills: 2980, points: 3940, server_rank: 'MEMBER', playtime_minutes: 7120, blocks_mined: 128300, blocks_placed: 54700, land_claims_total: 13, land_claims_remaining: 2, player_level: 15, votes_total: 52, farming_wins: 15, farming_points: 1940, world: 'cherry_grove', first_join: '18 Oct 2026', is_online: false },
    { username: 'ZoroStrikes', money: 8420000, kills: 304, deaths: 74, mob_kills: 2150, points: 3610, server_rank: 'MEMBER', playtime_minutes: 6280, blocks_mined: 78500, blocks_placed: 19800, land_claims_total: 9, land_claims_remaining: 4, player_level: 14, votes_total: 38, farming_wins: 3, farming_points: 420, world: 'pvp_arena', first_join: '22 Oct 2026', is_online: false },
    { username: 'PixelLassi', money: 6790000, kills: 94, deaths: 22, mob_kills: 1940, points: 3180, server_rank: 'MEMBER', playtime_minutes: 5640, blocks_mined: 92100, blocks_placed: 38600, land_claims_total: 10, land_claims_remaining: 3, player_level: 12, votes_total: 41, farming_wins: 11, farming_points: 1410, world: 'survival_overworld', first_join: '27 Oct 2026', is_online: false }
  ];

  let basePlayers = STARTER_PLAYERS.map(p => ({ ...p }));
  const statsState = { players: [], source: 'season3-local' };

  function computeScore(p) {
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
      const p = { ...raw };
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
          username: live.username, money: 250000, kills: 0, deaths: 0, mob_kills: 42, points: 100,
          server_rank: 'ONLINE', playtime_minutes: 120, blocks_mined: 1200, blocks_placed: 540,
          land_claims_total: 4, land_claims_remaining: 4, player_level: 3, votes_total: 0,
          farming_wins: 0, farming_points: 0, world: 'survival_overworld', first_join: 'Live Now', is_online: true
        };
        added.score = computeScore(added);
        map.set(key, added);
      }
    });

    Object.entries(localVotes).forEach(([vIgn, count]) => {
      const key = vIgn.toLowerCase();
      if (!map.has(key)) {
        const voterObj = {
          username: vIgn, money: count * 25000, kills: 0, deaths: 0, mob_kills: 0, points: count * 50,
          server_rank: 'VOTER', playtime_minutes: count * 30, blocks_mined: 0, blocks_placed: 0,
          land_claims_total: 4, land_claims_remaining: 4, player_level: Math.max(1, count),
          votes_total: count, farming_wins: 0, farming_points: 0, world: 'lychee_spawn',
          first_join: 'Today', is_online: onlineSet.has(key)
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
    if (!CFG.api.leaderboardUrl) {
      rebuildPlayersList();
      return statsState.players;
    }
    try {
      const data = await SHARED.fetchJsonWithTimeout(CFG.api.leaderboardUrl, 8000);
      if (Array.isArray(data.players) && data.players.length) {
        basePlayers = data.players;
        statsState.source = 'live-api';
      }
    } catch (_) {
      statsState.source = 'season3-local';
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
    const uniquePlayers = Math.max(list.length, SHARED.live.discord.total || 0);
    return [
      { key: 'money', label: 'MONEY', value: formatCurrency(totals.money), icon: 'wallet', bg: '#FFF7D1', summary: `${formatCurrency(totals.money)} Total Economy` },
      { key: 'points', label: 'POINTS', value: formatCompact(totals.points), icon: 'star', bg: '#FFEDD5', summary: `${formatCompact(totals.points)} Total Score Points` },
      { key: 'players', label: 'PLAYERS', value: SHARED.formatInt(uniquePlayers), icon: 'users', bg: '#DCFFF0', summary: `${SHARED.formatInt(uniquePlayers)} Community & Roster Legends` },
      { key: 'kills', label: 'KILLS', value: SHARED.formatInt(totals.kills), icon: 'swords', bg: '#FFE4E6', summary: `${SHARED.formatInt(totals.kills)} Total PvP Eliminations` },
      { key: 'playtime', label: 'PLAYTIME', value: formatPlaytimeShort(totals.playtime), icon: 'clock', bg: '#E0F7FF', summary: `${formatPlaytimeShort(totals.playtime)} Total Time Played` },
      { key: 'mob_kills', label: 'MOB KILLS', value: formatCompact(totals.mob_kills), icon: 'ghost', bg: '#F3E8FF', summary: `${formatCompact(totals.mob_kills)} Mobs Defeated` },
      { key: 'blocks_mined', label: 'BLOCKS MINED', value: formatCompact(totals.blocks_mined), icon: 'pickaxe', bg: '#F1F5F9', summary: `${formatCompact(totals.blocks_mined)} Blocks Mined` },
      { key: 'blocks_placed', label: 'BLOCKS PLACED', value: formatCompact(totals.blocks_placed), icon: 'layers', bg: '#FEF3C7', summary: `${formatCompact(totals.blocks_placed)} Blocks Placed` },
      { key: 'deaths', label: 'DEATHS', value: SHARED.formatInt(totals.deaths), icon: 'skull', bg: '#FCE7F3', summary: `${SHARED.formatInt(totals.deaths)} Total Respawns` }
    ];
  }

  function getPlayerByIgn(ign) {
    if (!ign) return null;
    const key = ign.trim().toLowerCase();
    return statsState.players.find(p => p.username.toLowerCase() === key) || null;
  }

  function getTopVoters(limit = 5) {
    return [...statsState.players]
      .sort((a, b) => (b.votes_total || 0) - (a.votes_total || 0) || b.score - a.score)
      .slice(0, limit);
  }

  function profileHref(ign) {
    return `${CFG.pages.profile}?ign=${encodeURIComponent(ign)}`;
  }

  rebuildPlayersList();
  SHARED.onStatusUpdate(() => rebuildPlayersList());

  window.LYCHEEMC_STATS = {
    statsState,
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
    safeHelmImg,
    safeBodyImg,
    profileHref
  };
})();
