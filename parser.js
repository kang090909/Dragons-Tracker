window.MLBParser = (() => {
  const {
    MAJOR_AWARDS,
    GOLD_GLOVE_POSITIONS,
    SILVER_SLUGGER_POSITIONS,
    SINGLE_SEASON_CATEGORIES,
    CAREER_CATEGORIES,
    formatRawStatValue,
    makeId
  } = window.MLBSchema;

  const AWARD_HEADER_MAP = {
    'mvp': 'mvp',
    'rookie of the year': 'roy',
    'cy young': 'cy_young',
    'reliever of the year': 'reliever',
    'batting title': 'batting_title',
    'hank aaron award': 'hank_aaron',
    'gold glove': 'gold_glove',
    'silver slugger': 'silver_slugger',
    'all star': 'all_star',
    'all-star': 'all_star',
    'postseason mvp': 'postseason_mvp',
    'world series mvp': 'ws_mvp'
  };

  const CATEGORY_HEADER_MAP = {
    '0.300+ average': 'avg',
    '.300+ average': 'avg',
    '0.300+ avg': 'avg',
    '.300+ avg': 'avg',
    '200+ hits': 'hits',
    '200+ h': 'hits',
    '40+ 2b': 'doubles',
    '30+ hr': 'hr',
    '100+ rbi': 'rbi',
    '100+ runs': 'runs',
    '100+ r': 'runs',
    '30+ sb': 'sb',
    '6+ war': 'war',
    '>3.0 era': 'era',
    '<3.0 era': 'era',
    '<3.00 era': 'era',
    '< 3.00 era': 'era',
    '10+ wins': 'wins',
    '10+ w': 'wins',
    '200+k': 'so',
    '200+ k': 'so',
    '30+ saves': 'saves',
    '30+ sv': 'saves',
    '2000+ hits': 'hits',
    '2,000+ hits': 'hits',
    '2000+ h': 'hits',
    '300+ hr': 'hr',
    '40+ war': 'war',
    '200+ wins': 'wins',
    '200+ w': 'wins',
    '2000+k': 'so',
    '2000+ k': 'so',
    '2,000+ k': 'so',
    '300+ saves': 'saves',
    '300+ sv': 'saves'
  };

  function normalizeLine(line) {
    return line.replace(/\uFEFF/g, '').trim();
  }

  function isPlaceholder(line) {
    return /^name\s*-\s*year/i.test(line);
  }

  function parseAwardEntry(line, awardType, subPosition) {
    const match = line.match(/^(.+?)\s*-\s*(\d{4})\s*\(([^)]+)\)\s*$/);
    if (!match) return null;
    const player = match[1].trim();
    const year = Number(match[2]);
    const position = match[3].trim();
    if (!player || !year) return null;
    return {
      id: makeId('awd'),
      awardType,
      subPosition: subPosition || null,
      player,
      year,
      position
    };
  }

  function parseSingleSeasonEntry(line, role, category) {
    let text = line;
    let qualified = true;
    if (text.startsWith('*')) {
      qualified = false;
      text = text.slice(1).trim();
    }
    const match = text.match(/^(.+?)(?:\s*-\s*|\s+)(\d+(?:\.\d+)?)\s+(\d{4})\s*\(([^)]+)\)\s*$/);
    if (!match) return null;
    const player = match[1].trim();
    const value = Number(match[2]);
    const year = Number(match[3]);
    const position = match[4].trim();
    if (!player || !Number.isFinite(value) || !year) return null;
    return {
      id: makeId('ss'),
      role,
      category,
      player,
      value,
      year,
      position,
      qualified
    };
  }

  function parseCareerEntry(line, role, category) {
    let text = line;
    let qualified = true;
    if (text.startsWith('*')) {
      qualified = false;
      text = text.slice(1).trim();
    }
    const match = text.match(/^(.+?)(?:\s*-\s*|\s+)(\d+(?:\.\d+)?)\s+(\d{4}\s*-\s*(?:\d{4})?)\s*\(([^)]+)\)\s*$/);
    if (!match) return null;
    const player = match[1].trim();
    const value = Number(match[2]);
    const spanRaw = match[3].replace(/\s+/g, '');
    const parts = spanRaw.split('-');
    const startYear = Number(parts[0]);
    const endYear = parts[1] ? Number(parts[1]) : null;
    const active = endYear === null;
    const position = match[4].trim();
    if (!player || !Number.isFinite(value) || !startYear) return null;
    return {
      id: makeId('car'),
      role,
      category,
      player,
      value,
      startYear,
      endYear,
      active,
      position,
      qualified
    };
  }

  function parseWorldSeriesEntry(line) {
    const match = line.match(/^(.+?)\s*-\s*(\d{4})\s*\(\s*vs\.?\s*([^)]+)\)\s*$/i);
    if (!match) return null;
    return {
      id: makeId('ws'),
      winner: match[1].trim(),
      year: Number(match[2]),
      opponent: match[3].trim()
    };
  }

  function parseDraftEntry(line) {
    const match = line.match(/^(.+?)\s*-\s*(\d{4})\s*\/\s*(.+)\s*$/);
    if (!match) return null;
    return {
      id: makeId('drf'),
      player: match[1].trim(),
      year: Number(match[2]),
      position: match[3].trim()
    };
  }

  function parseTeamSeasonHeader(line) {
    const match = line.match(/^(\d{4})\s*:\s*(\d+|\?)\s*-\s*(\d+|\?)(?:\s*\(([^)]*)\))?\s*$/);
    if (!match) return null;
    const year = Number(match[1]);
    const wins = match[2] === '?' ? null : Number(match[2]);
    const losses = match[3] === '?' ? null : Number(match[3]);
    const postseason = (match[4] || '').trim() || '?';
    return {
      id: makeId('ts'),
      year,
      wins,
      losses,
      postseason,
      topPlayers: []
    };
  }

  function parseTopPlayerEntry(line) {
    // Format A: "Gunnar Henderson 96 / 3B"
    let match = line.match(/^(.+?)\s+(\d{2,3})\s*\/\s*([A-Za-z0-9/]+)\s*$/);
    if (match) {
      return {
        player: match[1].trim(),
        ovr: Number(match[2]),
        position: match[3].trim().toUpperCase()
      };
    }
    // Format B (swapped): "Coby Mayo 1B / 87"
    match = line.match(/^(.+?)\s+([A-Za-z0-9/]+)\s*\/\s*(\d{2,3})\s*$/);
    if (match) {
      return {
        player: match[1].trim(),
        ovr: Number(match[3]),
        position: match[2].trim().toUpperCase()
      };
    }
    return null;
  }

  function parseFranchiseText(rawText) {
    const lines = String(rawText || '').split(/\r?\n/);
    const result = {
      detectedTeamName: null,
      teamSeasons: [],
      awards: [],
      singleSeason: [],
      career: [],
      worldSeries: [],
      firstRoundPicks: [],
      unmatchedLines: []
    };

    let section = null;       // 'teamStats' | 'awards' | 'singleSeason' | 'career' | 'others'
    let currentTeamSeason = null;
    let awardType = null;
    let subPosition = null;
    let role = null;          // 'batter' | 'pitcher'
    let category = null;
    let otherSub = null;      // 'worldSeries' | 'firstRoundPicks'

    for (let i = 0; i < lines.length; i++) {
      const line = normalizeLine(lines[i]);
      if (!line) continue;
      if (isPlaceholder(line)) continue;

      const lower = line.toLowerCase();

      // Qualification legend lines
      if (
        line.startsWith('*') && line.includes('=') ||
        /^\d+\+\s*pa$/i.test(line) ||
        /^\d+\s*ip\s+for\s+/i.test(line) ||
        /^highest overall players before/i.test(line)
      ) {
        continue;
      }

      // Team Statistics section & season record headers
      if (lower === 'team statistics' || lower === 'team stats') {
        section = 'teamStats';
        currentTeamSeason = null;
        continue;
      }
      if (/^top\s*10\s*players\s*:?$/i.test(line)) {
        section = 'teamStats';
        continue;
      }
      const tsHeader = parseTeamSeasonHeader(line);
      if (tsHeader) {
        section = 'teamStats';
        currentTeamSeason = tsHeader;
        result.teamSeasons.push(tsHeader);
        continue;
      }

      // Top-level sections
      if (/awards$/i.test(line) && !AWARD_HEADER_MAP[lower]) {
        const prefix = line.replace(/\s*awards$/i, '').trim();
        if (prefix) result.detectedTeamName = prefix;
        section = 'awards';
        awardType = null;
        subPosition = null;
        continue;
      }
      if (/stats$/i.test(line)) {
        const prefix = line.replace(/\s*stats$/i, '').trim();
        if (prefix && !result.detectedTeamName) result.detectedTeamName = prefix;
        continue;
      }
      if (/others$/i.test(line)) {
        section = 'others';
        otherSub = null;
        continue;
      }
      if (lower === 'single season') {
        section = 'singleSeason';
        role = null;
        category = null;
        continue;
      }
      if (lower === 'career') {
        section = 'career';
        role = null;
        category = null;
        continue;
      }

      // Others sub-headers
      if (lower === 'world series winning team' || lower === 'world series' || lower === 'world series history') {
        section = 'others';
        otherSub = 'worldSeries';
        continue;
      }
      if (lower === 'first round pick' || lower === 'first round picks' || lower === '1st round pick') {
        section = 'others';
        otherSub = 'firstRoundPicks';
        continue;
      }

      // Award headers (allowed even if user pasted snippet without top header)
      if (AWARD_HEADER_MAP[lower]) {
        section = 'awards';
        awardType = AWARD_HEADER_MAP[lower];
        subPosition = null;
        continue;
      }

      // Gold Glove / Silver Slugger sub-position header
      if (section === 'awards' && awardType === 'gold_glove' && GOLD_GLOVE_POSITIONS.includes(line.toUpperCase())) {
        subPosition = line.toUpperCase();
        continue;
      }
      if (section === 'awards' && awardType === 'silver_slugger' && SILVER_SLUGGER_POSITIONS.includes(line.toUpperCase())) {
        subPosition = line.toUpperCase();
        continue;
      }

      // Batter / Pitcher headers
      if (lower === 'batter' || lower === 'batters') {
        if (section !== 'career') section = 'singleSeason';
        role = 'batter';
        category = null;
        continue;
      }
      if (lower === 'pitcher' || lower === 'pitchers') {
        if (section !== 'career') section = 'singleSeason';
        role = 'pitcher';
        category = null;
        continue;
      }

      // Category headers
      if (CATEGORY_HEADER_MAP[lower]) {
        category = CATEGORY_HEADER_MAP[lower];
        if (!role) {
          role = ['era', 'wins', 'so', 'saves'].includes(category) ? 'pitcher' : 'batter';
        }
        if (section !== 'career') section = 'singleSeason';
        continue;
      }

      // Parse data rows according to active context
      let parsed = false;
      if (section === 'teamStats' && currentTeamSeason) {
        const entry = parseTopPlayerEntry(line);
        if (entry) {
          currentTeamSeason.topPlayers.push({
            rank: currentTeamSeason.topPlayers.length + 1,
            ...entry
          });
          parsed = true;
        }
      } else if (section === 'awards' && awardType) {
        const entry = parseAwardEntry(line, awardType, subPosition);
        if (entry) {
          result.awards.push(entry);
          parsed = true;
        }
      } else if (section === 'singleSeason' && role && category) {
        const entry = parseSingleSeasonEntry(line, role, category);
        if (entry) {
          result.singleSeason.push(entry);
          parsed = true;
        }
      } else if (section === 'career' && role && category) {
        const entry = parseCareerEntry(line, role, category);
        if (entry) {
          result.career.push(entry);
          parsed = true;
        }
      } else if (section === 'others' && otherSub === 'worldSeries') {
        const entry = parseWorldSeriesEntry(line);
        if (entry) {
          result.worldSeries.push(entry);
          parsed = true;
        }
      } else if (section === 'others' && otherSub === 'firstRoundPicks') {
        const entry = parseDraftEntry(line);
        if (entry) {
          result.firstRoundPicks.push(entry);
          parsed = true;
        }
      }

      if (!parsed) {
        // Fallback auto-detection for World Series or Draft Pick lines pasted standalone
        const wsTry = parseWorldSeriesEntry(line);
        if (wsTry) {
          result.worldSeries.push(wsTry);
          parsed = true;
        } else {
          const draftTry = parseDraftEntry(line);
          if (draftTry) {
            result.firstRoundPicks.push(draftTry);
            parsed = true;
          }
        }
      }

      if (!parsed) {
        result.unmatchedLines.push({ lineNumber: i + 1, text: line });
      }
    }

    return result;
  }

  function exportToFranchiseText(db) {
    const team = db.franchise?.teamName || 'NC Dragons';
    const q = db.franchise?.qualificationRules || { batterPA: 508, relieverIP: 50, starterIP: 162 };
    const out = [];

    out.push(`${team} Awards`);
    out.push('');

    const majorOrder = [
      { id: 'mvp', header: 'MVP' },
      { id: 'roy', header: 'Rookie Of The Year' },
      { id: 'cy_young', header: 'Cy Young' },
      { id: 'reliever', header: 'Reliever Of The Year' },
      { id: 'batting_title', header: 'Batting Title' },
      { id: 'hank_aaron', header: 'Hank Aaron Award' }
    ];

    for (const aw of majorOrder) {
      out.push(aw.header);
      const list = db.awards.filter(a => a.awardType === aw.id).sort((a, b) => a.year - b.year);
      if (list.length === 0) {
        out.push('Name - Year (Pos)');
      } else {
        for (const item of list) {
          out.push(`${item.player} - ${item.year} (${item.position})`);
        }
      }
      out.push('');
    }

    // Gold Glove
    out.push('Gold Glove');
    for (const pos of GOLD_GLOVE_POSITIONS) {
      out.push(pos);
      const list = db.awards
        .filter(a => a.awardType === 'gold_glove' && (a.subPosition || a.position) === pos)
        .sort((a, b) => a.year - b.year);
      if (list.length === 0) {
        out.push('Name - Year (Pos)');
      } else {
        for (const item of list) {
          out.push(`${item.player} - ${item.year} (${item.position})`);
        }
      }
      out.push('');
    }

    // Silver Slugger
    out.push('Silver Slugger');
    for (const pos of SILVER_SLUGGER_POSITIONS) {
      out.push(pos);
      const list = db.awards
        .filter(a => a.awardType === 'silver_slugger' && (a.subPosition || a.position) === pos)
        .sort((a, b) => a.year - b.year);
      if (list.length === 0) {
        out.push('Name - Year (Pos)');
      } else {
        for (const item of list) {
          out.push(`${item.player} - ${item.year} (${item.position})`);
        }
      }
      out.push('');
    }

    // All Star
    out.push('All Star');
    const allStars = db.awards.filter(a => a.awardType === 'all_star').sort((a, b) => a.year - b.year);
    if (allStars.length === 0) {
      out.push('Name - Year (Pos)');
    } else {
      for (const item of allStars) {
        out.push(`${item.player} - ${item.year} (${item.position})`);
      }
    }
    out.push('');

    for (const aw of [
      { id: 'postseason_mvp', header: 'Postseason MVP' },
      { id: 'ws_mvp', header: 'World Series MVP' }
    ]) {
      out.push(aw.header);
      const list = db.awards.filter(a => a.awardType === aw.id).sort((a, b) => a.year - b.year);
      if (list.length === 0) {
        out.push('Name - Year (Pos)');
      } else {
        for (const item of list) {
          out.push(`${item.player} - ${item.year} (${item.position})`);
        }
      }
      out.push('');
    }

    // Single Season & Career Stats
    out.push(`${team} Stats`);
    out.push('');
    out.push('*  = Not Qualified Plate Appearances');
    out.push(`${q.batterPA}+ PA`);
    out.push(`${q.relieverIP}IP for Relief`);
    out.push(`${q.starterIP}IP for Starting`);
    out.push('');

    out.push('Single Season');
    out.push('');
    for (const role of ['batter', 'pitcher']) {
      out.push(role === 'batter' ? 'Batter' : 'Pitcher');
      for (const cat of SINGLE_SEASON_CATEGORIES[role]) {
        out.push(cat.rawLabel);
        const rows = db.singleSeason
          .filter(r => r.role === role && r.category === cat.id)
          .sort((a, b) => a.year - b.year || (cat.sortDir === 'asc' ? a.value - b.value : b.value - a.value));
        if (rows.length === 0) {
          out.push('Name - Year (Pos)');
        } else {
          for (const r of rows) {
            const prefix = r.qualified === false ? '*' : '';
            out.push(`${prefix}${r.player} - ${formatRawStatValue(r.value, cat.format)} ${r.year} (${r.position})`);
          }
        }
        out.push('');
      }
    }

    out.push('Career');
    out.push('');
    for (const role of ['batter', 'pitcher']) {
      out.push(role === 'batter' ? 'Batter' : 'Pitcher');
      for (const cat of CAREER_CATEGORIES[role]) {
        out.push(cat.rawLabel);
        const rows = db.career
          .filter(r => r.role === role && r.category === cat.id)
          .sort((a, b) => cat.sortDir === 'asc' ? a.value - b.value : b.value - a.value);
        if (rows.length === 0) {
          out.push('Name - Year (Pos)');
        } else {
          for (const r of rows) {
            const prefix = r.qualified === false ? '*' : '';
            const span = r.active || !r.endYear ? `${r.startYear}-` : `${r.startYear}-${r.endYear}`;
            out.push(`${prefix}${r.player} - ${formatRawStatValue(r.value, cat.format)} ${span} (${r.position})`);
          }
        }
        out.push('');
      }
    }

    out.push(`${team} Others`);
    out.push('');
    out.push('World Series Winning Team');
    const wsList = [...db.worldSeries].sort((a, b) => a.year - b.year);
    for (const ws of wsList) {
      out.push(`${ws.winner} - ${ws.year} (vs. ${ws.opponent})`);
    }
    out.push('');
    out.push('First Round Pick');
    const picks = [...db.firstRoundPicks].sort((a, b) => a.year - b.year);
    for (const pick of picks) {
      out.push(`${pick.player} - ${pick.year} / ${pick.position}`);
    }

    if (Array.isArray(db.teamSeasons) && db.teamSeasons.length > 0) {
      out.push('');
      out.push('Team Statistics');
      out.push('Top 10 Players:');
      out.push('Highest overall players before a season starts');
      out.push('');
      const seasons = [...db.teamSeasons].sort((a, b) => a.year - b.year);
      for (const ts of seasons) {
        const wStr = ts.wins === null || ts.wins === undefined ? '?' : ts.wins;
        const lStr = ts.losses === null || ts.losses === undefined ? '?' : ts.losses;
        out.push(`${ts.year}: ${wStr}-${lStr} (${ts.postseason || '?'})`);
        out.push('Top 10 Players:');
        for (const tp of (ts.topPlayers || [])) {
          out.push(`${tp.player} ${tp.ovr} / ${tp.position}`);
        }
        out.push('');
      }
    }

    return out.join('\r\n');
  }

  return {
    parseFranchiseText,
    exportToFranchiseText
  };
})();
