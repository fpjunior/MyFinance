/**
 * @fileoverview UI Components - Componentes reutilizáveis e renderers
 * Mantém DOM em sync com estado
 */

class UIComponent {
  constructor(elementId) {
    this.element = document.getElementById(elementId);
    this.isOpen = false;
  }

  /**
   * Renderiza componente
   */
  render(data) {
    if (!this.element) return;
    this.element.innerHTML = this.template(data);
    this.attach();
  }

  /**
   * Template - sobrescrever em subclasses
   */
  template(data) {
    return '';
  }

  /**
   * Atribui event listeners
   */
  attach() {}

  /**
   * Abre modal
   */
  open(data = {}) {
    if (!this.element) return;
    this.isOpen = true;
    this.element.style.display = 'flex';
    this.render(data);
  }

  /**
   * Fecha modal
   */
  close() {
    if (!this.element) return;
    this.isOpen = false;
    this.element.style.display = 'none';
  }

  /**
   * Toggle
   */
  toggle() {
    this.isOpen ? this.close() : this.open();
  }
}

class TransactionFormComponent extends UIComponent {
  constructor() {
    super('formCard');
    this.onSubmit = null;
    this.currentType = 'out';
  }

  open(type = 'out') {
    this.currentType = type;
    const title = type === 'in' ? 'Adicionar Receita' : 'Adicionar Despesa';
    super.open({ title, type });
  }

  template(data = {}) {
    const type = data.type || this.currentType || 'out';
    return `
      <div class="sheet">
        <div class="mh">
          <span class="t">${data.title || 'Nova transação'}</span>
          <button class="x" onclick="txForm.close()">×</button>
        </div>
        <div class="fb">
          <div class="seg">
            <button class="${type === 'out' ? 'on' : ''}" id="txTypeOut" onclick="document.getElementById('txTypeIn').classList.remove('on');this.classList.add('on');txForm.currentType='out'">Despesa</button>
            <button class="${type === 'in' ? 'on' : ''}" id="txTypeIn" onclick="document.getElementById('txTypeOut').classList.remove('on');this.classList.add('on');txForm.currentType='in'">Receita</button>
          </div>
          <input id="txDesc" placeholder="Descrição" maxlength="40">
          <input id="txVal" type="number" inputmode="decimal" step="0.01" placeholder="Valor (R$)">
          <label class="fld"><span>Data</span><input id="txDate" type="date"></label>
          <select id="txCat"></select>
          <button class="add" onclick="txForm.submit()">Adicionar</button>
        </div>
      </div>
    `;
  }

  attach() {
    const catEl = document.getElementById('txCat');

    // Preenche categorias
    const catType = this.currentType;
    const categories = state.state.categories[catType] || [];
    catEl.innerHTML = categories.map(c => `<option>${c}</option>`).join('');

    // Define data padrão
    const dateEl = document.getElementById('txDate');
    if (dateEl) {
      dateEl.valueAsDate = new Date();
    }
  }

  submit() {
    const type = this.currentType;
    const description = document.getElementById('txDesc').value;
    const value = document.getElementById('txVal').value;
    const category = document.getElementById('txCat').value;
    const date = document.getElementById('txDate').value;

    if (!description || !value || !category) {
      alert('Preencha todos os campos');
      return;
    }

    if (this.onSubmit) {
      this.onSubmit({ type, description, value, category, date });
    }

    this.close();
  }
}

class TransactionListComponent extends UIComponent {
  constructor() {
    super('list');
  }

  template(transactions = []) {
    if (!transactions.length) {
      return '<div class="mut">Nenhuma transação ainda.</div>';
    }

    return transactions.map(tx => `
      <div class="tx">
        <div class="d">
          <b>${tx.d}</b>
          <span class="mut">${tx.c}</span>
        </div>
        <span class="${tx.t === 'in' ? 'in' : 'out'}">
          ${tx.t === 'in' ? '+' : '−'}${formatCurrency(tx.v)}
        </span>
        <button class="x" onclick="txList.deleteItem(${tx.id})">×</button>
      </div>
    `).join('');
  }

  deleteItem(id) {
    state.removeTransaction(id);
    this.render(state.state.transactions);
  }
}

class SettlementComponent extends UIComponent {
  constructor() {
    super('acCard');
  }

  template(settlement = {}) {
    if (!settlement.settlements) {
      return '<div class="mut">Carregando acerto...</div>';
    }

    const { settlements, personTotals } = settlement;

    let html = '<div class="card gc">';
    
    if (settlements.length > 0) {
      html += settlements.map(s => `
        <div class="mut">${s.from} repassa para ${s.to}</div>
        <div class="gt">${formatCurrency(s.amount)}</div>
      `).join('');
    } else {
      html += '<div class="mut">Tudo acertado</div><div class="gt">R$ 0,00</div>';
    }

    html += '</div>';
    return html;
  }
}

class BudgetListComponent extends UIComponent {
  constructor() {
    super('orBody');
  }

  template(budgets = []) {
    if (!budgets.length) {
      return '<div class="mut">Nenhum orçamento criado. Crie um para planejar seus projetos.</div>';
    }

    return budgets.map(budget => {
      const progress = budgetService.getProgress(budget, []);
      return `
        <div class="cb" style="cursor: pointer">
          <div style="padding: 12px">
            <b>${budget.name}</b>
            <div class="bar" style="margin: 8px 0">
              <i style="width: ${progress.percentage}%; background: ${progress.isOverBudget ? 'var(--out)' : 'var(--ac)'}"></i>
            </div>
            <div class="mut" style="font-size: 12px">
              Gasto: ${formatCurrency(progress.spent)} / Limite: ${formatCurrency(budget.limit)}
            </div>
          </div>
        </div>
      `;
    }).join('');
  }
}

// Helpers
function formatCurrency(value) {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(value);
}

// Inicializa componentes
const txForm = new TransactionFormComponent();
const txList = new TransactionListComponent();
const settlement = new SettlementComponent();
const budgetList = new BudgetListComponent();
