window.MLBBridge = (() => {
  const isDesktopHost = Boolean(window.chrome && window.chrome.webview);
  const LOCAL_STORAGE_KEY = 'mlb_franchise_tracker_v1';
  const LOCAL_HISTORY_KEY = 'mlb_franchise_history_v1';
  const LOCAL_CLOUD_KEY = 'mlb_franchise_cloud_v1';
  const pending = new Map();
  let seq = 0;

  if (isDesktopHost) {
    window.chrome.webview.addEventListener('message', (event) => {
      const msg = typeof event.data === 'string' ? JSON.parse(event.data) : event.data;
      if (!msg || !msg.requestId) return;
      const entry = pending.get(msg.requestId);
      if (!entry) return;
      pending.delete(msg.requestId);
      if (msg.ok) {
        entry.resolve(msg.payload);
      } else {
        entry.reject(new Error(msg.error || 'Desktop bridge request failed'));
      }
    });
  }

  function invoke(action, params = {}) {
    if (!isDesktopHost) {
      return handleFallback(action, params);
    }
    return new Promise((resolve, reject) => {
      const requestId = `req_${++seq}_${Date.now()}`;
      pending.set(requestId, { resolve, reject });
      window.chrome.webview.postMessage({ requestId, action, ...params });
    });
  }

  async function handleFallback(action, params) {
    switch (action) {
      case 'loadData': {
        const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
        return {
          exists: Boolean(raw),
          data: raw ? JSON.parse(raw) : null,
          dataPath: 'Browser localStorage'
        };
      }
      case 'saveData': {
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(params.payload));
        return { savedAt: new Date().toLocaleString(), dataPath: 'Browser localStorage' };
      }
      case 'loadHistory': {
        const raw = localStorage.getItem(LOCAL_HISTORY_KEY);
        return { exists: Boolean(raw), history: raw ? JSON.parse(raw) : null };
      }
      case 'saveHistory': {
        localStorage.setItem(LOCAL_HISTORY_KEY, JSON.stringify(params.payload));
        return { ok: true };
      }
      case 'loadCloudConfig': {
        const raw = localStorage.getItem(LOCAL_CLOUD_KEY);
        return { exists: Boolean(raw), config: raw ? JSON.parse(raw) : null };
      }
      case 'saveCloudConfig': {
        localStorage.setItem(LOCAL_CLOUD_KEY, JSON.stringify(params.payload));
        return { ok: true };
      }
      case 'exportJson': {
        downloadBlob(params.content, params.defaultName || 'franchise-backup.json', 'application/json');
        return { saved: true, filePath: params.defaultName };
      }
      case 'exportText': {
        downloadBlob(params.content, params.defaultName || 'NC_Dragons_Records.txt', 'text/plain');
        return { saved: true, filePath: params.defaultName };
      }
      case 'importFile': {
        return pickFileInBrowser();
      }
      case 'createBackup':
        return { backupPath: 'localStorage snapshot' };
      case 'openDataFolder':
        return { opened: false };
      case 'setWindowTitle':
        document.title = params.title || document.title;
        return { ok: true };
      default:
        return { ok: true };
    }
  }

  function pickFileInBrowser() {
    return new Promise((resolve) => {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = '.json,.txt,application/json,text/plain';
      input.style.display = 'none';
      document.body.appendChild(input);

      input.addEventListener('change', () => {
        const file = input.files && input.files[0];
        input.remove();
        if (!file) {
          resolve({ opened: false });
          return;
        }
        const reader = new FileReader();
        reader.onload = () => {
          const name = file.name || '';
          const dotIdx = name.lastIndexOf('.');
          const ext = dotIdx >= 0 ? name.slice(dotIdx).toLowerCase() : '.txt';
          resolve({
            opened: true,
            fileName: name,
            extension: ext,
            content: String(reader.result || '')
          });
        };
        reader.onerror = () => resolve({ opened: false });
        reader.readAsText(file, 'UTF-8');
      });

      input.click();
    });
  }

  function downloadBlob(content, filename, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return {
    isDesktopHost,
    loadData: () => invoke('loadData'),
    saveData: (payload, backupReason = null) => invoke('saveData', { payload, backupReason }),
    loadHistory: () => invoke('loadHistory'),
    saveHistory: (payload) => invoke('saveHistory', { payload }),
    loadCloudConfig: () => invoke('loadCloudConfig'),
    saveCloudConfig: (payload) => invoke('saveCloudConfig', { payload }),
    createBackup: (reason = 'manual') => invoke('createBackup', { reason }),
    exportJson: (content, defaultName) => invoke('exportJson', { content, defaultName }),
    exportText: (content, defaultName) => invoke('exportText', { content, defaultName }),
    importFile: () => invoke('importFile'),
    openDataFolder: () => invoke('openDataFolder'),
    setWindowTitle: (title) => invoke('setWindowTitle', { title })
  };
})();
