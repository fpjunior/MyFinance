/**
 * @fileoverview Application Bootstrap - Inicializa e conecta todos os módulos
 */

class Application {
  constructor() {
    this.initialized = false;
  }

  /**
   * Inicializa toda a aplicação
   */
  async init() {
    try {
      console.log('🚀 Inicializando Minhas Finanças...');

      // 1. Inicializa storage
      await this._initStorage();
      console.log('✓ Storage pronto');

      // 2. Inicializa estado
      await this._initState();
      console.log('✓ Estado carregado');

      // 3. Inicializa UI
      this._initUI();
      console.log('✓ UI pronta');

      // 4. Restaura sessão
      this._restoreSession();
      console.log('✓ Sessão restaurada');

      this.initialized = true;
      console.log('✅ Aplicação pronta!');

      return this;
    } catch (error) {
      console.error('❌ Erro ao inicializar:', error);
      this._showError(error.message);
      throw error;
    }
  }

  async _initStorage() {
    // Tenta IndexedDB
    try {
      await storage.initIndexedDB();
    } catch (e) {
      console.warn('⚠️ IndexedDB indisponível, usando localStorage');
    }

    // Inicializa cloud (opcional)
    await storage.initCloud();
  }

  async _initState() {
    await state.init();

    // Subscreve a mudanças principais
    state.subscribe('transactions', (txs) => {
      txList.render(txs);
      this._updateDashboard();
    });

    state.subscribe('categories', () => {
      txForm.attach();
    });
  }

  _initUI() {
    // Setup event handlers
    txForm.onSubmit = (input) => {
      try {
        const tx = transactionService.create(input);
        state.addTransaction(tx);
      } catch (error) {
        alert('Erro: ' + error.message);
      }
    };

    // Initial render
    this.render();
  }

  _restoreSession() {
    // Restaura view atual
    try {
      const lastView = localStorage.getItem('app_lastView') || 'home';
      this.goToView(lastView);
    } catch (e) {
      this.goToView('home');
    }

    // Restaura seções abertas
    document.querySelectorAll('.section').forEach(el => {
      const id = el.id;
      try {
        const isOpen = localStorage.getItem(`section_${id}`) !== '0';
        if (isOpen) el.classList.remove('closed');
      } catch (e) {}
    });
  }

  /**
   * Renderiza tela inicial
   */
  render() {
    const { balance, income, expense } = state.getBalance();

    document.getElementById('bal').textContent = formatCurrency(balance);
    document.getElementById('bal').style.color = balance < 0 ? 'var(--out)' : 'var(--tx)';
    document.getElementById('tin').textContent = formatCurrency(income);
    document.getElementById('tout').textContent = formatCurrency(expense);

    // Renderiza últimas transações
    const recent = state.state.transactions.slice(0, 4);
    txList.render(recent);
  }

  _updateDashboard() {
    // Recalcula estatísticas
    const { income, expense } = state.getBalance();
    const transactions = state.getTransactions({ type: 'out' });
    const byCategory = transactionService.groupBy(transactions, 'category');

    // Atualiza cards de categoria
    Object.entries(byCategory).forEach(([cat, txs]) => {
      const total = txs.reduce((sum, t) => sum + t.v, 0);
      // Renderiza no dashboard
    });
  }

  /**
   * Abre formulário de transação
   */
  openTransactionForm(type) {
    txForm.open(type);
  }

  /**
   * Inicia entrada por voz
   */
  startVoiceInput() {
    console.log('🎤 Entrada por voz iniciada');
    // TODO: Implementar voice input
    alert('Função de voz em desenvolvimento');
  }

  /**
   * Abre diálogo de backup
   */
  openBackup() {
    console.log('🗄️ Abrindo backup');
    alert('Função de backup em desenvolvimento');
  }

  /**
   * Fecha diálogo de backup
   */
  closeBackup() {
    console.log('Fechando backup');
  }

  /**
   * Gera relatório
   */
  generateReport(format) {
    console.log(`📄 Gerando relatório em ${format}`);
    alert(`Relatório em ${format} em desenvolvimento`);
  }

  /**
   * Mostra modo apresentação
   */
  showDemo() {
    console.log('🎭 Modo apresentação');
    alert('Modo apresentação em desenvolvimento');
  }

  /**
   * Alterna visibilidade do saldo
   */
  toggleBalance() {
    const bal = document.getElementById('bal');
    if (bal) {
      bal.style.opacity = bal.style.opacity === '0.5' ? '1' : '0.5';
    }
  }

  /**
   * Navega entre views
   */
  goToView(viewName) {
    ['home', 'list', 'stats', 'settlement', 'budget'].forEach(name => {
      const el = document.getElementById(`tab-${name}`);
      if (el) el.style.display = name === viewName ? 'block' : 'none';
    });

    try {
      localStorage.setItem('app_lastView', viewName);
    } catch (e) {}
  }

  /**
   * Mostra erro ao usuário
   */
  _showError(message) {
    const errorEl = document.getElementById('error');
    if (errorEl) {
      errorEl.textContent = message;
      errorEl.style.display = 'block';
      setTimeout(() => {
        errorEl.style.display = 'none';
      }, 5000);
    }
  }
}

// Singleton
const app = new Application();

// Auto-init quando DOM está pronto
document.addEventListener('DOMContentLoaded', () => {
  app.init().catch(console.error);
});

// Export para uso global
window.app = app;
