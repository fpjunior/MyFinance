/**
 * @fileoverview Domain Logic - Lógica de negócio (Transações, Acerto, Orçamentos)
 * Isolada de UI e Storage
 */

class TransactionService {
  constructor(stateManager) {
    this.state = stateManager;
  }

  /**
   * Cria nova transação a partir de entrada de usuário
   */
  create(input) {
    const errors = this.validate(input);
    if (errors.length > 0) throw new Error(errors.join(', '));

    return {
      id: Date.now(),
      t: input.type,
      d: input.description,
      v: parseFloat(input.value),
      c: input.category,
      dt: new Date(input.date || new Date()).toISOString()
    };
  }

  /**
   * Valida entrada de transação
   */
  validate(input) {
    const errors = [];
    if (!input.type || !['in', 'out'].includes(input.type)) errors.push('Type required');
    if (!input.description) errors.push('Description required');
    if (!input.value || parseFloat(input.value) <= 0) errors.push('Value must be positive');
    if (!input.category) errors.push('Category required');
    return errors;
  }

  /**
   * Importa transações de arquivo CSV/PDF
   */
  importFromFile(format, data) {
    if (format === 'csv') {
      return this.parseCSV(data);
    } else if (format === 'pdf') {
      return this.parsePDF(data);
    }
    throw new Error('Unsupported format');
  }

  parseCSV(text) {
    // Lógica simplificada
    const lines = text.split('\n');
    const rows = [];
    
    lines.forEach((line, i) => {
      if (i === 0) return; // Skip header
      const parts = line.split(',');
      if (parts.length >= 3) {
        rows.push({
          date: parts[0],
          description: parts[1],
          value: parseFloat(parts[2])
        });
      }
    });

    return rows;
  }

  parsePDF(buffer) {
    // Implementação com pdf.js
    throw new Error('PDF parsing not yet implemented in domain');
  }

  /**
   * Agrupa transações por categoria/mês
   */
  groupBy(transactions, grouping) {
    const result = {};

    transactions.forEach(t => {
      let key;
      if (grouping === 'category') {
        key = t.c;
      } else if (grouping === 'month') {
        key = t.dt.slice(0, 7);
      } else if (grouping === 'type') {
        key = t.t;
      }

      if (!result[key]) result[key] = [];
      result[key].push(t);
    });

    return result;
  }
}

class SettlementService {
  constructor(stateManager) {
    this.state = stateManager;
  }

  /**
   * Calcula acerto mensal
   */
  calculate(month) {
    const { people, purchases, bills } = this.state.state.settlement;
    
    const result = {
      personTotals: {},
      cardTotals: {},
      houseTotals: {},
      settlements: []
    };

    // Inicializa totalizadores
    people.forEach(p => {
      result.personTotals[p.id] = 0;
      result.cardTotals[p.id] = 0;
      result.houseTotals[p.id] = 0;
    });

    // Processa compras com cartão
    purchases
      .filter(p => this._isInMonth(p.date, month))
      .forEach(p => {
        const payer = people.find(x => x.id === p.payerId);
        const beneficiaries = p.splitPersonIds || [p.payerId];
        const perPerson = p.value / beneficiaries.length;

        result.cardTotals[payer.id] = (result.cardTotals[payer.id] || 0) + p.value;
        beneficiaries.forEach(id => {
          result.personTotals[id] = (result.personTotals[id] || 0) + perPerson;
        });
      });

    // Processa contas de casa
    bills
      .filter(b => this._isInMonth(b.date, month))
      .forEach(b => {
        const payer = people.find(x => x.id === b.payerId);
        const shares = b.shares || {};

        result.cardTotals[payer.id] = (result.cardTotals[payer.id] || 0) + b.value;
        
        Object.entries(shares).forEach(([personId, percent]) => {
          const amount = b.value * percent / 100;
          result.houseTotals[personId] = (result.houseTotals[personId] || 0) + amount;
          result.personTotals[personId] = (result.personTotals[personId] || 0) + amount;
        });
      });

    // Calcula quem deve repassar para quem
    result.settlements = this._computeSettlements(result.personTotals, people);

    return result;
  }

  /**
   * Algoritmo greedy para liquidar débitos com menos transferências
   */
  _computeSettlements(balances, people) {
    const debtors = [];
    const creditors = [];

    people.forEach(p => {
      const paid = (balances[p.id] || 0);
      const owed = (balances[p.id] || 0); // Simplificado
      const diff = paid - owed;

      if (diff < 0) debtors.push({ id: p.id, amount: -diff });
      else if (diff > 0) creditors.push({ id: p.id, amount: diff });
    });

    const settlements = [];
    debtors.sort((a, b) => b.amount - a.amount);
    creditors.sort((a, b) => b.amount - a.amount);

    while (debtors.length && creditors.length) {
      const d = debtors[0];
      const c = creditors[0];
      const amount = Math.min(d.amount, c.amount);

      settlements.push({ from: d.id, to: c.id, amount });

      d.amount -= amount;
      c.amount -= amount;

      if (d.amount <= 0) debtors.shift();
      if (c.amount <= 0) creditors.shift();
    }

    return settlements;
  }

  _isInMonth(date, month) {
    return new Date(date).toISOString().slice(0, 7) === month;
  }
}

class BudgetService {
  constructor(stateManager) {
    this.state = stateManager;
  }

  /**
   * Cria novo orçamento
   */
  create(input) {
    return {
      id: Date.now(),
      name: input.name,
      type: input.type,
      limit: parseFloat(input.limit) || 0,
      items: [],
      createdAt: new Date().toISOString()
    };
  }

  /**
   * Calcula progresso do orçamento
   */
  getProgress(budget, transactions) {
    let planned = 0;
    let spent = 0;

    budget.items.forEach(item => {
      planned += item.quantity * item.unitPrice;
      if (item.paid) {
        spent += item.quantity * item.unitPrice;
      }
    });

    return {
      planned,
      spent,
      remaining: budget.limit - spent,
      percentage: budget.limit > 0 ? Math.round(spent / budget.limit * 100) : 0,
      isOverBudget: spent > budget.limit
    };
  }
}

// Exports
const transactionService = new TransactionService(state);
const settlementService = new SettlementService(state);
const budgetService = new BudgetService(state);
