window.MLBSchema = (() => {
  const SCHEMA_VERSION = 1;

  const MAJOR_AWARDS = [
    { id: 'mvp', label: 'MVP', short: 'MVP', tier: 'gold', icon: 'trophy' },
    { id: 'cy_young', label: 'Cy Young', short: 'CYA', tier: 'gold', icon: 'trophy' },
    { id: 'roy', label: 'Rookie of the Year', short: 'ROY', tier: 'blue', icon: 'star' },
    { id: 'reliever', label: 'Reliever of the Year', short: 'REL', tier: 'blue', icon: 'shield' },
    { id: 'batting_title', label: 'Batting Title', short: 'BAT', tier: 'navy', icon: 'bat' },
    { id: 'hank_aaron', label: 'Hank Aaron Award', short: 'HAA', tier: 'red', icon: 'bat' },
    { id: 'postseason_mvp', label: 'Postseason MVP', short: 'PS MVP', tier: 'red', icon: 'crown' },
    { id: 'ws_mvp', label: 'World Series MVP', short: 'WS MVP', tier: 'gold', icon: 'ring' }
  ];

  const ALL_AWARDS = [
    ...MAJOR_AWARDS,
    { id: 'gold_glove', label: 'Gold Glove', short: 'GG', tier: 'gold', icon: 'glove', hasSubPosition: true },
    { id: 'silver_slugger', label: 'Silver Slugger', short: 'SS', tier: 'silver', icon: 'bat', hasSubPosition: true },
    { id: 'all_star', label: 'All-Star', short: 'AS', tier: 'red', icon: 'star' }
  ];

  const GOLD_GLOVE_POSITIONS = ['P', 'C', '1B', '2B', '3B', 'SS', 'LF', 'CF', 'RF'];
  const SILVER_SLUGGER_POSITIONS = ['DH', 'C', '1B', '2B', '3B', 'SS', 'OF'];
  const BATTER_POSITIONS = ['C', '1B', '2B', '3B', 'SS', 'LF', 'CF', 'RF', 'OF', 'DH', 'UTIL'];
  const PITCHER_POSITIONS = ['SP', 'RP', 'CP'];
  const ALL_POSITIONS = [...BATTER_POSITIONS, ...PITCHER_POSITIONS];

  // All 29 other MLB teams (30 MLB teams excluding Miami Marlins, replaced by NC Dragons)
  const MLB_OTHER_TEAMS = [
    // American League (15)
    { name: 'Baltimore Orioles', league: 'AL' },
    { name: 'Boston Red Sox', league: 'AL' },
    { name: 'New York Yankees', league: 'AL' },
    { name: 'Tampa Bay Rays', league: 'AL' },
    { name: 'Toronto Blue Jays', league: 'AL' },
    { name: 'Chicago White Sox', league: 'AL' },
    { name: 'Cleveland Guardians', league: 'AL' },
    { name: 'Detroit Tigers', league: 'AL' },
    { name: 'Kansas City Royals', league: 'AL' },
    { name: 'Minnesota Twins', league: 'AL' },
    { name: 'Athletics', league: 'AL' },
    { name: 'Houston Astros', league: 'AL' },
    { name: 'Los Angeles Angels', league: 'AL' },
    { name: 'Seattle Mariners', league: 'AL' },
    { name: 'Texas Rangers', league: 'AL' },
    // National League (14 - Marlins excluded)
    { name: 'Atlanta Braves', league: 'NL' },
    { name: 'New York Mets', league: 'NL' },
    { name: 'Philadelphia Phillies', league: 'NL' },
    { name: 'Washington Nationals', league: 'NL' },
    { name: 'Chicago Cubs', league: 'NL' },
    { name: 'Cincinnati Reds', league: 'NL' },
    { name: 'Milwaukee Brewers', league: 'NL' },
    { name: 'Pittsburgh Pirates', league: 'NL' },
    { name: 'St. Louis Cardinals', league: 'NL' },
    { name: 'Arizona Diamondbacks', league: 'NL' },
    { name: 'Colorado Rockies', league: 'NL' },
    { name: 'Los Angeles Dodgers', league: 'NL' },
    { name: 'San Diego Padres', league: 'NL' },
    { name: 'San Francisco Giants', league: 'NL' }
  ];

  const SINGLE_SEASON_CATEGORIES = {
    batter: [
      { id: 'avg', label: '.300+ AVG', rawLabel: '0.300+ Average', stat: 'AVG', sortDir: 'desc', format: 'avg', threshold: 0.300 },
      { id: 'hits', label: '200+ H', rawLabel: '200+ Hits', stat: 'H', sortDir: 'desc', format: 'int', threshold: 200 },
      { id: 'doubles', label: '40+ 2B', rawLabel: '40+ 2B', stat: '2B', sortDir: 'desc', format: 'int', threshold: 40 },
      { id: 'hr', label: '30+ HR', rawLabel: '30+ HR', stat: 'HR', sortDir: 'desc', format: 'int', threshold: 30 },
      { id: 'rbi', label: '100+ RBI', rawLabel: '100+ RBI', stat: 'RBI', sortDir: 'desc', format: 'int', threshold: 100 },
      { id: 'runs', label: '100+ R', rawLabel: '100+ Runs', stat: 'R', sortDir: 'desc', format: 'int', threshold: 100 },
      { id: 'sb', label: '30+ SB', rawLabel: '30+ SB', stat: 'SB', sortDir: 'desc', format: 'int', threshold: 30 },
      { id: 'war', label: '6+ WAR', rawLabel: '6+ WAR', stat: 'WAR', sortDir: 'desc', format: 'dec1', threshold: 6 }
    ],
    pitcher: [
      { id: 'era', label: '< 3.00 ERA', rawLabel: '>3.0 ERA', stat: 'ERA', sortDir: 'asc', format: 'dec2', threshold: 3.00 },
      { id: 'wins', label: '10+ W', rawLabel: '10+ Wins', stat: 'W', sortDir: 'desc', format: 'int', threshold: 10 },
      { id: 'so', label: '200+ K', rawLabel: '200+K', stat: 'SO', sortDir: 'desc', format: 'int', threshold: 200 },
      { id: 'saves', label: '30+ SV', rawLabel: '30+ Saves', stat: 'SV', sortDir: 'desc', format: 'int', threshold: 30 },
      { id: 'war', label: '6+ WAR', rawLabel: '6+ WAR', stat: 'WAR', sortDir: 'desc', format: 'dec1', threshold: 6 }
    ]
  };

  const CAREER_CATEGORIES = {
    batter: [
      { id: 'avg', label: '.300+ AVG', rawLabel: '0.300+ Average', stat: 'AVG', sortDir: 'desc', format: 'avg', threshold: 0.300 },
      { id: 'hits', label: '2,000+ H', rawLabel: '2000+ Hits', stat: 'H', sortDir: 'desc', format: 'int', threshold: 2000 },
      { id: 'hr', label: '300+ HR', rawLabel: '300+ HR', stat: 'HR', sortDir: 'desc', format: 'int', threshold: 300 },
      { id: 'war', label: '40+ WAR', rawLabel: '40+ WAR', stat: 'WAR', sortDir: 'desc', format: 'dec1', threshold: 40 }
    ],
    pitcher: [
      { id: 'era', label: '< 3.00 ERA', rawLabel: '>3.0 ERA', stat: 'ERA', sortDir: 'asc', format: 'dec2', threshold: 3.00 },
      { id: 'wins', label: '200+ W', rawLabel: '200+ Wins', stat: 'W', sortDir: 'desc', format: 'int', threshold: 200 },
      { id: 'so', label: '2,000+ K', rawLabel: '2000+K', stat: 'SO', sortDir: 'desc', format: 'int', threshold: 2000 },
      { id: 'saves', label: '300+ SV', rawLabel: '300+ Saves', stat: 'SV', sortDir: 'desc', format: 'int', threshold: 300 },
      { id: 'war', label: '40+ WAR', rawLabel: '40+ WAR', stat: 'WAR', sortDir: 'desc', format: 'dec1', threshold: 40 }
    ]
  };

  function getAwardMeta(id) {
    return ALL_AWARDS.find(a => a.id === id) || { id, label: id, short: id.toUpperCase(), tier: 'navy' };
  }

  function getCategoryMeta(scope, role, categoryId) {
    const map = scope === 'career' ? CAREER_CATEGORIES : SINGLE_SEASON_CATEGORIES;
    const list = map[role] || [];
    return list.find(c => c.id === categoryId) || { id: categoryId, label: categoryId, stat: categoryId.toUpperCase(), sortDir: 'desc', format: 'dec1' };
  }

  function formatStatValue(value, format) {
    const num = Number(value);
    if (!Number.isFinite(num)) return String(value ?? '');
    switch (format) {
      case 'avg': {
        const str = num.toFixed(3);
        return str.startsWith('0.') ? str.slice(1) : str;
      }
      case 'dec2':
        return num.toFixed(2);
      case 'dec1':
        return num.toFixed(1);
      case 'int':
      default:
        return Math.round(num).toLocaleString('en-US');
    }
  }

  function formatRawStatValue(value, format) {
    const num = Number(value);
    if (!Number.isFinite(num)) return String(value ?? '');
    switch (format) {
      case 'avg':
        return num.toFixed(3);
      case 'dec2':
        return num.toFixed(2);
      case 'dec1':
        return num.toFixed(1);
      case 'int':
      default:
        return String(Math.round(num));
    }
  }

  function makeId(prefix) {
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
  }

  function getOvrTier(ovr) {
    const n = Number(ovr);
    if (n >= 99) return { tier: 'purple', label: '99' };
    if (n >= 90) return { tier: 'blue', label: '90-98' };
    if (n >= 80) return { tier: 'gold', label: '80-89' };
    if (n >= 70) return { tier: 'gray', label: '70-79' };
    return { tier: 'brown', label: '60-69' };
  }

  function createEmptyDatabase(teamName = 'NC Dragons') {
    return {
      schemaVersion: SCHEMA_VERSION,
      franchise: {
        teamName,
        abbreviation: 'NCD',
        gameVersion: 'MLB The Show 26',
        language: 'en',
        startYear: 2026,
        qualificationRules: {
          batterPA: 508,
          relieverIP: 50,
          starterIP: 162
        }
      },
      teamSeasons: [],
      playerMeta: {},
      hallOfFame: [],
      awards: [],
      singleSeason: [],
      career: [],
      worldSeries: [],
      firstRoundPicks: [],
      updatedAt: new Date().toISOString()
    };
  }

  return {
    SCHEMA_VERSION,
    MAJOR_AWARDS,
    ALL_AWARDS,
    GOLD_GLOVE_POSITIONS,
    SILVER_SLUGGER_POSITIONS,
    BATTER_POSITIONS,
    PITCHER_POSITIONS,
    ALL_POSITIONS,
    MLB_OTHER_TEAMS,
    SINGLE_SEASON_CATEGORIES,
    CAREER_CATEGORIES,
    getAwardMeta,
    getCategoryMeta,
    getOvrTier,
    formatStatValue,
    formatRawStatValue,
    makeId,
    createEmptyDatabase
  };
})();
