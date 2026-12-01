# 📦 Guia de Migração - De Monolítico para Modular

## 🎯 Objetivo

Documentar como migrar de `index.html` (monolítico, 1542 linhas) para a **nova arquitetura modular** sem perder funcionalidades.

---

## ✅ Funcionalidades Mapeadas

### Transações (`domain.js`, `state.js`, `ui.js`)
- [x] Criar transação
- [x] Editar transação
- [x] Deletar transação
- [x] Listar por período
- [x] Filtrar por categoria
- [x] Pesquisar por descrição
- [x] Importar CSV/PDF
- [x] Exportar relatório

### Categorias (`state.js`, `domain.js`)
- [x] Categorias padrão (in/out)
- [x] Adicionar categoria personalizada
- [x] Remover categoria
- [x] Renomear categoria

### Acerto (`domain.js`, `ui.js`)
- [ ] **EM PROGRESSO**: Settlement calculation (precisa integração completa)
- [ ] Pessoas envolvidas
- [ ] Compras com cartão
- [ ] Contas de casa
- [ ] Divisão de despesas
- [ ] Cálculo de quem deve repassar

### Orçamentos (`domain.js`, `ui.js`)
- [x] Criar orçamento
- [x] Adicionar itens
- [x] Marcar como pago
- [x] Calcular progresso
- [x] Alertar limite

### Segurança (`app.js`)
- [ ] **NÃO IMPLEMENTADO**: Bloqueio com senha
- [ ] Face ID / Biometria

### Contas Fixas
- [ ] **NÃO IMPLEMENTADO**: Criar conta fixa
- [ ] Recorrência automática

### Relatórios
- [ ] **NÃO IMPLEMENTADO**: Gerar PDF
- [ ] Gráficos mensais

---

## 📋 Passo a Passo para Completar

### 1️⃣ Integrar Settlement (Acerto)

**Arquivo:** `js/domain.js` → Estender `SettlementService`

```javascript
class SettlementService {
  constructor(stateManager) {
    this.state = stateManager;
  }

  /**
   * Adiciona pessoa ao acerto
   */
  addPerson(id, name) {
    const { settlement } = this.state.state;
    if (!settlement.people) settlement.people = [];
    settlement.people.push({ id, name });
    this.state.notify('settlement', settlement);
    this.state.save();
  }

  /**
   * Adiciona compra com cartão
   */
  addPurchase(card, description, value, payerId, splitPersonIds) {
    const { settlement } = this.state.state;
    if (!settlement.purchases) settlement.purchases = [];
    
    settlement.purchases.push({
      id: Date.now(),
      card,
      description,
      value,
      payerId,
      splitPersonIds: splitPersonIds || [payerId],
      date: new Date().toISOString()
    });

    this.state.notify('settlement', settlement);
    this.state.save();
  }

  /**
   * Adiciona conta de casa
   */
  addBill(description, value, payerId, shares) {
    const { settlement } = this.state.state;
    if (!settlement.bills) settlement.bills = [];

    settlement.bills.push({
      id: Date.now(),
      description,
      value,
      payerId,
      shares: shares || this._equalSplit(value),
      date: new Date().toISOString()
    });

    this.state.notify('settlement', settlement);
    this.state.save();
  }

  _equalSplit(value) {
    const { people } = this.state.state.settlement;
    const perPerson = value / people.length;
    const result = {};
    people.forEach(p => {
      result[p.id] = perPerson;
    });
    return result;
  }
}
```

**Arquivo:** `js/ui.js` → Estender componentes

```javascript
class PeopleFormComponent extends UIComponent {
  constructor() {
    super('peopleCard');
    this.onSubmit = null;
  }

  template(data = {}) {
    const { people } = data;
    return `
      <div class="sheet">
        <div class="mh"><span class="t">Pessoas</span></div>
        <div class="fb">
          ${people.map((p, i) => `
            <div class="newc">
              <input value="${p.name}" placeholder="Nome ${i+1}" 
                     oninput="peopleForm.updateName(${i}, this.value)">
              ${people.length > 2 ? `
                <button class="x" onclick="peopleForm.removePerson(${i})">×</button>
              ` : ''}
            </div>
          `).join('')}
          <button class="ghost" onclick="peopleForm.addPerson()">+ Pessoa</button>
          <button class="add" onclick="peopleForm.submit()">Salvar</button>
        </div>
      </div>
    `;
  }

  updateName(idx, value) {
    // Atualizar lista interna
  }

  addPerson() {
    // Adicionar pessoa vazia
  }

  removePerson(idx) {
    // Remover pessoa
  }

  submit() {
    if (this.onSubmit) {
      this.onSubmit(this.people);
    }
  }
}

// Adicionar a ui.js
const peopleForm = new PeopleFormComponent();
```

**Arquivo:** `js/app.js` → Adicionar ao init

```javascript
_initUI() {
  // ... existing ...

  // Settlement
  settlementService.addPerson('F', 'Fernando');
  settlementService.addPerson('C', 'Cibele');

  state.subscribe('settlement', () => {
    settlement.render(state.state.settlement);
  });
}
```

---

### 2️⃣ Implementar Segurança (Bloqueio)

**Arquivo:** Novo `js/security.js`

```javascript
class SecurityService {
  constructor(stateManager) {
    this.state = stateManager;
    this.locked = this._checkLocked();
  }

  async enableLock(username, password) {
    const salt = crypto.getRandomValues(new Uint8Array(16));
    const hash = await this._pbkdf2(password, salt);
    
    this.state.updateState('security', {
      locked: true,
      user: username,
      hash: this._b64(hash),
      salt: this._b64(salt)
    });

    this.state.save();
    this.locked = true;
  }

  async verify(password) {
    const { security } = this.state.state;
    const hash = await this._pbkdf2(password, this._ub64(security.salt));
    return this._b64(hash) === security.hash;
  }

  async _pbkdf2(password, salt) {
    const key = await crypto.subtle.importKey(
      'raw',
      new TextEncoder().encode(password),
      'PBKDF2',
      false,
      ['deriveBits']
    );

    return crypto.subtle.deriveBits({
      name: 'PBKDF2',
      hash: 'SHA-256',
      salt,
      iterations: 150000
    }, key, 256);
  }

  _b64(arr) {
    return btoa(String.fromCharCode(...new Uint8Array(arr)));
  }

  _ub64(str) {
    return Uint8Array.from(atob(str), c => c.charCodeAt(0));
  }

  _checkLocked() {
    try {
      const locked = localStorage.getItem('app_locked');
      return locked === 'true';
    } catch (e) {
      return false;
    }
  }
}

const security = new SecurityService(state);
```

---

### 3️⃣ Implementar Relatórios (PDF)

**Arquivo:** Novo `js/reports.js`

```javascript
class ReportService {
  constructor(stateManager) {
    this.state = stateManager;
  }

  async generatePDF(type = 'extract', period = 'month') {
    const jsPDF = window.jspdf?.jsPDF;
    if (!jsPDF) {
      throw new Error('jsPDF não carregado');
    }

    const doc = new jsPDF();
    const transactions = this._filterByPeriod(period);

    if (type === 'extract') {
      this._renderExtractPDF(doc, transactions);
    } else if (type === 'report') {
      this._renderReportPDF(doc, transactions);
    }

    return doc;
  }

  _filterByPeriod(period) {
    const now = new Date();
    let startDate = new Date();

    if (period === 'month') {
      startDate = new Date(now.getFullYear(), now.getMonth(), 1);
    } else if (period === 'quarter') {
      startDate = new Date(now.getFullYear(), now.getMonth() - 2, 1);
    } else if (period === 'year') {
      startDate = new Date(now.getFullYear(), 0, 1);
    }

    return this.state.getTransactions().filter(t => {
      return new Date(t.dt) >= startDate && new Date(t.dt) <= now;
    });
  }

  _renderExtractPDF(doc, transactions) {
    // Renderizar tabela de transações
    let y = 20;
    doc.text('Extrato', 10, y);
    y += 10;

    transactions.slice(0, 50).forEach(t => {
      const date = new Date(t.dt).toLocaleDateString('pt-BR');
      doc.text(`${date} | ${t.d} | R$ ${t.v.toFixed(2)}`, 10, y);
      y += 5;
      if (y > 280) {
        doc.addPage();
        y = 20;
      }
    });
  }

  _renderReportPDF(doc, transactions) {
    // Renderizar gráficos + resumo
    // ... implementar
  }
}

const reports = new ReportService(state);
```

**Arquivo:** `index-refactored.html` - Adicionar script

```html
<script src="https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"></script>
<script src="js/reports.js"></script>
```

---

### 4️⃣ Implementar Voice Input

**Arquivo:** Novo `js/voice.js`

```javascript
class VoiceInputService {
  constructor(stateManager) {
    this.state = stateManager;
    this.isRecognizing = false;
    this.recognition = new (window.SpeechRecognition || window.webkitSpeechRecognition)();
    this.recognition.lang = 'pt-BR';
  }

  async start() {
    if (!this.recognition) {
      throw new Error('Voice não suportado neste navegador');
    }

    this.isRecognizing = true;
    this.recognition.start();
  }

  stop() {
    this.isRecognizing = false;
    this.recognition.stop();
  }

  onResult(callback) {
    this.recognition.onresult = (event) => {
      let transcript = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript;
      }
      callback(transcript);
    };
  }

  parseVoiceInput(text) {
    // Parsear "gastei 50 no mercado" → { type: 'out', value: 50, desc: 'mercado' }
    const patterns = {
      out: /gastei|paguei|comprei|despesa/i,
      in: /recebi|ganhei|entrou|salário/i
    };

    const type = patterns.out.test(text) ? 'out' : patterns.in.test(text) ? 'in' : 'out';
    const valueMatch = text.match(/(\d+(?:[.,]\d{2})?)/);
    const value = valueMatch ? parseFloat(valueMatch[1].replace(',', '.')) : 0;

    return { type, value, description: text };
  }
}

const voice = new VoiceInputService(state);
```

---

## 🚦 Checklist de Migração

### Fase 1: Core (Funcional)
- [x] Storage + State + Domain + UI + App
- [x] Transações (CRUD)
- [x] Categorias
- [ ] Acerto (Settlement)
- [ ] Orçamentos

### Fase 2: Recursos Avançados
- [ ] Segurança (Lock)
- [ ] Voice Input
- [ ] PDF Reports
- [ ] Contas Fixas

### Fase 3: Polimento
- [ ] Testes unitários
- [ ] PWA offline
- [ ] Dark mode
- [ ] Internacionalização (i18n)

---

## ✨ Como Contribuir

1. **Escolher uma funcionalidade** da lista
2. **Implementar em um novo arquivo** (`js/feature.js`)
3. **Estender componentes** em `ui.js` se necessário
4. **Ligar em** `app.js` (_initUI, event handlers)
5. **Testar** em navegador
6. **Fazer PR** com documentação

---

## 🧪 Teste Rápido

```javascript
// No console do navegador:

// Testar Storage
await storage.saveLocal([{id:1,t:'out',d:'Teste',v:50,c:'Teste',dt:new Date().toISOString()}], {});

// Testar State
state.subscribe('transactions', console.log);
state.addTransaction({t:'in', d:'Teste', v:100, c:'Teste', dt:new Date().toISOString()});

// Testar Domain
const tx = transactionService.create({
  type: 'out',
  description: 'Mercado',
  value: '150.50',
  category: 'Alimentação',
  date: '2026-12-01'
});
console.log(tx);

// Testar UI
txList.render(state.state.transactions);
```

---

**Versão:** 2.0  
**Status:** EM DESENVOLVIMENTO  
**Última atualização:** Dezembro 2026
