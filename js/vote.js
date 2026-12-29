/* ============================================================================
   GLOWCRYSTAL VOTE & TOP VOTERS SCRIPT (vote.html only)
   ============================================================================ */
(function () {
  const CFG = window.GLOWCRYSTAL_CONFIG;
  const SHARED = window.GLOWCRYSTAL_SHARED;
  const STATS = window.GLOWCRYSTAL_STATS;

  function renderVoteView() {
    const voterIgnInput = document.getElementById('voterIgnInput');
    if (voterIgnInput && document.activeElement !== voterIgnInput) {
      voterIgnInput.value = STATS.getVoterIGN();
    }

    const topEl = document.getElementById('topVotersList');
    if (topEl) {
      const topVoters = STATS.getTopVoters(5);
      topEl.innerHTML = topVoters.length
        ? topVoters
            .map((v, idx) => `
              <a href="${STATS.profileHref(v.username)}" class="voter-row">
                <div class="voter-left">
                  <span class="pill-badge ${idx === 0 ? 'pill-yellow' : 'pill-pink'}" style="padding:3px 9px;">#${idx + 1}</span>
                  ${STATS.safeHelmImg(v.username, v.username)}
                  <div>
                    <div style="font-weight:900; font-size:15px;">${SHARED.esc(v.username)}</div>
                    <div style="font-size:11.5px; font-weight:700; color:var(--ink-muted);">${SHARED.esc(v.server_rank)}</div>
                  </div>
                </div>
                <div style="font-weight:900; color:var(--glowcrystal-berry); white-space:nowrap;">${SHARED.formatInt(v.votes_total)} votes</div>
              </a>`)
            .join('')
        : `<div class="neo-card" style="padding:20px; text-align:center; background:var(--surface-blush);">
             <div class="pill-badge pill-yellow" style="margin-bottom:8px;">NO VOTES LOGGED YET</div>
             <p style="font-size:13.5px; font-weight:700; color:var(--ink-soft);">Enter your Minecraft IGN on the left and click Vote on any site to claim #1 Voter!</p>
           </div>`;
    }

    const sitesGrid = document.getElementById('voteSitesGrid');
    if (sitesGrid) {
      sitesGrid.innerHTML = CFG.votingSites
        .map(site => {
          const cd = STATS.getCooldownRemainingMs(site.id);
          const voted = cd > 0;
          const hrs = Math.ceil(cd / 3600000);
          return `
            <div class="vote-site-card ${voted ? 'voted' : ''}">
              <div>
                <div style="display:flex; align-items:center; justify-content:space-between; gap:8px;">
                  <span class="pill-badge ${voted ? 'pill-mint' : 'pill-pink'}">${SHARED.esc(site.label)}</span>
                  <span style="font-size:11.5px; font-weight:800; color:var(--ink-muted);">${SHARED.esc(site.siteName)}</span>
                </div>
                <h3 style="font-size:19px; font-weight:900; margin-top:10px;">${SHARED.esc(site.siteName)}</h3>
                <p style="font-size:13px; color:var(--ink-soft); font-weight:600; margin-top:4px;">${SHARED.esc(site.desc)}</p>
                <div style="margin-top:10px; font-size:12px; font-weight:800; color:var(--glowcrystal-berry);">${SHARED.esc(site.reward)}</div>
              </div>
              <div style="display:flex; align-items:center; justify-content:space-between; gap:10px;">
                <span style="font-size:12px; font-weight:800; color:${voted ? '#15803D' : 'var(--ink-muted)'};">
                  ${voted ? `Voted! Next in ~${hrs}h` : 'Ready to Vote'}
                </span>
                <a href="${SHARED.esc(site.url)}" target="_blank" rel="noopener noreferrer" class="neo-btn ${voted ? 'neo-btn-white' : 'neo-btn-red'}" data-vote-site="${SHARED.esc(site.id)}">
                  Vote &rarr;
                </a>
              </div>
            </div>`;
        })
        .join('');

      sitesGrid.querySelectorAll('[data-vote-site]').forEach(link => {
        link.addEventListener('click', () => {
          const res = STATS.recordVote(link.getAttribute('data-vote-site'));
          if (res.recorded) {
            SHARED.showToast(`Vote logged for ${res.ign}! Top Voters updated.`);
            setTimeout(renderVoteView, 250);
          } else {
            SHARED.showToast(`Opening voting page (cooldown active for ${res.ign}).`);
          }
        });
      });
    }
  }

  document.getElementById('voterIgnForm')?.addEventListener('submit', e => {
    e.preventDefault();
    const ign = STATS.setVoterIGN(document.getElementById('voterIgnInput').value);
    SHARED.showToast(ign ? `Vote tracker linked to ${ign}!` : 'Cleared voter IGN');
    renderVoteView();
  });

  renderVoteView();
  STATS.fetchRemoteLeaderboard().then(renderVoteView);
})();
