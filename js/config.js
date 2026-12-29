/* ============================================================================
   GLOWCRYSTAL WEBSITE CONFIGURATION (LIGHTWEIGHT SHARED CONFIG)
   ============================================================================ */
window.GLOWCRYSTAL_CONFIG = {
  serverName: 'GlowCrystal',
  tagline: 'Season 3 Begins',
  ip: 'play.glowcrystal.fun',
  port: 19132,
  srvTargetFallback: 'paid12.skilloraclouds.com',
  versionLabel: '1.21+',
  region: 'India Primary Node',
  refreshIntervalMs: 30000,

  discord: {
    inviteCode: 'tW4gKD4Brv',
    url: 'https://discord.gg/tW4gKD4Brv'
  },

  pages: {
    home: '/',
    leaderboard: '/leaderboard',
    profile: '/profile',
    patrons: '/patrons',
    vote: '/vote',
    rules: '/rules',
    support: '/support',
    terms: '/terms',
    privacy: '/privacy',
    store: 'https://store.glowcrystal.fun',
    client: 'https://client.glowcrystal.fun'
  },

  // Optional live backend integration endpoints:
  // Point leaderboardUrl, votesUrl, or contactWebhookUrl to your own live endpoints.
  api: {
    leaderboardUrl: '',
    votesUrl: '',
    contactWebhookUrl: ''
  },

  votingSites: [
    {
      id: 'vote-1',
      label: 'Vote 1',
      siteName: 'MC-Servers.gg',
      url: 'https://mc-servers.gg/server/glowcrystal',
      reward: '+1 Vote Key & +250 Coins',
      desc: 'Vote daily on MC-Servers.gg to support GlowCrystal!'
    },
    {
      id: 'vote-2',
      label: 'Vote 2',
      siteName: 'MinecraftServers.org',
      url: 'https://minecraftservers.org/server/697026',
      reward: '+1 Vote Key & XP Boost',
      desc: 'Vote daily on MinecraftServers.org to support GlowCrystal!'
    },
    {
      id: 'vote-3',
      label: 'Vote 3',
      siteName: 'TopG.org',
      url: 'https://topg.org/minecraft-servers/server-689506',
      reward: '+1 Vote Key & Coin Drop',
      desc: 'Vote daily on TopG to climb the monthly top voters!'
    },
    {
      id: 'vote-4',
      label: 'Vote 4',
      siteName: 'Minecraft-Server-List',
      url: 'https://minecraft-server-list.com/server/525533/#vote',
      reward: '+1 Vote Key & Daily Bonus',
      desc: 'Vote daily on Minecraft-Server-List to unlock rewards!'
    },
    {
      id: 'vote-5',
      label: 'Vote 5',
      siteName: 'MineRank.com',
      url: 'https://www.minerank.com/glowcrystal',
      reward: '+1 Vote Key & Lucky Crate',
      desc: 'Vote daily on MineRank to support Season 3!'
    }
  ],

  features: [
    {
      title: 'Cherry-Blossom Economy',
      desc: 'Player-run shops, hourly KeyAll events, and vibrant Arcane, Matrix & Monthly crates built for 1.21+.',
      icon: 'sparkles',
      color: '#FFE3F0'
    },
    {
      title: 'India & Asia Nodes',
      desc: 'Low-latency Paper 1.21+ network tuned for buttery-smooth PvP, survival raiding, and cross-version play.',
      icon: 'globe',
      color: '#E0F7FF'
    },
    {
      title: 'Protected Fair Play',
      desc: 'Griefing and TP trapping are part of survival — while hacked clients, dupes, and exploits stay strictly banned.',
      icon: 'shield',
      color: '#DCFFF0'
    }
  ],

  faq: [
    {
      q: 'What is GlowCrystal?',
      a: 'GlowCrystal is a light, lively, and competitive Minecraft 1.21+ Survival & Economy network based in India, featuring player-driven shops, custom crates, hourly KeyAll events, survival raiding/TP trapping, and PvP tiers.'
    },
    {
      q: 'How do I connect to play.glowcrystal.fun?',
      a: 'Open Minecraft 1.21+ (up to 26.2), head to Multiplayer, and connect with play.glowcrystal.fun (direct port 19132 — play.glowcrystal.fun:19132). Both direct domain and port 19132 work seamlessly!'
    },
    {
      q: 'Is griefing or TP trapping allowed?',
      a: 'Yes! Griefing, raiding bases, and TP trapping are allowed in survival on GlowCrystal. Hide your stash well, trust carefully, and never use hacked clients or server exploits.'
    }
  ],

  rules: [
    {
      num: 1,
      badgeBg: '#7BF1A8',
      tag: 'ALLOWED IN SURVIVAL',
      title: 'Griefing, Raiding & TP Trapping Allowed',
      desc: 'Griefing, looting bases, and TP trapping are allowed! Protect your bases, guard your loot, and accept teleport requests at your own risk.'
    },
    {
      num: 2,
      badgeBg: '#FFD93D',
      tag: 'STRICTLY FORBIDDEN',
      title: 'No Hacking or Unfair Clients',
      desc: 'Hacked clients, x-ray texture packs, kill aura, fly, speedhack, baritone, or unfair macros are strictly forbidden and lead to an immediate ban.'
    },
    {
      num: 3,
      badgeBg: '#67E8F9',
      tag: 'COMMUNITY SAFETY',
      title: 'Respect the Community',
      desc: 'Hate speech, IRL threats, doxxing, DDoS threats, and chat/Discord spam are not tolerated. Keep trash-talk competitive and rule-compliant.'
    },
    {
      num: 4,
      badgeBg: '#F472B6',
      tag: 'FAIR ECONOMY',
      title: 'No Exploits, Dupes or Lag Machines',
      desc: 'Exploiting glitches, item duplication bugs, server-crashing contraptions, or lag machines results in an immediate permanent ban and data wipe.'
    }
  ]
};
