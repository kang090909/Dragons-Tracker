window.MLBCloudSync = (() => {
  const GIST_FILENAME = 'mlb-franchise-tracker-data.json';
  const CODE_PREFIX = 'MLBSYNC1:';

  function defaultConfig() {
    return {
      enabled: false,
      token: '',
      gistId: '',
      autoSync: true,
      lastSyncedAt: null
    };
  }

  function authHeaders(token) {
    return {
      'Accept': 'application/vnd.github+json',
      'Authorization': `Bearer ${String(token || '').trim()}`,
      'Content-Type': 'application/json'
    };
  }

  async function push(db, config) {
    const token = String(config?.token || '').trim();
    if (!token) throw new Error('GitHub token is required.');

    const payload = {
      description: 'MLB The Show 26 Franchise Tracker (Private Cloud Sync)',
      public: false,
      files: {
        [GIST_FILENAME]: {
          content: JSON.stringify(db, null, 2)
        }
      }
    };

    const gistId = String(config?.gistId || '').trim();
    const url = gistId
      ? `https://api.github.com/gists/${encodeURIComponent(gistId)}`
      : 'https://api.github.com/gists';
    const method = gistId ? 'PATCH' : 'POST';

    const res = await fetch(url, {
      method,
      headers: authHeaders(token),
      body: JSON.stringify(payload),
      cache: 'no-store'
    });

    if (!res.ok) {
      let msg = `GitHub API error (${res.status})`;
      try {
        const errJson = await res.json();
        if (errJson?.message) msg = `${msg}: ${errJson.message}`;
      } catch { }
      throw new Error(msg);
    }

    const data = await res.json();
    return {
      gistId: data.id,
      updatedAt: data.updated_at || new Date().toISOString()
    };
  }

  async function pull(config) {
    const token = String(config?.token || '').trim();
    const gistId = String(config?.gistId || '').trim();
    if (!token || !gistId) throw new Error('GitHub token and Gist ID are required.');

    const res = await fetch(`https://api.github.com/gists/${encodeURIComponent(gistId)}`, {
      method: 'GET',
      headers: authHeaders(token),
      cache: 'no-store'
    });

    if (!res.ok) {
      let msg = `GitHub API error (${res.status})`;
      try {
        const errJson = await res.json();
        if (errJson?.message) msg = `${msg}: ${errJson.message}`;
      } catch { }
      throw new Error(msg);
    }

    const gist = await res.json();
    const file = gist?.files?.[GIST_FILENAME] || Object.values(gist?.files || {})[0];
    if (!file) throw new Error('Sync file not found inside Gist.');

    let rawContent = file.content;
    if (file.truncated && file.raw_url) {
      const rawRes = await fetch(file.raw_url, { cache: 'no-store' });
      if (!rawRes.ok) throw new Error('Failed to fetch truncated Gist content.');
      rawContent = await rawRes.text();
    }

    const parsed = JSON.parse(rawContent);
    if (!parsed || !Array.isArray(parsed.awards)) {
      throw new Error('Cloud file is not a valid Franchise Tracker archive.');
    }

    return {
      data: parsed,
      cloudUpdatedAt: parsed.updatedAt || gist.updated_at || null
    };
  }

  function encodeSyncCode(token, gistId) {
    const json = JSON.stringify({ t: String(token || '').trim(), g: String(gistId || '').trim() });
    return CODE_PREFIX + btoa(unescape(encodeURIComponent(json)));
  }

  function decodeSyncCode(code) {
    const raw = String(code || '').trim();
    if (!raw.startsWith(CODE_PREFIX)) return null;
    try {
      const b64 = raw.slice(CODE_PREFIX.length);
      const json = decodeURIComponent(escape(atob(b64)));
      const obj = JSON.parse(json);
      if (!obj || !obj.t || !obj.g) return null;
      return { token: String(obj.t).trim(), gistId: String(obj.g).trim() };
    } catch {
      return null;
    }
  }

  return {
    GIST_FILENAME,
    defaultConfig,
    push,
    pull,
    encodeSyncCode,
    decodeSyncCode
  };
})();
