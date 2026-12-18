(() => {
  const S = window.MLBSchema;
  const P = window.MLBParser;
  const B = window.MLBBridge;
  const I = window.MLBI18n;
  const C = window.MLBCloudSync;

  const ICON = {
    plus: `<svg class="ico" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>`,
    edit: `<svg class="ico" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 1 1 3 3L7 19l-4 1 1-4Z"/></svg>`,
    trash: `<svg class="ico" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/></svg>`,
    trophy: `<svg class="ico" viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></svg>`,
    download: `<svg class="ico" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`,
    upload: `<svg class="ico" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>`,
    folder: `<svg class="ico" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>`,
    shield: `<svg class="ico" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`,
    undo: `<svg class="ico" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 14 4 9 9 4"/><path d="M20 20v-7a4 4 0 0 0-4-4H4"/></svg>`,
    redo: `<svg class="ico" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 14 20 9 15 4"/><path d="M4 20v-7a4 4 0 0 1 4-4h12"/></svg>`,
    arrowRight: `<svg class="ico" viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>`
  };

  let db = null;
  let historyStack = { undo: [], redo: [] };
  let cloudConfig = C.defaultConfig();
  let cloudStatus = 'idle'; // 'idle' | 'syncing' | 'synced' | 'error'
  let cloudPushTimer = null;
  let lastPullCheckMs = 0;
  const MAX_HISTORY = 10;
  const state = {
    editMode: false, // ALWAYS starts in View Mode
    activeTab: 'hub',
    hubSeason: null,
    teamSelectedYear: null,
    awardsYear: 'all',
    awardsSearch: '',
    allStarView: 'leaders',
    singleRole: 'batter',
    singleCategory: 'hr',
    singleYear: 'all',
    singleSearch: '',
    singleIncludeUnqualified: true,
    singleSortBy: 'value',
    careerRole: 'batter',
    careerCategory: 'hr',
    careerStatus: 'all',
    careerSearch: '',
    playersSearch: '',
    playersMgrSearch: '',
    hofFilter: 'all', // 'all' | 'franchise' | 'alumni'
    playersSort: 'score',
    sorts: {
      hubLegends: { key: 'score', dir: 'desc' },
      teamTop10: { key: 'ovr', dir: 'desc' },
      allStar: { key: 'count', dir: 'desc' },
      single: { key: 'value', dir: 'desc' },
      career: { key: 'value', dir: 'desc' },
      players: { key: 'score', dir: 'desc' },
      ws: { key: 'year', dir: 'desc' },
      draft: { key: 'year', dir: 'desc' }
    },
    importSubTab: 'backup',
    parsedPreview: null,
    wizardDraft: null,
    activePlayerDrawer: null
  };

  // ==================== UTILITIES ====================
  function esc(val) {
    return String(val ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  const TAB_ORDER = ['hub', 'team', 'awards', 'single', 'career', 'players', 'hof', 'history', 'import'];

  function scrollToTop() {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }

  function navigateTab(nextTab) {
    if (!TAB_ORDER.includes(nextTab)) return;
    state.activeTab = nextTab;
    render();
    scrollToTop();
    const activeBtn = document.querySelector(`#mainNav .nav-tab[data-tab="${nextTab}"]`);
    if (activeBtn && typeof activeBtn.scrollIntoView === 'function') {
      activeBtn.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }
  }

  function addPositionTokens(set, rawPos) {
    if (!rawPos) return;
    String(rawPos)
      .split('/')
      .map(s => s.trim().toUpperCase())
      .filter(Boolean)
      .forEach(tok => set.add(tok));
  }

  function isEdit() {
    return Boolean(state.editMode);
  }

  function renderSortTh(tableId, key, label, opts = {}) {
    const s = state.sorts[tableId] || { key: '', dir: 'desc' };
    const isActive = s.key === key;
    const defaultDir = opts.defaultDir || 'desc';
    const align = opts.align ? `${opts.align} ` : '';
    const style = opts.style ? ` style="${opts.style}"` : '';
    const arrow = isActive ? (s.dir === 'asc' ? '▲' : '▼') : '⇅';
    return `<th class="${align}sortable ${isActive ? 'sort-active' : ''}"${style} data-sort-table="${tableId}" data-sort-key="${key}" data-sort-default="${defaultDir}">${esc(label)}<span class="sort-indicator">${arrow}</span></th>`;
  }

  function toggleTableSort(tableId, key, defaultDir = 'desc') {
    const cur = state.sorts[tableId] || { key: '', dir: defaultDir, explicit: false };
    if (cur.key === key) {
      cur.dir = cur.dir === 'asc' ? 'desc' : 'asc';
    } else {
      cur.key = key;
      cur.dir = defaultDir;
    }
    cur.explicit = true;
    state.sorts[tableId] = cur;
    if (tableId === 'players' && ['score', 'ovr', 'awards', 'milestones', 'name'].includes(key)) {
      state.playersSort = key;
    }
    if (tableId === 'single' && (key === 'value' || key === 'year')) {
      state.singleSortBy = key;
    }
    render();
  }

  function cmp(a, b, dir = 'desc') {
    const aNull = a === null || a === undefined || a === '';
    const bNull = b === null || b === undefined || b === '';
    if (aNull && bNull) return 0;
    if (aNull) return 1;
    if (bNull) return -1;
    let res = 0;
    if (typeof a === 'number' && typeof b === 'number') {
      res = a - b;
    } else {
      res = String(a).localeCompare(String(b), undefined, { numeric: true, sensitivity: 'base' });
    }
    return dir === 'asc' ? res : -res;
  }

  function isPitcherPos(pos) {
    return /^(SP|RP|CP|P|RP\/CP|SP\/RP)$/i.test(String(pos || '').trim());
  }

  function getPlayerRoleFlags(playerObj) {
    if (!playerObj) return { isBatter: false, isPitcher: false };
    const hasPitcherStat =
      playerObj.singleSeason.some(r => r.role === 'pitcher') ||
      playerObj.career.some(c => c.role === 'pitcher') ||
      playerObj.positionsList.some(pos => isPitcherPos(pos));
    const hasBatterStat =
      playerObj.singleSeason.some(r => r.role === 'batter') ||
      playerObj.career.some(c => c.role === 'batter') ||
      playerObj.positionsList.some(pos => !isPitcherPos(pos));
    return { isBatter: hasBatterStat, isPitcher: hasPitcherStat };
  }

  function validatePlayerForRole(playerName, role) {
    const clean = String(playerName || '').trim();
    if (!clean) return true;
    const dir = buildPlayerDirectory();
    const found = dir.find(p => p.name.toLowerCase() === clean.toLowerCase());
    if (!found) return true; // Brand-new player is always allowed
    const flags = getPlayerRoleFlags(found);
    if (role === 'batter' && flags.isPitcher && !flags.isBatter) {
      showToast(I.t('toast_wrong_role_batter', { player: I.displayPlayer(found.name) }), 'error');
      return false;
    }
    if (role === 'pitcher' && flags.isBatter && !flags.isPitcher) {
      showToast(I.t('toast_wrong_role_pitcher', { player: I.displayPlayer(found.name) }), 'error');
      return false;
    }
    return true;
  }

  function renderPositionSelectOptions(role, currentPos) {
    const list = role === 'pitcher'
      ? S.PITCHER_POSITIONS
      : (role === 'batter' ? S.BATTER_POSITIONS : S.ALL_POSITIONS);
    // Normalize any legacy compound position like "SS/DH" -> first valid single position
    const rawTokens = String(currentPos || '').split('/').map(s => s.trim().toUpperCase()).filter(Boolean);
    const chosen = rawTokens.find(tok => list.includes(tok)) || list[0];
    return list.map(pos => `<option value="${pos}" ${pos === chosen ? 'selected' : ''}>${pos}</option>`).join('');
  }

  function getPlayerDefaults(inputName, roleConstraint = 'all') {
    const q = String(inputName || '').trim();
    if (!q) return null;
    const dir = buildPlayerDirectory();
    const qLow = q.toLowerCase();
    const prof = dir.find(p =>
      p.name.toLowerCase() === qLow ||
      I.displayPlayer(p.name).toLowerCase() === qLow
    );
    if (!prof) return null;

    // Count single-position frequency across awards, single-season, top-10, career
    const counts = new Map();
    const bump = (rawPos, weight = 1) => {
      if (!rawPos) return;
      const tokens = String(rawPos).split('/').map(s => s.trim().toUpperCase()).filter(Boolean);
      const validSet = roleConstraint === 'pitcher'
        ? S.PITCHER_POSITIONS
        : (roleConstraint === 'batter' ? S.BATTER_POSITIONS : S.ALL_POSITIONS);
      // Prefer single-position records (higher weight) over compound career labels
      const w = tokens.length === 1 ? weight * 2 : weight;
      tokens.forEach(tok => {
        if (validSet.includes(tok)) {
          counts.set(tok, (counts.get(tok) || 0) + w);
        }
      });
    };

    prof.singleSeason.forEach(r => bump(r.position, 3));
    prof.awards.forEach(a => bump(a.position, 2));
    prof.ovrHistory.forEach(h => bump(h.position, 2));
    prof.career.forEach(c => bump(c.position, 1));
    if (prof.draftPick) bump(prof.draftPick.position, 1);

    const bestPos = Array.from(counts.entries()).sort((a, b) => b[1] - a[1])[0]?.[0] || null;
    const flags = getPlayerRoleFlags(prof);
    const primaryRole = flags.isPitcher && !flags.isBatter ? 'pitcher' : 'batter';

    const span = prof.startYear
      ? (prof.activeCareer ? `${prof.startYear}-` : (prof.endYear ? `${prof.startYear}-${prof.endYear}` : `${prof.startYear}-`))
      : '';

    const careerMap = {};
    prof.career.forEach(c => { careerMap[`${c.role}:${c.category}`] = c.value; });

    return {
      canonicalName: prof.name,
      position: bestPos,
      role: primaryRole,
      startYear: prof.startYear,
      endYear: prof.endYear,
      active: prof.activeCareer,
      span,
      careerMap
    };
  }

  function resolveCanonicalTeamName(rawName) {
    const raw = String(rawName || '').trim();
    if (!raw) return '';
    const franchiseName = db?.franchise?.teamName || 'NC Dragons';
    if (isFranchiseTeam(raw)) return franchiseName;
    const low = raw.toLowerCase();
    const exact = S.MLB_OTHER_TEAMS.find(t => t.name.toLowerCase() === low);
    if (exact) return exact.name;
    const alias = S.MLB_OTHER_TEAMS.find(t =>
      t.name.toLowerCase().endsWith(low) ||
      (low === 'la dodgers' && t.name === 'Los Angeles Dodgers') ||
      (low === 'la angels' && t.name === 'Los Angeles Angels')
    );
    return alias ? alias.name : raw;
  }

  function renderTeamSelectOptions(selectedRaw, { includeFranchise = true, excludeTeam = '' } = {}) {
    const franchiseName = db?.franchise?.teamName || 'NC Dragons';
    const selected = resolveCanonicalTeamName(selectedRaw);
    const exclude = resolveCanonicalTeamName(excludeTeam);
    const alTeams = S.MLB_OTHER_TEAMS.filter(t => t.league === 'AL' && t.name !== exclude);
    const nlTeams = S.MLB_OTHER_TEAMS.filter(t => t.league === 'NL' && t.name !== exclude);

    let html = `<option value="">${esc(I.t('select_team_placeholder'))}</option>`;
    if (includeFranchise && franchiseName !== exclude) {
      html += `<optgroup label="Franchise"><option value="${esc(franchiseName)}" ${selected === franchiseName ? 'selected' : ''}>${esc(I.displayTeam(franchiseName))}</option></optgroup>`;
    }
    html += `<optgroup label="American League (15)">${alTeams.map(t => `<option value="${esc(t.name)}" ${selected === t.name ? 'selected' : ''}>${esc(I.displayTeam(t.name))}</option>`).join('')}</optgroup>`;
    html += `<optgroup label="National League (14)">${nlTeams.map(t => `<option value="${esc(t.name)}" ${selected === t.name ? 'selected' : ''}>${esc(I.displayTeam(t.name))}</option>`).join('')}</optgroup>`;
    return html;
  }

  function bind162GamePair(winsInput, lossesInput, onChange) {
    if (!winsInput || !lossesInput) return;
    winsInput.addEventListener('input', () => {
      const raw = winsInput.value.trim();
      if (raw === '') {
        lossesInput.value = '';
        if (onChange) onChange('', '');
        return;
      }
      let w = Math.round(Number(raw));
      if (!Number.isFinite(w)) return;
      if (w < 0) w = 0;
      if (w > 162) { w = 162; winsInput.value = '162'; }
      const l = 162 - w;
      lossesInput.value = String(l);
      if (onChange) onChange(String(w), String(l));
    });
    lossesInput.addEventListener('input', () => {
      const raw = lossesInput.value.trim();
      if (raw === '') {
        winsInput.value = '';
        if (onChange) onChange('', '');
        return;
      }
      let l = Math.round(Number(raw));
      if (!Number.isFinite(l)) return;
      if (l < 0) l = 0;
      if (l > 162) { l = 162; lossesInput.value = '162'; }
      const w = 162 - l;
      winsInput.value = String(w);
      if (onChange) onChange(String(w), String(l));
    });
  }

  function getAwardRoleConstraint(awardType, subPosition) {
    if (awardType === 'cy_young' || awardType === 'reliever') return 'pitcher';
    if (awardType === 'gold_glove' && subPosition === 'P') return 'pitcher';
    if (awardType === 'batting_title' || awardType === 'hank_aaron' || awardType === 'silver_slugger') return 'batter';
    if (awardType === 'gold_glove' && subPosition && subPosition !== 'P') return 'batter';
    return 'all';
  }

  function getTeamMatchKeywords() {
    const team = (db?.franchise?.teamName || 'NC Dragons').trim().toLowerCase();
    const parts = team.split(/\s+/).filter(Boolean);
    const shortNick = parts.length > 1 ? parts[parts.length - 1] : team;
    return { full: team, short: shortNick };
  }

  function isFranchiseTeam(name) {
    const n = String(name || '').trim().toLowerCase();
    if (!n) return false;
    const { full, short } = getTeamMatchKeywords();
    return n === full || n.includes(full) || (short.length >= 4 && n.includes(short));
  }

  function getAllTrackedYears() {
    const years = new Set();
    (db.teamSeasons || []).forEach(t => t.year && years.add(Number(t.year)));
    db.awards.forEach(a => a.year && years.add(Number(a.year)));
    db.singleSeason.forEach(r => r.year && years.add(Number(r.year)));
    db.worldSeries.forEach(w => w.year && years.add(Number(w.year)));
    db.firstRoundPicks.forEach(p => p.year && years.add(Number(p.year)));
    const arr = Array.from(years).filter(Number.isFinite).sort((a, b) => a - b);
    return arr.length ? arr : [2026];
  }

  function getNextSeasonYear() {
    const unfinished = (db.teamSeasons || [])
      .filter(t => t.wins === null || t.wins === undefined)
      .sort((a, b) => a.year - b.year)[0];
    if (unfinished) return Number(unfinished.year);
    const years = getAllTrackedYears();
    return years.length ? years[years.length - 1] + 1 : 2026;
  }

  function formatWinPct(wins, losses) {
    if (wins === null || wins === undefined || losses === null || losses === undefined) return '—';
    const total = Number(wins) + Number(losses);
    if (!total) return '.000';
    return (Number(wins) / total).toFixed(3).replace(/^0/, '');
  }

  function renderOvrBadge(ovr) {
    const n = Number(ovr);
    const { tier } = S.getOvrTier(n);
    return `<span class="ovr-badge ${tier}">${esc(n)}</span>`;
  }

  function renderPostseasonPill(postseason) {
    const raw = String(postseason || '?').trim();
    const low = raw.toLowerCase();
    const label = I.displayPostseason(raw);
    if (low.includes('won ws') || low.includes('ws champ')) {
      return `<span class="status-pill champ">${ICON.trophy} ${esc(label)}</span>`;
    }
    if (low.includes('lost ws')) {
      return `<span class="status-pill pennant">${esc(label)}</span>`;
    }
    if (raw === '?' || low === 'tbd' || low === 'in progress') {
      return `<span class="status-pill upcoming">${esc(label)}</span>`;
    }
    if (low.includes('lost')) {
      return `<span class="status-pill retired">${esc(label)}</span>`;
    }
    return `<span class="status-pill active">${esc(label)}</span>`;
  }

  function computeFranchiseRecordSummary() {
    const seasons = (db.teamSeasons || []).filter(s => s.wins !== null && s.wins !== undefined && s.losses !== null && s.losses !== undefined);
    const totalW = seasons.reduce((acc, s) => acc + Number(s.wins), 0);
    const totalL = seasons.reduce((acc, s) => acc + Number(s.losses), 0);
    const best = [...seasons].sort((a, b) => Number(b.wins) - Number(a.wins))[0] || null;
    const hundredWin = seasons.filter(s => Number(s.wins) >= 100).length;
    const playoffs = seasons.filter(s => {
      const p = String(s.postseason || '').toLowerCase();
      return p && p !== '?' && !p.includes('miss') && !p.includes('none');
    }).length;
    return { seasonsCount: seasons.length, totalW, totalL, pct: formatWinPct(totalW, totalL), best, hundredWin, playoffs };
  }

  function showToast(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.textContent = message;
    container.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transition = 'opacity 0.22s ease';
      setTimeout(() => el.remove(), 240);
    }, 2800);
  }

  async function persist(backupReason = null, opts = {}) {
    if (!opts.preserveTimestamp) {
      db.updatedAt = new Date().toISOString();
    }
    try {
      const res = await B.saveData(db, backupReason);
      refreshPlayerDatalist();
      updateHeaderAndSubnav();
      if (!opts.skipCloudPush && cloudConfig.enabled && cloudConfig.autoSync && cloudConfig.token) {
        scheduleCloudPush();
      }
      return res;
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  function updateCloudPill() {
    const pill = document.getElementById('cloudSyncPill');
    const txt = document.getElementById('cloudSyncPillText');
    if (!pill || !txt) return;
    if (!cloudConfig.enabled || !cloudConfig.token || !cloudConfig.gistId) {
      pill.classList.add('hidden');
      return;
    }
    pill.classList.remove('hidden');
    pill.classList.remove('syncing', 'error');
    if (cloudStatus === 'syncing') {
      pill.classList.add('syncing');
      txt.textContent = I.t('cloud_syncing');
    } else if (cloudStatus === 'error') {
      pill.classList.add('error');
      txt.textContent = I.t('cloud_error');
    } else {
      txt.textContent = I.t('cloud_synced');
    }
  }

  function scheduleCloudPush() {
    if (cloudPushTimer) clearTimeout(cloudPushTimer);
    cloudPushTimer = setTimeout(() => {
      syncPushToCloud({ silent: true });
    }, 650);
  }

  async function saveCloudCfg() {
    try {
      await B.saveCloudConfig(cloudConfig);
    } catch { }
    updateCloudPill();
  }

  async function syncPushToCloud({ silent = false } = {}) {
    if (!cloudConfig.token) return false;
    cloudStatus = 'syncing';
    updateCloudPill();
    try {
      const res = await C.push(db, cloudConfig);
      cloudConfig.gistId = res.gistId;
      cloudConfig.enabled = true;
      cloudConfig.lastSyncedAt = new Date().toISOString();
      cloudStatus = 'synced';
      await saveCloudCfg();
      if (!silent) showToast(I.t('cloud_toast_pushed'), 'success');
      return true;
    } catch (err) {
      cloudStatus = 'error';
      updateCloudPill();
      if (!silent) showToast(err.message, 'error');
      return false;
    }
  }

  async function syncPullFromCloud({ force = false, silent = false } = {}) {
    if (!cloudConfig.enabled || !cloudConfig.token || !cloudConfig.gistId) return false;
    lastPullCheckMs = Date.now();
    cloudStatus = 'syncing';
    updateCloudPill();
    try {
      const res = await C.pull(cloudConfig);
      const localMs = Date.parse(db?.updatedAt || '') || 0;
      const cloudMs = Date.parse(res.cloudUpdatedAt || '') || 0;
      cloudConfig.lastSyncedAt = new Date().toISOString();
      cloudStatus = 'synced';
      await saveCloudCfg();

      if (force || cloudMs > localMs + 500) {
        const keepLang = I.getLang();
        db = res.data;
        if (!db.franchise) db.franchise = {};
        db.franchise.language = keepLang;
        await persist(null, { skipCloudPush: true, preserveTimestamp: true });
        render();
        if (state.activePlayerDrawer) openPlayerDrawer(state.activePlayerDrawer);
        showToast(I.t('cloud_toast_pulled'), 'success');
      } else if (!silent) {
        showToast(I.t('cloud_toast_up_to_date'), 'info');
      }
      return true;
    } catch (err) {
      cloudStatus = 'error';
      updateCloudPill();
      if (!silent) showToast(err.message, 'error');
      return false;
    }
  }

  function cloneDb(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  async function persistHistory() {
    try {
      await B.saveHistory(historyStack);
    } catch {
      // Non-fatal history persistence error
    }
  }

  async function pushUndoSnapshot(label) {
    if (!db) return;
    historyStack.undo.push({
      id: S.makeId('hist'),
      timestamp: new Date().toLocaleString(),
      label,
      snapshot: cloneDb(db)
    });
    if (historyStack.undo.length > MAX_HISTORY) {
      historyStack.undo = historyStack.undo.slice(-MAX_HISTORY);
    }
    historyStack.redo = [];
    await persistHistory();
  }

  async function performUndo() {
    if (!isEdit()) return;
    if (!historyStack.undo.length) {
      showToast(I.t('toast_nothing_undo'));
      return;
    }
    const entry = historyStack.undo.pop();
    historyStack.redo.push({
      id: S.makeId('hist'),
      timestamp: new Date().toLocaleString(),
      label: entry.label,
      snapshot: cloneDb(db)
    });
    if (historyStack.redo.length > MAX_HISTORY) {
      historyStack.redo = historyStack.redo.slice(-MAX_HISTORY);
    }
    const keepLang = I.getLang();
    db = cloneDb(entry.snapshot);
    db.franchise.language = keepLang;
    await persist();
    await persistHistory();
    render();
    showToast(I.t('toast_undone', { label: entry.label }), 'success');
  }

  async function performRedo() {
    if (!isEdit()) return;
    if (!historyStack.redo.length) {
      showToast(I.t('toast_nothing_redo'));
      return;
    }
    const entry = historyStack.redo.pop();
    historyStack.undo.push({
      id: S.makeId('hist'),
      timestamp: new Date().toLocaleString(),
      label: entry.label,
      snapshot: cloneDb(db)
    });
    const keepLang = I.getLang();
    db = cloneDb(entry.snapshot);
    db.franchise.language = keepLang;
    await persist();
    await persistHistory();
    render();
    showToast(I.t('toast_redone', { label: entry.label }), 'success');
  }

  async function revertToHistoryId(entryId) {
    if (!isEdit()) return;
    const idx = historyStack.undo.findIndex(h => h.id === entryId);
    if (idx < 0) return;
    const entry = historyStack.undo[idx];
    // Push current state to redo so user can still redo back if desired
    historyStack.redo.push({
      id: S.makeId('hist'),
      timestamp: new Date().toLocaleString(),
      label: entry.label,
      snapshot: cloneDb(db)
    });
    // Trim undo stack to entries strictly before the reverted point
    historyStack.undo = historyStack.undo.slice(0, idx);
    const keepLang = I.getLang();
    db = cloneDb(entry.snapshot);
    db.franchise.language = keepLang;
    await persist('undo-restore');
    await persistHistory();
    render();
    showToast(I.t('toast_undone', { label: entry.label }), 'success');
  }

  function setEditMode(enabled, notify = true) {
    state.editMode = Boolean(enabled);
    if (!state.editMode && state.activeTab === 'import') {
      state.importSubTab = 'backup';
    }
    if (state.editMode && state.activeTab === 'import' && state.importSubTab === 'backup') {
      state.importSubTab = 'wizard';
    }
    render();
    if (state.activePlayerDrawer) {
      openPlayerDrawer(state.activePlayerDrawer);
    }
    if (notify) {
      showToast(state.editMode ? I.t('toast_edit_enabled') : I.t('toast_view_enabled'), state.editMode ? 'info' : 'success');
    }
  }

  // ==================== PLAYER AGGREGATOR ====================
  function buildPlayerDirectory() {
    const map = new Map();

    function ensure(name) {
      const clean = String(name || '').trim();
      if (!clean) return null;
      const key = clean.toLowerCase();
      if (!map.has(key)) {
        map.set(key, {
          name: clean,
          positions: new Set(),
          years: new Set(),
          awards: [],
          singleSeason: [],
          career: [],
          ovrHistory: [],
          draftPick: null,
          activeCareer: false
        });
      }
      return map.get(key);
    }

    for (const ts of (db.teamSeasons || [])) {
      for (const tp of (ts.topPlayers || [])) {
        const p = ensure(tp.player);
        if (!p) continue;
        p.ovrHistory.push({ year: Number(ts.year), ovr: Number(tp.ovr), position: tp.position, rank: tp.rank });
        addPositionTokens(p.positions, tp.position);
        if (ts.year) p.years.add(Number(ts.year));
      }
    }

    for (const a of db.awards) {
      const p = ensure(a.player);
      if (!p) continue;
      p.awards.push(a);
      addPositionTokens(p.positions, a.position);
      if (a.year) p.years.add(Number(a.year));
    }

    for (const r of db.singleSeason) {
      const p = ensure(r.player);
      if (!p) continue;
      p.singleSeason.push(r);
      addPositionTokens(p.positions, r.position);
      if (r.year) p.years.add(Number(r.year));
    }

    for (const c of db.career) {
      const p = ensure(c.player);
      if (!p) continue;
      p.career.push(c);
      addPositionTokens(p.positions, c.position);
      if (c.startYear) p.years.add(Number(c.startYear));
      if (c.endYear) p.years.add(Number(c.endYear));
      if (c.active) p.activeCareer = true;
    }

    for (const d of db.firstRoundPicks) {
      const p = ensure(d.player);
      if (!p) continue;
      p.draftPick = d;
      addPositionTokens(p.positions, d.position);
      // Draft year is intentionally NOT added to p.years — MLB debut year differs from draft year.
    }

    const hofByPlayer = new Map();
    for (const h of (db.hallOfFame || [])) {
      const p = ensure(h.player);
      if (!p) continue;
      addPositionTokens(p.positions, h.position);
      hofByPlayer.set(p.name.toLowerCase(), h);
    }

    const metaMap = db.playerMeta || {};
    return Array.from(map.values()).map(p => {
      const key = p.name.toLowerCase();
      const meta = metaMap[key] || null;
      const hofEntry = hofByPlayer.get(key) || null;
      const sortedYears = Array.from(p.years).filter(Number.isFinite).sort((a, b) => a - b);
      const majorAwards = p.awards.filter(a => a.awardType !== 'all_star');
      const allStars = p.awards.filter(a => a.awardType === 'all_star');
      const mvps = p.awards.filter(a => a.awardType === 'mvp').length;
      const wsMvps = p.awards.filter(a => a.awardType === 'ws_mvp').length;
      const ovrSorted = [...p.ovrHistory].sort((a, b) => a.year - b.year);
      const peakOvr = ovrSorted.length ? Math.max(...ovrSorted.map(x => x.ovr)) : null;

      let startYear = sortedYears.length ? sortedYears[0] : null;
      let endYear = sortedYears.length ? sortedYears[sortedYears.length - 1] : null;
      let activeCareer = p.activeCareer;
      let departedYear = null;

      if (meta) {
        if (Number.isFinite(Number(meta.startYear))) startYear = Number(meta.startYear);
        if (meta.active === true) {
          activeCareer = true;
          endYear = null;
          departedYear = null;
        } else if (Number.isFinite(Number(meta.endYear))) {
          activeCareer = false;
          endYear = Number(meta.endYear);
          departedYear = Number(meta.endYear);
        }
      } else {
        const completedCareerEnds = p.career.filter(c => !c.active && Number.isFinite(Number(c.endYear))).map(c => Number(c.endYear));
        if (!activeCareer && completedCareerEnds.length) {
          departedYear = Math.max(...completedCareerEnds);
          endYear = Math.max(endYear || 0, departedYear);
        }
      }

      const yearSpan = startYear
        ? (activeCareer
            ? `${startYear}–${I.t('present')}`
            : (endYear && endYear !== startYear ? `${startYear}–${endYear}` : `${startYear}`))
        : '—';

      const score =
        mvps * 12 +
        wsMvps * 10 +
        majorAwards.length * 4 +
        allStars.length * 2 +
        p.singleSeason.length * 1.5 +
        p.career.length * 5 +
        ovrSorted.length * 0.75 +
        (peakOvr && peakOvr >= 95 ? 3 : 0);

      return {
        ...p,
        ovrHistory: ovrSorted,
        peakOvr,
        positionsList: Array.from(p.positions),
        startYear,
        endYear,
        activeCareer,
        departedYear,
        hofEntry,
        yearSpan,
        majorAwardCount: majorAwards.length,
        allStarCount: allStars.length,
        totalAwardCount: p.awards.length,
        milestoneCount: p.singleSeason.length + p.career.length,
        score
      };
    });
  }

  function getReturningActivePlayers(targetYear) {
    const prevYear = Number(targetYear) - 1;
    if (!Number.isFinite(prevYear)) return [];
    const dir = buildPlayerDirectory();
    const metaMap = db.playerMeta || {};

    return dir.filter(p => {
      const hasMlbActivity =
        p.ovrHistory.length > 0 ||
        p.awards.length > 0 ||
        p.singleSeason.length > 0 ||
        p.career.length > 0;
      const key = p.name.toLowerCase();
      const meta = metaMap[key];

      if (!hasMlbActivity && !meta) return false;
      if (meta && meta.active === false) return false;

      if (meta && meta.active === true) {
        return !meta.startYear || Number(meta.startYear) <= prevYear;
      }

      if (p.career.some(c => c.active && (!c.startYear || Number(c.startYear) <= prevYear))) {
        return true;
      }

      const completedEnds = p.career
        .filter(c => !c.active && Number.isFinite(Number(c.endYear)))
        .map(c => Number(c.endYear));
      if (completedEnds.length && Math.max(...completedEnds) < prevYear) {
        return false;
      }

      return (
        p.ovrHistory.some(h => Number(h.year) === prevYear) ||
        p.awards.some(a => Number(a.year) === prevYear) ||
        p.singleSeason.some(r => Number(r.year) === prevYear)
      );
    }).sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
  }

  function autoActivatePlayer(playerName, seasonYear, { forceReactivate = true } = {}) {
    const clean = String(playerName || '').trim();
    const yr = Number(seasonYear);
    if (!clean || !Number.isFinite(yr)) return;
    if (!db.playerMeta || typeof db.playerMeta !== 'object') db.playerMeta = {};
    const key = clean.toLowerCase();
    const existing = db.playerMeta[key];

    if (existing) {
      if (existing.active === true) {
        if (!existing.startYear || yr < Number(existing.startYear)) {
          existing.startYear = yr;
        }
      } else if (forceReactivate && (!existing.endYear || yr > Number(existing.endYear))) {
        existing.active = true;
        existing.endYear = null;
        if (!existing.startYear || yr < Number(existing.startYear)) {
          existing.startYear = yr;
        }
      }
      return;
    }

    // Compute earliest non-draft MLB year for this player
    const mlbYears = [yr];
    (db.teamSeasons || []).forEach(ts => {
      if ((ts.topPlayers || []).some(tp => String(tp.player || '').trim().toLowerCase() === key)) {
        if (ts.year) mlbYears.push(Number(ts.year));
      }
    });
    db.awards.forEach(a => {
      if (String(a.player || '').trim().toLowerCase() === key && a.year) mlbYears.push(Number(a.year));
    });
    db.singleSeason.forEach(r => {
      if (String(r.player || '').trim().toLowerCase() === key && r.year) mlbYears.push(Number(r.year));
    });
    db.career.forEach(c => {
      if (String(c.player || '').trim().toLowerCase() === key && c.startYear) mlbYears.push(Number(c.startYear));
    });
    const startYear = Math.min(...mlbYears.filter(Number.isFinite));
    db.playerMeta[key] = { startYear, endYear: null, active: true };
  }

  function refreshPlayerDatalist() {
    if (!db) return;
    const dir = buildPlayerDirectory().sort((a, b) => a.name.localeCompare(b.name));
    const allDl = document.getElementById('allPlayersDatalist');
    const batDl = document.getElementById('batterPlayersDatalist');
    const pitDl = document.getElementById('pitcherPlayersDatalist');

    const toOpts = (arr) => arr.map(p => `<option value="${esc(p.name)}"></option>`).join('');
    if (allDl) allDl.innerHTML = toOpts(dir);
    if (batDl) batDl.innerHTML = toOpts(dir.filter(p => getPlayerRoleFlags(p).isBatter));
    if (pitDl) pitDl.innerHTML = toOpts(dir.filter(p => getPlayerRoleFlags(p).isPitcher));
  }

  // ==================== HEADER & SUBNAV ====================
  function updateHeaderAndSubnav() {
    const teamRaw = db.franchise?.teamName || 'NC Dragons';
    const teamDisplay = I.displayTeam(teamRaw);
    const game = db.franchise?.gameVersion || 'MLB The Show 26';

    document.documentElement.lang = I.getLang();
    document.getElementById('headerTeamName').textContent = teamDisplay.toUpperCase();
    document.getElementById('headerGameVersion').textContent = game.toUpperCase();
    document.getElementById('globalPlayerSearch').placeholder = I.t('search_placeholder');
    document.getElementById('addSeasonBtnLabel').textContent = I.t('add_season_btn');
    document.getElementById('settingsBtnLabel').textContent = I.t('settings_btn');

    // Update nav tab labels
    document.querySelectorAll('#mainNav .nav-tab').forEach(btn => {
      const key = btn.dataset.i18n;
      if (key) btn.textContent = I.t(key);
    });

    // Mode UI toggles
    const addBtn = document.getElementById('openSeasonWizardBtn');
    const modePill = document.getElementById('modeIndicatorPill');
    const modeText = document.getElementById('modeIndicatorText');

    addBtn.classList.toggle('hidden', !isEdit());
    modePill.className = `mode-pill ${isEdit() ? 'edit' : 'view'}`;
    modePill.title = I.t('mode_toggle_hint');
    modeText.textContent = isEdit() ? I.t('mode_edit') : I.t('mode_view');

    // World Series rings pill strip
    const wsWins = db.worldSeries.filter(w => isFranchiseTeam(w.winner)).sort((a, b) => a.year - b.year);
    const ringsEl = document.getElementById('ribbonRings');
    ringsEl.innerHTML = wsWins.length
      ? wsWins.map(w => `<span class="ws-ring-pill">${ICON.trophy} ${esc(I.t('ws_champ_short', { year: w.year }))}</span>`).join('')
      : '';

    updateCloudPill();
    B.setWindowTitle(`${game} — ${teamDisplay} Franchise Tracker`);
  }

  // ==================== RENDER: OVERVIEW HUB ====================
  function renderHub() {
    const years = getAllTrackedYears();
    if (!state.hubSeason || !years.includes(state.hubSeason)) {
      state.hubSeason = years[years.length - 1];
    }

    const teamDisplay = I.displayTeam(db.franchise?.teamName || 'NC Dragons');
    const wsWins = db.worldSeries.filter(w => isFranchiseTeam(w.winner)).sort((a, b) => a.year - b.year);
    const wsLosses = db.worldSeries.filter(w => !isFranchiseTeam(w.winner) && isFranchiseTeam(w.opponent));
    const rec = computeFranchiseRecordSummary();
    const directory = buildPlayerDirectory();
    const hubSort = state.sorts.hubLegends || { key: 'score', dir: 'desc' };
    const topLegends = [...directory].sort((a, b) => {
      switch (hubSort.key) {
        case 'name': return cmp(I.displayPlayer(a.name), I.displayPlayer(b.name), hubSort.dir);
        case 'pos': return cmp(a.positionsList[0] || '', b.positionsList[0] || '', hubSort.dir) || cmp(a.score, b.score, 'desc');
        case 'major': return cmp(a.majorAwardCount, b.majorAwardCount, hubSort.dir) || cmp(a.score, b.score, 'desc');
        case 'as': return cmp(a.allStarCount, b.allStarCount, hubSort.dir) || cmp(a.score, b.score, 'desc');
        case 'milestones': return cmp(a.milestoneCount, b.milestoneCount, hubSort.dir) || cmp(a.score, b.score, 'desc');
        default: return cmp(a.score, b.score, hubSort.dir);
      }
    }).slice(0, 8);

    const singleRecordHighlights = [
      { role: 'batter', cat: 'avg', title: 'AVG' },
      { role: 'batter', cat: 'hr', title: 'HR' },
      { role: 'batter', cat: 'rbi', title: 'RBI' },
      { role: 'batter', cat: 'war', title: 'Batter WAR' },
      { role: 'pitcher', cat: 'era', title: 'ERA' },
      { role: 'pitcher', cat: 'wins', title: 'Wins' },
      { role: 'pitcher', cat: 'so', title: 'Strikeouts' },
      { role: 'pitcher', cat: 'saves', title: 'Saves' }
    ].map(item => {
      const meta = S.getCategoryMeta('single', item.role, item.cat);
      const rows = db.singleSeason
        .filter(r => r.role === item.role && r.category === item.cat && r.qualified !== false)
        .sort((a, b) => meta.sortDir === 'asc' ? a.value - b.value : b.value - a.value);
      return { ...item, meta, leader: rows[0] || null };
    });

    const yr = state.hubSeason;
    const yrTeam = (db.teamSeasons || []).find(t => Number(t.year) === yr);
    const yrWs = db.worldSeries.find(w => Number(w.year) === yr);
    const yrMajorAwards = db.awards.filter(a => Number(a.year) === yr && a.awardType !== 'all_star');
    const yrAllStars = db.awards.filter(a => Number(a.year) === yr && a.awardType === 'all_star');
    const yrPicks = db.firstRoundPicks.filter(p => Number(p.year) === yr);
    const yrStats = db.singleSeason.filter(r => Number(r.year) === yr);

    return `
      <section class="franchise-hero">
        <svg class="hero-watermark" viewBox="0 0 240 240" width="240" height="240" fill="none" stroke="#FFFFFF" stroke-width="2">
          <polygon points="120,20 220,120 120,220 20,120" />
          <polygon points="120,56 184,120 120,184 56,120" />
          <circle cx="120" cy="120" r="14" />
        </svg>
        <div class="hero-top">
          <div>
            <div class="hero-kicker">${esc(I.t('hub_kicker', { game: db.franchise?.gameVersion || 'MLB The Show 26' }))}</div>
            <h1 class="hero-title">${esc(teamDisplay)}</h1>
            <p class="hero-sub">
              ${esc(I.t('hub_sub', {
                w: rec.totalW,
                l: rec.totalL,
                pct: rec.pct,
                wsW: wsWins.length,
                wsL: wsLosses.length,
                seasons: years.length,
                players: directory.length
              }))}
            </p>
          </div>
          <div class="hero-trophies">
            ${wsWins.length
              ? wsWins.map(w => `
                  <div class="hero-trophy-card">
                    <div class="hero-trophy-year">${w.year}</div>
                    <div class="hero-trophy-label">${esc(I.t('ws_champions'))}</div>
                    <div class="hero-trophy-vs">vs. ${esc(I.displayTeam(w.opponent))}</div>
                  </div>
                `).join('')
              : `<div class="hero-trophy-card"><div class="hero-trophy-year">—</div><div class="hero-trophy-label">${esc(I.t('no_title_yet'))}</div></div>`}
          </div>
        </div>
      </section>

      <section class="kpi-strip">
        <div class="kpi-card accent-gold">
          <div class="kpi-label">${esc(I.t('kpi_ws_titles'))}</div>
          <div class="kpi-value">${wsWins.length}</div>
          <div class="kpi-note">${esc(I.t('kpi_ws_note', { apps: wsWins.length + wsLosses.length, w: wsWins.length, l: wsLosses.length }))}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">${esc(I.t('kpi_all_time'))}</div>
          <div class="kpi-value">${rec.totalW}–${rec.totalL}</div>
          <div class="kpi-note">${esc(I.t('kpi_all_time_note', { pct: rec.pct, count: rec.seasonsCount }))}</div>
        </div>
        <div class="kpi-card accent-red">
          <div class="kpi-label">${esc(I.t('kpi_major_awards'))}</div>
          <div class="kpi-value">${db.awards.filter(a => a.awardType !== 'all_star').length}</div>
          <div class="kpi-note">${esc(I.t('kpi_major_note', {
            mvp: db.awards.filter(a => a.awardType === 'mvp').length,
            gg: db.awards.filter(a => a.awardType === 'gold_glove').length,
            ss: db.awards.filter(a => a.awardType === 'silver_slugger').length
          }))}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">${esc(I.t('kpi_all_stars'))}</div>
          <div class="kpi-value">${db.awards.filter(a => a.awardType === 'all_star').length}</div>
          <div class="kpi-note">${esc(I.t('kpi_all_stars_note', { unique: new Set(db.awards.filter(a => a.awardType === 'all_star').map(a => a.player)).size }))}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">${esc(I.t('kpi_single_milestones'))}</div>
          <div class="kpi-value">${db.singleSeason.length}</div>
          <div class="kpi-note">${esc(I.t('kpi_single_note', { b: db.singleSeason.filter(r => r.role === 'batter').length, p: db.singleSeason.filter(r => r.role === 'pitcher').length }))}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">${esc(I.t('kpi_career_milestones'))}</div>
          <div class="kpi-value">${db.career.length}</div>
          <div class="kpi-note">${esc(I.t('kpi_career_note', { active: db.career.filter(c => c.active).length, picks: db.firstRoundPicks.length }))}</div>
        </div>
      </section>

      <div class="section-header-bar" style="margin-bottom:12px;">
        <div>
          <div class="page-kicker">${esc(I.t('record_book_kicker'))}</div>
          <h2 class="page-title" style="font-size:20px;">${esc(I.t('record_book_title'))}</h2>
        </div>
        <button class="btn-secondary" data-nav-tab="single">${esc(I.t('view_all_single'))} ${ICON.arrowRight}</button>
      </div>

      <section class="record-book-strip">
        ${singleRecordHighlights.map(item => `
          <div class="record-mini-card" data-jump-single="${item.role}:${item.cat}">
            <div class="record-mini-cat">${esc(item.title)}</div>
            <div class="record-mini-val">${item.leader ? esc(S.formatStatValue(item.leader.value, item.meta.format)) : '—'}</div>
            <div class="record-mini-player">${item.leader ? esc(I.displayPlayer(item.leader.player)) : esc(I.t('no_record'))}</div>
            <div class="record-mini-year">${item.leader ? `${item.leader.year} · ${esc(item.leader.position)}` : ''}</div>
          </div>
        `).join('')}
      </section>

      <section class="grid-hub">
        <div class="card">
          <div class="card-header" style="flex-wrap:wrap;">
            <h3 class="card-title">${esc(I.t('season_spotlight', { year: yr }))}</h3>
            <div class="season-pills">
              ${years.map(y => {
                const isChamp = wsWins.some(w => Number(w.year) === y);
                return `<button class="season-pill ${y === yr ? 'active' : ''} ${isChamp ? 'champ' : ''}" data-hub-year="${y}">${y}</button>`;
              }).join('')}
            </div>
          </div>
          <div class="card-body">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;padding-bottom:14px;border-bottom:1px solid var(--border);">
              <div>
                <div style="font-size:11px;font-weight:700;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.5px;">${esc(I.t('regular_postseason'))}</div>
                <div style="display:flex;align-items:center;gap:10px;margin-top:4px;flex-wrap:wrap;">
                  ${yrTeam
                    ? `<span style="font-family:var(--font-display);font-size:24px;font-weight:700;color:var(--mlb-navy);line-height:1;" class="tabular">
                        ${yrTeam.wins ?? '?'}–${yrTeam.losses ?? '?'}
                      </span>
                      <span style="font-size:12.5px;color:var(--text-muted);font-weight:600;" class="tabular">(${formatWinPct(yrTeam.wins, yrTeam.losses)})</span>
                      ${renderPostseasonPill(yrTeam.postseason)}`
                    : `<span style="font-size:13px;color:var(--text-muted);">${esc(I.t('record_not_entered'))}</span>`}
                </div>
              </div>
              <div style="text-align:right;">
                <div style="font-size:11px;font-weight:700;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.5px;">${esc(I.t('world_series'))}</div>
                <div style="font-size:13.5px;font-weight:700;color:var(--mlb-navy);margin-top:3px;">
                  ${yrWs
                    ? `${esc(I.displayTeam(yrWs.winner))} <span style="color:var(--text-muted);font-weight:500;">def.</span> ${esc(I.displayTeam(yrWs.opponent))}`
                    : '—'}
                </div>
              </div>
            </div>

            ${yrTeam && (yrTeam.topPlayers || []).length ? `
              <div style="margin-top:14px;background:var(--bg-subtle);border:1px solid var(--border);border-radius:var(--radius-md);padding:12px;">
                <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:9px;">
                  <span style="font-size:11px;font-weight:700;color:var(--text-muted);letter-spacing:0.5px;text-transform:uppercase;">
                    ${esc(I.t('preseason_top5', { year: yr }))}
                  </span>
                  <button class="btn-ghost-sm" data-jump-team-year="${yr}">${esc(I.t('view_full_top10'))} ${ICON.arrowRight}</button>
                </div>
                <div style="display:flex;gap:8px;flex-wrap:wrap;">
                  ${yrTeam.topPlayers.slice(0, 5).map(tp => `
                    <div style="display:inline-flex;align-items:center;gap:7px;background:#FFFFFF;border:1px solid var(--border);border-radius:7px;padding:5px 9px;">
                      ${renderOvrBadge(tp.ovr)}
                      <div>
                        <button class="player-link" style="font-size:12.5px;" data-open-player="${esc(tp.player)}">${esc(I.displayPlayer(tp.player))}</button>
                        <div style="font-size:10.5px;color:var(--text-muted);">${esc(tp.position)}</div>
                      </div>
                    </div>
                  `).join('')}
                </div>
              </div>
            ` : ''}

            <div class="spotlight-grid">
              <div class="spotlight-box">
                <h4>${esc(I.t('major_awards_count', { count: yrMajorAwards.length }))}</h4>
                ${yrMajorAwards.length
                  ? yrMajorAwards.map(a => `
                      <div class="award-row" style="padding:5px 0;">
                        <button class="player-link" data-open-player="${esc(a.player)}">${esc(I.displayPlayer(a.player))}</button>
                        <span class="pos-chip">${esc(S.getAwardMeta(a.awardType).short)}${a.subPosition ? ` (${esc(a.subPosition)})` : ''}</span>
                      </div>
                    `).join('')
                  : `<div class="empty-slot">${esc(I.t('no_major_awards'))}</div>`}
              </div>

              <div class="spotlight-box">
                <h4>${esc(I.t('all_stars_and_draft', { as: yrAllStars.length, picks: yrPicks.length }))}</h4>
                ${yrAllStars.length
                  ? `<div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px;">
                      ${yrAllStars.map(a => `
                        <button class="cat-pill" style="padding:3px 9px;font-size:12px;" data-open-player="${esc(a.player)}">
                          ${esc(I.displayPlayer(a.player))} <span style="color:var(--text-muted);">(${esc(a.position)})</span>
                        </button>
                      `).join('')}
                    </div>`
                  : `<div class="empty-slot">${esc(I.t('no_all_stars'))}</div>`}
                <div style="border-top:1px solid var(--border);padding-top:8px;margin-top:6px;">
                  <div style="font-size:10.5px;font-weight:700;color:var(--text-muted);text-transform:uppercase;margin-bottom:4px;">${esc(I.t('first_round_draft'))}</div>
                  ${yrPicks.length
                    ? yrPicks.map(p => `
                        <div style="display:flex;justify-content:space-between;padding:3px 0;">
                          <button class="player-link" data-open-player="${esc(p.player)}">${esc(I.displayPlayer(p.player))}</button>
                          <span class="pos-chip ${isPitcherPos(p.position) ? 'pitcher' : ''}">${esc(p.position)}</span>
                        </div>
                      `).join('')
                    : `<div class="empty-slot">${esc(I.t('no_draft_picks'))}</div>`}
                </div>
              </div>
            </div>

            <div style="margin-top:14px;display:flex;align-items:center;justify-content:space-between;background:var(--bg-subtle);border:1px solid var(--border);border-radius:8px;padding:10px 14px;">
              <span style="font-size:13px;color:var(--mlb-navy);font-weight:600;">
                ${esc(I.t('season_milestones_summary', { year: yr, count: yrStats.length }))}
              </span>
              <button class="btn-secondary" style="height:30px;font-size:12px;" data-jump-single-year="${yr}">${esc(I.t('view_year_stats', { year: yr }))}</button>
            </div>
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <h3 class="card-title">${esc(I.t('franchise_legends'))}</h3>
            <button class="btn-ghost-sm" data-nav-tab="players">${esc(I.t('all_players'))} ${ICON.arrowRight}</button>
          </div>
          <div class="table-wrap">
            <table class="mlb-table">
              <thead>
                <tr>
                  <th class="center" style="width:46px;">${esc(I.t('col_rk'))}</th>
                  ${renderSortTh('hubLegends', 'name', I.t('col_player'), { defaultDir: 'asc' })}
                  ${renderSortTh('hubLegends', 'pos', I.t('col_pos'), { align: 'center', defaultDir: 'asc' })}
                  ${renderSortTh('hubLegends', 'major', I.t('col_major_awd'), { align: 'num', defaultDir: 'desc' })}
                  ${renderSortTh('hubLegends', 'as', I.t('col_all_star'), { align: 'num', defaultDir: 'desc' })}
                  ${renderSortTh('hubLegends', 'milestones', I.t('col_single_yr'), { align: 'num', defaultDir: 'desc' })}
                </tr>
              </thead>
              <tbody>
                ${topLegends.map((p, idx) => `
                  <tr class="${idx === 0 ? 'record-leader' : ''}">
                    <td class="center"><span class="rank-badge ${idx === 0 ? 'first' : ''}">${idx + 1}</span></td>
                    <td>
                      <button class="player-link" data-open-player="${esc(p.name)}">${esc(I.displayPlayer(p.name))}</button>
                      <div style="font-size:11px;color:var(--text-muted);">${esc(p.yearSpan)}</div>
                    </td>
                    <td class="center"><span class="pos-chip ${isPitcherPos(p.positionsList[0]) ? 'pitcher' : ''}">${esc(p.positionsList.slice(0, 2).join('/'))}</span></td>
                    <td class="num tabular"><strong>${p.majorAwardCount}</strong></td>
                    <td class="num tabular">${p.allStarCount}</td>
                    <td class="num tabular">${p.milestoneCount}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    `;
  }

  // ==================== RENDER: TEAM & OVR ====================
  function renderTeamStats() {
    const teamDisplay = I.displayTeam(db.franchise?.teamName || 'NC Dragons');
    const seasonsDesc = [...(db.teamSeasons || [])].sort((a, b) => b.year - a.year);
    const seasonsAsc = [...seasonsDesc].reverse();
    if (!state.teamSelectedYear || !seasonsDesc.some(s => Number(s.year) === Number(state.teamSelectedYear))) {
      state.teamSelectedYear = seasonsDesc[0]?.year || 2026;
    }

    const selected = seasonsDesc.find(s => Number(s.year) === Number(state.teamSelectedYear)) || null;
    const prevSeason = selected ? seasonsAsc.find(s => Number(s.year) === Number(selected.year) - 1) : null;
    const prevMap = new Map();
    if (prevSeason) {
      (prevSeason.topPlayers || []).forEach(tp => prevMap.set(tp.player.toLowerCase(), Number(tp.ovr)));
    }

    const rec = computeFranchiseRecordSummary();
    const club99 = new Set();
    seasonsAsc.forEach(s => (s.topPlayers || []).forEach(tp => { if (Number(tp.ovr) >= 99) club99.add(tp.player); }));

    function avgOvr(season) {
      const list = season?.topPlayers || [];
      if (!list.length) return null;
      return (list.reduce((acc, x) => acc + Number(x.ovr), 0) / list.length).toFixed(1);
    }

    const completedAsc = seasonsAsc.filter(s => s.wins !== null && s.wins !== undefined);
    const maxW = Math.max(122, ...completedAsc.map(s => Number(s.wins) + 6));
    const isNarrow = window.innerWidth <= 640;
    const chartW = isNarrow ? Math.max(340, completedAsc.length * 46 + 46) : 860;
    const chartH = isNarrow ? 215 : 195;
    const padL = isNarrow ? 38 : 44;
    const padR = isNarrow ? 12 : 20;
    const padT = 26;
    const padB = 30;
    const plotW = chartW - padL - padR;
    const plotH = chartH - padT - padB;
    const yFor = (w) => padT + plotH - (Math.max(0, w - 50) / (maxW - 50)) * plotH;

    const barsSvg = completedAsc.map((s, idx) => {
      const slotW = plotW / Math.max(1, completedAsc.length);
      const barW = Math.min(isNarrow ? 30 : 48, slotW * 0.60);
      const cx = padL + slotW * idx + slotW / 2;
      const x = cx - barW / 2;
      const y = yFor(Number(s.wins));
      const h = (padT + plotH) - y;
      const psLow = String(s.postseason || '').toLowerCase();
      const isChamp = psLow.includes('won ws');
      const isPennant = psLow.includes('lost ws');
      const isSel = selected && Number(s.year) === Number(selected.year);
      const fill = isChamp ? '#D9A021' : (isPennant ? '#BF0D3E' : '#041E42');
      const valFont = isNarrow ? 11 : 11.5;
      const yrFont = isNarrow ? 11 : 11.5;
      return `
        <g style="cursor:pointer;" data-team-select-year="${s.year}">
          <rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${Math.max(6, h).toFixed(1)}" rx="5" fill="${fill}" opacity="${isSel ? 1 : 0.80}" />
          ${isSel ? `<rect x="${(x - 2).toFixed(1)}" y="${(y - 2).toFixed(1)}" width="${(barW + 4).toFixed(1)}" height="${(Math.max(6, h) + 4).toFixed(1)}" rx="6" fill="none" stroke="#0B57D0" stroke-width="2" />` : ''}
          <text x="${cx.toFixed(1)}" y="${(y - 7).toFixed(1)}" text-anchor="middle" font-size="${valFont}" font-weight="700" fill="${isChamp ? '#8A5E08' : '#0F172A'}">${s.wins}</text>
          <text x="${cx.toFixed(1)}" y="${(chartH - 9).toFixed(1)}" text-anchor="middle" font-size="${yrFont}" font-weight="${isSel ? '700' : '600'}" fill="${isSel ? '#0B57D0' : '#64748B'}">${s.year}</text>
        </g>
      `;
    }).join('');

    const selAvg = avgOvr(selected);
    const prevAvg = avgOvr(prevSeason);
    const avgDiff = selAvg && prevAvg ? (Number(selAvg) - Number(prevAvg)).toFixed(1) : null;

    return `
      <div class="section-header-bar">
        <div>
          <div class="page-kicker">${esc(I.t('team_kicker', { team: teamDisplay }))}</div>
          <h1 class="page-title">${esc(I.t('team_title'))}</h1>
          <p class="page-subtitle">${esc(I.t('team_sub'))}</p>
        </div>
        ${isEdit() ? `<button class="btn-mlb-navy" id="addTeamSeasonBtn">${ICON.plus} ${esc(I.t('add_team_season'))}</button>` : ''}
      </div>

      <section class="kpi-strip">
        <div class="kpi-card">
          <div class="kpi-label">${esc(I.t('kpi_all_time'))}</div>
          <div class="kpi-value">${rec.totalW}–${rec.totalL}</div>
          <div class="kpi-note">${esc(I.t('kpi_all_time_note', { pct: rec.pct, count: rec.seasonsCount }))}</div>
        </div>
        <div class="kpi-card accent-gold">
          <div class="kpi-label">${esc(I.t('kpi_best_season'))}</div>
          <div class="kpi-value">${rec.best ? `${rec.best.wins}–${rec.best.losses}` : '—'}</div>
          <div class="kpi-note">${rec.best ? `${rec.best.year} (${formatWinPct(rec.best.wins, rec.best.losses)})` : ''}</div>
        </div>
        <div class="kpi-card accent-red">
          <div class="kpi-label">${esc(I.t('kpi_playoff_apps'))}</div>
          <div class="kpi-value">${rec.playoffs} / ${rec.seasonsCount}</div>
          <div class="kpi-note">${esc(I.t('kpi_playoff_note', { pct: rec.seasonsCount ? Math.round((rec.playoffs / rec.seasonsCount) * 100) : 0 }))}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">${esc(I.t('kpi_100_wins'))}</div>
          <div class="kpi-value">${rec.hundredWin}</div>
          <div class="kpi-note">${completedAsc.filter(s => Number(s.wins) >= 100).map(s => s.year).join(', ') || '—'}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">${esc(I.t('kpi_99_club'))}</div>
          <div class="kpi-value" style="color:var(--ovr-purple-from);">${club99.size}</div>
          <div class="kpi-note">${Array.from(club99).map(n => I.displayPlayer(n)).join(', ') || '—'}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">${esc(I.t('kpi_ovr_growth'))}</div>
          <div class="kpi-value">${seasonsAsc.length ? `${avgOvr(seasonsAsc[0])} → ${avgOvr(seasonsAsc[seasonsAsc.length - 1])}` : '—'}</div>
          <div class="kpi-note">${esc(I.t('kpi_ovr_growth_note', { first: seasonsAsc[0]?.year || '', last: seasonsAsc[seasonsAsc.length - 1]?.year || '' }))}</div>
        </div>
      </section>

      <div class="card" style="margin-bottom:20px;">
        <div class="card-header" style="flex-wrap:wrap;">
          <h3 class="card-title">${esc(I.t('wins_chart_title'))}</h3>
          <div style="display:flex;gap:14px;font-size:12px;color:var(--text-secondary);">
            <span><strong style="color:#D9A021;">●</strong> ${esc(I.t('legend_ws_win'))}</span>
            <span><strong style="color:#BF0D3E;">●</strong> ${esc(I.t('legend_ws_loss'))}</span>
            <span><strong style="color:#041E42;">●</strong> ${esc(I.t('legend_reg'))}</span>
          </div>
        </div>
        <div class="chart-card-body">
          ${completedAsc.length
            ? `<svg class="wins-chart-svg" viewBox="0 0 ${chartW} ${chartH}" preserveAspectRatio="xMidYMid meet">
                <line x1="${padL}" y1="${yFor(81).toFixed(1)}" x2="${chartW - padR}" y2="${yFor(81).toFixed(1)}" stroke="#CBD5E1" stroke-dasharray="4 4" stroke-width="1.2" />
                <text x="${padL - 8}" y="${(yFor(81) + 4).toFixed(1)}" text-anchor="end" font-size="10.5" fill="#64748B">81W</text>
                <line x1="${padL}" y1="${yFor(100).toFixed(1)}" x2="${chartW - padR}" y2="${yFor(100).toFixed(1)}" stroke="#E6C36A" stroke-dasharray="4 4" stroke-width="1.2" />
                <text x="${padL - 8}" y="${(yFor(100) + 4).toFixed(1)}" text-anchor="end" font-size="10.5" fill="#9A6B0A">100W</text>
                <line x1="${padL}" y1="${padT + plotH}" x2="${chartW - padR}" y2="${padT + plotH}" stroke="#CBD5E1" stroke-width="1" />
                ${barsSvg}
              </svg>`
            : `<div class="empty-slot" style="text-align:center;">${esc(I.t('no_team_seasons'))}</div>`}
        </div>
      </div>

      <section class="team-stats-layout">
        <div class="season-record-list">
          ${seasonsDesc.map(s => {
            const isSel = selected && Number(s.year) === Number(selected.year);
            const avg = avgOvr(s);
            const leader = (s.topPlayers || [])[0];
            return `
              <div class="season-record-card ${isSel ? 'active' : ''}" data-team-select-year="${s.year}">
                <div>
                  <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                    <span class="sr-year">${s.year}</span>
                    ${renderPostseasonPill(s.postseason)}
                  </div>
                  <div class="sr-meta">
                    ${esc(I.t('top10_avg_ovr', { avg: avg || '—' }))}${leader ? ` · #1 ${esc(I.displayPlayer(leader.player))} (${leader.ovr})` : ''}
                  </div>
                </div>
                <div style="text-align:right;flex-shrink:0;">
                  <div class="sr-wl">${s.wins ?? '?'}–${s.losses ?? '?'}</div>
                  <div class="sr-pct">${formatWinPct(s.wins, s.losses)}</div>
                </div>
              </div>
            `;
          }).join('')}
        </div>

        ${selected ? `
          <div class="card">
            <div class="card-header" style="flex-wrap:wrap;">
              <div>
                <h3 class="card-title">${esc(I.t('preseason_top10_title', { year: selected.year }))}</h3>
                <div class="card-subtitle">
                  ${esc(I.t('season_summary_line', {
                    w: selected.wins ?? '?',
                    l: selected.losses ?? '?',
                    pct: formatWinPct(selected.wins, selected.losses),
                    ps: I.displayPostseason(selected.postseason),
                    avg: selAvg || '—'
                  }))}
                  ${avgDiff !== null ? ` (${Number(avgDiff) >= 0 ? '+' : ''}${avgDiff})` : ''}
                </div>
              </div>
              <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;">
                <div class="ovr-legend-bar">
                  <span class="ovr-legend-chip"><span class="ovr-dot purple"></span>99</span>
                  <span class="ovr-legend-chip"><span class="ovr-dot blue"></span>90–98</span>
                  <span class="ovr-legend-chip"><span class="ovr-dot gold"></span>80–89</span>
                  <span class="ovr-legend-chip"><span class="ovr-dot gray"></span>70–79</span>
                  <span class="ovr-legend-chip"><span class="ovr-dot brown"></span>60–69</span>
                </div>
                ${isEdit() ? `
                  <div style="display:flex;gap:6px;">
                    <button class="btn-secondary" style="height:30px;font-size:12px;" data-edit-team-season="${selected.id}">${ICON.edit} ${esc(I.t('edit_season_btn'))}</button>
                    <button class="btn-icon delete" data-delete-team-season="${selected.id}" title="Delete">${ICON.trash}</button>
                  </div>
                ` : ''}
              </div>
            </div>
            <div class="table-wrap">
              <table class="mlb-table">
                <thead>
                  <tr>
                    <th class="center" style="width:54px;">${esc(I.t('col_rk'))}</th>
                    ${renderSortTh('teamTop10', 'player', I.t('col_player'), { defaultDir: 'asc' })}
                    ${renderSortTh('teamTop10', 'pos', I.t('col_pos'), { align: 'center', style: 'width:80px;', defaultDir: 'asc' })}
                    ${renderSortTh('teamTop10', 'ovr', I.t('col_ovr'), { align: 'center', style: 'width:84px;', defaultDir: 'desc' })}
                    <th style="width:155px;">${esc(I.t('col_rating'))}</th>
                    ${renderSortTh('teamTop10', 'delta', prevSeason ? I.t('col_vs_prev', { year: prevSeason.year }) : I.t('col_prev'), { align: 'center', style: 'width:100px;', defaultDir: 'desc' })}
                  </tr>
                </thead>
                <tbody>
                  ${(selected.topPlayers || []).length
                    ? [...selected.topPlayers].map(tp => {
                        const prevOvr = prevMap.has(tp.player.toLowerCase()) ? prevMap.get(tp.player.toLowerCase()) : null;
                        const deltaVal = prevSeason && prevOvr !== null ? Number(tp.ovr) - prevOvr : null;
                        return { ...tp, prevOvr, deltaVal };
                      }).sort((a, b) => {
                        const tsSort = state.sorts.teamTop10 || { key: 'ovr', dir: 'desc' };
                        switch (tsSort.key) {
                          case 'player': return cmp(I.displayPlayer(a.player), I.displayPlayer(b.player), tsSort.dir);
                          case 'pos': return cmp(a.position, b.position, tsSort.dir) || cmp(a.ovr, b.ovr, 'desc');
                          case 'delta': return cmp(a.deltaVal, b.deltaVal, tsSort.dir) || cmp(a.ovr, b.ovr, 'desc');
                          case 'ovr':
                          default: return cmp(Number(a.ovr), Number(b.ovr), tsSort.dir) || cmp(a.rank, b.rank, 'asc');
                        }
                      }).map((tp, idx) => {
                        let deltaHtml = `<span class="ovr-delta new">NEW</span>`;
                        if (!prevSeason) {
                          deltaHtml = `<span class="ovr-delta same">—</span>`;
                        } else if (tp.prevOvr !== null) {
                          const diff = tp.deltaVal;
                          if (diff > 0) deltaHtml = `<span class="ovr-delta up">+${diff}</span>`;
                          else if (diff < 0) deltaHtml = `<span class="ovr-delta down">${diff}</span>`;
                          else deltaHtml = `<span class="ovr-delta same">0</span>`;
                        }
                        const tier = S.getOvrTier(tp.ovr).tier;
                        const pctBar = Math.max(10, Math.min(100, ((Number(tp.ovr) - 60) / 39) * 100));
                        return `
                          <tr class="${idx === 0 ? 'record-leader' : ''}">
                            <td class="center"><span class="rank-badge ${idx === 0 ? 'first' : ''}">${idx + 1}</span></td>
                            <td><button class="player-link" data-open-player="${esc(tp.player)}">${esc(I.displayPlayer(tp.player))}</button></td>
                            <td class="center"><span class="pos-chip ${isPitcherPos(tp.position) ? 'pitcher' : ''}">${esc(tp.position)}</span></td>
                            <td class="center">${renderOvrBadge(tp.ovr)}</td>
                            <td>
                              <div class="ovr-bar-track">
                                <div class="ovr-bar-fill ${tier}" style="width:${pctBar.toFixed(0)}%;"></div>
                              </div>
                            </td>
                            <td class="center">${deltaHtml}</td>
                          </tr>
                        `;
                      }).join('')
                    : `<tr><td colspan="6" style="text-align:center;padding:28px;color:var(--text-muted);">${esc(I.t('no_top10'))}</td></tr>`}
                </tbody>
              </table>
            </div>
          </div>
        ` : `<div class="card"><div class="card-body">${esc(I.t('no_team_seasons'))}</div></div>`}
      </section>
    `;
  }

  // ==================== RENDER: AWARDS ====================
  function renderAwards() {
    const teamDisplay = I.displayTeam(db.franchise?.teamName || 'NC Dragons');
    const years = getAllTrackedYears();
    const yrFilter = state.awardsYear;
    const search = state.awardsSearch.trim().toLowerCase();

    const filtered = db.awards.filter(a => {
      if (yrFilter !== 'all' && String(a.year) !== String(yrFilter)) return false;
      if (search && !I.matchesPlayerQuery(a.player, search) && !(a.position || '').toLowerCase().includes(search)) return false;
      return true;
    });

    const ggAwards = filtered.filter(a => a.awardType === 'gold_glove');
    const ssAwards = filtered.filter(a => a.awardType === 'silver_slugger');
    const asAwards = filtered.filter(a => a.awardType === 'all_star');

    const FIELD_COORDS = {
      LF: { x: 23, y: 34 },
      CF: { x: 50, y: 23 },
      RF: { x: 77, y: 34 },
      SS: { x: 34, y: 52 },
      '2B': { x: 66, y: 52 },
      '3B': { x: 21, y: 69 },
      P: { x: 50, y: 68 },
      '1B': { x: 79, y: 69 },
      C: { x: 50, y: 89 }
    };

    const SS_FIELD_COORDS = {
      OF: { x: 50, y: 25 },
      SS: { x: 34, y: 52 },
      '2B': { x: 66, y: 52 },
      '3B': { x: 21, y: 69 },
      '1B': { x: 79, y: 69 },
      C: { x: 50, y: 89 },
      DH: { x: 19, y: 89 }
    };

    const STADIUM_SVG = `
      <svg class="field-svg" viewBox="0 0 400 380" preserveAspectRatio="none">
        <!-- Outfield Warning Track & Wall -->
        <path d="M200 350 L10 160 C68 18, 332 18, 390 160 Z" fill="rgba(181,132,74,0.22)" stroke="rgba(255,255,255,0.38)" stroke-width="2" />
        <!-- Outfield Grass -->
        <path d="M200 344 L22 166 C76 36, 324 36, 378 166 Z" fill="rgba(255,255,255,0.06)" />
        <!-- Infield Dirt Arc -->
        <path d="M200 344 L102 246 A126 126 0 0 1 298 246 Z" fill="rgba(181,132,74,0.28)" />
        <!-- Basepaths Diamond -->
        <polygon points="200,336 286,252 200,168 114,252" fill="rgba(181,132,74,0.34)" stroke="rgba(255,255,255,0.52)" stroke-width="1.6" />
        <!-- Infield Grass -->
        <polygon points="200,320 268,252 200,184 132,252" fill="#155734" />
        <!-- Pitcher Mound -->
        <circle cx="200" cy="254" r="13" fill="rgba(181,132,74,0.68)" />
        <rect x="195" y="252" width="10" height="3" fill="#FFF" />
        <!-- Bases -->
        <rect x="195" y="163" width="10" height="10" fill="#FFF" transform="rotate(45 200 168)" />
        <rect x="281" y="247" width="10" height="10" fill="#FFF" transform="rotate(45 286 252)" />
        <rect x="109" y="247" width="10" height="10" fill="#FFF" transform="rotate(45 114 252)" />
        <!-- Home Plate -->
        <polygon points="200,344 193,336 195,329 205,329 207,336" fill="#FFF" />
      </svg>
    `;

    const asByPlayer = new Map();
    asAwards.forEach(a => {
      const k = a.player.toLowerCase();
      if (!asByPlayer.has(k)) asByPlayer.set(k, { player: a.player, items: [] });
      asByPlayer.get(k).items.push(a);
    });
    const asSort = state.sorts.allStar || { key: 'count', dir: 'desc' };
    const asLeaders = Array.from(asByPlayer.values())
      .sort((a, b) => {
        if (asSort.key === 'player') return cmp(I.displayPlayer(a.player), I.displayPlayer(b.player), asSort.dir);
        return cmp(a.items.length, b.items.length, asSort.dir) || cmp(I.displayPlayer(a.player), I.displayPlayer(b.player), 'asc');
      });

    const asByYear = new Map();
    asAwards.forEach(a => {
      if (!asByYear.has(a.year)) asByYear.set(a.year, []);
      asByYear.get(a.year).push(a);
    });
    const sortedAsYears = Array.from(asByYear.keys()).sort((a, b) => b - a);

    return `
      <div class="section-header-bar">
        <div>
          <div class="page-kicker">${esc(I.t('awards_kicker', { team: teamDisplay }))}</div>
          <h1 class="page-title">${esc(I.t('awards_title'))}</h1>
          <p class="page-subtitle">${esc(I.t('awards_sub'))}</p>
        </div>
        ${isEdit() ? `<button class="btn-mlb-navy" id="addAwardBtn">${ICON.plus} ${esc(I.t('add_award_btn'))}</button>` : ''}
      </div>

      <div class="toolbar">
        <div class="toolbar-group">
          <select class="select-control" id="awardsYearSelect">
            <option value="all">${esc(I.t('all_seasons'))}</option>
            ${[...years].reverse().map(y => `<option value="${y}" ${String(yrFilter) === String(y) ? 'selected' : ''}>${esc(I.t('season_n', { year: y }))}</option>`).join('')}
          </select>
          <input type="text" class="input-control" id="awardsSearchInput" value="${esc(state.awardsSearch)}" placeholder="${esc(I.t('filter_player_pos'))}" />
        </div>
        <div class="toolbar-group">
          <span style="font-size:12.5px;color:var(--text-muted);">${esc(I.t('showing_count', { count: filtered.length }))}</span>
        </div>
      </div>

      <div class="award-grid">
        ${S.MAJOR_AWARDS.map(aw => {
          const items = filtered.filter(a => a.awardType === aw.id).sort((a, b) => b.year - a.year);
          return `
            <div class="award-card">
              <div class="award-card-head">
                <span class="award-card-title">${esc(I.displayAward(aw.id, aw.label))}</span>
                <div style="display:flex;align-items:center;gap:6px;">
                  <span class="award-count-chip">${items.length}</span>
                  ${isEdit() ? `<button class="btn-icon" data-quick-add-award="${aw.id}" title="Add">${ICON.plus}</button>` : ''}
                </div>
              </div>
              <div class="award-list">
                ${items.length
                  ? items.map(item => `
                      <div class="award-row">
                        <div class="award-row-left">
                          <span class="award-year-tag">${item.year}</span>
                          <button class="player-link" data-open-player="${esc(item.player)}">${esc(I.displayPlayer(item.player))}</button>
                          <span class="pos-chip ${isPitcherPos(item.position) ? 'pitcher' : ''}">${esc(item.position)}</span>
                        </div>
                        ${isEdit() ? `
                          <div style="display:flex;gap:2px;">
                            <button class="btn-icon" data-edit-award="${item.id}" title="Edit">${ICON.edit}</button>
                            <button class="btn-icon delete" data-delete-award="${item.id}" title="Delete">${ICON.trash}</button>
                          </div>
                        ` : ''}
                      </div>
                    `).join('')
                  : `<div class="empty-slot">${esc(I.t('no_winner_yet'))}</div>`}
              </div>
            </div>
          `;
        }).join('')}
      </div>

      <div class="card" style="margin-bottom:20px;">
        <div class="card-header">
          <h3 class="card-title">${esc(I.t('gg_title', { count: ggAwards.length }))}</h3>
          ${isEdit() ? `<button class="btn-secondary" style="height:30px;font-size:12px;" data-quick-add-award="gold_glove">${ICON.plus} ${esc(I.t('add_gg'))}</button>` : ''}
        </div>
        <div class="card-body">
          <div class="diamond-layout">
            <div class="baseball-field-box">
              ${STADIUM_SVG}
              ${S.GOLD_GLOVE_POSITIONS.map(pos => {
                const list = ggAwards.filter(a => (a.subPosition || a.position) === pos).sort((a, b) => b.year - a.year);
                const coord = FIELD_COORDS[pos];
                const latest = list[0];
                return `
                  <div class="field-pos-node ${list.length ? 'has-winner' : ''} ${isEdit() ? 'clickable' : ''}"
                       style="left:${coord.x}%;top:${coord.y}%;"
                       ${isEdit() ? `data-quick-add-award="gold_glove:${pos}"` : (latest ? `data-open-player="${esc(latest.player)}"` : '')}>
                    <div class="field-pos-code">${pos}${list.length ? ` (${list.length})` : ''}</div>
                    <div class="field-pos-name">${latest ? esc(I.displayPlayer(latest.player)) : '—'}</div>
                  </div>
                `;
              }).join('')}
            </div>

            <div class="pos-cards-grid">
              ${S.GOLD_GLOVE_POSITIONS.map(pos => {
                const list = ggAwards.filter(a => (a.subPosition || a.position) === pos).sort((a, b) => b.year - a.year);
                return `
                  <div class="pos-mini-card ${list.length ? 'has-winner' : ''}">
                    <div class="pos-mini-head">
                      <span class="pos-chip ${pos === 'P' ? 'pitcher' : ''}">${pos}</span>
                      ${isEdit() ? `<button class="btn-icon" data-quick-add-award="gold_glove:${pos}">${ICON.plus}</button>` : ''}
                    </div>
                    ${list.length
                      ? list.map(item => `
                          <div class="award-row" style="padding:4px 0;">
                            <div style="min-width:0;">
                              <button class="player-link" style="font-size:12.5px;" data-open-player="${esc(item.player)}">${esc(I.displayPlayer(item.player))}</button>
                              <span style="font-size:11px;color:var(--text-muted);margin-left:4px;">${item.year}</span>
                            </div>
                            ${isEdit() ? `
                              <div style="display:flex;flex-shrink:0;">
                                <button class="btn-icon" data-edit-award="${item.id}">${ICON.edit}</button>
                                <button class="btn-icon delete" data-delete-award="${item.id}">${ICON.trash}</button>
                              </div>
                            ` : ''}
                          </div>
                        `).join('')
                      : `<div class="empty-slot" style="padding:4px 0;">—</div>`}
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        </div>
      </div>

      <div class="card" style="margin-bottom:20px;">
        <div class="card-header">
          <h3 class="card-title">${esc(I.t('ss_title', { count: ssAwards.length }))}</h3>
          ${isEdit() ? `<button class="btn-secondary" style="height:30px;font-size:12px;" data-quick-add-award="silver_slugger">${ICON.plus} ${esc(I.t('add_ss'))}</button>` : ''}
        </div>
        <div class="card-body">
          <div class="diamond-layout">
            <div class="baseball-field-box">
              ${STADIUM_SVG}
              ${S.SILVER_SLUGGER_POSITIONS.map(pos => {
                const list = ssAwards.filter(a => (a.subPosition || a.position) === pos).sort((a, b) => b.year - a.year);
                const coord = SS_FIELD_COORDS[pos];
                const latest = list[0];
                return `
                  <div class="field-pos-node silver ${list.length ? 'has-winner' : ''} ${isEdit() ? 'clickable' : ''}"
                       style="left:${coord.x}%;top:${coord.y}%;"
                       ${isEdit() ? `data-quick-add-award="silver_slugger:${pos}"` : (latest ? `data-open-player="${esc(latest.player)}"` : '')}>
                    <div class="field-pos-code">${pos}${list.length ? ` (${list.length})` : ''}</div>
                    <div class="field-pos-name">${latest ? esc(I.displayPlayer(latest.player)) : '—'}</div>
                  </div>
                `;
              }).join('')}
            </div>

            <div class="pos-cards-grid">
              ${S.SILVER_SLUGGER_POSITIONS.map(pos => {
                const list = ssAwards.filter(a => (a.subPosition || a.position) === pos).sort((a, b) => b.year - a.year);
                return `
                  <div class="pos-mini-card ${list.length ? 'has-winner' : ''}">
                    <div class="pos-mini-head">
                      <span class="pos-chip">${pos}</span>
                      ${isEdit() ? `<button class="btn-icon" data-quick-add-award="silver_slugger:${pos}">${ICON.plus}</button>` : ''}
                    </div>
                    ${list.length
                      ? list.map(item => `
                          <div class="award-row" style="padding:4px 0;">
                            <div>
                              <button class="player-link" style="font-size:12.5px;" data-open-player="${esc(item.player)}">${esc(I.displayPlayer(item.player))}</button>
                              <span style="font-size:11px;color:var(--text-muted);margin-left:4px;">${item.year}</span>
                            </div>
                            ${isEdit() ? `
                              <div style="display:flex;">
                                <button class="btn-icon" data-edit-award="${item.id}">${ICON.edit}</button>
                                <button class="btn-icon delete" data-delete-award="${item.id}">${ICON.trash}</button>
                              </div>
                            ` : ''}
                          </div>
                        `).join('')
                      : `<div class="empty-slot" style="padding:4px 0;">—</div>`}
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-header" style="flex-wrap:wrap;">
          <h3 class="card-title">${esc(I.t('as_title', { count: asAwards.length }))}</h3>
          <div style="display:flex;align-items:center;gap:8px;">
            <div class="segmented">
              <button class="seg-btn ${state.allStarView === 'leaders' ? 'active' : ''}" data-as-view="leaders">${esc(I.t('as_by_player'))}</button>
              <button class="seg-btn ${state.allStarView === 'byYear' ? 'active' : ''}" data-as-view="byYear">${esc(I.t('as_by_year'))}</button>
            </div>
            ${isEdit() ? `<button class="btn-secondary" style="height:30px;font-size:12px;" data-quick-add-award="all_star">${ICON.plus} ${esc(I.t('add_as'))}</button>` : ''}
          </div>
        </div>
        <div class="table-wrap">
          ${state.allStarView === 'leaders'
            ? `<table class="mlb-table">
                <thead>
                  <tr>
                    <th class="center" style="width:52px;">${esc(I.t('col_rk'))}</th>
                    ${renderSortTh('allStar', 'player', I.t('col_player'), { defaultDir: 'asc' })}
                    ${renderSortTh('allStar', 'count', I.t('col_selections'), { align: 'center', style: 'width:118px;', defaultDir: 'desc' })}
                    <th>${esc(I.t('col_years'))}</th>
                  </tr>
                </thead>
                <tbody>
                  ${asLeaders.map((row, idx) => `
                    <tr class="${idx === 0 ? 'record-leader' : ''}">
                      <td class="center"><span class="rank-badge ${idx === 0 ? 'first' : ''}">${idx + 1}</span></td>
                      <td><button class="player-link" data-open-player="${esc(row.player)}">${esc(I.displayPlayer(row.player))}</button></td>
                      <td class="center"><span class="stat-highlight">${row.items.length}x</span></td>
                      <td>
                        <div style="display:flex;gap:6px;flex-wrap:wrap;">
                          ${row.items.sort((a, b) => a.year - b.year).map(it => `
                            <span class="status-pill retired" style="gap:4px;">
                              ${it.year} (${esc(it.position)})
                              ${isEdit() ? `<button class="btn-icon delete" style="width:16px;height:16px;" data-delete-award="${it.id}" title="Delete">&times;</button>` : ''}
                            </span>
                          `).join('')}
                        </div>
                      </td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>`
            : `<table class="mlb-table">
                <thead>
                  <tr>
                    <th style="width:100px;">${esc(I.t('col_season'))}</th>
                    <th class="center" style="width:84px;">${esc(I.t('col_count'))}</th>
                    <th>${esc(I.t('col_as_roster'))}</th>
                  </tr>
                </thead>
                <tbody>
                  ${sortedAsYears.map(yr => {
                    const list = asByYear.get(yr);
                    return `
                      <tr>
                        <td><span class="award-year-tag">${yr}</span></td>
                        <td class="center tabular"><strong>${list.length}</strong></td>
                        <td>
                          <div style="display:flex;gap:7px;flex-wrap:wrap;">
                            ${list.map(it => `
                              <span class="cat-pill" style="padding:3px 9px;font-size:12px;">
                                <button class="player-link" style="font-size:12px;" data-open-player="${esc(it.player)}">${esc(I.displayPlayer(it.player))}</button>
                                <span style="color:var(--text-muted);">(${esc(it.position)})</span>
                                ${isEdit() ? `<button class="btn-icon delete" style="width:16px;height:16px;" data-delete-award="${it.id}">&times;</button>` : ''}
                              </span>
                            `).join('')}
                          </div>
                        </td>
                      </tr>
                    `;
                  }).join('')}
                </tbody>
              </table>`}
        </div>
      </div>
    `;
  }

  // ==================== RENDER: SINGLE SEASON ====================
  function renderSingleSeason() {
    const teamDisplay = I.displayTeam(db.franchise?.teamName || 'NC Dragons');
    const role = state.singleRole;
    const cats = S.SINGLE_SEASON_CATEGORIES[role];
    if (!cats.some(c => c.id === state.singleCategory)) state.singleCategory = cats[0].id;
    const activeCat = S.getCategoryMeta('single', role, state.singleCategory);
    const years = getAllTrackedYears();
    const q = db.franchise?.qualificationRules || { batterPA: 508, relieverIP: 50, starterIP: 162 };

    const allInCat = db.singleSeason.filter(r => r.role === role && r.category === state.singleCategory);
    let rows = allInCat.filter(r => {
      if (!state.singleIncludeUnqualified && r.qualified === false) return false;
      if (state.singleYear !== 'all' && String(r.year) !== String(state.singleYear)) return false;
      if (state.singleSearch.trim()) {
        const s = state.singleSearch.trim().toLowerCase();
        if (!I.matchesPlayerQuery(r.player, s) && !(r.position || '').toLowerCase().includes(s)) return false;
      }
      return true;
    });

    const sSort = state.sorts.single || { key: 'value', dir: activeCat.sortDir };
    const effectiveSingleDir = sSort.key === 'value' && !sSort.explicit ? activeCat.sortDir : sSort.dir;
    rows.sort((a, b) => {
      switch (sSort.key) {
        case 'player': return cmp(I.displayPlayer(a.player), I.displayPlayer(b.player), sSort.dir) || cmp(b.year, a.year, 'asc');
        case 'year': return cmp(Number(a.year), Number(b.year), sSort.dir) || cmp(Number(a.value), Number(b.value), activeCat.sortDir);
        case 'pos': return cmp(a.position, b.position, sSort.dir) || cmp(Number(a.value), Number(b.value), activeCat.sortDir);
        case 'qualified': return cmp(a.qualified === false ? 0 : 1, b.qualified === false ? 0 : 1, sSort.dir) || cmp(Number(a.value), Number(b.value), activeCat.sortDir);
        case 'value':
        default: return cmp(Number(a.value), Number(b.value), effectiveSingleDir) || cmp(Number(a.year), Number(b.year), 'desc');
      }
    });

    const qualifiedLeader = [...allInCat]
      .filter(r => r.qualified !== false)
      .sort((a, b) => activeCat.sortDir === 'asc' ? a.value - b.value : b.value - a.value)[0];

    const colSpan = isEdit() ? 7 : 6;

    return `
      <div class="section-header-bar">
        <div>
          <div class="page-kicker">${esc(I.t('single_kicker', { team: teamDisplay }))}</div>
          <h1 class="page-title">${esc(I.t('single_title'))}</h1>
          <p class="page-subtitle">${esc(I.t('single_sub', { pa: q.batterPA, rp: q.relieverIP, sp: q.starterIP }))}</p>
        </div>
        ${isEdit() ? `<button class="btn-mlb-navy" id="addSingleBtn">${ICON.plus} ${esc(I.t('add_single_btn'))}</button>` : ''}
      </div>

      <div class="toolbar">
        <div class="toolbar-group">
          <div class="segmented">
            <button class="seg-btn ${role === 'batter' ? 'active' : ''}" data-single-role="batter">${esc(I.t('batters'))}</button>
            <button class="seg-btn ${role === 'pitcher' ? 'active' : ''}" data-single-role="pitcher">${esc(I.t('pitchers'))}</button>
          </div>
          <select class="select-control" id="singleYearSelect">
            <option value="all">${esc(I.t('all_seasons'))}</option>
            ${[...years].reverse().map(y => `<option value="${y}" ${String(state.singleYear) === String(y) ? 'selected' : ''}>${esc(I.t('season_n', { year: y }))}</option>`).join('')}
          </select>
          <input type="text" class="input-control" id="singleSearchInput" value="${esc(state.singleSearch)}" placeholder="${esc(I.t('filter_player_pos'))}" />
        </div>
        <div class="toolbar-group">
          <div class="segmented" aria-label="Qualification filter">
            <button type="button" class="seg-btn ${!state.singleIncludeUnqualified ? 'active' : ''}" data-single-qual="qual">${esc(I.t('qual_only_btn'))}</button>
            <button type="button" class="seg-btn ${state.singleIncludeUnqualified ? 'active' : ''}" data-single-qual="all">${esc(I.t('qual_all_btn'))}</button>
          </div>
        </div>
      </div>

      <div class="category-pills">
        ${cats.map(cat => {
          const count = db.singleSeason.filter(r => r.role === role && r.category === cat.id).length;
          return `
            <button class="cat-pill ${cat.id === state.singleCategory ? 'active' : ''}" data-single-cat="${cat.id}">
              ${esc(cat.label)}
              <span class="count-badge">${count}</span>
            </button>
          `;
        }).join('')}
      </div>

      <div class="card">
        <div class="card-header">
          <div>
            <h3 class="card-title">${esc(role === 'batter' ? I.t('batters') : I.t('pitchers'))} · ${esc(activeCat.label)} (${rows.length})</h3>
            ${qualifiedLeader
              ? `<div class="card-subtitle">${esc(I.t('franchise_qual_record', {
                  player: I.displayPlayer(qualifiedLeader.player),
                  val: S.formatStatValue(qualifiedLeader.value, activeCat.format),
                  year: qualifiedLeader.year
                }))}</div>`
              : ''}
          </div>
          ${isEdit() ? `<button class="btn-secondary" style="height:30px;font-size:12px;" id="addSingleCurrentCatBtn">${ICON.plus} ${esc(I.t('add_in_cat'))}</button>` : ''}
        </div>
        <div class="table-wrap">
          <table class="mlb-table">
            <thead>
              <tr>
                <th class="center" style="width:54px;">${esc(I.t('col_rk'))}</th>
                ${renderSortTh('single', 'player', I.t('col_player'), { defaultDir: 'asc' })}
                ${renderSortTh('single', 'value', activeCat.stat, { align: 'num', style: 'width:110px;', defaultDir: activeCat.sortDir })}
                ${renderSortTh('single', 'year', I.t('col_season'), { align: 'center', style: 'width:94px;', defaultDir: 'desc' })}
                ${renderSortTh('single', 'pos', I.t('col_pos'), { align: 'center', style: 'width:82px;', defaultDir: 'asc' })}
                ${renderSortTh('single', 'qualified', I.t('col_qualified'), { align: 'center', style: 'width:124px;', defaultDir: 'desc' })}
                ${isEdit() ? `<th class="center" style="width:86px;">${esc(I.t('col_actions'))}</th>` : ''}
              </tr>
            </thead>
            <tbody>
              ${rows.length
                ? rows.map((r, idx) => {
                    const isRecord = qualifiedLeader && qualifiedLeader.id === r.id;
                    return `
                      <tr class="${isRecord ? 'record-leader' : ''}">
                        <td class="center"><span class="rank-badge ${idx === 0 && state.singleSortBy === 'value' ? 'first' : ''}">${idx + 1}</span></td>
                        <td>
                          <button class="player-link" data-open-player="${esc(r.player)}">${esc(I.displayPlayer(r.player))}</button>
                          ${r.qualified === false ? `<span class="unq-badge">${esc(I.t('badge_unq'))}</span>` : ''}
                          ${isRecord ? `<span class="status-pill champ" style="margin-left:6px;">${esc(I.t('badge_record'))}</span>` : ''}
                        </td>
                        <td class="num"><span class="stat-highlight">${esc(S.formatStatValue(r.value, activeCat.format))}</span></td>
                        <td class="center tabular"><strong>${r.year}</strong></td>
                        <td class="center"><span class="pos-chip ${isPitcherPos(r.position) ? 'pitcher' : ''}">${esc(r.position)}</span></td>
                        <td class="center">
                          ${r.qualified === false
                            ? `<span style="font-size:12px;color:#92560A;font-weight:600;">${esc(I.t('status_not_qualified'))}</span>`
                            : `<span style="font-size:12px;color:var(--green);font-weight:600;">${esc(I.t('status_qualified'))}</span>`}
                        </td>
                        ${isEdit() ? `
                          <td class="center">
                            <button class="btn-icon" data-edit-single="${r.id}">${ICON.edit}</button>
                            <button class="btn-icon delete" data-delete-single="${r.id}">${ICON.trash}</button>
                          </td>
                        ` : ''}
                      </tr>
                    `;
                  }).join('')
                : `<tr><td colspan="${colSpan}" style="text-align:center;padding:28px;color:var(--text-muted);">${esc(I.t('empty_single'))}</td></tr>`}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  // ==================== RENDER: CAREER ====================
  function renderCareer() {
    const teamDisplay = I.displayTeam(db.franchise?.teamName || 'NC Dragons');
    const role = state.careerRole;
    const cats = S.CAREER_CATEGORIES[role];
    if (!cats.some(c => c.id === state.careerCategory)) state.careerCategory = cats[0].id;
    const activeCat = S.getCategoryMeta('career', role, state.careerCategory);

    let rows = db.career.filter(r => {
      if (r.role !== role || r.category !== state.careerCategory) return false;
      if (state.careerStatus === 'active' && !r.active) return false;
      if (state.careerStatus === 'retired' && r.active) return false;
      if (state.careerSearch.trim()) {
        const s = state.careerSearch.trim().toLowerCase();
        if (!I.matchesPlayerQuery(r.player, s) && !(r.position || '').toLowerCase().includes(s)) return false;
      }
      return true;
    });

    const cSort = state.sorts.career || { key: 'value', dir: activeCat.sortDir };
    const effectiveCareerDir = cSort.key === 'value' && !cSort.explicit ? activeCat.sortDir : cSort.dir;
    rows.sort((a, b) => {
      switch (cSort.key) {
        case 'player': return cmp(I.displayPlayer(a.player), I.displayPlayer(b.player), cSort.dir);
        case 'years': return cmp(Number(a.startYear), Number(b.startYear), cSort.dir);
        case 'pos': return cmp(a.position, b.position, cSort.dir) || cmp(Number(a.value), Number(b.value), activeCat.sortDir);
        case 'active': return cmp(a.active ? 1 : 0, b.active ? 1 : 0, cSort.dir) || cmp(Number(a.value), Number(b.value), activeCat.sortDir);
        case 'value':
        default: return cmp(Number(a.value), Number(b.value), effectiveCareerDir);
      }
    });
    const colSpan = isEdit() ? 7 : 6;

    return `
      <div class="section-header-bar">
        <div>
          <div class="page-kicker">${esc(I.t('career_kicker', { team: teamDisplay }))}</div>
          <h1 class="page-title">${esc(I.t('career_title'))}</h1>
          <p class="page-subtitle">${esc(I.t('career_sub'))}</p>
        </div>
        ${isEdit() ? `<button class="btn-mlb-navy" id="addCareerBtn">${ICON.plus} ${esc(I.t('add_career_btn'))}</button>` : ''}
      </div>

      <div class="toolbar">
        <div class="toolbar-group">
          <div class="segmented">
            <button class="seg-btn ${role === 'batter' ? 'active' : ''}" data-career-role="batter">${esc(I.t('batters'))}</button>
            <button class="seg-btn ${role === 'pitcher' ? 'active' : ''}" data-career-role="pitcher">${esc(I.t('pitchers'))}</button>
          </div>
          <select class="select-control" id="careerStatusSelect">
            <option value="all" ${state.careerStatus === 'all' ? 'selected' : ''}>${esc(I.t('filter_all_players'))}</option>
            <option value="active" ${state.careerStatus === 'active' ? 'selected' : ''}>${esc(I.t('filter_active_only'))}</option>
            <option value="retired" ${state.careerStatus === 'retired' ? 'selected' : ''}>${esc(I.t('filter_completed_only'))}</option>
          </select>
          <input type="text" class="input-control" id="careerSearchInput" value="${esc(state.careerSearch)}" placeholder="${esc(I.t('filter_player_pos'))}" />
        </div>
      </div>

      <div class="category-pills">
        ${cats.map(cat => {
          const count = db.career.filter(r => r.role === role && r.category === cat.id).length;
          return `
            <button class="cat-pill ${cat.id === state.careerCategory ? 'active' : ''}" data-career-cat="${cat.id}">
              ${esc(cat.label)}
              <span class="count-badge">${count}</span>
            </button>
          `;
        }).join('')}
      </div>

      <div class="card">
        <div class="card-header">
          <h3 class="card-title">${esc(role === 'batter' ? I.t('batters') : I.t('pitchers'))} · ${esc(activeCat.label)} (${rows.length})</h3>
          ${isEdit() ? `<button class="btn-secondary" style="height:30px;font-size:12px;" id="addCareerCurrentCatBtn">${ICON.plus} ${esc(I.t('add_in_cat'))}</button>` : ''}
        </div>
        <div class="table-wrap">
          <table class="mlb-table">
            <thead>
              <tr>
                <th class="center" style="width:54px;">${esc(I.t('col_rk'))}</th>
                ${renderSortTh('career', 'player', I.t('col_player'), { defaultDir: 'asc' })}
                ${renderSortTh('career', 'value', activeCat.stat, { align: 'num', style: 'width:120px;', defaultDir: activeCat.sortDir })}
                ${renderSortTh('career', 'years', I.t('col_years'), { align: 'center', style: 'width:130px;', defaultDir: 'desc' })}
                ${renderSortTh('career', 'pos', I.t('col_pos'), { align: 'center', style: 'width:90px;', defaultDir: 'asc' })}
                ${renderSortTh('career', 'active', I.t('col_qualified'), { align: 'center', style: 'width:110px;', defaultDir: 'desc' })}
                ${isEdit() ? `<th class="center" style="width:88px;">${esc(I.t('col_actions'))}</th>` : ''}
              </tr>
            </thead>
            <tbody>
              ${rows.length
                ? rows.map((r, idx) => {
                    const span = r.active || !r.endYear ? `${r.startYear}–${I.t('present')}` : `${r.startYear}–${r.endYear}`;
                    return `
                      <tr class="${idx === 0 ? 'record-leader' : ''}">
                        <td class="center"><span class="rank-badge ${idx === 0 ? 'first' : ''}">${idx + 1}</span></td>
                        <td><button class="player-link" data-open-player="${esc(r.player)}">${esc(I.displayPlayer(r.player))}</button></td>
                        <td class="num"><span class="stat-highlight">${esc(S.formatStatValue(r.value, activeCat.format))}</span></td>
                        <td class="center tabular">${esc(span)}</td>
                        <td class="center"><span class="pos-chip ${isPitcherPos(r.position) ? 'pitcher' : ''}">${esc(r.position)}</span></td>
                        <td class="center">
                          <span class="status-pill ${r.active ? 'active' : 'retired'}">${esc(r.active ? I.t('status_active') : I.t('status_completed'))}</span>
                        </td>
                        ${isEdit() ? `
                          <td class="center">
                            <button class="btn-icon" data-edit-career="${r.id}">${ICON.edit}</button>
                            <button class="btn-icon delete" data-delete-career="${r.id}">${ICON.trash}</button>
                          </td>
                        ` : ''}
                      </tr>
                    `;
                  }).join('')
                : `<tr><td colspan="${colSpan}" style="text-align:center;padding:28px;color:var(--text-muted);">${esc(I.t('empty_career'))}</td></tr>`}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  // ==================== RENDER: PLAYERS ====================
  function renderPlayers() {
    const teamDisplay = I.displayTeam(db.franchise?.teamName || 'NC Dragons');
    const dir = buildPlayerDirectory();
    const s = state.playersSearch.trim().toLowerCase();
    let list = dir.filter(p => {
      if (!s) return true;
      return I.matchesPlayerQuery(p.name, s) || p.positionsList.some(pos => pos.toLowerCase().includes(s));
    });

    const pSort = state.sorts.players || { key: state.playersSort || 'score', dir: 'desc' };
    list.sort((a, b) => {
      switch (pSort.key) {
        case 'awards':
        case 'major': return cmp(a.majorAwardCount, b.majorAwardCount, pSort.dir) || cmp(a.allStarCount, b.allStarCount, 'desc') || cmp(a.score, b.score, 'desc');
        case 'as': return cmp(a.allStarCount, b.allStarCount, pSort.dir) || cmp(a.majorAwardCount, b.majorAwardCount, 'desc');
        case 'single': return cmp(a.singleSeason.length, b.singleSeason.length, pSort.dir) || cmp(a.score, b.score, 'desc');
        case 'career': return cmp(a.career.length, b.career.length, pSort.dir) || cmp(a.score, b.score, 'desc');
        case 'milestones': return cmp(a.milestoneCount, b.milestoneCount, pSort.dir) || cmp(a.score, b.score, 'desc');
        case 'ovr': return cmp(a.peakOvr, b.peakOvr, pSort.dir) || cmp(a.score, b.score, 'desc');
        case 'pos': return cmp(a.positionsList[0] || '', b.positionsList[0] || '', pSort.dir) || cmp(a.score, b.score, 'desc');
        case 'years': return cmp(a.startYear, b.startYear, pSort.dir) || cmp(a.endYear || 9999, b.endYear || 9999, pSort.dir);
        case 'name': return cmp(I.displayPlayer(a.name), I.displayPlayer(b.name), pSort.dir);
        case 'score':
        default: return cmp(a.score, b.score, pSort.dir) || cmp(I.displayPlayer(a.name), I.displayPlayer(b.name), 'asc');
      }
    });

    return `
      <div class="section-header-bar">
        <div>
          <div class="page-kicker">${esc(I.t('players_kicker', { team: teamDisplay }))}</div>
          <h1 class="page-title">${esc(I.t('players_title', { count: dir.length }))}</h1>
          <p class="page-subtitle">${esc(I.t('players_sub'))}</p>
        </div>
      </div>

      <div class="toolbar">
        <div class="toolbar-group">
          <input type="text" class="input-control" style="width:250px;" id="playersSearchInput" value="${esc(state.playersSearch)}" placeholder="${esc(I.t('filter_player_pos'))}" />
        </div>
        <div class="toolbar-group">
          <span style="font-size:12.5px;color:var(--text-muted);">${esc(I.t('showing_count', { count: list.length }))}</span>
        </div>
      </div>

      <div class="card">
        <div class="table-wrap">
          <table class="mlb-table">
            <thead>
              <tr>
                <th class="center" style="width:52px;">${esc(I.t('col_rk'))}</th>
                ${renderSortTh('players', 'name', I.t('col_player'), { defaultDir: 'asc' })}
                ${renderSortTh('players', 'pos', I.t('col_pos'), { align: 'center', defaultDir: 'asc' })}
                ${renderSortTh('players', 'ovr', I.t('col_peak_ovr'), { align: 'center', defaultDir: 'desc' })}
                ${renderSortTh('players', 'years', I.t('col_years'), { align: 'center', defaultDir: 'desc' })}
                ${renderSortTh('players', 'major', I.t('col_major_awd'), { align: 'num', defaultDir: 'desc' })}
                ${renderSortTh('players', 'as', I.t('col_all_star'), { align: 'num', defaultDir: 'desc' })}
                ${renderSortTh('players', 'single', I.t('col_single_yr'), { align: 'num', defaultDir: 'desc' })}
                ${renderSortTh('players', 'career', I.t('col_career'), { align: 'num', defaultDir: 'desc' })}
                <th>${esc(I.t('col_highlights'))}</th>
              </tr>
            </thead>
            <tbody>
              ${list.map((p, idx) => {
                const badges = [];
                const mvps = p.awards.filter(a => a.awardType === 'mvp').length;
                const wsmvps = p.awards.filter(a => a.awardType === 'ws_mvp').length;
                const ggs = p.awards.filter(a => a.awardType === 'gold_glove').length;
                const sss = p.awards.filter(a => a.awardType === 'silver_slugger').length;
                if (mvps) badges.push(`<span class="status-pill champ">${mvps}x MVP</span>`);
                if (wsmvps) badges.push(`<span class="status-pill champ">WS MVP</span>`);
                if (p.hofEntry) badges.push(`<span class="status-pill champ">HOF '${String(p.hofEntry.inductedYear).slice(-2)}</span>`);
                if (ggs) badges.push(`<span class="status-pill" style="background:var(--gold-bg);color:#855B0A;">${ggs}x GG</span>`);
                if (sss) badges.push(`<span class="status-pill retired">${sss}x SS</span>`);
                if (p.draftPick) badges.push(`<span class="status-pill upcoming">${p.draftPick.year} 1st Rd</span>`);
                return `
                  <tr>
                    <td class="center"><span class="rank-badge ${idx < 3 && state.playersSort === 'score' ? 'first' : ''}">${idx + 1}</span></td>
                    <td><button class="player-link" data-open-player="${esc(p.name)}">${esc(I.displayPlayer(p.name))}</button></td>
                    <td class="center"><span class="pos-chip ${isPitcherPos(p.positionsList[0]) ? 'pitcher' : ''}">${esc(p.positionsList.join('/'))}</span></td>
                    <td class="center">${p.peakOvr ? renderOvrBadge(p.peakOvr) : '<span style="color:var(--text-muted);">—</span>'}</td>
                    <td class="center tabular">
                      ${esc(p.yearSpan)}
                      ${p.activeCareer ? ` <span class="status-pill active" style="margin-left:4px;">${esc(I.t('status_active'))}</span>` : ''}
                    </td>
                    <td class="num tabular"><strong>${p.majorAwardCount}</strong></td>
                    <td class="num tabular">${p.allStarCount}</td>
                    <td class="num tabular">${p.singleSeason.length}</td>
                    <td class="num tabular">${p.career.length}</td>
                    <td><div style="display:flex;gap:5px;flex-wrap:wrap;">${badges.join('') || '<span style="color:var(--text-muted);">—</span>'}</div></td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  // ==================== RENDER: HALL OF FAME ====================
  function renderHallOfFame() {
    const teamDisplay = I.displayTeam(db.franchise?.teamName || 'NC Dragons');
    const allHof = [...(db.hallOfFame || [])].sort((a, b) => Number(b.inductedYear) - Number(a.inductedYear) || a.player.localeCompare(b.player));
    const dir = buildPlayerDirectory();
    const byName = new Map(dir.map(p => [p.name.toLowerCase(), p]));

    const franchiseList = allHof.filter(h => h.tier !== 'alumni');
    const alumniList = allHof.filter(h => h.tier === 'alumni');

    function renderPlaque(h) {
      const prof = byName.get(h.player.toLowerCase());
      const initials = h.player.split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase();
      const tierCls = h.tier === 'alumni' ? 'alumni' : 'franchise';
      const careerChips = (prof?.career || []).map(c => {
        const meta = S.getCategoryMeta('career', c.role, c.category);
        return `<span class="hof-stat-chip">${esc(S.formatStatValue(c.value, meta.format))} ${esc(meta.stat)}</span>`;
      });
      const awardChips = [];
      if (prof) {
        const asCount = prof.allStarCount;
        if (asCount) awardChips.push(`<span class="status-pill pennant">${asCount}x All-Star</span>`);
        const majors = new Map();
        prof.awards.filter(a => a.awardType !== 'all_star').forEach(a => {
          const meta = S.getAwardMeta(a.awardType);
          const lbl = I.displayAward(a.awardType, meta.label);
          majors.set(lbl, (majors.get(lbl) || 0) + 1);
        });
        majors.forEach((cnt, lbl) => {
          awardChips.push(`<span class="status-pill champ">${cnt > 1 ? `${cnt}x ` : ''}${esc(lbl)}</span>`);
        });
      }

      return `
        <div class="hof-plaque ${tierCls}">
          <div class="hof-plaque-top">
            <div style="display:flex;align-items:center;gap:12px;min-width:0;">
              <div class="hof-plaque-crest">${esc(initials)}</div>
              <div style="min-width:0;">
                <button class="hof-plaque-name" data-open-player="${esc(h.player)}">${esc(I.displayPlayer(h.player))}</button>
                <div class="hof-plaque-meta">
                  ${esc(I.t('hof_class_of', { year: h.inductedYear }))} · ${esc(h.position || prof?.positionsList?.[0] || '—')}${prof?.yearSpan && prof.yearSpan !== '—' ? ` · ${esc(prof.yearSpan)}` : ''}
                </div>
              </div>
            </div>
            ${isEdit() ? `
              <div style="display:flex;gap:4px;flex-shrink:0;">
                <button class="btn-icon" style="color:#FFF;" data-edit-hof="${h.id}" title="Edit">${ICON.edit}</button>
                <button class="btn-icon delete" style="color:#FCA5A5;" data-delete-hof="${h.id}" title="Delete">${ICON.trash}</button>
              </div>
            ` : ''}
          </div>
          <div class="hof-plaque-body">
            ${careerChips.length ? `<div class="hof-stat-chips">${careerChips.join('')}</div>` : ''}
            ${awardChips.length ? `<div style="display:flex;flex-wrap:wrap;gap:6px;">${awardChips.join('')}</div>` : ''}
            ${h.note ? `<div style="font-size:12.5px;color:var(--text-secondary);">${esc(h.note)}</div>` : ''}
          </div>
        </div>
      `;
    }

    const showFranchise = state.hofFilter === 'all' || state.hofFilter === 'franchise';
    const showAlumni = state.hofFilter === 'all' || state.hofFilter === 'alumni';

    return `
      <div class="section-header-bar">
        <div>
          <div class="page-kicker">${esc(I.t('hof_kicker', { team: teamDisplay }))}</div>
          <h1 class="page-title">${esc(I.t('hof_title'))}</h1>
          <p class="page-subtitle">${esc(I.t('hof_sub'))}</p>
        </div>
        ${isEdit() ? `<button class="btn-mlb-navy" id="addHofBtn">${ICON.plus} ${esc(I.t('hof_add_btn'))}</button>` : ''}
      </div>

      <div class="toolbar">
        <div class="segmented">
          <button class="seg-btn ${state.hofFilter === 'all' ? 'active' : ''}" data-hof-filter="all">${esc(I.t('hof_filter_all'))} (${allHof.length})</button>
          <button class="seg-btn ${state.hofFilter === 'franchise' ? 'active' : ''}" data-hof-filter="franchise">${esc(I.t('hof_filter_franchise'))} (${franchiseList.length})</button>
          <button class="seg-btn ${state.hofFilter === 'alumni' ? 'active' : ''}" data-hof-filter="alumni">${esc(I.t('hof_filter_alumni'))} (${alumniList.length})</button>
        </div>
      </div>

      ${showFranchise ? `
        <div class="hof-section-head">
          <div>
            <h2 class="hof-section-title">${esc(I.t('hof_sec_franchise', { count: franchiseList.length }))}</h2>
            <p class="hof-section-desc">${esc(I.t('hof_sec_franchise_desc'))}</p>
          </div>
        </div>
        ${franchiseList.length
          ? `<div class="hof-grid">${franchiseList.map(renderPlaque).join('')}</div>`
          : `<div class="card" style="margin-bottom:20px;"><div class="card-body"><div class="empty-slot">${esc(I.t('hof_empty_franchise'))}</div></div></div>`}
      ` : ''}

      ${showAlumni ? `
        <div class="hof-section-head">
          <div>
            <h2 class="hof-section-title">${esc(I.t('hof_sec_alumni', { count: alumniList.length }))}</h2>
            <p class="hof-section-desc">${esc(I.t('hof_sec_alumni_desc'))}</p>
          </div>
        </div>
        ${alumniList.length
          ? `<div class="hof-grid">${alumniList.map(renderPlaque).join('')}</div>`
          : `<div class="card"><div class="card-body"><div class="empty-slot">${esc(I.t('hof_empty_alumni'))}</div></div></div>`}
      ` : ''}
    `;
  }

  // ==================== RENDER: WS & DRAFT ====================
  function renderHistory() {
    const teamDisplay = I.displayTeam(db.franchise?.teamName || 'NC Dragons');
    const wsSort = state.sorts.ws || { key: 'year', dir: 'desc' };
    const wsList = [...db.worldSeries].sort((a, b) => {
      if (wsSort.key === 'winner') return cmp(I.displayTeam(a.winner), I.displayTeam(b.winner), wsSort.dir);
      if (wsSort.key === 'opponent') return cmp(I.displayTeam(a.opponent), I.displayTeam(b.opponent), wsSort.dir);
      return cmp(Number(a.year), Number(b.year), wsSort.dir);
    });
    const draftSort = state.sorts.draft || { key: 'year', dir: 'desc' };
    const picks = [...db.firstRoundPicks].sort((a, b) => {
      if (draftSort.key === 'player') return cmp(I.displayPlayer(a.player), I.displayPlayer(b.player), draftSort.dir);
      if (draftSort.key === 'pos') return cmp(a.position, b.position, draftSort.dir) || cmp(Number(a.year), Number(b.year), 'desc');
      return cmp(Number(a.year), Number(b.year), draftSort.dir);
    });
    const dir = buildPlayerDirectory();
    const byName = new Map(dir.map(p => [p.name.toLowerCase(), p]));

    const wsWins = wsList.filter(w => isFranchiseTeam(w.winner)).length;
    const wsLosses = wsList.filter(w => !isFranchiseTeam(w.winner) && isFranchiseTeam(w.opponent)).length;
    const latestYear = Math.max(...getAllTrackedYears());

    return `
      <div class="section-header-bar">
        <div>
          <div class="page-kicker">${esc(I.t('history_kicker', { team: teamDisplay }))}</div>
          <h1 class="page-title">${esc(I.t('history_title'))}</h1>
          <p class="page-subtitle">${esc(I.t('history_sub'))}</p>
        </div>
        ${isEdit() ? `
          <div style="display:flex;gap:8px;">
            <button class="btn-mlb-navy" id="addWsBtn">${ICON.plus} ${esc(I.t('add_ws_btn'))}</button>
            <button class="btn-secondary" id="addDraftBtn">${ICON.plus} ${esc(I.t('add_draft_btn'))}</button>
          </div>
        ` : ''}
      </div>

      <div class="grid-2">
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">${esc(I.t('ws_history_title', { count: wsList.length }))}</h3>
            <span class="ws-ring-pill">${esc(db.franchise?.abbreviation || 'NCD')} ${wsWins}–${wsLosses}</span>
          </div>
          <div class="table-wrap">
            <table class="mlb-table">
              <thead>
                <tr>
                  ${renderSortTh('ws', 'year', I.t('col_year'), { align: 'center', style: 'width:82px;', defaultDir: 'desc' })}
                  ${renderSortTh('ws', 'winner', I.t('col_champion'), { defaultDir: 'asc' })}
                  ${renderSortTh('ws', 'opponent', I.t('col_runner_up'), { defaultDir: 'asc' })}
                  ${isEdit() ? `<th class="center" style="width:84px;">${esc(I.t('col_actions'))}</th>` : ''}
                </tr>
              </thead>
              <tbody>
                ${wsList.map(w => {
                  const won = isFranchiseTeam(w.winner);
                  const lost = !won && isFranchiseTeam(w.opponent);
                  return `
                    <tr class="${won ? 'record-leader' : ''}">
                      <td class="center"><span class="award-year-tag">${w.year}</span></td>
                      <td>
                        <strong style="color:${won ? 'var(--mlb-navy)' : 'var(--text-main)'};">${esc(I.displayTeam(w.winner))}</strong>
                        ${won ? `<span class="status-pill champ" style="margin-left:6px;">${ICON.trophy} ${esc(I.t('badge_title'))}</span>` : ''}
                      </td>
                      <td>
                        vs. ${esc(I.displayTeam(w.opponent))}
                        ${lost ? `<span class="status-pill pennant" style="margin-left:6px;">${esc(I.t('badge_pennant'))}</span>` : ''}
                      </td>
                      ${isEdit() ? `
                        <td class="center">
                          <button class="btn-icon" data-edit-ws="${w.id}">${ICON.edit}</button>
                          <button class="btn-icon delete" data-delete-ws="${w.id}">${ICON.trash}</button>
                        </td>
                      ` : ''}
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <h3 class="card-title">${esc(I.t('draft_title', { count: picks.length }))}</h3>
            <span style="font-size:12px;color:var(--text-muted);">${esc(I.t('draft_auto_linked'))}</span>
          </div>
          <div class="table-wrap">
            <table class="mlb-table">
              <thead>
                <tr>
                  ${renderSortTh('draft', 'year', I.t('col_year'), { align: 'center', style: 'width:78px;', defaultDir: 'desc' })}
                  ${renderSortTh('draft', 'player', I.t('col_player'), { defaultDir: 'asc' })}
                  ${renderSortTh('draft', 'pos', I.t('col_pos'), { align: 'center', style: 'width:72px;', defaultDir: 'asc' })}
                  <th>${esc(I.t('col_impact'))}</th>
                  ${isEdit() ? `<th class="center" style="width:82px;">${esc(I.t('col_actions'))}</th>` : ''}
                </tr>
              </thead>
              <tbody>
                ${picks.map(p => {
                  const prof = byName.get(p.player.toLowerCase());
                  const impact = [];
                  if (prof) {
                    if (prof.peakOvr) impact.push(I.t('impact_peak', { ovr: prof.peakOvr }));
                    if (prof.majorAwardCount) impact.push(I.t('impact_major', { n: prof.majorAwardCount }));
                    if (prof.allStarCount) impact.push(I.t('impact_as', { n: prof.allStarCount }));
                    if (prof.singleSeason.length) impact.push(I.t('impact_single', { n: prof.singleSeason.length }));
                    if (prof.career.length) impact.push(I.t('impact_career', { n: prof.career.length }));
                  }
                  const isEnded = impact.length === 0 && (latestYear - Number(p.year) >= 15);
                  const impactCell = impact.length
                    ? `<span style="font-size:12px;color:var(--mlb-link);font-weight:600;">${esc(impact.join(' · '))}</span>`
                    : (isEnded
                        ? `<span class="status-pill retired">${esc(I.t('impact_ended'))}</span>`
                        : `<span style="font-size:12px;color:var(--text-muted);">${esc(I.t('impact_prospect'))}</span>`);
                  return `
                    <tr>
                      <td class="center"><span class="award-year-tag">${p.year}</span></td>
                      <td><button class="player-link" data-open-player="${esc(p.player)}">${esc(I.displayPlayer(p.player))}</button></td>
                      <td class="center"><span class="pos-chip ${isPitcherPos(p.position) ? 'pitcher' : ''}">${esc(p.position)}</span></td>
                      <td>${impactCell}</td>
                      ${isEdit() ? `
                        <td class="center">
                          <button class="btn-icon" data-edit-draft="${p.id}">${ICON.edit}</button>
                          <button class="btn-icon delete" data-delete-draft="${p.id}">${ICON.trash}</button>
                        </td>
                      ` : ''}
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
  }

  // ==================== RENDER: IMPORT & DATA ====================
  function createEmptyTop10() {
    return Array.from({ length: 10 }, () => ({ player: '', ovr: '', position: '' }));
  }

  function syncWizardRosterChecks(w) {
    const yr = Number(w.year);
    const returning = getReturningActivePlayers(yr);
    if (w.rosterCheckYear !== yr || !w.rosterCheckMap || typeof w.rosterCheckMap !== 'object') {
      const nextMap = {};
      returning.forEach(p => { nextMap[p.name.toLowerCase()] = true; });
      w.rosterCheckMap = nextMap;
      w.rosterCheckYear = yr;
    } else {
      returning.forEach(p => {
        const k = p.name.toLowerCase();
        if (!(k in w.rosterCheckMap)) w.rosterCheckMap[k] = true;
      });
    }
    return returning;
  }

  function ensureWizardDraft() {
    if (!state.wizardDraft) {
      state.wizardDraft = {
        year: getNextSeasonYear(),
        teamWins: '',
        teamLosses: '',
        teamPostseason: '',
        rosterCheckYear: null,
        rosterCheckMap: {},
        topPlayers: createEmptyTop10(),
        wsWinner: '',
        wsOpponent: '',
        drafts: [{ player: '', position: 'SP' }],
        awards: [{ awardType: 'mvp', subPosition: '', player: '', position: '3B' }],
        singleBatches: [{ role: 'batter', player: '', position: 'DH', qualified: true, stats: {} }],
        careerBatches: [{ role: 'batter', player: '', position: '3B', span: '', stats: {} }]
      };
    } else {
      if (!Array.isArray(state.wizardDraft.topPlayers) || state.wizardDraft.topPlayers.length < 10) {
        const existing = Array.isArray(state.wizardDraft.topPlayers) ? state.wizardDraft.topPlayers : [];
        state.wizardDraft.topPlayers = [
          ...existing,
          ...Array.from({ length: Math.max(0, 10 - existing.length) }, () => ({ player: '', ovr: '', position: '' }))
        ];
      }
      if (!Array.isArray(state.wizardDraft.singleBatches)) {
        state.wizardDraft.singleBatches = [{ role: 'batter', player: '', position: 'DH', qualified: true, stats: {} }];
      }
      if (!Array.isArray(state.wizardDraft.careerBatches)) {
        state.wizardDraft.careerBatches = [{ role: 'batter', player: '', position: '3B', span: '', stats: {} }];
      }
    }
    return state.wizardDraft;
  }

  function renderImportPage() {
    if (!isEdit() && state.importSubTab !== 'backup') {
      state.importSubTab = 'backup';
    }
    const sub = state.importSubTab;
    const undoCount = historyStack.undo.length;
    const redoCount = historyStack.redo.length;
    const lastUndoLabel = undoCount ? historyStack.undo[undoCount - 1].label : '';
    const lastRedoLabel = redoCount ? historyStack.redo[redoCount - 1].label : '';

    return `
      <div class="section-header-bar">
        <div>
          <div class="page-kicker">${esc(I.t('import_kicker'))}</div>
          <h1 class="page-title">${esc(I.t('import_title'))}</h1>
          <p class="page-subtitle">${esc(I.t('import_sub'))}</p>
        </div>
        ${isEdit() ? `
          <div class="undo-redo-group">
            <button class="btn-secondary" id="importUndoBtn" ${undoCount === 0 ? 'disabled' : ''} title="${esc(lastUndoLabel)}">
              ${ICON.undo} ${esc(I.t('undo_btn'))}${undoCount ? ` (${undoCount})` : ''}
            </button>
            <button class="btn-secondary" id="importRedoBtn" ${redoCount === 0 ? 'disabled' : ''} title="${esc(lastRedoLabel)}">
              ${ICON.redo} ${esc(I.t('redo_btn'))}${redoCount ? ` (${redoCount})` : ''}
            </button>
          </div>
        ` : ''}
      </div>

      ${!isEdit() ? `
        <div class="note-banner">
          <span>${esc(I.t('edit_mode_locked_banner'))}</span>
          <button class="btn-mlb-navy" id="lockedOpenSettingsBtn">${esc(I.t('enable_edit_now'))}</button>
        </div>
      ` : `
        <div class="toolbar">
          <div class="segmented" style="flex-wrap:wrap;">
            <button class="seg-btn ${sub === 'wizard' ? 'active' : ''}" data-import-sub="wizard">${esc(I.t('tab_wizard'))}</button>
            <button class="seg-btn ${sub === 'playersMgr' ? 'active' : ''}" data-import-sub="playersMgr">${esc(I.t('tab_players_mgr'))}</button>
            <button class="seg-btn ${sub === 'text' ? 'active' : ''}" data-import-sub="text">${esc(I.t('tab_text'))}</button>
            <button class="seg-btn ${sub === 'backup' ? 'active' : ''}" data-import-sub="backup">${esc(I.t('tab_backup'))}</button>
          </div>
        </div>
      `}

      ${isEdit() && sub === 'wizard' ? renderSeasonWizard() : ''}
      ${isEdit() && sub === 'playersMgr' ? renderPlayersManager() : ''}
      ${isEdit() && sub === 'text' ? renderTextImporter() : ''}
      ${sub === 'backup' ? renderBackupPanel() : ''}
    `;
  }

  function renderPlayersManager() {
    const dir = buildPlayerDirectory().sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
    const q = state.playersMgrSearch.trim().toLowerCase();
    const list = dir.filter(p => !q || I.matchesPlayerQuery(p.name, q) || p.positionsList.some(pos => pos.toLowerCase().includes(q)));

    return `
      <div class="card">
        <div class="card-header" style="flex-wrap:wrap;">
          <div>
            <h3 class="card-title">${esc(I.t('tab_players_mgr'))} (${list.length})</h3>
            <div class="card-subtitle">${esc(I.t('players_mgr_desc'))}</div>
          </div>
          <input type="text" class="input-control" style="width:230px;" id="playersMgrSearchInput" value="${esc(state.playersMgrSearch)}" placeholder="${esc(I.t('filter_player_pos'))}" />
        </div>
        <div class="table-wrap">
          <table class="mlb-table">
            <thead>
              <tr>
                <th>${esc(I.t('col_player'))}</th>
                <th class="center">${esc(I.t('col_pos'))}</th>
                <th class="center">${esc(I.t('col_peak_ovr'))}</th>
                <th class="center">${esc(I.t('col_years'))}</th>
                <th class="center">${esc(I.t('col_major_awd'))} / ${esc(I.t('col_single_yr'))} / ${esc(I.t('col_career'))}</th>
                <th>${esc(I.t('col_actions'))}</th>
              </tr>
            </thead>
            <tbody>
              ${list.map(p => {
                const flags = getPlayerRoleFlags(p);
                const defaultRole = flags.isPitcher && !flags.isBatter ? 'pitcher' : 'batter';
                const defaultPos = p.positionsList[0] || (defaultRole === 'pitcher' ? 'SP' : 'DH');
                return `
                  <tr>
                    <td>
                      <button class="player-link" data-open-player="${esc(p.name)}">${esc(I.displayPlayer(p.name))}</button>
                    </td>
                    <td class="center"><span class="pos-chip">${esc(p.positionsList.join('/') || '—')}</span></td>
                    <td class="center">${p.peakOvr ? renderOvrBadge(p.peakOvr) : '<span style="color:var(--text-muted);">—</span>'}</td>
                    <td class="center tabular">
                      ${esc(p.yearSpan)}
                      ${p.activeCareer ? ` <span class="status-pill active" style="margin-left:4px;">${esc(I.t('status_active'))}</span>` : ''}
                    </td>
                    <td class="center tabular" style="color:var(--text-secondary);font-size:12px;">
                      <strong>${p.totalAwardCount}</strong> · <strong>${p.singleSeason.length}</strong> · <strong>${p.career.length}</strong>
                    </td>
                    <td>
                      <div style="display:flex;gap:5px;flex-wrap:wrap;">
                        <button class="btn-secondary" style="height:27px;padding:0 9px;font-size:11.5px;" data-mgr-tenure="${esc(p.name)}">${esc(I.t('edit_tenure_btn'))}</button>
                        <button class="btn-secondary" style="height:27px;padding:0 9px;font-size:11.5px;" data-mgr-rename="${esc(p.name)}">${esc(I.t('rename_player_btn'))}</button>
                        <button class="btn-secondary" style="height:27px;padding:0 8px;font-size:11.5px;" data-mgr-add-award="${esc(p.name)}|${esc(defaultPos)}">${esc(I.t('quick_add_awd'))}</button>
                        <button class="btn-secondary" style="height:27px;padding:0 8px;font-size:11.5px;" data-mgr-add-single="${esc(p.name)}|${defaultRole}|${esc(defaultPos)}">${esc(I.t('quick_add_ss'))}</button>
                        <button class="btn-secondary" style="height:27px;padding:0 8px;font-size:11.5px;" data-mgr-add-career="${esc(p.name)}|${defaultRole}|${esc(defaultPos)}">${esc(I.t('quick_add_car'))}</button>
                        <button class="btn-mlb-navy" style="height:27px;padding:0 9px;font-size:11.5px;" data-open-player="${esc(p.name)}">${esc(I.t('manage_records_btn'))}</button>
                      </div>
                    </td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  function renderSeasonWizard() {
    const w = ensureWizardDraft();
    const prevYear = Number(w.year) - 1;
    const returningPlayers = syncWizardRosterChecks(w);
    const activeCount = returningPlayers.filter(p => w.rosterCheckMap[p.name.toLowerCase()] !== false).length;

    return `
      <div class="note-banner">${esc(I.t('wiz_banner'))}</div>

      <div class="wizard-section">
        <div class="wizard-section-head">
          <h4>${esc(I.t('wiz_sec_1'))}</h4>
          <div style="display:flex;align-items:center;gap:8px;">
            <label style="font-size:12px;font-weight:700;color:var(--text-secondary);">${esc(I.t('field_year'))}</label>
            <input type="number" class="input-control" style="width:96px;font-weight:700;" id="wizYear" value="${w.year}" min="2000" max="2150" />
          </div>
        </div>
        <div class="wizard-rows">
          <div class="form-grid" style="grid-template-columns:repeat(3, minmax(0, 1fr));">
            <div class="form-field">
              <label>${esc(I.t('wiz_wins'))}</label>
              <input type="number" class="input-control" id="wizTeamWins" value="${esc(w.teamWins)}" min="0" max="162" placeholder="100" />
            </div>
            <div class="form-field">
              <label>${esc(I.t('wiz_losses'))}</label>
              <input type="number" class="input-control" id="wizTeamLosses" value="${esc(w.teamLosses)}" min="0" max="162" placeholder="62" />
            </div>
            <div class="form-field">
              <label>${esc(I.t('wiz_postseason'))}</label>
              <input type="text" class="input-control" id="wizTeamPostseason" value="${esc(w.teamPostseason)}" placeholder="Won WS / Lost NLDS" />
            </div>
          </div>
          <div class="form-grid">
            <div class="form-field">
              <label>${esc(I.t('wiz_ws_winner'))}</label>
              <select class="select-control" id="wizWsWinner">
                ${renderTeamSelectOptions(w.wsWinner, { includeFranchise: true })}
              </select>
            </div>
            <div class="form-field">
              <label>${esc(I.t('wiz_ws_opp'))}</label>
              <select class="select-control" id="wizWsOpponent">
                ${renderTeamSelectOptions(w.wsOpponent, {
                  includeFranchise: !w.wsWinner || !isFranchiseTeam(w.wsWinner),
                  excludeTeam: w.wsWinner
                })}
              </select>
            </div>
          </div>
        </div>
      </div>

      <div class="wizard-section">
        <div class="wizard-section-head">
          <div>
            <h4>${esc(I.t('wiz_sec_roster', { prevYear, year: w.year }))}</h4>
            <div style="font-size:11.5px;color:var(--text-muted);margin-top:2px;">${esc(I.t('wiz_roster_hint', { prevYear, year: w.year }))}</div>
          </div>
          ${returningPlayers.length ? `
            <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
              <span class="status-pill active" id="wizRosterCountPill">${esc(I.t('wiz_roster_active_cnt', { active: activeCount, total: returningPlayers.length }))}</span>
              <button type="button" class="btn-secondary" style="height:28px;font-size:12px;" id="wizRosterCheckAll">${esc(I.t('wiz_roster_check_all'))}</button>
              <button type="button" class="btn-secondary" style="height:28px;font-size:12px;" id="wizRosterUncheckAll">${esc(I.t('wiz_roster_uncheck_all'))}</button>
            </div>
          ` : ''}
        </div>
        <div class="wizard-rows">
          ${returningPlayers.length
            ? `<div class="roster-checkin-grid">
                ${returningPlayers.map(p => {
                  const key = p.name.toLowerCase();
                  const checked = w.rosterCheckMap[key] !== false;
                  const posLabel = p.positionsList.slice(0, 2).join('/') || '—';
                  return `
                    <label class="roster-check-card ${checked ? 'is-active' : 'is-departed'}">
                      <input type="checkbox" ${checked ? 'checked' : ''} data-wiz-roster-chk="${esc(key)}" />
                      <div class="roster-check-info">
                        <div class="roster-check-name">${esc(I.displayPlayer(p.name))}</div>
                        <div class="roster-check-meta">
                          <span>${esc(posLabel)}</span>
                          ${p.startYear ? `<span>· ${p.startYear}–</span>` : ''}
                          ${!checked ? `<span class="status-pill retired" style="font-size:10px;padding:1px 6px;">${esc(I.t('wiz_roster_left_badge', { year: prevYear }))}</span>` : ''}
                        </div>
                      </div>
                    </label>
                  `;
                }).join('')}
              </div>`
            : `<div class="empty-slot">${esc(I.t('wiz_roster_empty', { prevYear }))}</div>`}
        </div>
      </div>

      <div class="wizard-section">
        <div class="wizard-section-head">
          <div>
            <h4>${esc(I.t('wiz_sec_1b_new', { year: w.year }))}</h4>
            <div style="font-size:11.5px;color:var(--text-muted);margin-top:2px;">${esc(I.t('top10_hint'))}</div>
          </div>
          <button class="btn-secondary" style="height:28px;font-size:12px;" id="wizClearTop10Btn">${esc(I.t('clear_top10_btn'))}</button>
        </div>
        <div class="wizard-rows">
          ${w.topPlayers.slice(0, 10).map((row, idx) => `
            <div class="wizard-row top10-row-grid">
              <span class="rank-badge ${idx === 0 ? 'first' : ''}">${idx + 1}</span>
              <input type="text" class="input-control" list="allPlayersDatalist" placeholder="#${idx + 1} ${esc(I.t('field_player_name'))}" value="${esc(row.player)}" data-wiz-top10="${idx}:player" />
              <input type="number" class="input-control" placeholder="OVR" min="40" max="99" value="${esc(row.ovr)}" data-wiz-top10="${idx}:ovr" />
              <select class="select-control" data-wiz-top10="${idx}:position">
                <option value="">${esc(I.t('pos_placeholder'))}</option>
                ${S.ALL_POSITIONS.map(pos => `<option value="${pos}" ${String(row.position).toUpperCase() === pos ? 'selected' : ''}>${pos}</option>`).join('')}
              </select>
            </div>
          `).join('')}
        </div>
      </div>

      <div class="wizard-section">
        <div class="wizard-section-head">
          <h4>${esc(I.t('wiz_sec_2_new', { year: w.year }))}</h4>
          <button class="btn-secondary" style="height:28px;font-size:12px;" id="wizAddDraftRow">${ICON.plus} ${esc(I.t('wiz_add_pick'))}</button>
        </div>
        <div class="wizard-rows">
          ${w.drafts.map((row, idx) => `
            <div class="wizard-row draft-row-grid">
              <input type="text" class="input-control" autocomplete="off" placeholder="${esc(I.t('field_player_name'))}" value="${esc(row.player)}" data-wiz-draft="${idx}:player" />
              <select class="select-control" data-wiz-draft="${idx}:position">
                ${S.ALL_POSITIONS.map(pos => `<option value="${pos}" ${row.position === pos ? 'selected' : ''}>${pos}</option>`).join('')}
              </select>
              <button class="btn-icon delete" data-wiz-rm-draft="${idx}">${ICON.trash}</button>
            </div>
          `).join('')}
        </div>
      </div>

      <div class="wizard-section">
        <div class="wizard-section-head">
          <h4>${esc(I.t('wiz_sec_3_new', { year: w.year }))}</h4>
          <button class="btn-secondary" style="height:28px;font-size:12px;" id="wizAddAwardRow">${ICON.plus} ${esc(I.t('wiz_add_award'))}</button>
        </div>
        <div class="wizard-rows">
          ${w.awards.map((row, idx) => {
            const needSub = row.awardType === 'gold_glove' || row.awardType === 'silver_slugger';
            const subOpts = row.awardType === 'gold_glove' ? S.GOLD_GLOVE_POSITIONS : S.SILVER_SLUGGER_POSITIONS;
            const awRole = getAwardRoleConstraint(row.awardType, row.subPosition);
            const awListId = awRole === 'pitcher' ? 'pitcherPlayersDatalist' : (awRole === 'batter' ? 'batterPlayersDatalist' : 'allPlayersDatalist');
            return `
              <div class="wizard-row award-row-grid">
                <select class="select-control" data-wiz-award="${idx}:awardType">
                  ${S.ALL_AWARDS.map(a => `<option value="${a.id}" ${row.awardType === a.id ? 'selected' : ''}>${esc(I.displayAward(a.id, a.label))}</option>`).join('')}
                </select>
                ${needSub
                  ? `<select class="select-control" data-wiz-award="${idx}:subPosition">
                      ${subOpts.map(pos => `<option value="${pos}" ${row.subPosition === pos ? 'selected' : ''}>${pos}</option>`).join('')}
                    </select>`
                  : `<span style="font-size:12px;color:var(--text-muted);padding-left:6px;">${esc(I.t('wiz_single_cat'))}</span>`}
                <input type="text" class="input-control" list="${awListId}" placeholder="${esc(I.t('field_player_name'))}" value="${esc(row.player)}" data-wiz-award="${idx}:player" />
                <select class="select-control" data-wiz-award="${idx}:position">
                  ${renderPositionSelectOptions(awRole, row.position)}
                </select>
                <button class="btn-icon delete" data-wiz-rm-award="${idx}">${ICON.trash}</button>
              </div>
            `;
          }).join('')}
        </div>
      </div>

      <div class="wizard-section">
        <div class="wizard-section-head">
          <div>
            <h4>${esc(I.t('wiz_sec_4_new', { year: w.year }))}</h4>
            <div style="font-size:11.5px;color:var(--text-muted);margin-top:2px;">${esc(I.t('wiz_batch_single_hint'))}</div>
          </div>
          <button class="btn-secondary" style="height:28px;font-size:12px;" id="wizAddSingleBatchBtn">${ICON.plus} ${esc(I.t('wiz_add_player_card'))}</button>
        </div>
        <div class="wizard-rows">
          ${w.singleBatches.map((card, idx) => {
            const cats = S.SINGLE_SEASON_CATEGORIES[card.role];
            const listId = card.role === 'pitcher' ? 'pitcherPlayersDatalist' : 'batterPlayersDatalist';
            return `
              <div class="batch-player-card">
                <div class="batch-card-head">
                  <select class="select-control" data-wiz-sbatch="${idx}:role">
                    <option value="batter" ${card.role === 'batter' ? 'selected' : ''}>${esc(I.t('batters'))}</option>
                    <option value="pitcher" ${card.role === 'pitcher' ? 'selected' : ''}>${esc(I.t('pitchers'))}</option>
                  </select>
                  <input type="text" class="input-control" list="${listId}" placeholder="${esc(I.t('field_player_name'))}" value="${esc(card.player)}" data-wiz-sbatch="${idx}:player" />
                  <select class="select-control" data-wiz-sbatch="${idx}:position">
                    ${renderPositionSelectOptions(card.role, card.position)}
                  </select>
                  <label class="toggle-label" style="font-size:12px;">
                    <input type="checkbox" ${card.qualified === false ? 'checked' : ''} data-wiz-sbatch-unq="${idx}" /> ${esc(I.t('wiz_unq_short'))}
                  </label>
                  <button class="btn-icon delete" data-wiz-rm-sbatch="${idx}">${ICON.trash}</button>
                </div>
                <div class="batch-stats-grid">
                  ${cats.map(c => `
                    <div class="batch-stat-cell">
                      <label>${esc(c.label)}</label>
                      <input type="number" step="any" class="input-control" placeholder="${esc(c.stat)}" value="${esc(card.stats?.[c.id] ?? '')}" data-wiz-sbatch-stat="${idx}:${c.id}" />
                    </div>
                  `).join('')}
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>

      <div class="wizard-section">
        <div class="wizard-section-head">
          <div>
            <h4>${esc(I.t('wiz_sec_5_new'))}</h4>
            <div style="font-size:11.5px;color:var(--text-muted);margin-top:2px;">${esc(I.t('wiz_batch_career_hint'))}</div>
          </div>
          <button class="btn-secondary" style="height:28px;font-size:12px;" id="wizAddCareerBatchBtn">${ICON.plus} ${esc(I.t('wiz_add_player_card'))}</button>
        </div>
        <div class="wizard-rows">
          ${w.careerBatches.map((card, idx) => {
            const cats = S.CAREER_CATEGORIES[card.role];
            const listId = card.role === 'pitcher' ? 'pitcherPlayersDatalist' : 'batterPlayersDatalist';
            const defs = card.player ? getPlayerDefaults(card.player, card.role) : null;
            return `
              <div class="batch-player-card">
                <div class="batch-card-head career-head">
                  <select class="select-control" data-wiz-cbatch="${idx}:role">
                    <option value="batter" ${card.role === 'batter' ? 'selected' : ''}>${esc(I.t('batters'))}</option>
                    <option value="pitcher" ${card.role === 'pitcher' ? 'selected' : ''}>${esc(I.t('pitchers'))}</option>
                  </select>
                  <input type="text" class="input-control" list="${listId}" placeholder="${esc(I.t('field_player_name'))}" value="${esc(card.player)}" data-wiz-cbatch="${idx}:player" />
                  <select class="select-control" data-wiz-cbatch="${idx}:position">
                    ${renderPositionSelectOptions(card.role, card.position)}
                  </select>
                  <input type="text" class="input-control" placeholder="${esc(I.t('wiz_span_label'))}" value="${esc(card.span)}" data-wiz-cbatch="${idx}:span" />
                  <button class="btn-icon delete" data-wiz-rm-cbatch="${idx}">${ICON.trash}</button>
                </div>
                <div class="batch-stats-grid">
                  ${cats.map(c => {
                    const prevVal = defs?.careerMap?.[`${card.role}:${c.id}`];
                    const ph = prevVal !== undefined ? `Now: ${S.formatStatValue(prevVal, c.format)}` : c.stat;
                    return `
                      <div class="batch-stat-cell">
                        <label>${esc(c.label)}</label>
                        <input type="number" step="any" class="input-control" placeholder="${esc(ph)}" value="${esc(card.stats?.[c.id] ?? '')}" data-wiz-cbatch-stat="${idx}:${c.id}" />
                      </div>
                    `;
                  }).join('')}
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>

      <div style="display:flex;justify-content:flex-end;gap:10px;margin-top:16px;">
        <button class="btn-secondary" id="wizResetBtn">${esc(I.t('wiz_reset'))}</button>
        <button class="btn-mlb-red" style="height:38px;padding:0 20px;" id="wizCommitBtn">${esc(I.t('wiz_commit', { year: w.year }))}</button>
      </div>
    `;
  }

  function renderTextImporter() {
    const pv = state.parsedPreview;
    return `
      <div class="card">
        <div class="card-header">
          <h3 class="card-title">${esc(I.t('text_importer_title'))}</h3>
          <button class="btn-secondary" style="height:30px;font-size:12px;" id="openFileImportBtn">${ICON.upload} ${esc(I.t('open_file_btn'))}</button>
        </div>
        <div class="card-body">
          <div class="note-banner">${esc(I.t('text_importer_note'))}</div>

          <textarea id="rawImportTextarea" class="textarea-control" rows="12" style="width:100%;font-family:Consolas, monospace;font-size:12.5px;" placeholder="${esc(I.t('text_placeholder'))}">${esc(pv?.rawText || '')}</textarea>

          <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-top:12px;flex-wrap:wrap;">
            <button class="btn-secondary" id="loadSampleTextBtn">${esc(I.t('load_current_text'))}</button>
            <button class="btn-mlb-navy" id="analyzeImportTextBtn">${esc(I.t('analyze_text'))}</button>
          </div>

          ${pv ? `
            <div style="margin-top:18px;padding-top:16px;border-top:1px solid var(--border);">
              <h4 class="drawer-section-title">${esc(I.t('preview_title'))}</h4>
              <div class="preview-summary-grid">
                <div class="preview-stat"><strong>${(pv.teamSeasons || []).length}</strong><span>Team Seasons</span></div>
                <div class="preview-stat"><strong>${pv.awards.length}</strong><span>Awards</span></div>
                <div class="preview-stat"><strong>${pv.singleSeason.length}</strong><span>Single Season</span></div>
                <div class="preview-stat"><strong>${pv.career.length}</strong><span>Career</span></div>
                <div class="preview-stat"><strong>${pv.worldSeries.length}</strong><span>World Series</span></div>
                <div class="preview-stat"><strong>${pv.firstRoundPicks.length}</strong><span>1st Rd Picks</span></div>
              </div>

              ${pv.unmatchedLines.length ? `
                <div class="note-banner warn" style="display:block;">
                  <strong>${esc(I.t('unmatched_lines', { count: pv.unmatchedLines.length }))}</strong>
                  <div style="margin-top:6px;font-family:Consolas,monospace;font-size:12px;">
                    ${pv.unmatchedLines.slice(0, 8).map(u => `Line ${u.lineNumber}: ${esc(u.text)}`).join('<br>')}
                  </div>
                </div>
              ` : ''}

              <div style="display:flex;justify-content:flex-end;gap:10px;margin-top:12px;">
                <button class="btn-mlb-navy" id="applyImportMergeBtn">${esc(I.t('apply_merge'))}</button>
                <button class="btn-danger-ghost" id="applyImportReplaceBtn">${esc(I.t('apply_replace'))}</button>
              </div>
            </div>
          ` : ''}
        </div>
      </div>
    `;
  }

  function renderBackupPanel() {
    const undoEntries = [...historyStack.undo].reverse();
    return `
      <div class="grid-2" style="margin-bottom:18px;">
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">${esc(I.t('export_card_title'))}</h3>
          </div>
          <div class="card-body" style="display:flex;flex-direction:column;gap:14px;">
            <p style="margin:0;color:var(--text-secondary);font-size:13px;">${esc(I.t('export_card_desc'))}</p>
            <div style="display:flex;gap:10px;flex-wrap:wrap;">
              <button class="btn-mlb-navy" id="exportJsonBtn">${ICON.download} ${esc(I.t('export_json_btn'))}</button>
              <button class="btn-secondary" id="exportTextBtn">${ICON.download} ${esc(I.t('export_text_btn'))}</button>
            </div>
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <h3 class="card-title">${esc(I.t('storage_card_title'))}</h3>
          </div>
          <div class="card-body" style="display:flex;flex-direction:column;gap:14px;">
            <p style="margin:0;color:var(--text-secondary);font-size:13px;">${esc(I.t('storage_card_desc'))}</p>
            <div style="display:flex;gap:10px;flex-wrap:wrap;">
              <button class="btn-secondary" id="manualBackupBtn">${ICON.shield} ${esc(I.t('manual_backup_btn'))}</button>
              ${B.isDesktopHost ? `<button class="btn-secondary" id="openDataFolderBtn">${ICON.folder} ${esc(I.t('open_folder_btn'))}</button>` : ''}
              ${isEdit() ? `<button class="btn-danger-ghost" id="resetSeedBtn">${esc(I.t('reset_seed_btn'))}</button>` : ''}
            </div>
          </div>
        </div>
      </div>

      ${isEdit() ? `
        <div class="card">
          <div class="card-header">
            <div>
              <h3 class="card-title">${esc(I.t('history_card_title'))}</h3>
              <div class="card-subtitle">${esc(I.t('history_card_desc'))}</div>
            </div>
            <div class="undo-redo-group">
              <button class="btn-secondary" style="height:30px;font-size:12px;" data-do-undo ${historyStack.undo.length === 0 ? 'disabled' : ''}>${ICON.undo} ${esc(I.t('undo_btn'))}</button>
              <button class="btn-secondary" style="height:30px;font-size:12px;" data-do-redo ${historyStack.redo.length === 0 ? 'disabled' : ''}>${ICON.redo} ${esc(I.t('redo_btn'))}</button>
            </div>
          </div>
          <div class="card-body">
            ${undoEntries.length
              ? `<div class="history-list">
                  ${undoEntries.map(h => `
                    <div class="history-item">
                      <div>
                        <div class="history-item-label">${esc(h.label)}</div>
                        <div class="history-item-time">${esc(h.timestamp)}</div>
                      </div>
                      <button class="btn-secondary" style="height:28px;font-size:12px;" data-revert-history="${h.id}">${ICON.undo} ${esc(I.t('restore_btn'))}</button>
                    </div>
                  `).join('')}
                </div>`
              : `<div class="empty-slot">${esc(I.t('history_empty'))}</div>`}
          </div>
        </div>
      ` : ''}
    `;
  }

  // ==================== PLAYER DRAWER ====================
  function openPlayerDrawer(playerName) {
    const dir = buildPlayerDirectory();
    const p = dir.find(x => x.name.toLowerCase() === String(playerName).toLowerCase());
    if (!p) return;

    state.activePlayerDrawer = p.name;
    const displayName = I.displayPlayer(p.name);
    const initials = p.name.split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase();

    const groupedAwards = new Map();
    p.awards.forEach(a => {
      const meta = S.getAwardMeta(a.awardType);
      const label = I.displayAward(a.awardType, meta.label) + (a.subPosition ? ` (${a.subPosition})` : '');
      if (!groupedAwards.has(label)) groupedAwards.set(label, { type: a.awardType, years: [] });
      groupedAwards.get(label).years.push(a.year);
    });

    const drawerHtml = `
      <div class="drawer-hero">
        <div class="drawer-nav-row">
          <button type="button" class="drawer-back-btn" id="drawerBackBtn">
            <svg class="ico" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
            <span>${esc(I.getLang() === 'ko' ? '뒤로' : 'Back')}</span>
          </button>
        </div>
        <div class="drawer-hero-top">
          <div style="display:flex;align-items:center;gap:14px;">
            <div class="player-monogram">${esc(initials)}</div>
            <div>
              <h2 class="drawer-player-name">${esc(displayName)}</h2>
              <div style="font-size:12.5px;color:#B8CCE6;margin-top:3px;">
                ${esc(p.positionsList.join(' / ') || '—')} · ${esc(I.t('seasons_label'))}: <strong>${esc(p.yearSpan)}</strong>
              </div>
            </div>
          </div>
        </div>
        <div class="drawer-badges">
          ${p.peakOvr ? `<span style="display:inline-flex;align-items:center;gap:6px;">${renderOvrBadge(p.peakOvr)}<span style="font-size:11px;color:#DCE8F7;font-weight:700;text-transform:uppercase;">${esc(I.t('peak_ovr'))}</span></span>` : ''}
          ${p.hofEntry ? `<span class="ws-ring-pill">${ICON.trophy} HOF '${String(p.hofEntry.inductedYear).slice(-2)}</span>` : ''}
          ${p.draftPick ? `<span class="ws-ring-pill">${esc(I.t('first_rd_pick_badge', { year: p.draftPick.year, pos: p.draftPick.position }))}</span>` : ''}
          ${p.activeCareer ? `<span class="status-pill active">${esc(I.t('active_career_badge'))}</span>` : (p.departedYear ? `<span class="status-pill retired">${esc(I.t('departed_badge', { year: p.departedYear }))}</span>` : '')}
          ${isEdit() ? `<button class="header-icon-btn" style="height:28px;font-size:11.5px;" id="editTenureBtn">${ICON.edit} ${esc(I.t('edit_tenure_btn'))}</button>` : ''}
          ${isEdit() ? `<button class="header-icon-btn" style="height:28px;font-size:11.5px;" id="renamePlayerBtn">${ICON.edit} ${esc(I.t('rename_player_btn'))}</button>` : ''}
        </div>
      </div>

      <div class="drawer-body">
        ${p.ovrHistory && p.ovrHistory.length ? `
          <div>
            <h4 class="drawer-section-title">${esc(I.t('ovr_progression_title', { count: p.ovrHistory.length }))}</h4>
            <div class="ovr-history-strip">
              ${p.ovrHistory.map(h => `
                <div class="ovr-year-chip">
                  <div class="oy-yr">${h.year} (#${h.rank})</div>
                  <div class="oy-val">${renderOvrBadge(h.ovr)}</div>
                  <div style="font-size:10.5px;color:var(--text-muted);margin-top:3px;">${esc(h.position)}</div>
                </div>
              `).join('')}
            </div>
          </div>
        ` : ''}

        <div>
          <h4 class="drawer-section-title">${esc(I.t('trophy_case_title', { count: p.awards.length }))}</h4>
          ${groupedAwards.size
            ? `<div class="trophy-shelf">
                ${Array.from(groupedAwards.entries()).map(([label, info]) => {
                  const cls = info.type === 'silver_slugger' ? 'silver' : (info.type === 'all_star' ? 'red' : '');
                  const yrs = info.years.sort((a, b) => a - b).join(', ');
                  return `<div class="trophy-badge ${cls}">${info.years.length > 1 ? `${info.years.length}x ` : ''}${esc(label)} <span style="font-weight:500;">(${yrs})</span></div>`;
                }).join('')}
              </div>`
            : `<div class="empty-slot">${esc(I.t('no_awards'))}</div>`}
        </div>

        <div>
          <h4 class="drawer-section-title">${esc(I.t('career_milestones_title', { count: p.career.length }))}</h4>
          ${p.career.length
            ? `<div class="table-wrap"><table class="mlb-table">
                <thead><tr><th>${esc(I.t('col_category'))}</th><th class="num">${esc(I.t('col_value'))}</th><th class="center">${esc(I.t('col_years'))}</th><th class="center">${esc(I.t('col_pos'))}</th>${isEdit() ? `<th class="center">${esc(I.t('col_actions'))}</th>` : ''}</tr></thead>
                <tbody>
                  ${p.career.map(c => {
                    const meta = S.getCategoryMeta('career', c.role, c.category);
                    const span = c.active || !c.endYear ? `${c.startYear}–` : `${c.startYear}–${c.endYear}`;
                    return `
                      <tr>
                        <td><strong>${esc(meta.label)}</strong></td>
                        <td class="num"><span class="stat-highlight">${esc(S.formatStatValue(c.value, meta.format))}</span></td>
                        <td class="center tabular">${esc(span)}</td>
                        <td class="center"><span class="pos-chip">${esc(c.position)}</span></td>
                        ${isEdit() ? `<td class="center"><button class="btn-icon" data-drawer-edit-career="${c.id}">${ICON.edit}</button><button class="btn-icon delete" data-drawer-del-career="${c.id}">${ICON.trash}</button></td>` : ''}
                      </tr>
                    `;
                  }).join('')}
                </tbody>
              </table></div>`
            : `<div class="empty-slot">${esc(I.t('no_career_milestones'))}</div>`}
        </div>

        <div>
          <h4 class="drawer-section-title">${esc(I.t('single_milestones_title', { count: p.singleSeason.length }))}</h4>
          ${p.singleSeason.length
            ? `<div class="table-wrap"><table class="mlb-table">
                <thead><tr><th class="center">${esc(I.t('col_year'))}</th><th>${esc(I.t('col_category'))}</th><th class="num">${esc(I.t('col_value'))}</th><th class="center">${esc(I.t('col_pos'))}</th>${isEdit() ? `<th class="center">${esc(I.t('col_actions'))}</th>` : ''}</tr></thead>
                <tbody>
                  ${[...p.singleSeason].sort((a, b) => b.year - a.year || a.category.localeCompare(b.category)).map(r => {
                    const meta = S.getCategoryMeta('single', r.role, r.category);
                    return `
                      <tr>
                        <td class="center tabular"><strong>${r.year}</strong></td>
                        <td>${esc(meta.label)} ${r.qualified === false ? `<span class="unq-badge">${esc(I.t('badge_unq'))}</span>` : ''}</td>
                        <td class="num"><span class="stat-highlight">${esc(S.formatStatValue(r.value, meta.format))}</span></td>
                        <td class="center"><span class="pos-chip">${esc(r.position)}</span></td>
                        ${isEdit() ? `<td class="center"><button class="btn-icon" data-drawer-edit-single="${r.id}">${ICON.edit}</button><button class="btn-icon delete" data-drawer-del-single="${r.id}">${ICON.trash}</button></td>` : ''}
                      </tr>
                    `;
                  }).join('')}
                </tbody>
              </table></div>`
            : `<div class="empty-slot">${esc(I.t('no_single_milestones'))}</div>`}
        </div>
      </div>
    `;

    const dc = document.getElementById('playerDrawerContent');
    dc.innerHTML = drawerHtml;
    const drawerEl = document.getElementById('playerDrawer');
    drawerEl.classList.toggle('is-hof', Boolean(p.hofEntry));
    document.getElementById('playerDrawerBackdrop').classList.remove('hidden');
    drawerEl.classList.remove('hidden');
    document.body.classList.add('drawer-open');

    document.getElementById('drawerBackBtn')?.addEventListener('click', closePlayerDrawer);
    document.getElementById('editTenureBtn')?.addEventListener('click', () => openTenureModal(p));
    document.getElementById('renamePlayerBtn')?.addEventListener('click', () => openRenamePlayerModal(p.name));

    dc.querySelectorAll('[data-drawer-edit-career]').forEach(el => {
      el.addEventListener('click', () => {
        const item = db.career.find(c => c.id === el.dataset.drawerEditCareer);
        if (item) openCareerModal(item);
      });
    });
    dc.querySelectorAll('[data-drawer-del-career]').forEach(el => {
      el.addEventListener('click', async () => {
        if (!isEdit() || !confirm(I.t('confirm_delete_career'))) return;
        await pushUndoSnapshot('Delete Career Milestone');
        db.career = db.career.filter(c => c.id !== el.dataset.drawerDelCareer);
        await persist();
        render();
        openPlayerDrawer(p.name);
        showToast(I.t('toast_deleted'));
      });
    });
    dc.querySelectorAll('[data-drawer-edit-single]').forEach(el => {
      el.addEventListener('click', () => {
        const item = db.singleSeason.find(r => r.id === el.dataset.drawerEditSingle);
        if (item) openSingleModal(item);
      });
    });
    dc.querySelectorAll('[data-drawer-del-single]').forEach(el => {
      el.addEventListener('click', async () => {
        if (!isEdit() || !confirm(I.t('confirm_delete_single'))) return;
        await pushUndoSnapshot('Delete Single-Season Record');
        db.singleSeason = db.singleSeason.filter(r => r.id !== el.dataset.drawerDelSingle);
        await persist();
        render();
        openPlayerDrawer(p.name);
        showToast(I.t('toast_deleted'));
      });
    });
  }

  function closePlayerDrawer() {
    state.activePlayerDrawer = null;
    document.getElementById('playerDrawerBackdrop').classList.add('hidden');
    const drawerEl = document.getElementById('playerDrawer');
    drawerEl.classList.add('hidden');
    drawerEl.classList.remove('is-hof');
    if (document.getElementById('modalOverlay').classList.contains('hidden')) {
      document.body.classList.remove('drawer-open');
    }
  }

  // ==================== MODALS ====================
  function openModal(title, bodyHtml, onMount) {
    document.getElementById('modalTitle').textContent = title;
    document.getElementById('modalBody').innerHTML = bodyHtml;
    document.getElementById('modalOverlay').classList.remove('hidden');
    document.body.classList.add('drawer-open');
    if (onMount) onMount(document.getElementById('modalBody'));
  }

  function closeModal() {
    document.getElementById('modalOverlay').classList.add('hidden');
    document.getElementById('modalBody').innerHTML = '';
    if (document.getElementById('playerDrawer').classList.contains('hidden')) {
      document.body.classList.remove('drawer-open');
    }
  }

  function openSettingsModal() {
    const f = db.franchise;
    const q = f.qualificationRules || { batterPA: 508, relieverIP: 50, starterIP: 162 };
    const lang = I.getLang();

    const html = `
      <div class="settings-block">
        <div class="settings-block-head">
          <div>
            <div class="settings-block-title">${esc(I.t('settings_mode_section'))}</div>
            <div class="settings-block-desc">${esc(I.t('settings_mode_desc'))}</div>
          </div>
          <div class="segmented">
            <button type="button" class="seg-btn ${!isEdit() ? 'active' : ''}" data-set-mode="view">${esc(I.t('mode_view'))}</button>
            <button type="button" class="seg-btn ${isEdit() ? 'active' : ''}" data-set-mode="edit">${esc(I.t('mode_edit'))}</button>
          </div>
        </div>
      </div>

      <div class="settings-block">
        <div class="settings-block-head">
          <div>
            <div class="settings-block-title">${esc(I.t('settings_lang_section'))}</div>
            <div class="settings-block-desc">${esc(I.t('settings_lang_desc'))}</div>
          </div>
          <div class="segmented">
            <button type="button" class="seg-btn ${lang === 'en' ? 'active' : ''}" data-set-lang="en">English</button>
            <button type="button" class="seg-btn ${lang === 'ko' ? 'active' : ''}" data-set-lang="ko">한국어</button>
          </div>
        </div>
      </div>

      <div class="settings-block">
        <div class="settings-block-head" style="margin-bottom:10px;">
          <div>
            <div class="settings-block-title">${esc(I.t('cloud_section_title'))}</div>
            <div class="settings-block-desc">${esc(I.t('cloud_section_desc'))}</div>
          </div>
          <span class="status-pill ${cloudConfig.enabled && cloudConfig.gistId ? 'active' : 'retired'}">
            ${esc(cloudConfig.enabled && cloudConfig.gistId ? I.t('cloud_connected') : I.t('cloud_disconnected'))}
          </span>
        </div>

        ${cloudConfig.enabled && cloudConfig.gistId ? `
          <div style="font-size:12px;color:var(--text-secondary);margin-bottom:10px;word-break:break-all;">
            Gist ID: <code>${esc(cloudConfig.gistId)}</code>
            ${cloudConfig.lastSyncedAt ? `<br>${esc(I.t('cloud_last_synced', { time: new Date(cloudConfig.lastSyncedAt).toLocaleString() }))}` : ''}
          </div>
          <div style="margin-bottom:10px;">
            <label class="toggle-label">
              <input type="checkbox" id="cloudAutoSyncChk" ${cloudConfig.autoSync ? 'checked' : ''} />
              ${esc(I.t('cloud_auto_toggle'))}
            </label>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button type="button" class="btn-mlb-navy" id="cloudPullNowBtn">${esc(I.t('cloud_pull_now'))}</button>
            <button type="button" class="btn-secondary" id="cloudPushNowBtn">${esc(I.t('cloud_push_now'))}</button>
            <button type="button" class="btn-secondary" id="cloudCopyCodeBtn">${esc(I.t('cloud_copy_code'))}</button>
            <button type="button" class="btn-danger-ghost" id="cloudDisconnectBtn">${esc(I.t('cloud_disconnect'))}</button>
          </div>
        ` : `
          <div class="form-grid" style="margin-top:6px;">
            <div class="form-field full">
              <label>${esc(I.t('cloud_code_label'))}</label>
              <div class="settings-inline-row">
                <input type="text" class="input-control" id="cloudSyncCodeInput" placeholder="${esc(I.t('cloud_code_placeholder'))}" autocomplete="off" />
                <button type="button" class="btn-mlb-navy" id="cloudConnectCodeBtn">${esc(I.t('cloud_connect_pull'))}</button>
              </div>
            </div>
            <div class="form-field full" style="border-top:1px dashed var(--border);padding-top:10px;">
              <label>${esc(I.t('cloud_token_label'))}</label>
              <input type="password" class="input-control" id="cloudTokenInput" value="${esc(cloudConfig.token || '')}" placeholder="ghp_... / github_pat_..." autocomplete="off" />
            </div>
            <div class="form-field full">
              <label>${esc(I.t('cloud_gist_label'))}</label>
              <div class="settings-inline-row">
                <input type="text" class="input-control" id="cloudGistIdInput" value="${esc(cloudConfig.gistId || '')}" placeholder="Optional" autocomplete="off" />
                <button type="button" class="btn-secondary" id="cloudConnectTokenBtn">${esc(I.t('cloud_connect_push'))}</button>
              </div>
            </div>
          </div>
        `}
      </div>

      <form id="settingsForm">
        <div class="settings-block" style="background:#FFFFFF;">
          <div class="settings-block-title" style="margin-bottom:12px;">${esc(I.t('settings_franchise_section'))}</div>
          <div class="form-grid">
            <div class="form-field">
              <label>${esc(I.t('field_team_name'))}</label>
              <input type="text" class="input-control" name="teamName" required value="${esc(f.teamName)}" ${!isEdit() ? 'disabled' : ''} />
            </div>
            <div class="form-field">
              <label>${esc(I.t('field_abbr'))}</label>
              <input type="text" class="input-control" name="abbreviation" required maxlength="5" value="${esc(f.abbreviation || 'NCD')}" ${!isEdit() ? 'disabled' : ''} />
            </div>
            <div class="form-field full">
              <label>${esc(I.t('field_game'))}</label>
              <input type="text" class="input-control" name="gameVersion" value="${esc(f.gameVersion || 'MLB The Show 26')}" ${!isEdit() ? 'disabled' : ''} />
            </div>
            <div class="form-field">
              <label>${esc(I.t('field_batter_pa'))}</label>
              <input type="number" class="input-control" name="batterPA" value="${q.batterPA}" ${!isEdit() ? 'disabled' : ''} />
            </div>
            <div class="form-field">
              <label>${esc(I.t('field_rp_ip'))}</label>
              <input type="number" class="input-control" name="relieverIP" value="${q.relieverIP}" ${!isEdit() ? 'disabled' : ''} />
            </div>
            <div class="form-field">
              <label>${esc(I.t('field_sp_ip'))}</label>
              <input type="number" class="input-control" name="starterIP" value="${q.starterIP}" ${!isEdit() ? 'disabled' : ''} />
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn-secondary" id="mCancel">${esc(I.t('btn_close'))}</button>
          ${isEdit() ? `<button type="submit" class="btn-mlb-navy">${esc(I.t('btn_save'))}</button>` : ''}
        </div>
      </form>
    `;

    openModal(I.t('settings_title'), html, (root) => {
      root.querySelectorAll('[data-set-mode]').forEach(btn => {
        btn.addEventListener('click', () => {
          setEditMode(btn.dataset.setMode === 'edit', true);
          openSettingsModal();
        });
      });

      root.querySelectorAll('[data-set-lang]').forEach(btn => {
        btn.addEventListener('click', async () => {
          const nextLang = btn.dataset.setLang;
          I.setLang(nextLang);
          db.franchise.language = nextLang;
          await persist(null, { skipCloudPush: true, preserveTimestamp: true });
          render();
          if (state.activePlayerDrawer) openPlayerDrawer(state.activePlayerDrawer);
          openSettingsModal();
        });
      });

      // Cloud Sync handlers
      root.querySelector('#cloudAutoSyncChk')?.addEventListener('change', async (e) => {
        cloudConfig.autoSync = e.target.checked;
        await saveCloudCfg();
      });

      root.querySelector('#cloudPullNowBtn')?.addEventListener('click', async () => {
        await syncPullFromCloud({ force: true, silent: false });
        openSettingsModal();
      });

      root.querySelector('#cloudPushNowBtn')?.addEventListener('click', async () => {
        await syncPushToCloud({ silent: false });
        openSettingsModal();
      });

      root.querySelector('#cloudCopyCodeBtn')?.addEventListener('click', async () => {
        const code = C.encodeSyncCode(cloudConfig.token, cloudConfig.gistId);
        try {
          await navigator.clipboard.writeText(code);
          showToast(I.t('cloud_toast_copied'), 'success');
        } catch {
          prompt('Copy this Sync Code for iPhone:', code);
        }
      });

      root.querySelector('#cloudDisconnectBtn')?.addEventListener('click', async () => {
        cloudConfig = C.defaultConfig();
        cloudStatus = 'idle';
        await saveCloudCfg();
        showToast(I.t('cloud_toast_disconnected'));
        openSettingsModal();
      });

      root.querySelector('#cloudConnectCodeBtn')?.addEventListener('click', async () => {
        const raw = root.querySelector('#cloudSyncCodeInput')?.value || '';
        const decoded = C.decodeSyncCode(raw);
        if (!decoded) {
          showToast(I.t('cloud_toast_bad_code'), 'error');
          return;
        }
        cloudConfig = {
          enabled: true,
          token: decoded.token,
          gistId: decoded.gistId,
          autoSync: true,
          lastSyncedAt: null
        };
        await saveCloudCfg();
        const ok = await syncPullFromCloud({ force: true, silent: false });
        if (ok) {
          showToast(I.t('cloud_toast_connected'), 'success');
          openSettingsModal();
        }
      });

      root.querySelector('#cloudConnectTokenBtn')?.addEventListener('click', async () => {
        const token = String(root.querySelector('#cloudTokenInput')?.value || '').trim();
        const gistId = String(root.querySelector('#cloudGistIdInput')?.value || '').trim();
        if (!token) {
          showToast('Please enter a GitHub Token with gist permission.', 'error');
          return;
        }
        cloudConfig = {
          enabled: true,
          token,
          gistId,
          autoSync: true,
          lastSyncedAt: null
        };
        const ok = await syncPushToCloud({ silent: false });
        if (ok) {
          showToast(I.t('cloud_toast_connected'), 'success');
          openSettingsModal();
        }
      });

      root.querySelector('#mCancel').addEventListener('click', closeModal);
      root.querySelector('#settingsForm').addEventListener('submit', async (ev) => {
        ev.preventDefault();
        if (!isEdit()) return;
        const fd = new FormData(ev.target);
        db.franchise.teamName = String(fd.get('teamName')).trim();
        db.franchise.abbreviation = String(fd.get('abbreviation')).trim().toUpperCase();
        db.franchise.gameVersion = String(fd.get('gameVersion')).trim();
        db.franchise.qualificationRules = {
          batterPA: Number(fd.get('batterPA')) || 508,
          relieverIP: Number(fd.get('relieverIP')) || 50,
          starterIP: Number(fd.get('starterIP')) || 162
        };
        await persist();
        closeModal();
        render();
        showToast(I.t('toast_saved'), 'success');
      });
    });
  }

  function openAwardModal(existing = null, defaultType = 'mvp', defaultSubPos = '', prefill = null) {
    if (!isEdit()) return;
    const isEditEntry = Boolean(existing);
    const awType = existing?.awardType || defaultType;
    const subPos = existing?.subPosition || defaultSubPos || (awType === 'gold_glove' ? 'P' : (awType === 'silver_slugger' ? 'DH' : ''));
    const year = existing?.year || getAllTrackedYears().slice(-1)[0];
    const initPlayer = existing?.player || prefill?.player || '';
    const initPos = existing?.position || prefill?.position || subPos || '3B';

    const html = `
      <form id="awardForm">
        <div class="form-grid">
          <div class="form-field">
            <label>${esc(I.t('field_award_type'))}</label>
            <select class="select-control" name="awardType" id="mAwardType">
              ${S.ALL_AWARDS.map(a => `<option value="${a.id}" ${awType === a.id ? 'selected' : ''}>${esc(I.displayAward(a.id, a.label))}</option>`).join('')}
            </select>
          </div>
          <div class="form-field" id="mSubPosWrap">
            <label>${esc(I.t('field_sub_pos'))}</label>
            <select class="select-control" name="subPosition" id="mSubPos"></select>
          </div>
          <div class="form-field full">
            <label>${esc(I.t('field_player_name'))}</label>
            <input type="text" class="input-control" name="player" id="mAwardPlayer" list="allPlayersDatalist" required value="${esc(initPlayer)}" placeholder="Gunnar Henderson" />
          </div>
          <div class="form-field">
            <label>${esc(I.t('field_year'))}</label>
            <input type="number" class="input-control" name="year" required value="${year}" min="2000" max="2150" />
          </div>
          <div class="form-field">
            <label>${esc(I.t('field_position'))}</label>
            <select class="select-control" name="position" id="mAwardPos"></select>
          </div>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn-secondary" id="mCancel">${esc(I.t('btn_cancel'))}</button>
          <button type="submit" class="btn-mlb-navy">${esc(isEditEntry ? I.t('btn_save') : I.t('btn_add'))}</button>
        </div>
      </form>
    `;

    openModal(isEditEntry ? I.t('modal_award_edit') : I.t('modal_award_add'), html, (root) => {
      const typeSel = root.querySelector('#mAwardType');
      const subWrap = root.querySelector('#mSubPosWrap');
      const subSel = root.querySelector('#mSubPos');
      const playerInput = root.querySelector('#mAwardPlayer');
      const posSel = root.querySelector('#mAwardPos');

      function syncRoleControls() {
        const t = typeSel.value;
        const sub = (t === 'gold_glove' || t === 'silver_slugger') ? subSel.value : '';
        const roleConstraint = getAwardRoleConstraint(t, sub);
        playerInput.setAttribute('list', roleConstraint === 'pitcher' ? 'pitcherPlayersDatalist' : (roleConstraint === 'batter' ? 'batterPlayersDatalist' : 'allPlayersDatalist'));
        const preferredPos = posSel.value || initPos || sub || (roleConstraint === 'pitcher' ? 'SP' : '3B');
        posSel.innerHTML = renderPositionSelectOptions(roleConstraint, preferredPos);
      }

      function syncSub() {
        const t = typeSel.value;
        if (t === 'gold_glove' || t === 'silver_slugger') {
          subWrap.style.display = 'flex';
          const opts = t === 'gold_glove' ? S.GOLD_GLOVE_POSITIONS : S.SILVER_SLUGGER_POSITIONS;
          subSel.innerHTML = opts.map(o => `<option value="${o}" ${subPos === o ? 'selected' : ''}>${o}</option>`).join('');
        } else {
          subWrap.style.display = 'none';
          subSel.innerHTML = '';
        }
        syncRoleControls();
      }
      syncSub();
      typeSel.addEventListener('change', syncSub);
      subSel.addEventListener('change', syncRoleControls);
      playerInput.addEventListener('change', () => {
        const t = typeSel.value;
        const sub = (t === 'gold_glove' || t === 'silver_slugger') ? subSel.value : '';
        const roleConstraint = getAwardRoleConstraint(t, sub);
        const defs = getPlayerDefaults(playerInput.value, roleConstraint);
        if (defs) {
          playerInput.value = defs.canonicalName;
          if (defs.position) posSel.innerHTML = renderPositionSelectOptions(roleConstraint, defs.position);
        }
      });
      root.querySelector('#mCancel').addEventListener('click', closeModal);

      root.querySelector('#awardForm').addEventListener('submit', async (ev) => {
        ev.preventDefault();
        const fd = new FormData(ev.target);
        const t = fd.get('awardType');
        const sub = (t === 'gold_glove' || t === 'silver_slugger') ? (fd.get('subPosition') || null) : null;
        const roleConstraint = getAwardRoleConstraint(t, sub);
        const playerName = String(fd.get('player')).trim();
        if (roleConstraint !== 'all' && !validatePlayerForRole(playerName, roleConstraint)) return;
        const payload = {
          id: existing?.id || S.makeId('awd'),
          awardType: t,
          subPosition: sub,
          player: playerName,
          year: Number(fd.get('year')),
          position: String(fd.get('position')).trim()
        };
        await pushUndoSnapshot(`${isEditEntry ? 'Edit' : 'Add'} Award (${playerName})`);
        if (isEditEntry) {
          const idx = db.awards.findIndex(a => a.id === existing.id);
          if (idx >= 0) db.awards[idx] = payload;
        } else {
          db.awards.push(payload);
          autoActivatePlayer(playerName, payload.year, { forceReactivate: false });
        }
        await persist();
        closeModal();
        render();
        showToast(I.t('toast_saved'), 'success');
      });
    });
  }

  function openSingleModal(existing = null, defaultRole = 'batter', defaultCategory = 'hr', prefill = null) {
    if (!isEdit()) return;
    const isEditEntry = Boolean(existing);
    const role = existing?.role || defaultRole;
    const category = existing?.category || defaultCategory;
    const year = existing?.year || getAllTrackedYears().slice(-1)[0];
    const initPlayer = existing?.player || prefill?.player || '';
    const initPos = existing?.position || prefill?.position || (role === 'pitcher' ? 'SP' : 'DH');

    const html = `
      <form id="singleForm">
        <div class="form-grid">
          <div class="form-field">
            <label>${esc(I.t('field_role'))}</label>
            <select class="select-control" name="role" id="mSingleRole">
              <option value="batter" ${role === 'batter' ? 'selected' : ''}>${esc(I.t('batters'))}</option>
              <option value="pitcher" ${role === 'pitcher' ? 'selected' : ''}>${esc(I.t('pitchers'))}</option>
            </select>
          </div>
          <div class="form-field">
            <label>${esc(I.t('field_stat_cat'))}</label>
            <select class="select-control" name="category" id="mSingleCat"></select>
          </div>
          <div class="form-field full">
            <label>${esc(I.t('field_player_name'))}</label>
            <input type="text" class="input-control" name="player" id="mSinglePlayer" list="${role === 'pitcher' ? 'pitcherPlayersDatalist' : 'batterPlayersDatalist'}" required value="${esc(initPlayer)}" />
          </div>
          <div class="form-field">
            <label>${esc(I.t('field_stat_val'))}</label>
            <input type="number" step="any" class="input-control" name="value" required value="${existing ? existing.value : ''}" />
          </div>
          <div class="form-field">
            <label>${esc(I.t('field_year'))}</label>
            <input type="number" class="input-control" name="year" required value="${year}" min="2000" max="2150" />
          </div>
          <div class="form-field">
            <label>${esc(I.t('field_position'))}</label>
            <select class="select-control" name="position" id="mSinglePos"></select>
          </div>
          <div class="form-field" style="justify-content:flex-end;">
            <label class="toggle-label" style="margin-top:20px;">
              <input type="checkbox" name="unqualified" ${existing?.qualified === false ? 'checked' : ''} />
              ${esc(I.t('field_unqualified'))}
            </label>
          </div>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn-secondary" id="mCancel">${esc(I.t('btn_cancel'))}</button>
          <button type="submit" class="btn-mlb-navy">${esc(isEditEntry ? I.t('btn_save') : I.t('btn_add'))}</button>
        </div>
      </form>
    `;

    openModal(isEditEntry ? I.t('modal_single_edit') : I.t('modal_single_add'), html, (root) => {
      const roleSel = root.querySelector('#mSingleRole');
      const catSel = root.querySelector('#mSingleCat');
      const playerInput = root.querySelector('#mSinglePlayer');
      const posSel = root.querySelector('#mSinglePos');
      function syncCats() {
        const curRole = roleSel.value;
        const list = S.SINGLE_SEASON_CATEGORIES[curRole];
        catSel.innerHTML = list.map(c => `<option value="${c.id}" ${category === c.id ? 'selected' : ''}>${esc(c.label)}</option>`).join('');
        playerInput.setAttribute('list', curRole === 'pitcher' ? 'pitcherPlayersDatalist' : 'batterPlayersDatalist');
        posSel.innerHTML = renderPositionSelectOptions(curRole, initPos);
      }
      syncCats();
      roleSel.addEventListener('change', () => {
        syncCats();
        if (!validatePlayerForRole(playerInput.value, roleSel.value)) {
          playerInput.value = '';
        }
      });
      playerInput.addEventListener('change', () => {
        const defs = getPlayerDefaults(playerInput.value, roleSel.value);
        if (defs) {
          playerInput.value = defs.canonicalName;
          if (defs.position) posSel.innerHTML = renderPositionSelectOptions(roleSel.value, defs.position);
        }
      });
      root.querySelector('#mCancel').addEventListener('click', closeModal);

      root.querySelector('#singleForm').addEventListener('submit', async (ev) => {
        ev.preventDefault();
        const fd = new FormData(ev.target);
        const curRole = fd.get('role');
        const playerName = String(fd.get('player')).trim();
        if (!validatePlayerForRole(playerName, curRole)) return;
        const payload = {
          id: existing?.id || S.makeId('ss'),
          role: curRole,
          category: fd.get('category'),
          player: playerName,
          value: Number(fd.get('value')),
          year: Number(fd.get('year')),
          position: String(fd.get('position')).trim(),
          qualified: !fd.get('unqualified')
        };
        await pushUndoSnapshot(`${isEditEntry ? 'Edit' : 'Add'} Single-Season (${playerName})`);
        if (isEditEntry) {
          const idx = db.singleSeason.findIndex(r => r.id === existing.id);
          if (idx >= 0) db.singleSeason[idx] = payload;
        } else {
          db.singleSeason.push(payload);
          autoActivatePlayer(playerName, payload.year, { forceReactivate: false });
        }
        state.singleRole = payload.role;
        state.singleCategory = payload.category;
        await persist();
        closeModal();
        render();
        if (state.activePlayerDrawer) openPlayerDrawer(state.activePlayerDrawer);
        showToast(I.t('toast_saved'), 'success');
      });
    });
  }

  function openCareerModal(existing = null, defaultRole = 'batter', defaultCategory = 'hr', prefill = null) {
    if (!isEdit()) return;
    const isEditEntry = Boolean(existing);
    const role = existing?.role || defaultRole;
    const category = existing?.category || defaultCategory;
    const initPlayer = existing?.player || prefill?.player || '';
    const initPos = existing?.position || prefill?.position || (role === 'pitcher' ? 'SP' : '3B');

    const html = `
      <form id="careerForm">
        <div class="form-grid">
          <div class="form-field">
            <label>${esc(I.t('field_role'))}</label>
            <select class="select-control" name="role" id="mCareerRole">
              <option value="batter" ${role === 'batter' ? 'selected' : ''}>${esc(I.t('batters'))}</option>
              <option value="pitcher" ${role === 'pitcher' ? 'selected' : ''}>${esc(I.t('pitchers'))}</option>
            </select>
          </div>
          <div class="form-field">
            <label>${esc(I.t('field_stat_cat'))}</label>
            <select class="select-control" name="category" id="mCareerCat"></select>
          </div>
          <div class="form-field full">
            <label>${esc(I.t('field_player_name'))}</label>
            <input type="text" class="input-control" name="player" id="mCareerPlayer" list="${role === 'pitcher' ? 'pitcherPlayersDatalist' : 'batterPlayersDatalist'}" required value="${esc(initPlayer)}" />
          </div>
          <div class="form-field">
            <label>${esc(I.t('field_stat_val'))}</label>
            <input type="number" step="any" class="input-control" name="value" required value="${existing ? existing.value : ''}" />
          </div>
          <div class="form-field">
            <label>${esc(I.t('field_position'))}</label>
            <select class="select-control" name="position" id="mCareerPos"></select>
          </div>
          <div class="form-field">
            <label>${esc(I.t('field_start_year'))}</label>
            <input type="number" class="input-control" name="startYear" required value="${existing?.startYear || 2026}" min="2000" max="2150" />
          </div>
          <div class="form-field">
            <label>${esc(I.t('field_left_year'))}</label>
            <input type="number" class="input-control" name="endYear" id="mCareerEndYear" value="${existing?.endYear || ''}" placeholder="2040" min="2000" max="2150" ${(!existing || existing.active) ? 'disabled' : ''} />
          </div>
          <div class="form-field full" style="gap:8px;margin-top:4px;">
            <label class="toggle-label">
              <input type="checkbox" name="isActive" id="mCareerIsActive" ${(!existing || existing.active) ? 'checked' : ''} />
              ${esc(I.t('field_still_active'))}
            </label>
            <label class="toggle-label">
              <input type="checkbox" name="syncTenure" checked />
              ${esc(I.t('field_sync_career'))}
            </label>
          </div>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn-secondary" id="mCancel">${esc(I.t('btn_cancel'))}</button>
          <button type="submit" class="btn-mlb-navy">${esc(isEditEntry ? I.t('btn_save') : I.t('btn_add'))}</button>
        </div>
      </form>
    `;

    openModal(isEditEntry ? I.t('modal_career_edit') : I.t('modal_career_add'), html, (root) => {
      const roleSel = root.querySelector('#mCareerRole');
      const catSel = root.querySelector('#mCareerCat');
      const playerInput = root.querySelector('#mCareerPlayer');
      const posSel = root.querySelector('#mCareerPos');
      const activeChk = root.querySelector('#mCareerIsActive');
      const endInput = root.querySelector('#mCareerEndYear');
      function syncCats() {
        const curRole = roleSel.value;
        const list = S.CAREER_CATEGORIES[curRole];
        catSel.innerHTML = list.map(c => `<option value="${c.id}" ${category === c.id ? 'selected' : ''}>${esc(c.label)}</option>`).join('');
        playerInput.setAttribute('list', curRole === 'pitcher' ? 'pitcherPlayersDatalist' : 'batterPlayersDatalist');
        posSel.innerHTML = renderPositionSelectOptions(curRole, initPos);
      }
      function syncActiveState() {
        endInput.disabled = activeChk.checked;
        if (activeChk.checked) endInput.value = '';
        else endInput.focus();
      }
      syncCats();
      roleSel.addEventListener('change', () => {
        syncCats();
        if (!validatePlayerForRole(playerInput.value, roleSel.value)) {
          playerInput.value = '';
        }
      });
      playerInput.addEventListener('change', () => {
        const defs = getPlayerDefaults(playerInput.value, roleSel.value);
        if (defs) {
          playerInput.value = defs.canonicalName;
          if (defs.position) posSel.innerHTML = renderPositionSelectOptions(roleSel.value, defs.position);
          const startEl = root.querySelector('input[name="startYear"]');
          if (defs.startYear && startEl) startEl.value = String(defs.startYear);
          if (defs.active === false && defs.endYear) {
            activeChk.checked = false;
            endInput.disabled = false;
            endInput.value = String(defs.endYear);
          } else if (defs.active === true) {
            activeChk.checked = true;
            endInput.disabled = true;
            endInput.value = '';
          }
        }
      });
      activeChk.addEventListener('change', syncActiveState);
      root.querySelector('#mCancel').addEventListener('click', closeModal);

      root.querySelector('#careerForm').addEventListener('submit', async (ev) => {
        ev.preventDefault();
        const fd = new FormData(ev.target);
        const curRole = fd.get('role');
        const isActive = Boolean(fd.get('isActive'));
        const endRaw = String(fd.get('endYear') || '').trim();
        const endYear = isActive ? null : (endRaw ? Number(endRaw) : null);
        const startYear = Number(fd.get('startYear'));
        const playerName = String(fd.get('player')).trim();
        if (!validatePlayerForRole(playerName, curRole)) return;
        const payload = {
          id: existing?.id || S.makeId('car'),
          role: fd.get('role'),
          category: fd.get('category'),
          player: playerName,
          value: Number(fd.get('value')),
          startYear,
          endYear,
          active: endYear === null,
          position: String(fd.get('position')).trim(),
          qualified: true
        };
        await pushUndoSnapshot(`${isEditEntry ? 'Update' : 'Add'} Career (${playerName})`);
        if (isEditEntry) {
          const idx = db.career.findIndex(r => r.id === existing.id);
          if (idx >= 0) db.career[idx] = payload;
        } else {
          db.career.push(payload);
        }

        if (fd.get('syncTenure')) {
          if (!db.playerMeta || typeof db.playerMeta !== 'object') db.playerMeta = {};
          const key = playerName.toLowerCase();
          db.playerMeta[key] = { startYear, endYear, active: endYear === null };
          db.career.forEach(c => {
            if (c.player.toLowerCase() === key) {
              c.endYear = endYear;
              c.active = endYear === null;
            }
          });
        }

        state.careerRole = payload.role;
        state.careerCategory = payload.category;
        await persist();
        closeModal();
        render();
        if (state.activePlayerDrawer) openPlayerDrawer(state.activePlayerDrawer);
        showToast(I.t('toast_saved'), 'success');
      });
    });
  }

  function openHofModal(existing = null) {
    if (!isEdit()) return;
    const isEditEntry = Boolean(existing);
    const defaultYear = existing?.inductedYear || getAllTrackedYears().slice(-1)[0];
    const initTier = existing?.tier || 'franchise';
    const initPos = existing?.position || 'DH';

    const html = `
      <form id="hofForm">
        <div class="form-grid">
          <div class="form-field full">
            <label>${esc(I.t('field_player_name'))}</label>
            <input type="text" class="input-control" name="player" id="mHofPlayer" list="allPlayersDatalist" required value="${esc(existing?.player || '')}" placeholder="Marcell Ozuna" />
          </div>
          <div class="form-field">
            <label>${esc(I.t('field_hof_year'))}</label>
            <input type="number" class="input-control" name="inductedYear" required value="${defaultYear}" min="2000" max="2150" />
          </div>
          <div class="form-field">
            <label>${esc(I.t('field_position'))}</label>
            <select class="select-control" name="position" id="mHofPos">
              ${renderPositionSelectOptions('all', initPos)}
            </select>
          </div>
          <div class="form-field full">
            <label>${esc(I.t('field_hof_tier'))}</label>
            <select class="select-control" name="tier">
              <option value="franchise" ${initTier === 'franchise' ? 'selected' : ''}>${esc(I.t('hof_filter_franchise'))}</option>
              <option value="alumni" ${initTier === 'alumni' ? 'selected' : ''}>${esc(I.t('hof_filter_alumni'))}</option>
            </select>
          </div>
          <div class="form-field full">
            <label>${esc(I.t('field_hof_note'))}</label>
            <input type="text" class="input-control" name="note" value="${esc(existing?.note || '')}" />
          </div>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn-secondary" id="mCancel">${esc(I.t('btn_cancel'))}</button>
          <button type="submit" class="btn-mlb-navy">${esc(isEditEntry ? I.t('btn_save') : I.t('btn_add'))}</button>
        </div>
      </form>
    `;

    openModal(isEditEntry ? I.t('modal_hof_edit') : I.t('modal_hof_add'), html, (root) => {
      const playerInput = root.querySelector('#mHofPlayer');
      const posSel = root.querySelector('#mHofPos');
      playerInput.addEventListener('change', () => {
        const defs = getPlayerDefaults(playerInput.value, 'all');
        if (defs) {
          playerInput.value = defs.canonicalName;
          if (defs.position) posSel.innerHTML = renderPositionSelectOptions('all', defs.position);
        }
      });
      root.querySelector('#mCancel').addEventListener('click', closeModal);
      root.querySelector('#hofForm').addEventListener('submit', async (ev) => {
        ev.preventDefault();
        const fd = new FormData(ev.target);
        const payload = {
          id: existing?.id || S.makeId('hof'),
          player: String(fd.get('player')).trim(),
          inductedYear: Number(fd.get('inductedYear')),
          tier: fd.get('tier') === 'alumni' ? 'alumni' : 'franchise',
          position: String(fd.get('position')).trim(),
          note: String(fd.get('note') || '').trim()
        };
        await pushUndoSnapshot(`${isEditEntry ? 'Edit' : 'Add'} HOF (${payload.player})`);
        if (!Array.isArray(db.hallOfFame)) db.hallOfFame = [];
        if (isEditEntry) {
          const idx = db.hallOfFame.findIndex(h => h.id === existing.id);
          if (idx >= 0) db.hallOfFame[idx] = payload;
        } else {
          db.hallOfFame.push(payload);
        }
        await persist();
        closeModal();
        render();
        showToast(I.t('toast_saved'), 'success');
      });
    });
  }

  function openWsModal(existing = null) {
    if (!isEdit()) return;
    const isEditEntry = Boolean(existing);
    const initWinner = existing?.winner || db.franchise?.teamName || 'NC Dragons';
    const initOpp = existing?.opponent || '';
    const html = `
      <form id="wsForm">
        <div class="form-grid">
          <div class="form-field">
            <label>${esc(I.t('field_year'))}</label>
            <input type="number" class="input-control" name="year" required value="${existing?.year || getNextSeasonYear()}" min="2000" max="2150" />
          </div>
          <div class="form-field">
            <label>${esc(I.t('field_champion'))}</label>
            <select class="select-control" name="winner" id="mWsWinner" required>
              ${renderTeamSelectOptions(initWinner, { includeFranchise: true })}
            </select>
          </div>
          <div class="form-field full">
            <label>${esc(I.t('field_opponent'))}</label>
            <select class="select-control" name="opponent" id="mWsOpponent" required>
              ${renderTeamSelectOptions(initOpp, {
                includeFranchise: !isFranchiseTeam(initWinner),
                excludeTeam: initWinner
              })}
            </select>
          </div>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn-secondary" id="mCancel">${esc(I.t('btn_cancel'))}</button>
          <button type="submit" class="btn-mlb-navy">${esc(isEditEntry ? I.t('btn_save') : I.t('btn_add'))}</button>
        </div>
      </form>
    `;
    openModal(isEditEntry ? I.t('modal_ws_edit') : I.t('modal_ws_add'), html, (root) => {
      const winSel = root.querySelector('#mWsWinner');
      const oppSel = root.querySelector('#mWsOpponent');
      winSel.addEventListener('change', () => {
        const curOpp = oppSel.value;
        oppSel.innerHTML = renderTeamSelectOptions(curOpp, {
          includeFranchise: !winSel.value || !isFranchiseTeam(winSel.value),
          excludeTeam: winSel.value
        });
      });
      root.querySelector('#mCancel').addEventListener('click', closeModal);
      root.querySelector('#wsForm').addEventListener('submit', async (ev) => {
        ev.preventDefault();
        const fd = new FormData(ev.target);
        const payload = {
          id: existing?.id || S.makeId('ws'),
          year: Number(fd.get('year')),
          winner: String(fd.get('winner')).trim(),
          opponent: String(fd.get('opponent')).trim()
        };
        await pushUndoSnapshot(`${isEditEntry ? 'Edit' : 'Add'} World Series (${payload.year})`);
        if (isEditEntry) {
          const idx = db.worldSeries.findIndex(w => w.id === existing.id);
          if (idx >= 0) db.worldSeries[idx] = payload;
        } else {
          db.worldSeries.push(payload);
        }
        await persist();
        closeModal();
        render();
        showToast(I.t('toast_saved'), 'success');
      });
    });
  }

  function openDraftModal(existing = null) {
    if (!isEdit()) return;
    const isEditEntry = Boolean(existing);
    const html = `
      <form id="draftForm">
        <div class="form-grid">
          <div class="form-field full">
            <label>${esc(I.t('field_player_name'))}</label>
            <input type="text" class="input-control" name="player" autocomplete="off" required value="${esc(existing?.player || '')}" />
          </div>
          <div class="form-field">
            <label>${esc(I.t('field_draft_year'))}</label>
            <input type="number" class="input-control" name="year" required value="${existing?.year || getNextSeasonYear()}" min="2000" max="2150" />
          </div>
          <div class="form-field">
            <label>${esc(I.t('field_position'))}</label>
            <select class="select-control" name="position" required>
              ${renderPositionSelectOptions('all', existing?.position || 'SP')}
            </select>
          </div>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn-secondary" id="mCancel">${esc(I.t('btn_cancel'))}</button>
          <button type="submit" class="btn-mlb-navy">${esc(isEditEntry ? I.t('btn_save') : I.t('btn_add'))}</button>
        </div>
      </form>
    `;
    openModal(isEditEntry ? I.t('modal_draft_edit') : I.t('modal_draft_add'), html, (root) => {
      root.querySelector('#mCancel').addEventListener('click', closeModal);
      root.querySelector('#draftForm').addEventListener('submit', async (ev) => {
        ev.preventDefault();
        const fd = new FormData(ev.target);
        const payload = {
          id: existing?.id || S.makeId('drf'),
          player: String(fd.get('player')).trim(),
          year: Number(fd.get('year')),
          position: String(fd.get('position')).trim()
        };
        await pushUndoSnapshot(`${isEditEntry ? 'Edit' : 'Add'} 1st Rd Pick (${payload.player})`);
        if (isEditEntry) {
          const idx = db.firstRoundPicks.findIndex(p => p.id === existing.id);
          if (idx >= 0) db.firstRoundPicks[idx] = payload;
        } else {
          db.firstRoundPicks.push(payload);
        }
        await persist();
        closeModal();
        render();
        showToast(I.t('toast_saved'), 'success');
      });
    });
  }

  function openTeamSeasonModal(existing = null) {
    if (!isEdit()) return;
    const isEditEntry = Boolean(existing);
    const defaultYear = existing?.year || getNextSeasonYear();
    const rows = (existing?.topPlayers && existing.topPlayers.length)
      ? existing.topPlayers.map(tp => ({ player: tp.player, ovr: tp.ovr, position: tp.position }))
      : Array.from({ length: 10 }, () => ({ player: '', ovr: '', position: '' }));

    function renderRowsHtml(list) {
      return list.map((r, idx) => `
        <div class="wizard-row top10-row-grid">
          <span class="rank-badge">${idx + 1}</span>
          <input type="text" class="input-control" list="allPlayersDatalist" placeholder="${esc(I.t('field_player_name'))}" value="${esc(r.player)}" data-ts-row="${idx}:player" />
          <input type="number" class="input-control" placeholder="OVR" min="40" max="99" value="${esc(r.ovr)}" data-ts-row="${idx}:ovr" />
          <input type="text" class="input-control" placeholder="${esc(I.t('field_position'))}" value="${esc(r.position)}" data-ts-row="${idx}:position" />
          <button type="button" class="btn-icon delete" data-ts-rm="${idx}">${ICON.trash}</button>
        </div>
      `).join('');
    }

    const html = `
      <form id="teamSeasonForm">
        <div class="form-grid" style="grid-template-columns:repeat(4, minmax(0, 1fr));">
          <div class="form-field">
            <label>${esc(I.t('field_year'))}</label>
            <input type="number" class="input-control" name="year" required value="${defaultYear}" min="2000" max="2150" />
          </div>
          <div class="form-field">
            <label>${esc(I.t('field_wins'))}</label>
            <input type="number" class="input-control" name="wins" id="mTsWins" min="0" max="162" value="${existing?.wins ?? ''}" placeholder="?" />
          </div>
          <div class="form-field">
            <label>${esc(I.t('field_losses'))}</label>
            <input type="number" class="input-control" name="losses" id="mTsLosses" min="0" max="162" value="${existing?.losses ?? ''}" placeholder="?" />
          </div>
          <div class="form-field">
            <label>${esc(I.t('field_postseason'))}</label>
            <input type="text" class="input-control" name="postseason" value="${esc(existing?.postseason || '?')}" placeholder="Won WS" />
          </div>
        </div>

        <div style="margin-top:16px;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
            <label style="font-size:12px;font-weight:700;color:var(--text-secondary);">Top 10 Players (Highest OVR)</label>
            <button type="button" class="btn-secondary" style="height:28px;font-size:12px;" id="tsAddRowBtn">${ICON.plus} ${esc(I.t('wiz_add_player'))}</button>
          </div>
          <div id="tsRowsContainer" style="display:flex;flex-direction:column;gap:7px;"></div>
        </div>

        <div class="modal-footer">
          <button type="button" class="btn-secondary" id="mCancel">${esc(I.t('btn_cancel'))}</button>
          <button type="submit" class="btn-mlb-navy">${esc(isEditEntry ? I.t('btn_save') : I.t('btn_add'))}</button>
        </div>
      </form>
    `;

    openModal(isEditEntry ? I.t('modal_ts_edit', { year: existing.year }) : I.t('modal_ts_add'), html, (root) => {
      const container = root.querySelector('#tsRowsContainer');
      function syncRows() {
        container.innerHTML = renderRowsHtml(rows);
        container.querySelectorAll('[data-ts-row]').forEach(el => {
          const [idx, field] = el.dataset.tsRow.split(':');
          el.addEventListener('input', (e) => { rows[Number(idx)][field] = e.target.value; });
        });
        container.querySelectorAll('[data-ts-rm]').forEach(el => {
          el.addEventListener('click', () => { rows.splice(Number(el.dataset.tsRm), 1); syncRows(); });
        });
      }
      syncRows();
      bind162GamePair(root.querySelector('#mTsWins'), root.querySelector('#mTsLosses'));

      root.querySelector('#tsAddRowBtn').addEventListener('click', () => {
        rows.push({ player: '', ovr: '', position: '' });
        syncRows();
      });
      root.querySelector('#mCancel').addEventListener('click', closeModal);

      root.querySelector('#teamSeasonForm').addEventListener('submit', async (ev) => {
        ev.preventDefault();
        const fd = new FormData(ev.target);
        const year = Number(fd.get('year'));
        const wRaw = String(fd.get('wins') || '').trim();
        const lRaw = String(fd.get('losses') || '').trim();
        const topPlayers = rows
          .filter(r => String(r.player || '').trim() && String(r.ovr || '').trim() !== '')
          .map((r, idx) => ({
            rank: idx + 1,
            player: String(r.player).trim(),
            ovr: Number(r.ovr),
            position: String(r.position || 'UTIL').trim().toUpperCase()
          }))
          .sort((a, b) => b.ovr - a.ovr)
          .map((r, idx) => ({ ...r, rank: idx + 1 }));

        const payload = {
          id: existing?.id || S.makeId('ts'),
          year,
          wins: wRaw === '' ? null : Number(wRaw),
          losses: lRaw === '' ? null : Number(lRaw),
          postseason: String(fd.get('postseason') || '?').trim() || '?',
          topPlayers
        };

        await pushUndoSnapshot(`${isEditEntry ? 'Edit' : 'Add'} Team Season (${year})`);
        if (!Array.isArray(db.teamSeasons)) db.teamSeasons = [];
        if (isEditEntry) {
          const idx = db.teamSeasons.findIndex(t => t.id === existing.id);
          if (idx >= 0) db.teamSeasons[idx] = payload;
        } else {
          const dupIdx = db.teamSeasons.findIndex(t => Number(t.year) === year);
          if (dupIdx >= 0) db.teamSeasons[dupIdx] = payload;
          else db.teamSeasons.push(payload);
        }
        topPlayers.forEach(tp => autoActivatePlayer(tp.player, year, { forceReactivate: false }));
        state.teamSelectedYear = year;
        await persist();
        closeModal();
        render();
        showToast(I.t('toast_saved'), 'success');
      });
    });
  }

  function openTenureModal(playerObj) {
    if (!isEdit() || !playerObj) return;
    const isActiveInit = Boolean(playerObj.activeCareer);
    const startInit = playerObj.startYear || getAllTrackedYears()[0];
    const endInit = isActiveInit ? '' : (playerObj.departedYear || playerObj.endYear || '');

    const html = `
      <form id="tenureForm">
        <div class="note-banner">${esc(I.t('modal_tenure_note'))}</div>
        <div class="form-grid">
          <div class="form-field full">
            <label>${esc(I.t('field_player_name'))}</label>
            <input type="text" class="input-control" value="${esc(I.displayPlayer(playerObj.name))}" disabled />
          </div>
          <div class="form-field">
            <label>${esc(I.t('field_joined_year'))}</label>
            <input type="number" class="input-control" name="startYear" required value="${startInit}" min="2000" max="2150" />
          </div>
          <div class="form-field">
            <label>${esc(I.t('field_left_year'))}</label>
            <input type="number" class="input-control" name="endYear" id="mTenureEndYear" value="${endInit}" placeholder="2040" min="2000" max="2150" ${isActiveInit ? 'disabled' : ''} />
          </div>
          <div class="form-field full" style="gap:8px;margin-top:4px;">
            <label class="toggle-label">
              <input type="checkbox" name="isActive" id="mTenureActive" ${isActiveInit ? 'checked' : ''} />
              ${esc(I.t('field_still_active'))}
            </label>
            <label class="toggle-label">
              <input type="checkbox" name="syncCareer" checked />
              ${esc(I.t('field_sync_career'))}
            </label>
          </div>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn-secondary" id="mCancel">${esc(I.t('btn_cancel'))}</button>
          <button type="submit" class="btn-mlb-navy">${esc(I.t('btn_save'))}</button>
        </div>
      </form>
    `;

    openModal(I.t('modal_tenure_title'), html, (root) => {
      const activeChk = root.querySelector('#mTenureActive');
      const endInput = root.querySelector('#mTenureEndYear');
      activeChk.addEventListener('change', () => {
        endInput.disabled = activeChk.checked;
        if (activeChk.checked) endInput.value = '';
        else endInput.focus();
      });
      root.querySelector('#mCancel').addEventListener('click', closeModal);

      root.querySelector('#tenureForm').addEventListener('submit', async (ev) => {
        ev.preventDefault();
        const fd = new FormData(ev.target);
        const startYear = Number(fd.get('startYear'));
        const isActive = Boolean(fd.get('isActive'));
        const endRaw = String(fd.get('endYear') || '').trim();
        const endYear = isActive ? null : (endRaw ? Number(endRaw) : null);

        await pushUndoSnapshot(`Edit Tenure (${playerObj.name})`);
        if (!db.playerMeta || typeof db.playerMeta !== 'object') db.playerMeta = {};
        const key = playerObj.name.toLowerCase();
        db.playerMeta[key] = { startYear, endYear, active: endYear === null };

        if (fd.get('syncCareer')) {
          db.career.forEach(c => {
            if (c.player.toLowerCase() === key) {
              c.startYear = startYear;
              c.endYear = endYear;
              c.active = endYear === null;
            }
          });
        }

        await persist('tenure-update');
        closeModal();
        render();
        openPlayerDrawer(playerObj.name);
        const spanLabel = endYear === null ? `${startYear}–${I.t('present')}` : `${startYear}–${endYear}`;
        showToast(I.t('toast_tenure_saved', { player: I.displayPlayer(playerObj.name), span: spanLabel }), 'success');
      });
    });
  }

  function openRenamePlayerModal(oldName) {
    if (!isEdit()) return;
    const html = `
      <form id="renameForm">
        <div class="note-banner">${esc(I.t('modal_rename_note'))}</div>
        <div class="form-field">
          <label>${esc(I.t('field_current_name'))}</label>
          <input type="text" class="input-control" value="${esc(oldName)}" disabled />
        </div>
        <div class="form-field" style="margin-top:12px;">
          <label>${esc(I.t('field_new_name'))}</label>
          <input type="text" class="input-control" name="newName" list="allPlayersDatalist" required value="${esc(oldName)}" />
        </div>
        <div class="modal-footer">
          <button type="button" class="btn-secondary" id="mCancel">${esc(I.t('btn_cancel'))}</button>
          <button type="submit" class="btn-mlb-navy">${esc(I.t('btn_apply_rename'))}</button>
        </div>
      </form>
    `;
    openModal(I.t('modal_rename_title'), html, (root) => {
      root.querySelector('#mCancel').addEventListener('click', closeModal);
      root.querySelector('#renameForm').addEventListener('submit', async (ev) => {
        ev.preventDefault();
        const newName = String(new FormData(ev.target).get('newName')).trim();
        if (!newName || newName === oldName) {
          closeModal();
          return;
        }
        await pushUndoSnapshot(`Rename Player (${oldName} → ${newName})`);
        const match = (s) => String(s || '').trim().toLowerCase() === oldName.toLowerCase();
        db.awards.forEach(a => { if (match(a.player)) a.player = newName; });
        db.singleSeason.forEach(r => { if (match(r.player)) r.player = newName; });
        db.career.forEach(c => { if (match(c.player)) c.player = newName; });
        db.firstRoundPicks.forEach(p => { if (match(p.player)) p.player = newName; });
        (db.teamSeasons || []).forEach(ts => {
          (ts.topPlayers || []).forEach(tp => { if (match(tp.player)) tp.player = newName; });
        });
        (db.hallOfFame || []).forEach(h => { if (match(h.player)) h.player = newName; });
        if (db.playerMeta && db.playerMeta[oldName.toLowerCase()]) {
          db.playerMeta[newName.toLowerCase()] = db.playerMeta[oldName.toLowerCase()];
          delete db.playerMeta[oldName.toLowerCase()];
        }
        await persist('rename-player');
        closeModal();
        render();
        openPlayerDrawer(newName);
        showToast(I.t('toast_renamed', { old: oldName, new: newName }), 'success');
      });
    });
  }

  // ==================== MERGE & WIZARD LOGIC ====================
  function mergeParsedData(parsed, mode = 'merge') {
    if (!Array.isArray(db.teamSeasons)) db.teamSeasons = [];
    if (mode === 'replace') {
      if ((parsed.teamSeasons || []).length) db.teamSeasons = parsed.teamSeasons;
      db.awards = parsed.awards;
      db.singleSeason = parsed.singleSeason;
      db.career = parsed.career;
      db.worldSeries = parsed.worldSeries;
      db.firstRoundPicks = parsed.firstRoundPicks;
      if (parsed.detectedTeamName) db.franchise.teamName = parsed.detectedTeamName;
      return {
        added: (parsed.teamSeasons || []).length + parsed.awards.length + parsed.singleSeason.length + parsed.career.length + parsed.worldSeries.length + parsed.firstRoundPicks.length,
        skipped: 0
      };
    }

    let added = 0;
    let skipped = 0;

    for (const ts of (parsed.teamSeasons || [])) {
      const existing = db.teamSeasons.find(x => Number(x.year) === Number(ts.year));
      if (existing) {
        existing.wins = ts.wins;
        existing.losses = ts.losses;
        existing.postseason = ts.postseason;
        if (ts.topPlayers && ts.topPlayers.length) existing.topPlayers = ts.topPlayers;
        added++;
      } else {
        db.teamSeasons.push(ts);
        added++;
      }
      (ts.topPlayers || []).forEach(tp => autoActivatePlayer(tp.player, ts.year, { forceReactivate: false }));
    }

    for (const a of parsed.awards) {
      const dup = db.awards.some(x =>
        x.awardType === a.awardType &&
        (x.subPosition || '') === (a.subPosition || '') &&
        x.player.toLowerCase() === a.player.toLowerCase() &&
        Number(x.year) === Number(a.year)
      );
      if (dup) skipped++;
      else {
        db.awards.push(a);
        autoActivatePlayer(a.player, a.year, { forceReactivate: false });
        added++;
      }
    }

    for (const r of parsed.singleSeason) {
      const dup = db.singleSeason.some(x =>
        x.role === r.role &&
        x.category === r.category &&
        x.player.toLowerCase() === r.player.toLowerCase() &&
        Number(x.year) === Number(r.year) &&
        Number(x.value) === Number(r.value)
      );
      if (dup) skipped++;
      else {
        db.singleSeason.push(r);
        autoActivatePlayer(r.player, r.year, { forceReactivate: false });
        added++;
      }
    }

    for (const c of parsed.career) {
      const existing = db.career.find(x =>
        x.role === c.role &&
        x.category === c.category &&
        x.player.toLowerCase() === c.player.toLowerCase()
      );
      if (existing) {
        existing.value = c.value;
        existing.startYear = c.startYear;
        existing.endYear = c.endYear;
        existing.active = c.active;
        existing.position = c.position;
        added++;
      } else {
        db.career.push(c);
        added++;
      }
      if (c.active) autoActivatePlayer(c.player, c.startYear, { forceReactivate: false });
    }

    for (const w of parsed.worldSeries) {
      const existing = db.worldSeries.find(x => Number(x.year) === Number(w.year));
      if (existing) {
        existing.winner = w.winner;
        existing.opponent = w.opponent;
      } else {
        db.worldSeries.push(w);
        added++;
      }
    }

    for (const p of parsed.firstRoundPicks) {
      const dup = db.firstRoundPicks.some(x =>
        x.player.toLowerCase() === p.player.toLowerCase() &&
        Number(x.year) === Number(p.year)
      );
      if (dup) skipped++;
      else { db.firstRoundPicks.push(p); added++; }
    }

    return { added, skipped };
  }

  async function commitSeasonWizard() {
    if (!isEdit()) return;
    const w = ensureWizardDraft();
    const year = Number(w.year);
    if (!Number.isFinite(year) || year < 2000) {
      showToast(I.t('toast_invalid_year'), 'error');
      return;
    }

    // Pre-validate batter/pitcher role separation before committing
    for (const a of w.awards) {
      if (!a.player.trim()) continue;
      const awRole = getAwardRoleConstraint(a.awardType, a.subPosition);
      if (awRole !== 'all' && !validatePlayerForRole(a.player, awRole)) return;
    }
    for (const card of (w.singleBatches || [])) {
      if (!card.player.trim()) continue;
      const hasAny = Object.values(card.stats || {}).some(v => String(v ?? '').trim() !== '' && Number.isFinite(Number(v)));
      if (hasAny && !validatePlayerForRole(card.player, card.role)) return;
    }
    for (const card of (w.careerBatches || [])) {
      if (!card.player.trim()) continue;
      const hasAny = Object.values(card.stats || {}).some(v => String(v ?? '').trim() !== '' && Number.isFinite(Number(v)));
      if (hasAny && !validatePlayerForRole(card.player, card.role)) return;
    }

    const preWizardSnapshot = cloneDb(db);
    let count = 0;
    const prevYear = year - 1;
    const newlyActiveNames = new Set();

    // Process Returning Active Players Check-in (prevYear -> year)
    const returningPlayers = syncWizardRosterChecks(w);
    if (!db.playerMeta || typeof db.playerMeta !== 'object') db.playerMeta = {};
    const uncheckedDeparted = [];
    const checkedActive = [];
    for (const p of returningPlayers) {
      const key = p.name.toLowerCase();
      if (w.rosterCheckMap[key] === false) {
        uncheckedDeparted.push(p);
      } else {
        checkedActive.push(p);
      }
    }
    for (const p of uncheckedDeparted) {
      const key = p.name.toLowerCase();
      const startYr = db.playerMeta[key]?.startYear || p.startYear || prevYear;
      db.playerMeta[key] = { startYear: startYr, endYear: prevYear, active: false };
      db.career.forEach(c => {
        if (c.player.toLowerCase() === key && c.active) {
          c.endYear = prevYear;
          c.active = false;
        }
      });
      count++;
    }

    const validTop10 = (w.topPlayers || [])
      .filter(r => String(r.player || '').trim() && String(r.ovr || '').trim() !== '')
      .map((r, idx) => ({
        rank: idx + 1,
        player: String(r.player).trim(),
        ovr: Number(r.ovr),
        position: String(r.position || 'UTIL').trim().toUpperCase()
      }))
      .sort((a, b) => b.ovr - a.ovr)
      .map((r, idx) => ({ ...r, rank: idx + 1 }));
    validTop10.forEach(tp => newlyActiveNames.add(tp.player));

    const hasTeamInfo = String(w.teamWins).trim() !== '' || String(w.teamLosses).trim() !== '' || String(w.teamPostseason).trim() !== '' || validTop10.length > 0;
    if (hasTeamInfo) {
      if (!Array.isArray(db.teamSeasons)) db.teamSeasons = [];
      const exTs = db.teamSeasons.find(t => Number(t.year) === year);
      const winsVal = String(w.teamWins).trim() === '' ? null : Number(w.teamWins);
      const lossesVal = String(w.teamLosses).trim() === '' ? null : Number(w.teamLosses);
      const psVal = String(w.teamPostseason).trim() || '?';
      if (exTs) {
        if (winsVal !== null) exTs.wins = winsVal;
        if (lossesVal !== null) exTs.losses = lossesVal;
        if (psVal !== '?') exTs.postseason = psVal;
        if (validTop10.length) exTs.topPlayers = validTop10;
      } else {
        db.teamSeasons.push({
          id: S.makeId('ts'),
          year,
          wins: winsVal,
          losses: lossesVal,
          postseason: psVal,
          topPlayers: validTop10
        });
      }
      count++;
    }

    if (w.wsWinner.trim() && w.wsOpponent.trim()) {
      const ex = db.worldSeries.find(x => Number(x.year) === year);
      if (ex) {
        ex.winner = w.wsWinner.trim();
        ex.opponent = w.wsOpponent.trim();
      } else {
        db.worldSeries.push({ id: S.makeId('ws'), year, winner: w.wsWinner.trim(), opponent: w.wsOpponent.trim() });
      }
      count++;
    }

    for (const d of w.drafts) {
      if (!d.player.trim()) continue;
      db.firstRoundPicks.push({ id: S.makeId('drf'), year, player: d.player.trim(), position: d.position.trim() || 'SP' });
      count++;
    }

    for (const a of w.awards) {
      if (!a.player.trim()) continue;
      const needSub = a.awardType === 'gold_glove' || a.awardType === 'silver_slugger';
      db.awards.push({
        id: S.makeId('awd'),
        awardType: a.awardType,
        subPosition: needSub ? (a.subPosition || a.position || 'P') : null,
        player: a.player.trim(),
        year,
        position: a.position.trim() || 'UTIL'
      });
      newlyActiveNames.add(a.player.trim());
      count++;
    }

    for (const card of (w.singleBatches || [])) {
      const playerName = String(card.player || '').trim();
      if (!playerName) continue;
      const pos = String(card.position || (card.role === 'pitcher' ? 'SP' : 'DH')).trim();
      let cardHasStat = false;
      for (const [catId, rawVal] of Object.entries(card.stats || {})) {
        if (String(rawVal ?? '').trim() === '' || !Number.isFinite(Number(rawVal))) continue;
        db.singleSeason.push({
          id: S.makeId('ss'),
          role: card.role,
          category: catId,
          player: playerName,
          value: Number(rawVal),
          year,
          position: pos,
          qualified: card.qualified !== false
        });
        cardHasStat = true;
        count++;
      }
      if (cardHasStat) newlyActiveNames.add(playerName);
    }

    for (const card of (w.careerBatches || [])) {
      const playerName = String(card.player || '').trim();
      if (!playerName) continue;
      const pos = String(card.position || (card.role === 'pitcher' ? 'SP' : 'DH')).trim();
      const spanClean = String(card.span || `${year}-`).replace(/\s+/g, '');
      const parts = spanClean.split('-');
      const startYear = Number(parts[0]) || year;
      const endYear = parts[1] ? Number(parts[1]) : null;
      let cardHasStat = false;
      for (const [catId, rawVal] of Object.entries(card.stats || {})) {
        if (String(rawVal ?? '').trim() === '' || !Number.isFinite(Number(rawVal))) continue;
        const existing = db.career.find(x =>
          x.role === card.role &&
          x.category === catId &&
          x.player.toLowerCase() === playerName.toLowerCase()
        );
        if (existing) {
          existing.value = Number(rawVal);
          existing.startYear = startYear;
          existing.endYear = endYear;
          existing.active = endYear === null;
          if (pos) existing.position = pos;
        } else {
          db.career.push({
            id: S.makeId('car'),
            role: card.role,
            category: catId,
            player: playerName,
            value: Number(rawVal),
            startYear,
            endYear,
            active: endYear === null,
            position: pos,
            qualified: true
          });
        }
        cardHasStat = true;
        count++;
      }
      if (cardHasStat && endYear === null) newlyActiveNames.add(playerName);
    }

    if (count === 0) {
      showToast(I.t('toast_no_entries'), 'error');
      return;
    }

    // Persist checked returning players as active so they carry over to next season
    for (const p of checkedActive) {
      const key = p.name.toLowerCase();
      if (!db.playerMeta[key] || db.playerMeta[key].active !== true) {
        db.playerMeta[key] = {
          startYear: db.playerMeta[key]?.startYear || p.startYear || prevYear,
          endYear: null,
          active: true
        };
      }
    }

    // Auto-activate every player who appeared in Top 10 OVR, Awards, Single-Season, or Active Career (Draft picks excluded)
    newlyActiveNames.forEach(name => autoActivatePlayer(name, year, { forceReactivate: true }));

    historyStack.undo.push({
      id: S.makeId('hist'),
      timestamp: new Date().toLocaleString(),
      label: `${year} Season Entry (${count} items)`,
      snapshot: preWizardSnapshot
    });
    if (historyStack.undo.length > MAX_HISTORY) historyStack.undo = historyStack.undo.slice(-MAX_HISTORY);
    historyStack.redo = [];
    await persistHistory();

    await persist(`season-${year}`);
    state.wizardDraft = null;
    state.hubSeason = year;
    state.activeTab = 'hub';
    render();
    showToast(I.t('toast_season_saved', { year, count }), 'success');
  }

  // ==================== RENDER & EVENTS ====================
  function render() {
    updateHeaderAndSubnav();

    document.querySelectorAll('#mainNav .nav-tab').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.tab === state.activeTab);
    });

    const main = document.getElementById('mainContent');
    switch (state.activeTab) {
      case 'hub': main.innerHTML = renderHub(); break;
      case 'team': main.innerHTML = renderTeamStats(); break;
      case 'awards': main.innerHTML = renderAwards(); break;
      case 'single': main.innerHTML = renderSingleSeason(); break;
      case 'career': main.innerHTML = renderCareer(); break;
      case 'players': main.innerHTML = renderPlayers(); break;
      case 'hof': main.innerHTML = renderHallOfFame(); break;
      case 'history': main.innerHTML = renderHistory(); break;
      case 'import': main.innerHTML = renderImportPage(); break;
    }

    bindPageEvents();
  }

  function bindPageEvents() {
    const main = document.getElementById('mainContent');

    main.querySelectorAll('[data-open-player]').forEach(el => {
      el.addEventListener('click', () => openPlayerDrawer(el.dataset.openPlayer));
    });

    main.querySelectorAll('[data-sort-table]').forEach(el => {
      el.addEventListener('click', () => {
        toggleTableSort(el.dataset.sortTable, el.dataset.sortKey, el.dataset.sortDefault || 'desc');
      });
    });

    main.querySelectorAll('[data-nav-tab]').forEach(el => {
      el.addEventListener('click', () => navigateTab(el.dataset.navTab));
    });

    main.querySelectorAll('[data-hub-year]').forEach(el => {
      el.addEventListener('click', () => { state.hubSeason = Number(el.dataset.hubYear); render(); });
    });

    main.querySelectorAll('[data-jump-single]').forEach(el => {
      el.addEventListener('click', () => {
        const [role, cat] = el.dataset.jumpSingle.split(':');
        state.singleRole = role;
        state.singleCategory = cat;
        state.singleYear = 'all';
        navigateTab('single');
      });
    });

    main.querySelectorAll('[data-jump-single-year]').forEach(el => {
      el.addEventListener('click', () => {
        state.singleYear = el.dataset.jumpSingleYear;
        navigateTab('single');
      });
    });

    main.querySelectorAll('[data-jump-team-year]').forEach(el => {
      el.addEventListener('click', () => {
        state.teamSelectedYear = Number(el.dataset.jumpTeamYear);
        navigateTab('team');
      });
    });

    // Team Stats
    main.querySelectorAll('[data-team-select-year]').forEach(el => {
      el.addEventListener('click', () => { state.teamSelectedYear = Number(el.dataset.teamSelectYear); render(); });
    });
    main.querySelector('#addTeamSeasonBtn')?.addEventListener('click', () => openTeamSeasonModal(null));
    main.querySelectorAll('[data-edit-team-season]').forEach(el => {
      el.addEventListener('click', () => {
        const item = (db.teamSeasons || []).find(t => t.id === el.dataset.editTeamSeason);
        if (item) openTeamSeasonModal(item);
      });
    });
    main.querySelectorAll('[data-delete-team-season]').forEach(el => {
      el.addEventListener('click', async () => {
        if (!isEdit() || !confirm(I.t('confirm_delete_ts'))) return;
        await pushUndoSnapshot('Delete Team Season');
        db.teamSeasons = (db.teamSeasons || []).filter(t => t.id !== el.dataset.deleteTeamSeason);
        await persist();
        render();
        showToast(I.t('toast_deleted'));
      });
    });

    // Awards
    main.querySelector('#awardsYearSelect')?.addEventListener('change', (e) => { state.awardsYear = e.target.value; render(); });
    main.querySelector('#awardsSearchInput')?.addEventListener('input', (e) => { state.awardsSearch = e.target.value; render(); focusKeepCursor('#awardsSearchInput', e.target.value); });
    main.querySelector('#addAwardBtn')?.addEventListener('click', () => openAwardModal(null));

    main.querySelectorAll('[data-quick-add-award]').forEach(el => {
      el.addEventListener('click', () => {
        const [type, sub] = el.dataset.quickAddAward.split(':');
        openAwardModal(null, type, sub || '');
      });
    });
    main.querySelectorAll('[data-edit-award]').forEach(el => {
      el.addEventListener('click', () => {
        const item = db.awards.find(a => a.id === el.dataset.editAward);
        if (item) openAwardModal(item);
      });
    });
    main.querySelectorAll('[data-delete-award]').forEach(el => {
      el.addEventListener('click', async () => {
        if (!isEdit() || !confirm(I.t('confirm_delete_award'))) return;
        await pushUndoSnapshot('Delete Award');
        db.awards = db.awards.filter(a => a.id !== el.dataset.deleteAward);
        await persist();
        render();
        showToast(I.t('toast_deleted'));
      });
    });
    main.querySelectorAll('[data-as-view]').forEach(el => {
      el.addEventListener('click', () => { state.allStarView = el.dataset.asView; render(); });
    });

    // Single Season
    main.querySelectorAll('[data-single-role]').forEach(el => {
      el.addEventListener('click', () => { state.singleRole = el.dataset.singleRole; state.sorts.single.explicit = false; render(); });
    });
    main.querySelectorAll('[data-single-cat]').forEach(el => {
      el.addEventListener('click', () => { state.singleCategory = el.dataset.singleCat; state.sorts.single.explicit = false; render(); });
    });
    main.querySelector('#singleYearSelect')?.addEventListener('change', (e) => { state.singleYear = e.target.value; render(); });
    main.querySelector('#singleSearchInput')?.addEventListener('input', (e) => { state.singleSearch = e.target.value; render(); focusKeepCursor('#singleSearchInput', e.target.value); });
    main.querySelectorAll('[data-single-qual]').forEach(el => {
      el.addEventListener('click', () => { state.singleIncludeUnqualified = el.dataset.singleQual === 'all'; render(); });
    });
    main.querySelector('#singleSortSelect')?.addEventListener('change', (e) => {
      state.singleSortBy = e.target.value;
      const meta = S.getCategoryMeta('single', state.singleRole, state.singleCategory);
      state.sorts.single = { key: e.target.value, dir: e.target.value === 'year' ? 'desc' : meta.sortDir, explicit: true };
      render();
    });
    main.querySelector('#addSingleBtn')?.addEventListener('click', () => openSingleModal(null, state.singleRole, state.singleCategory));
    main.querySelector('#addSingleCurrentCatBtn')?.addEventListener('click', () => openSingleModal(null, state.singleRole, state.singleCategory));

    main.querySelectorAll('[data-edit-single]').forEach(el => {
      el.addEventListener('click', () => {
        const item = db.singleSeason.find(r => r.id === el.dataset.editSingle);
        if (item) openSingleModal(item);
      });
    });
    main.querySelectorAll('[data-delete-single]').forEach(el => {
      el.addEventListener('click', async () => {
        if (!isEdit() || !confirm(I.t('confirm_delete_single'))) return;
        await pushUndoSnapshot('Delete Single-Season Record');
        db.singleSeason = db.singleSeason.filter(r => r.id !== el.dataset.deleteSingle);
        await persist();
        render();
        showToast(I.t('toast_deleted'));
      });
    });

    // Career
    main.querySelectorAll('[data-career-role]').forEach(el => {
      el.addEventListener('click', () => { state.careerRole = el.dataset.careerRole; state.sorts.career.explicit = false; render(); });
    });
    main.querySelectorAll('[data-career-cat]').forEach(el => {
      el.addEventListener('click', () => { state.careerCategory = el.dataset.careerCat; state.sorts.career.explicit = false; render(); });
    });
    main.querySelector('#careerStatusSelect')?.addEventListener('change', (e) => { state.careerStatus = e.target.value; render(); });
    main.querySelector('#careerSearchInput')?.addEventListener('input', (e) => { state.careerSearch = e.target.value; render(); focusKeepCursor('#careerSearchInput', e.target.value); });
    main.querySelector('#addCareerBtn')?.addEventListener('click', () => openCareerModal(null, state.careerRole, state.careerCategory));
    main.querySelector('#addCareerCurrentCatBtn')?.addEventListener('click', () => openCareerModal(null, state.careerRole, state.careerCategory));

    main.querySelectorAll('[data-edit-career]').forEach(el => {
      el.addEventListener('click', () => {
        const item = db.career.find(r => r.id === el.dataset.editCareer);
        if (item) openCareerModal(item);
      });
    });
    main.querySelectorAll('[data-delete-career]').forEach(el => {
      el.addEventListener('click', async () => {
        if (!isEdit() || !confirm(I.t('confirm_delete_career'))) return;
        await pushUndoSnapshot('Delete Career Milestone');
        db.career = db.career.filter(r => r.id !== el.dataset.deleteCareer);
        await persist();
        render();
        showToast(I.t('toast_deleted'));
      });
    });

    // Players
    main.querySelector('#playersSearchInput')?.addEventListener('input', (e) => { state.playersSearch = e.target.value; render(); focusKeepCursor('#playersSearchInput', e.target.value); });
    main.querySelector('#playersSortSelect')?.addEventListener('change', (e) => {
      state.playersSort = e.target.value;
      state.sorts.players = { key: e.target.value, dir: e.target.value === 'name' ? 'asc' : 'desc', explicit: true };
      render();
    });

    // Hall of Fame
    main.querySelectorAll('[data-hof-filter]').forEach(el => {
      el.addEventListener('click', () => { state.hofFilter = el.dataset.hofFilter; render(); });
    });
    main.querySelector('#addHofBtn')?.addEventListener('click', () => openHofModal(null));
    main.querySelectorAll('[data-edit-hof]').forEach(el => {
      el.addEventListener('click', () => {
        const item = (db.hallOfFame || []).find(h => h.id === el.dataset.editHof);
        if (item) openHofModal(item);
      });
    });
    main.querySelectorAll('[data-delete-hof]').forEach(el => {
      el.addEventListener('click', async () => {
        if (!isEdit() || !confirm(I.t('confirm_delete_hof'))) return;
        await pushUndoSnapshot('Delete Hall of Fame Entry');
        db.hallOfFame = (db.hallOfFame || []).filter(h => h.id !== el.dataset.deleteHof);
        await persist();
        render();
        showToast(I.t('toast_deleted'));
      });
    });

    // History
    main.querySelector('#addWsBtn')?.addEventListener('click', () => openWsModal(null));
    main.querySelector('#addDraftBtn')?.addEventListener('click', () => openDraftModal(null));

    main.querySelectorAll('[data-edit-ws]').forEach(el => {
      el.addEventListener('click', () => {
        const item = db.worldSeries.find(w => w.id === el.dataset.editWs);
        if (item) openWsModal(item);
      });
    });
    main.querySelectorAll('[data-delete-ws]').forEach(el => {
      el.addEventListener('click', async () => {
        if (!isEdit() || !confirm(I.t('confirm_delete_ws'))) return;
        await pushUndoSnapshot('Delete World Series');
        db.worldSeries = db.worldSeries.filter(w => w.id !== el.dataset.deleteWs);
        await persist();
        render();
        showToast(I.t('toast_deleted'));
      });
    });
    main.querySelectorAll('[data-edit-draft]').forEach(el => {
      el.addEventListener('click', () => {
        const item = db.firstRoundPicks.find(p => p.id === el.dataset.editDraft);
        if (item) openDraftModal(item);
      });
    });
    main.querySelectorAll('[data-delete-draft]').forEach(el => {
      el.addEventListener('click', async () => {
        if (!isEdit() || !confirm(I.t('confirm_delete_draft'))) return;
        await pushUndoSnapshot('Delete 1st Round Pick');
        db.firstRoundPicks = db.firstRoundPicks.filter(p => p.id !== el.dataset.deleteDraft);
        await persist();
        render();
        showToast(I.t('toast_deleted'));
      });
    });

    // Import & Data + Undo/Redo
    main.querySelector('#lockedOpenSettingsBtn')?.addEventListener('click', openSettingsModal);
    main.querySelector('#importUndoBtn')?.addEventListener('click', performUndo);
    main.querySelector('#importRedoBtn')?.addEventListener('click', performRedo);
    main.querySelectorAll('[data-do-undo]').forEach(el => el.addEventListener('click', performUndo));
    main.querySelectorAll('[data-do-redo]').forEach(el => el.addEventListener('click', performRedo));
    main.querySelectorAll('[data-revert-history]').forEach(el => {
      el.addEventListener('click', () => revertToHistoryId(el.dataset.revertHistory));
    });
    main.querySelectorAll('[data-import-sub]').forEach(el => {
      el.addEventListener('click', () => { state.importSubTab = el.dataset.importSub; render(); scrollToTop(); });
    });

    // All Players Manager inside Import & Data
    main.querySelector('#playersMgrSearchInput')?.addEventListener('input', (e) => {
      state.playersMgrSearch = e.target.value;
      render();
      focusKeepCursor('#playersMgrSearchInput', e.target.value);
    });
    main.querySelectorAll('[data-mgr-tenure]').forEach(el => {
      el.addEventListener('click', () => {
        const prof = buildPlayerDirectory().find(p => p.name.toLowerCase() === el.dataset.mgrTenure.toLowerCase());
        if (prof) openTenureModal(prof);
      });
    });
    main.querySelectorAll('[data-mgr-rename]').forEach(el => {
      el.addEventListener('click', () => openRenamePlayerModal(el.dataset.mgrRename));
    });
    main.querySelectorAll('[data-mgr-add-award]').forEach(el => {
      el.addEventListener('click', () => {
        const [player, pos] = el.dataset.mgrAddAward.split('|');
        openAwardModal(null, 'all_star', '', { player, position: pos });
      });
    });
    main.querySelectorAll('[data-mgr-add-single]').forEach(el => {
      el.addEventListener('click', () => {
        const [player, role, pos] = el.dataset.mgrAddSingle.split('|');
        const defaultCat = role === 'pitcher' ? 'wins' : 'hr';
        openSingleModal(null, role, defaultCat, { player, position: pos });
      });
    });
    main.querySelectorAll('[data-mgr-add-career]').forEach(el => {
      el.addEventListener('click', () => {
        const [player, role, pos] = el.dataset.mgrAddCareer.split('|');
        const defaultCat = role === 'pitcher' ? 'so' : 'hr';
        openCareerModal(null, role, defaultCat, { player, position: pos });
      });
    });

    const w = state.wizardDraft;
    if (isEdit() && w && state.activeTab === 'import' && state.importSubTab === 'wizard') {
      const bindVal = (sel, setter) => {
        const el = main.querySelector(sel);
        if (el) el.addEventListener('input', (e) => setter(e.target.value));
      };
      const wizYearEl = main.querySelector('#wizYear');
      if (wizYearEl) {
        wizYearEl.addEventListener('change', (e) => {
          const parsedYr = Number(e.target.value);
          if (Number.isFinite(parsedYr) && parsedYr >= 2000) {
            w.year = parsedYr;
            render();
          }
        });
        wizYearEl.addEventListener('input', (e) => {
          const parsedYr = Number(e.target.value);
          if (Number.isFinite(parsedYr) && parsedYr >= 2000) {
            w.year = parsedYr;
          }
        });
      }
      main.querySelectorAll('[data-wiz-roster-chk]').forEach(el => {
        el.addEventListener('change', (e) => {
          const k = el.dataset.wizRosterChk;
          if (!w.rosterCheckMap) w.rosterCheckMap = {};
          w.rosterCheckMap[k] = e.target.checked;
          render();
        });
      });
      main.querySelector('#wizRosterCheckAll')?.addEventListener('click', () => {
        const returning = syncWizardRosterChecks(w);
        returning.forEach(p => { w.rosterCheckMap[p.name.toLowerCase()] = true; });
        render();
      });
      main.querySelector('#wizRosterUncheckAll')?.addEventListener('click', () => {
        const returning = syncWizardRosterChecks(w);
        returning.forEach(p => { w.rosterCheckMap[p.name.toLowerCase()] = false; });
        render();
      });
      bind162GamePair(
        main.querySelector('#wizTeamWins'),
        main.querySelector('#wizTeamLosses'),
        (newW, newL) => { w.teamWins = newW; w.teamLosses = newL; }
      );
      bindVal('#wizTeamPostseason', v => { w.teamPostseason = v; });

      const wizWsWinnerEl = main.querySelector('#wizWsWinner');
      const wizWsOppEl = main.querySelector('#wizWsOpponent');
      if (wizWsWinnerEl) {
        wizWsWinnerEl.addEventListener('change', (e) => {
          w.wsWinner = e.target.value;
          if (w.wsOpponent && resolveCanonicalTeamName(w.wsOpponent) === resolveCanonicalTeamName(w.wsWinner)) {
            w.wsOpponent = '';
          }
          if (wizWsOppEl) {
            wizWsOppEl.innerHTML = renderTeamSelectOptions(w.wsOpponent, {
              includeFranchise: !w.wsWinner || !isFranchiseTeam(w.wsWinner),
              excludeTeam: w.wsWinner
            });
          }
        });
      }
      if (wizWsOppEl) {
        wizWsOppEl.addEventListener('change', (e) => { w.wsOpponent = e.target.value; });
      }

      main.querySelector('#wizClearTop10Btn')?.addEventListener('click', () => { w.topPlayers = createEmptyTop10(); render(); });
      main.querySelector('#wizAddDraftRow')?.addEventListener('click', () => { w.drafts.push({ player: '', position: 'SP' }); render(); });
      main.querySelector('#wizAddAwardRow')?.addEventListener('click', () => { w.awards.push({ awardType: 'all_star', subPosition: '', player: '', position: '3B' }); render(); });
      main.querySelector('#wizAddSingleBatchBtn')?.addEventListener('click', () => { w.singleBatches.push({ role: 'batter', player: '', position: 'DH', qualified: true, stats: {} }); render(); });
      main.querySelector('#wizAddCareerBatchBtn')?.addEventListener('click', () => { w.careerBatches.push({ role: 'batter', player: '', position: '3B', span: '', stats: {} }); render(); });

      main.querySelectorAll('[data-wiz-top10]').forEach(el => {
        const [idx, field] = el.dataset.wizTop10.split(':');
        const evt = el.tagName === 'SELECT' ? 'change' : 'input';
        el.addEventListener(evt, (e) => { w.topPlayers[Number(idx)][field] = e.target.value; });
        if (field === 'player') {
          el.addEventListener('change', (e) => {
            const defs = getPlayerDefaults(e.target.value, 'all');
            if (defs) {
              w.topPlayers[Number(idx)].player = defs.canonicalName;
              if (defs.position) w.topPlayers[Number(idx)].position = defs.position;
              render();
            }
          });
        }
      });
      main.querySelectorAll('[data-wiz-draft]').forEach(el => {
        const [idx, field] = el.dataset.wizDraft.split(':');
        const evt = el.tagName === 'SELECT' ? 'change' : 'input';
        el.addEventListener(evt, (e) => { w.drafts[Number(idx)][field] = e.target.value; });
      });
      main.querySelectorAll('[data-wiz-rm-draft]').forEach(el => {
        el.addEventListener('click', () => { w.drafts.splice(Number(el.dataset.wizRmDraft), 1); render(); });
      });
      main.querySelectorAll('[data-wiz-award]').forEach(el => {
        const [idx, field] = el.dataset.wizAward.split(':');
        const evt = el.tagName === 'SELECT' ? 'change' : 'input';
        el.addEventListener(evt, (e) => {
          const row = w.awards[Number(idx)];
          row[field] = e.target.value;
          if (field === 'awardType' || field === 'subPosition') {
            if (field === 'awardType') {
              if (e.target.value === 'gold_glove') row.subPosition = 'P';
              else if (e.target.value === 'silver_slugger') row.subPosition = 'DH';
              else row.subPosition = '';
            }
            const awRole = getAwardRoleConstraint(row.awardType, row.subPosition);
            if (awRole === 'pitcher' && !isPitcherPos(row.position)) row.position = 'SP';
            if (awRole === 'batter' && isPitcherPos(row.position)) row.position = row.subPosition || 'DH';
            render();
          }
        });
        if (field === 'player') {
          el.addEventListener('change', (e) => {
            const row = w.awards[Number(idx)];
            const awRole = getAwardRoleConstraint(row.awardType, row.subPosition);
            const defs = getPlayerDefaults(e.target.value, awRole);
            if (defs) {
              row.player = defs.canonicalName;
              if (defs.position) row.position = defs.position;
              render();
            }
          });
        }
      });
      main.querySelectorAll('[data-wiz-rm-award]').forEach(el => {
        el.addEventListener('click', () => { w.awards.splice(Number(el.dataset.wizRmAward), 1); render(); });
      });

      // Single-Season Player Batch Cards
      main.querySelectorAll('[data-wiz-sbatch]').forEach(el => {
        const [idx, field] = el.dataset.wizSbatch.split(':');
        const evt = el.tagName === 'SELECT' ? 'change' : 'input';
        el.addEventListener(evt, (e) => {
          const card = w.singleBatches[Number(idx)];
          card[field] = e.target.value;
          if (field === 'role') {
            card.position = e.target.value === 'pitcher' ? 'SP' : 'DH';
            card.stats = {};
            if (!validatePlayerForRole(card.player, e.target.value)) card.player = '';
            render();
          }
        });
        if (field === 'player') {
          el.addEventListener('change', (e) => {
            const card = w.singleBatches[Number(idx)];
            const defs = getPlayerDefaults(e.target.value, card.role);
            if (defs) {
              card.player = defs.canonicalName;
              if (defs.position) card.position = defs.position;
              render();
            }
          });
        }
      });
      main.querySelectorAll('[data-wiz-sbatch-stat]').forEach(el => {
        const [idx, catId] = el.dataset.wizSbatchStat.split(':');
        el.addEventListener('input', (e) => {
          if (!w.singleBatches[Number(idx)].stats) w.singleBatches[Number(idx)].stats = {};
          w.singleBatches[Number(idx)].stats[catId] = e.target.value;
        });
      });
      main.querySelectorAll('[data-wiz-sbatch-unq]').forEach(el => {
        el.addEventListener('change', (e) => { w.singleBatches[Number(el.dataset.wizSbatchUnq)].qualified = !e.target.checked; });
      });
      main.querySelectorAll('[data-wiz-rm-sbatch]').forEach(el => {
        el.addEventListener('click', () => {
          w.singleBatches.splice(Number(el.dataset.wizRmSbatch), 1);
          if (!w.singleBatches.length) w.singleBatches.push({ role: 'batter', player: '', position: 'DH', qualified: true, stats: {} });
          render();
        });
      });

      // Career Player Batch Cards
      main.querySelectorAll('[data-wiz-cbatch]').forEach(el => {
        const [idx, field] = el.dataset.wizCbatch.split(':');
        const evt = el.tagName === 'SELECT' ? 'change' : 'input';
        el.addEventListener(evt, (e) => {
          const card = w.careerBatches[Number(idx)];
          card[field] = e.target.value;
          if (field === 'role') {
            card.position = e.target.value === 'pitcher' ? 'SP' : '3B';
            card.stats = {};
            if (!validatePlayerForRole(card.player, e.target.value)) card.player = '';
            render();
          }
        });
        if (field === 'player') {
          el.addEventListener('change', (e) => {
            const card = w.careerBatches[Number(idx)];
            const defs = getPlayerDefaults(e.target.value, card.role);
            if (defs) {
              card.player = defs.canonicalName;
              if (defs.position) card.position = defs.position;
              if (defs.span) card.span = defs.span;
              render();
            }
          });
        }
      });
      main.querySelectorAll('[data-wiz-cbatch-stat]').forEach(el => {
        const [idx, catId] = el.dataset.wizCbatchStat.split(':');
        el.addEventListener('input', (e) => {
          if (!w.careerBatches[Number(idx)].stats) w.careerBatches[Number(idx)].stats = {};
          w.careerBatches[Number(idx)].stats[catId] = e.target.value;
        });
      });
      main.querySelectorAll('[data-wiz-rm-cbatch]').forEach(el => {
        el.addEventListener('click', () => {
          w.careerBatches.splice(Number(el.dataset.wizRmCbatch), 1);
          if (!w.careerBatches.length) w.careerBatches.push({ role: 'batter', player: '', position: '3B', span: '', stats: {} });
          render();
        });
      });

      main.querySelector('#wizResetBtn')?.addEventListener('click', () => { state.wizardDraft = null; render(); });
      main.querySelector('#wizCommitBtn')?.addEventListener('click', commitSeasonWizard);
    }

    main.querySelector('#loadSampleTextBtn')?.addEventListener('click', () => {
      const ta = main.querySelector('#rawImportTextarea');
      if (ta) ta.value = P.exportToFranchiseText(db);
    });
    main.querySelector('#analyzeImportTextBtn')?.addEventListener('click', () => {
      const ta = main.querySelector('#rawImportTextarea');
      const raw = ta ? ta.value : '';
      if (!raw.trim()) { showToast(I.t('toast_paste_first'), 'error'); return; }
      const parsed = P.parseFranchiseText(raw);
      state.parsedPreview = { ...parsed, rawText: raw };
      render();
    });
    main.querySelector('#openFileImportBtn')?.addEventListener('click', async () => {
      if (!isEdit()) return;
      try {
        const res = await B.importFile();
        if (!res || !res.opened) return;
        if (res.extension === '.json') {
          const parsedJson = JSON.parse(res.content);
          if (!parsedJson || !Array.isArray(parsedJson.awards)) {
            showToast(I.t('toast_invalid_json'), 'error');
            return;
          }
          if (!confirm(I.t('confirm_json_replace', { file: res.fileName }))) return;
          await pushUndoSnapshot(`JSON Import (${res.fileName})`);
          await B.createBackup('before-json-import');
          db = parsedJson;
          await persist();
          state.activeTab = 'hub';
          render();
          showToast(I.t('toast_saved'), 'success');
        } else {
          const parsed = P.parseFranchiseText(res.content);
          state.parsedPreview = { ...parsed, rawText: res.content };
          render();
        }
      } catch (err) {
        showToast(err.message, 'error');
      }
    });
    main.querySelector('#applyImportMergeBtn')?.addEventListener('click', async () => {
      if (!isEdit() || !state.parsedPreview) return;
      await pushUndoSnapshot('Text Import (Merge)');
      await B.createBackup('before-text-merge');
      const { added, skipped } = mergeParsedData(state.parsedPreview, 'merge');
      await persist();
      state.parsedPreview = null;
      state.activeTab = 'hub';
      render();
      showToast(I.t('toast_merged', { added, skipped }), 'success');
    });
    main.querySelector('#applyImportReplaceBtn')?.addEventListener('click', async () => {
      if (!isEdit() || !state.parsedPreview) return;
      if (!confirm(I.t('confirm_text_replace'))) return;
      await pushUndoSnapshot('Text Import (Replace)');
      await B.createBackup('before-text-replace');
      const { added } = mergeParsedData(state.parsedPreview, 'replace');
      await persist();
      state.parsedPreview = null;
      state.activeTab = 'hub';
      render();
      showToast(I.t('toast_replaced', { added }), 'success');
    });

    main.querySelector('#exportJsonBtn')?.addEventListener('click', async () => {
      const safeName = (db.franchise?.teamName || 'Franchise').replace(/\s+/g, '_');
      const res = await B.exportJson(JSON.stringify(db, null, 2), `${safeName}_Franchise_Backup.json`);
      if (res?.saved) showToast(I.t('toast_json_exported'), 'success');
    });
    main.querySelector('#exportTextBtn')?.addEventListener('click', async () => {
      const safeName = (db.franchise?.teamName || 'Franchise').replace(/\s+/g, '_');
      const txt = P.exportToFranchiseText(db);
      const res = await B.exportText(txt, `${safeName}_Records.txt`);
      if (res?.saved) showToast(I.t('toast_txt_exported'), 'success');
    });
    main.querySelector('#manualBackupBtn')?.addEventListener('click', async () => {
      await B.createBackup('manual');
      showToast(I.t('toast_backup_ok'), 'success');
    });
    main.querySelector('#openDataFolderBtn')?.addEventListener('click', () => B.openDataFolder());
    main.querySelector('#resetSeedBtn')?.addEventListener('click', async () => {
      if (!isEdit() || !confirm(I.t('confirm_reset_seed'))) return;
      await pushUndoSnapshot('Restore Default Archive');
      await B.createBackup('before-reset');
      const lang = I.getLang();
      db = window.MLBSeed.buildInitialDatabase();
      db.franchise.language = lang;
      await persist();
      state.activeTab = 'hub';
      render();
      showToast(I.t('toast_saved'), 'success');
    });
  }

  function focusKeepCursor(selector, val) {
    const el = document.querySelector(selector);
    if (!el) return;
    el.focus();
    el.setSelectionRange(val.length, val.length);
  }

  // ==================== GLOBAL SHELL ====================
  function wireMobileSwipe() {
    let startX = 0;
    let startY = 0;
    let tracking = false;

    document.addEventListener('touchstart', (e) => {
      if (e.touches.length !== 1) return;
      if (!document.getElementById('playerDrawer').classList.contains('hidden')) return;
      if (!document.getElementById('modalOverlay').classList.contains('hidden')) return;
      const target = e.target;
      if (target.closest('.mlb-nav, .baseball-field-box, input, select, textarea')) return;
      const tw = target.closest('.table-wrap');
      if (tw && tw.scrollWidth > tw.clientWidth + 6) return;
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
      tracking = true;
    }, { passive: true });

    document.addEventListener('touchend', (e) => {
      if (!tracking || !e.changedTouches.length) return;
      tracking = false;
      const dx = e.changedTouches[0].clientX - startX;
      const dy = e.changedTouches[0].clientY - startY;
      if (Math.abs(dx) < 68 || Math.abs(dx) < Math.abs(dy) * 1.5) return;

      const idx = TAB_ORDER.indexOf(state.activeTab);
      if (idx < 0) return;
      if (dx < 0 && idx < TAB_ORDER.length - 1) {
        navigateTab(TAB_ORDER[idx + 1]);
      } else if (dx > 0 && idx > 0) {
        navigateTab(TAB_ORDER[idx - 1]);
      }
    }, { passive: true });
  }

  function wireGlobalShell() {
    document.querySelectorAll('#mainNav .nav-tab').forEach(btn => {
      btn.addEventListener('click', () => navigateTab(btn.dataset.tab));
    });

    document.getElementById('brandHomeBtn').addEventListener('click', () => navigateTab('hub'));

    document.getElementById('openSeasonWizardBtn').addEventListener('click', () => {
      if (!isEdit()) return;
      state.importSubTab = 'wizard';
      navigateTab('import');
    });

    wireMobileSwipe();

    document.getElementById('openSettingsBtn').addEventListener('click', openSettingsModal);
    document.getElementById('modeIndicatorPill').addEventListener('click', () => setEditMode(!isEdit(), true));
    document.getElementById('cloudSyncPill').addEventListener('click', () => syncPullFromCloud({ force: true, silent: false }));

    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible' && cloudConfig.enabled && cloudConfig.autoSync && Date.now() - lastPullCheckMs > 15000) {
        syncPullFromCloud({ force: false, silent: true });
      }
    });

    document.getElementById('modalCloseBtn').addEventListener('click', closeModal);
    document.getElementById('modalOverlay').addEventListener('click', (e) => {
      if (e.target.id === 'modalOverlay') closeModal();
    });
    document.getElementById('playerDrawerBackdrop').addEventListener('click', closePlayerDrawer);

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeModal();
        closePlayerDrawer();
      }
      const tag = (e.target?.tagName || '').toUpperCase();
      const inEditable = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
      if (isEdit() && !inEditable && (e.ctrlKey || e.metaKey)) {
        if (e.key.toLowerCase() === 'z' && !e.shiftKey) {
          e.preventDefault();
          performUndo();
        } else if (e.key.toLowerCase() === 'y' || (e.key.toLowerCase() === 'z' && e.shiftKey)) {
          e.preventDefault();
          performRedo();
        }
      }
    });

    const searchInput = document.getElementById('globalPlayerSearch');
    const dropdown = document.getElementById('globalSearchDropdown');

    searchInput.addEventListener('input', () => {
      const q = searchInput.value.trim();
      if (!q) {
        dropdown.classList.add('hidden');
        return;
      }
      const matches = buildPlayerDirectory()
        .filter(p => I.matchesPlayerQuery(p.name, q))
        .sort((a, b) => b.score - a.score)
        .slice(0, 7);

      if (!matches.length) {
        dropdown.innerHTML = `<div style="padding:10px 14px;font-size:12.5px;color:var(--text-muted);">${esc(I.t('no_search_results'))}</div>`;
      } else {
        dropdown.innerHTML = matches.map(p => `
          <button class="search-result-item" data-search-pick="${esc(p.name)}">
            <span class="search-result-name">${esc(I.displayPlayer(p.name))}</span>
            <span class="search-result-meta">${esc(p.positionsList.slice(0, 2).join('/'))} · ${esc(I.t('awards_count_meta', { count: p.totalAwardCount }))}</span>
          </button>
        `).join('');
        dropdown.querySelectorAll('[data-search-pick]').forEach(btn => {
          btn.addEventListener('click', () => {
            dropdown.classList.add('hidden');
            searchInput.value = '';
            openPlayerDrawer(btn.dataset.searchPick);
          });
        });
      }
      dropdown.classList.remove('hidden');
    });

    document.addEventListener('click', (e) => {
      if (!e.target.closest('.global-search-wrap')) {
        dropdown.classList.add('hidden');
      }
    });
  }

  // ==================== BOOTSTRAP ====================
  async function init() {
    wireGlobalShell();
    state.editMode = false; // Enforce View Mode on every app launch
    try {
      const res = await B.loadData();
      if (res && res.exists && res.data) {
        db = res.data;
        let migrated = false;
        if (!Array.isArray(db.teamSeasons) || db.teamSeasons.length === 0) {
          db.teamSeasons = window.MLBSeed.buildInitialTeamSeasons();
          migrated = true;
        }
        if (!Array.isArray(db.hallOfFame) || db.hallOfFame.length === 0) {
          db.hallOfFame = window.MLBSeed.buildInitialHallOfFame();
          migrated = true;
        }
        if (migrated) {
          await B.saveData(db, 'migrate-v8');
        }
      } else {
        db = window.MLBSeed.buildInitialDatabase();
        await B.saveData(db, 'initial-seed');
      }
      const histRes = await B.loadHistory();
      if (histRes && histRes.exists && histRes.history) {
        historyStack = {
          undo: Array.isArray(histRes.history.undo) ? histRes.history.undo.slice(-MAX_HISTORY) : [],
          redo: Array.isArray(histRes.history.redo) ? histRes.history.redo.slice(-MAX_HISTORY) : []
        };
      }
      const cloudRes = await B.loadCloudConfig();
      if (cloudRes && cloudRes.exists && cloudRes.config) {
        cloudConfig = { ...C.defaultConfig(), ...cloudRes.config };
      }
    } catch (err) {
      db = window.MLBSeed.buildInitialDatabase();
    }

    const savedLang = db?.franchise?.language === 'ko' ? 'ko' : 'en';
    I.setLang(savedLang);
    refreshPlayerDatalist();
    render();

    if (cloudConfig.enabled && cloudConfig.autoSync && cloudConfig.token && cloudConfig.gistId) {
      syncPullFromCloud({ force: false, silent: true });
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})();
