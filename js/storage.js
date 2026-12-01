/**
 * @fileoverview Storage Layer - Abstração para persistência de dados
 * Suporta: localStorage (rápido), IndexedDB (confiável), Firestore (nuvem)
 */

class StorageAdapter {
  constructor() {
    this.db = null;
    this.cloud = null;
    this.cloudReady = false;
    this.syncState = { busy: false, dirty: false, error: false };
    this.lastSync = {};
  }

  /**
   * Inicializa IndexedDB
   */
  async initIndexedDB() {
    return new Promise((resolve, reject) => {
      if (!window.indexedDB) return reject(new Error('IndexedDB unavailable'));
      
      const req = indexedDB.open('financas', 1);
      req.onupgradeneeded = (e) => {
        const db = e.target.result;
        db.createObjectStore('tx', { keyPath: 'id' });
        db.createObjectStore('kv');
      };
      
      req.onsuccess = () => {
        this.db = req.result;
        resolve();
      };
      req.onerror = () => reject(req.error);
    });
  }

  /**
   * Inicializa sincronização com Firestore
   */
  async initCloud() {
    if (!(window.claude && claude.use)) return;
    
    try {
      const [dbModule, userModule] = await Promise.all([
        claude.use('db'),
        claude.use('user')
      ]);
      
      if (!dbModule || !userModule) return;
      
      const userId = await userModule.id();
      if (!userId) return;
      
      this.cloud = dbModule.collection(`data/users/${userId}`);
      this.cloudReady = true;
    } catch (e) {
      console.warn('Cloud sync unavailable', e);
    }
  }

  /**
   * Salva estado local (IndexedDB + localStorage)
   */
  async saveLocal(txList, metadata) {
    const promises = [];

    // Salva em IndexedDB
    if (this.db) {
      promises.push(this._saveIDB(txList, metadata));
    }

    // Mirror em localStorage (backup)
    try {
      localStorage.setItem('fin_tx', JSON.stringify(txList));
      localStorage.setItem('fin_meta', JSON.stringify(metadata));
    } catch (e) {
      console.warn('localStorage unavailable', e);
    }

    await Promise.all(promises);
  }

  /**
   * Salva na nuvem (Firestore) com verificação de mudanças
   */
  async saveCloud(txList, metadata) {
    if (!this.cloudReady || this.syncState.busy) {
      this.syncState.dirty = true;
      return;
    }

    this.syncState.busy = true;
    try {
      const grouped = this._groupByMonth(txList);
      const metaStr = JSON.stringify(metadata);

      const ops = this._computeDiff(grouped, metaStr);
      
      // Aplica operações em sequência
      for (const op of ops) {
        await op();
      }

      this.syncState.error = false;
    } catch (e) {
      console.error('Cloud sync failed', e);
      this.syncState.error = true;
    } finally {
      this.syncState.busy = false;
      
      // Se houve mudanças durante sync, refaz
      if (this.syncState.dirty) {
        this.syncState.dirty = false;
        await this.saveCloud(txList, metadata);
      }
    }
  }

  /**
   * Carrega dados locais (IndexedDB ou fallback localStorage)
   */
  async loadLocal() {
    if (this.db) {
      return this._loadIDB();
    }

    // Fallback para localStorage
    try {
      const tx = JSON.parse(localStorage.getItem('fin_tx') || '[]');
      const meta = JSON.parse(localStorage.getItem('fin_meta') || '{}');
      return { tx, meta };
    } catch (e) {
      return { tx: [], meta: {} };
    }
  }

  /**
   * Carrega dados da nuvem
   */
  async loadCloud() {
    if (!this.cloudReady) return null;

    try {
      const docs = await this.cloud.get();
      const result = { tx: [], meta: {} };

      docs.docs.forEach(doc => {
        const data = doc.data() || {};
        if (doc.id === 'meta') {
          result.meta = data;
        } else if (doc.id.startsWith('m-')) {
          result.tx.push(...(data.tx || []));
        }
      });

      return result;
    } catch (e) {
      console.error('Cloud load failed', e);
      return null;
    }
  }

  /**
   * ===== PRIVADOS =====
   */

  async _saveIDB(txList, metadata) {
    return new Promise((resolve) => {
      try {
        const tx = this.db.transaction(['tx', 'kv'], 'readwrite');
        const txStore = tx.objectStore('tx');
        const kvStore = tx.objectStore('kv');

        txStore.clear();
        txList.forEach(t => txStore.put(t));
        kvStore.put(metadata, 'meta');

        tx.oncomplete = resolve;
        tx.onerror = resolve;
      } catch (e) {
        resolve();
      }
    });
  }

  async _loadIDB() {
    return new Promise((resolve) => {
      try {
        const tx = this.db.transaction(['tx', 'kv']);
        const txReq = tx.objectStore('tx').getAll();
        const metaReq = tx.objectStore('kv').get('meta');

        tx.oncomplete = () => {
          resolve({
            tx: txReq.result || [],
            meta: metaReq.result || {}
          });
        };
        tx.onerror = () => resolve({ tx: [], meta: {} });
      } catch (e) {
        resolve({ tx: [], meta: {} });
      }
    });
  }

  _groupByMonth(txList) {
    const grouped = {};
    txList.forEach(t => {
      const month = new Date(t.dt).toISOString().slice(0, 7);
      if (!grouped[month]) grouped[month] = [];
      grouped[month].push(t);
    });
    return grouped;
  }

  _computeDiff(grouped, metaStr) {
    const ops = [];
    
    Object.entries(grouped).forEach(([month, txList]) => {
      const canonical = this._canonicalize(txList);
      if (this.lastSync[month] !== canonical) {
        ops.push(async () => {
          await this.cloud.doc(month).set({ tx: txList });
          this.lastSync[month] = canonical;
        });
      }
    });

    // Deleta meses que não existem mais
    Object.keys(this.lastSync).forEach(month => {
      if (!grouped[month]) {
        ops.push(async () => {
          await this.cloud.doc(month).delete();
          delete this.lastSync[month];
        });
      }
    });

    // Salva metadados
    ops.push(async () => {
      await this.cloud.doc('meta').set(JSON.parse(metaStr));
    });

    return ops;
  }

  _canonicalize(txList) {
    return JSON.stringify(
      txList
        .sort((a, b) => a.id - b.id)
        .map(x => [x.id, x.t, x.d, x.v, x.c, x.dt])
    );
  }

  getStatus() {
    if (!this.cloudReady) {
      return '💾 Local (device only)';
    }
    if (this.syncState.busy) {
      return '☁️ Syncing...';
    }
    if (this.syncState.error) {
      return '⚠️ Sync failed';
    }
    return '☁️ Synced';
  }
}

// Singleton
const storage = new StorageAdapter();
