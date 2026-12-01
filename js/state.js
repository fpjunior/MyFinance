/**
 * @fileoverview State Management - Gerência estado global (transações, categorias, etc)
 * Implementa padrão Observer para reatividade
 */

class StateManager {
  constructor() {
    // Estado principal
    this.state = {
      transactions: [],
      categories: { in: [], out: [] },
      fixedAccounts: [],
      settlement: { people: [], purchases: [], bills: [], budgets: [] },
      security: { locked: false, user: null },
      ui: { currentView: 'home', openSections: {} }
    };

    // Listeners para mudanças de estado
    this.listeners = new Map();
  }

  /**
   * Inicializa estado a partir do storage
   */
  async init() {
    const { tx, meta } = await storage.loadLocal();
    
    this.state.transactions = tx || [];
    this.state.categories = meta.categories || { in: ['Salário', 'Freelance', 'Investimentos', 'Outros'], out: ['Alimentação', 'Moradia', 'Transporte', 'Lazer', 'Saúde', 'Outros'] };
    this.state.fixedAccounts = meta.fixedAccounts || [];
    this.state.settlement = meta.settlement || { people: [], purchases: [], bills: [], budgets: [] };
    this.state.security = meta.security || { locked: false, user: null };

    // Merge com dados da nuvem
    const cloudData = await storage.loadCloud();
    if (cloudData) {
      this.mergeCloud(cloudData);
    }

    this.notify('state-ready');
  }

  /**
   * Subscreve a mudanças em uma parte do estado
   */
  subscribe(path, callback) {
    if (!this.listeners.has(path)) {
      this.listeners.set(path, []);
    }
    this.listeners.get(path).push(callback);

    // Retorna função para desinscrever
    return () => {
      const list = this.listeners.get(path);
      list.splice(list.indexOf(callback), 1);
    };
  }

  /**
   * Notifica listeners de mudanças
   */
  notify(path, data = null) {
    if (this.listeners.has(path)) {
      this.listeners.get(path).forEach(cb => cb(data));
    }
  }

  /**
   * Atualiza estado (imutável)
   */
  updateState(path, value) {
    const parts = path.split('.');
    let obj = this.state;
    
    for (let i = 0; i < parts.length - 1; i++) {
      obj = obj[parts[i]];
    }
    
    obj[parts[parts.length - 1]] = value;
    this.notify(path, value);
  }

  /**
   * Adiciona transação
   */
  addTransaction(tx) {
    tx.id = tx.id || Date.now();
    this.state.transactions.unshift(tx);
    this.notify('transactions', this.state.transactions);
    this.save();
  }

  /**
   * Remove transação
   */
  removeTransaction(id) {
    this.state.transactions = this.state.transactions.filter(t => t.id !== id);
    this.notify('transactions', this.state.transactions);
    this.save();
  }

  /**
   * Adiciona categoria
   */
  addCategory(type, name) {
    if (this.state.categories[type] && this.state.categories[type].indexOf(name) < 0) {
      this.state.categories[type].push(name);
      this.notify('categories', this.state.categories);
      this.save();
    }
  }

  /**
   * Salva estado combinado (local + nuvem)
   */
  async save() {
    const metadata = {
      categories: this.state.categories,
      fixedAccounts: this.state.fixedAccounts,
      settlement: this.state.settlement,
      security: this.state.security
    };

    await Promise.all([
      storage.saveLocal(this.state.transactions, metadata),
      storage.saveCloud(this.state.transactions, metadata)
    ]);
  }

  /**
   * Merge com dados da nuvem
   */
  mergeCloud(cloudData) {
    // Merge transactions (evita duplicatas)
    const have = new Set(this.state.transactions.map(t => t.id));
    cloudData.tx.forEach(t => {
      if (!have.has(t.id)) {
        this.state.transactions.push(t);
        have.add(t.id);
      }
    });

    // Merge categorias
    if (cloudData.meta.categories) {
      ['in', 'out'].forEach(k => {
        cloudData.meta.categories[k].forEach(cat => {
          if (this.state.categories[k].indexOf(cat) < 0) {
            this.state.categories[k].push(cat);
          }
        });
      });
    }

    this.notify('state-merged');
  }

  /**
   * Getter para dados computados
   */
  getBalance() {
    let income = 0, expense = 0;
    this.state.transactions.forEach(t => {
      if (t.t === 'in') income += t.v;
      else expense += t.v;
    });
    return { income, expense, balance: income - expense };
  }

  /**
   * Getter para transações filtradas
   */
  getTransactions(filter = {}) {
    let result = this.state.transactions;

    if (filter.type) {
      result = result.filter(t => t.t === filter.type);
    }
    if (filter.category) {
      result = result.filter(t => t.c === filter.category);
    }
    if (filter.month) {
      result = result.filter(t => t.dt.slice(0, 7) === filter.month);
    }
    if (filter.search) {
      const term = filter.search.toLowerCase();
      result = result.filter(t => 
        t.d.toLowerCase().includes(term) || t.c.toLowerCase().includes(term)
      );
    }

    return result;
  }
}

// Singleton
const state = new StateManager();
