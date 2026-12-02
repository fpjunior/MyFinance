# 🧪 Guia de Teste - Minhas Finanças (Arquitetura Modular)

## Pré-requisitos

- Navegador moderno (Chrome, Safari, Firefox, Edge)
- Live Server VS Code ou similar (para servir via HTTP)
- Console de desenvolvedor aberto (F12)

---

## 1. Verificação Inicial

### No Console (F12 → Console tab)

```javascript
// Deve aparecer:
// 🚀 Inicializando Minhas Finanças...
// ✓ Storage pronto
// ✓ Estado carregado
// ✓ UI pronta
// ✓ Sessão restaurada
// ✅ Aplicação pronta!

// Se tudo OK, app está pronto
console.log('app:', window.app);
console.log('storage:', window.storage);
console.log('state:', window.state);
```

---

## 2. Testes Funcionais

### **Teste 1: Adicionar Transação**

1. Home → Clique em "Receita" (botão verde com +)
2. Preencha:
   - Descrição: "Teste de Receita"
   - Valor: 100.00
   - Data: hoje
   - Categoria: Salário
3. Clique "Adicionar"
4. ✅ Esperado: Modal fecha, saldo atualiza para +R$ 100,00

### **Teste 2: Adicionar Despesa**

1. Home → Clique em "Despesa" (botão vermelho com −)
2. Preencha:
   - Descrição: "Teste de Despesa"
   - Valor: 50.00
   - Data: hoje
   - Categoria: Alimentação
3. Clique "Adicionar"
4. ✅ Esperado: Saldo atualiza para +R$ 50,00 (100 - 50)

### **Teste 3: Visualizar Extrato**

1. Home → "Acesso rápido" → "Extrato" OU nav bar "Extrato"
2. ✅ Esperado: Ambas as transações aparecem listadas
3. Tente buscar: "Teste" na barra de pesquisa
4. ✅ Esperado: Ambas as transações filtram

### **Teste 4: Nova Categoria**

1. Home → Adicione nova Despesa
2. Categoria → Clique em "＋ Nova categoria…"
3. Digite: "Viagem"
4. Salve
5. ✅ Esperado: "Viagem" aparece na lista de categorias

### **Teste 5: Persistência**

1. Recarregue a página (F5)
2. ✅ Esperado: Todas as 2 transações ainda lá
3. Saldo continua R$ 50,00
4. Categorias "Viagem" ainda existe

### **Teste 6: Contas Fixas**

1. Home → "Contas fixas" → "Gerenciar"
2. Preencha:
   - Nome: "Aluguel"
   - Valor: 1500.00
   - Dia: 05
   - Categoria: Moradia
3. Salve
4. ✅ Esperado: "Aluguel" aparece em "Contas fixas"
5. Home → "Pagar" na conta
6. ✅ Esperado: Saldo decresce R$ 1500 (se checkbox marcada)

### **Teste 7: Estatísticas**

1. Nav → "Estatísticas"
2. ✅ Esperado: 
   - Gráfico de pizza (despesas por categoria)
   - Gráfico de barras (meses)
   - Cards com totais

### **Teste 8: Análise do Mês**

1. Home → "Acesso rápido" → "Análise"
2. ✅ Esperado:
   - Score de saúde financeira
   - Pontos de atenção
   - Recomendações

### **Teste 9: Orçamentos**

1. Home → "Orçamentos" → "+ Novo"
2. Crie: "Viagem de Verão"
3. Tipo: Viagem
4. Limite: 5000
5. Adicione itens:
   - Passagem: R$ 2000
   - Hotel: R$ 2500
6. ✅ Esperado: Barra de progresso mostra % usado

### **Teste 10: Relatório PDF**

1. Home → Menu (⋮) → "Relatórios em PDF"
2. Escolha período: "Este mês"
3. Tipo: "Extrato"
4. Clique "Gerar PDF"
5. ✅ Esperado: Download de PDF com transações

---

## 3. Testes de Integração

### **Storage Switching**

No Console:
```javascript
// Verificar onde está salvando
console.log('Storage status:', window.storage.getStatus());

// Deve mostrar se usa IndexedDB ou localStorage
```

### **State Updates**

```javascript
// Ver se state está reativo
console.log('Estado atual:', window.state.getState());

// Adicionar um subscriber
window.state.subscribe('balance', (newVal, oldVal) => {
  console.log(`Saldo mudou: ${oldVal} → ${newVal}`);
});

// Adicionar transação via console
window.state.addTransaction({
  type: 'out',
  description: 'Teste via console',
  value: 25.50,
  category: 'Outros',
  date: new Date().toISOString()
});
```

---

## 4. Testes de UI

### **Modal Lifecycle**

1. Abra modal (Receita)
2. F12 → Elements → Procure `#formCard`
3. ✅ Esperado: `display: flex` quando aberto
4. Feche modal
5. ✅ Esperado: `display: none`

### **Responsividade**

1. F12 → Toggle device toolbar (Ctrl+Shift+M)
2. Teste em:
   - iPhone 12 (390 × 844)
   - iPad (768 × 1024)
   - Desktop (1920 × 1080)
3. ✅ Esperado: Layout se adapta perfeitamente

### **Dark Mode**

1. Home → Mude preferência de cor do SO
2. OU F12 → Render → Emulate CSS media feature `prefers-color-scheme: dark`
3. ✅ Esperado: Cores invertidas aparecem

---

## 5. Testes de Performance

### **Console Performance**

```javascript
// Medir tempo de inicialização
performance.mark('app-start');
// (app já iniciou quando você rodar isso)
performance.mark('app-end');

// Ver Network tab → ver tamanho dos downloads:
// index.html: ~21 KB
// css/*.css: ~17.6 KB
// js/*.js: ~28 KB total
// Total inicial: ~66 KB
```

### **Storage Size**

```javascript
// IndexedDB size
if (indexedDB) {
  window.storage.getStorageSize().then(size => {
    console.log('Dados armazenados:', size, 'bytes');
  });
}
```

---

## 6. Testes de Edge Cases

### **Sem dados**

1. Limpe localStorage: `localStorage.clear()`
2. Limpe IndexedDB: `indexedDB.deleteDatabase('financas')`
3. Recarregue
4. ✅ Esperado: Tela vazia, mensagens de "Nenhuma transação"

### **Dados inválidos**

1. Console:
```javascript
window.state.addTransaction({
  type: 'invalid',      // Tipo inválido
  description: '',      // Descrição vazia
  value: -100,          // Valor negativo
  category: 'Fake',     // Categoria fake
  date: 'invalid-date'  // Data inválida
});
```
2. ✅ Esperado: Validação nega ou corrige

### **Offline**

1. F12 → Network → Offline
2. Tente adicionar transação
3. ✅ Esperado: Funciona normalmente (offline-first)
4. Volte online
5. ✅ Esperado: Sincroniza com servidor se houver backend

---

## 7. Teste de Segurança (Bloqueio)

### **Adicionar Senha**

1. Home → Menu (⋮) → "Segurança"
2. Preencha:
   - Usuário: seu_nome
   - Senha: 123456
   - Confirmar: 123456
3. Clique "Ativar bloqueio"
4. Recarregue página
5. ✅ Esperado: Tela de login aparece
6. Digite senha correta
7. ✅ Esperado: Desbloqueia

### **Senha Incorreta**

1. Digite senha errada (ex: 000000)
2. ✅ Esperado: Erro "Senha incorreta"
3. Após 5 tentativas
4. ✅ Esperado: Aguarda 30 segundos

---

## 8. Relatório de Testes

Preencha este checklist enquanto testa:

```
TESTE                          | STATUS | OBSERVAÇÕES
-------------------------------|--------|---------------
1. Adicionar Receita           | ☐      |
2. Adicionar Despesa           | ☐      |
3. Ver Extrato                 | ☐      |
4. Pesquisar Transações        | ☐      |
5. Nova Categoria              | ☐      |
6. Persistência (reload)       | ☐      |
7. Contas Fixas                | ☐      |
8. Pagar Conta Fixa            | ☐      |
9. Estatísticas                | ☐      |
10. Análise Financeira         | ☐      |
11. Orçamentos                 | ☐      |
12. Relatório PDF              | ☐      |
13. Responsividade (mobile)    | ☐      |
14. Dark Mode                  | ☐      |
15. Bloqueio com Senha         | ☐      |
16. Offline Functionality      | ☐      |
17. Console sem erros          | ☐      |
18. Performance (< 2s init)    | ☐      |
```

---

## 9. Troubleshooting

### **Problema: "Module not defined"**
- **Causa:** Um módulo não carregou
- **Solução:** Verificar console (F12) para ver qual erro
- **Checklist:** 
  ```
  Verificar que todos os .js estão em js/ folder
  Verificar que todos os .css estão em css/ folder
  Verificar permissões de arquivo
  Recarregar (Ctrl+Shift+R para limpar cache)
  ```

### **Problema: "Dados não persistem"**
- **Causa:** Sem Storage disponível
- **Solução:** 
  ```javascript
  // Verificar
  window.storage.getStatus()
  ```
- Se mostrar "sem banco local", IndexedDB está bloqueado
- Habilitar cookies em Configurações do navegador

### **Problema: "Modal não abre"**
- **Causa:** Event listener não conectado
- **Solução:** Verificar que `app.js` rodou completo
  ```javascript
  // No console
  document.getElementById('recBtn').click(); // Teste manual
  ```

### **Problema: "Saldo não atualiza"**
- **Causa:** State não está subscrito à UI
- **Solução:** 
  ```javascript
  // No console
  window.state.subscribe('balance', (v) => {
    console.log('Balance mudou:', v);
  });
  ```

---

## 10. Teste Final de Aceitação

Se **todos os 18 testes passarem**, a refatoração está **pronta para produção** ✅

**Próximo passo:** Deploy em produção ou ambiente de staging.

---

**Versão do Teste:** 1.0  
**Data:** Dezembro 2024  
**Projeto:** MyFinance - Refatoração Modular
