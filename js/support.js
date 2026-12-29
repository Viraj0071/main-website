/* ============================================================================
   GLOWCRYSTAL SUPPORT HUB SCRIPT (support.html only)
   ============================================================================ */
(function () {
  const CFG = window.GLOWCRYSTAL_CONFIG;
  const SHARED = window.GLOWCRYSTAL_SHARED;

  document.getElementById('supportCopyCard')?.addEventListener('click', () => {
    SHARED.copyText(`${CFG.ip}:${CFG.port}`, `Copied ${CFG.ip}:${CFG.port}!`);
  });

  const form = document.getElementById('supportForm');
  if (form) {
    form.addEventListener('submit', async e => {
      e.preventDefault();
      const confirmed = document.getElementById('supConfirm')?.checked;
      const statusEl = document.getElementById('supStatusMsg');
      if (!confirmed) {
        statusEl.style.color = '#DC2626';
        statusEl.textContent = 'Please check the confirmation box before sending.';
        return;
      }

      const payload = {
        ign: document.getElementById('supIgn').value.trim(),
        discord: document.getElementById('supDiscord').value.trim(),
        email: document.getElementById('supEmail').value.trim(),
        subject: document.getElementById('supSubject').value,
        message: document.getElementById('supMessage').value.trim()
      };

      if (CFG.api.contactWebhookUrl) {
        try {
          await fetch(CFG.api.contactWebhookUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              embeds: [{
                title: `GlowCrystal Support: ${payload.subject}`,
                color: 16723547,
                fields: [
                  { name: 'Minecraft IGN', value: payload.ign, inline: true },
                  { name: 'Discord', value: payload.discord, inline: true },
                  { name: 'Email', value: payload.email, inline: false },
                  { name: 'Message', value: payload.message, inline: false }
                ]
              }]
            })
          });
          statusEl.style.color = '#15803D';
          statusEl.textContent = 'Support ticket sent to staff!';
          form.reset();
          return;
        } catch (_) {}
      }

      const summary = `[GlowCrystal ${payload.subject}] IGN: ${payload.ign} | Discord: ${payload.discord} | Email: ${payload.email} | Message: ${payload.message}`;
      SHARED.copyText(summary, 'Ticket summary copied! Paste into Discord #tickets.');
      statusEl.style.color = '#15803D';
      statusEl.textContent = 'Ticket formatted & copied! Paste in Discord support or wait for staff.';
    });
  }
})();
