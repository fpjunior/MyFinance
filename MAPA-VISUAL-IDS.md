# Mapa Rápido de IDs - MyFinance

```
┌─────────────────────────────────────────────────────────────┐
│                     MINHAS FINANÇAS                         │
│                   (layout responsivo)                       │
└─────────────────────────────────────────────────────────────┘

═══════════════════════════════════════════════════════════════
   AUTENTICAÇÃO (sobreposto, z-index: 100)
═══════════════════════════════════════════════════════════════
┌─────────────────────────────────────────────────────────────┐
│ #lock (display:flex quando bloqueado)                       │
│  └─ #lkU      (Olá, [usuário])                             │
│  └─ #lkP      (input password)                             │
│  └─ #lkBio    (botão biometria)                            │
│  └─ #lkM      (mensagens erro)                             │
└─────────────────────────────────────────────────────────────┘

═══════════════════════════════════════════════════════════════
   TAB-HOME (Padrão, visível)
═══════════════════════════════════════════════════════════════

┌─── HEADER ────────────────────────────────────────────────┐
│ [💰] "Olá! 👋"              [#mb ⋮]                       │
│                             └─ #menu (dropdown)           │
│                                └─ #mDemo                   │
│                                                            │
│  🔍 Pesquisar transações (#pill)                          │
└──────────────────────────────────────────────────────────┘

┌─── CARD SALDO ────────────────────────────────────────────┐
│  Saldo    [👁 #eye]                                        │
│  #bal     R$ 0,00                                         │
│  Entradas: #tin (R$ 0,00)                                 │
│  Saídas:   #tout (R$ 0,00)                                │
└──────────────────────────────────────────────────────────┘

┌─── AÇÕES RÁPIDAS ──────────────────────────────────────┐
│  [+ Receita]  [- Despesa]  [🎤 voz]                   │
│   (#acts buttons)                                      │
└──────────────────────────────────────────────────────┘

┌─── ACESSO RÁPIDO ──────────────────────────────────────┐
│  [🧾]      [📊]        [🏷️]      [📄]                │
│ Extrato  Estatística  Categorias Relatório             │
│                                                        │
│  [#icAc]    [#icAn]    [#icOr]    [🗄️]              │
│  Acerto    Análise    Orçamentos  Backup              │
│  (#qa buttons)                                        │
└──────────────────────────────────────────────────────┘

┌─ CONTAS FIXAS ─────────────────────────────────────────┐
│ Contas fixas              [Gerenciar →]                │
│ #fxHome (renderizado)                                  │
└────────────────────────────────────────────────────────┘

┌─ GASTOS POR CATEGORIA ─────────────────────────────────┐
│ [#gch buttons: mês anterior/atual]                     │
│ Total de 01 a XX/MM: #gtv = R$ xxx,xx                 │
│ #gcl (lista categorias com %)                         │
└────────────────────────────────────────────────────────┘

┌─ ORÇAMENTOS ───────────────────────────────────────────┐
│ Orçamentos                [Abrir →]                     │
│ #orHome (renderizado)                                  │
└────────────────────────────────────────────────────────┘

┌─ ÚLTIMAS TRANSAÇÕES ───────────────────────────────────┐
│ #recent (renderizado)                                  │
└────────────────────────────────────────────────────────┘


═══════════════════════════════════════════════════════════════
   TAB-LIST (Extrato - display:none por padrão)
═══════════════════════════════════════════════════════════════

┌─ PESQUISA E FILTRO ────────────────────────────────────┐
│ #listCard                                              │
│  └─ #q (input pesquisa)                               │
│  └─ #srch (container)                                 │
│      ├─ Todas / Despesas / Receitas (#chips)         │
│      └─ #qc (X de Y transações)                      │
└────────────────────────────────────────────────────────┘

┌─ RESULTADO ────────────────────────────────────────────┐
│ #list (renderizado com transações)                    │
│  └─ Cada transação:                                   │
│     Descrição  Categoria · Data                       │
│     Valor    [✎ edit]  [× delete]                    │
└────────────────────────────────────────────────────────┘

┌─ DADOS DEMO ───────────────────────────────────────────┐
│ #demo (botão carregar dados exemplo)                  │
└────────────────────────────────────────────────────────┘


═══════════════════════════════════════════════════════════════
   TAB-STATS (Estatísticas - display:none por padrão)
═══════════════════════════════════════════════════════════════

┌─ ESTATÍSTICAS ─────────────────────────────────────────┐
│ #catCard                                              │
│  └─ #kpi                                              │
│      ├─ Gasto médio/dia                               │
│      ├─ Economia %                                    │
│      └─ Maior gasto                                   │
│                                                       │
│  └─ Gráfico Rosca:  #donut                           │
│      └─ Total gasto com proporções                    │
│                                                       │
│  └─ #cats (barras por categoria)                     │
│      └─ Categoria % [barra]                           │
│                                                       │
│  └─ #months (gráfico meses)                          │
│      └─ Entrada vs Saída (últimos 6 meses)           │
└────────────────────────────────────────────────────────┘


═══════════════════════════════════════════════════════════════
   MODAIS (position:fixed, display:none por padrão)
═══════════════════════════════════════════════════════════════

┌─ MODAL TRANSAÇÕES (#formCard) ─────────────────────────┐
│ #formTitle: "Nova transação" / "Editar transação"     │
│  Despesa [#bOut] | Receita [#bIn]                    │
│  #desc    (Descrição)                                │
│  #val     (Valor)                                    │
│  #dt      (Data)                                     │
│  #cat     (Categoria) + #newc (nova categoria)       │
│  #addBtn  (Adicionar / Salvar alteração)             │
│  #cancelBtn / #delBtn (escondidos até edição)        │
└────────────────────────────────────────────────────────┘

┌─ MODAL CONTAS FIXAS (#fxCard) ─────────────────────────┐
│ #fxTitle: "Contas fixas" / "Editar conta fixa"        │
│  #fxd     (Nome)                                      │
│  #fxv     (Valor)                                     │
│  #fxday   (Dia vencimento)                            │
│  #fxn     (Total parcelas)                            │
│  #fxk     (Parcelas pagas)                            │
│  #fxc     (Categoria) + #fxnc (nova)                  │
│  #fxBtn   (Adicionar / Salvar)                        │
│  #fxTot   (Total mensal)                              │
│  #fxList  (Lista contas)                              │
└────────────────────────────────────────────────────────┘

┌─ MODAL RELATÓRIO PDF (#repCard) ───────────────────────┐
│  Extrato [#rExt] | Panorama [#rPan]                  │
│  Período: #rper (Este mês / Mês passado / 3m / Tudo) │
│  Personalizado: #rcust (#rd1 de / #rd2 até)          │
│  Extrato: #rExtOpts (#rtype tipo, #rcat categoria)   │
│  Panorama: #rPanOpts (#oCh #oCt #oLs checkboxes)     │
│  #rsum   (Resumo)                                     │
│  #rmsg   (Mensagem resultado)                         │
└────────────────────────────────────────────────────────┘

┌─ MODAL SEGURANÇA (#secCard) ───────────────────────────┐
│  #secBody (renderizado)                               │
│  #secM    (mensagens)                                 │
└────────────────────────────────────────────────────────┘

┌─ MODAL BACKUP (#backCard) ─────────────────────────────┐
│  #dbs     (Status: nuvem / local / backup)            │
│  [Baixar backup]  [Restaurar arquivo]                 │
│  #bk      (textarea JSON backup)                      │
│  [Copiar texto] [Importar texto]                      │
│  #bkm     (Mensagens)                                 │
└────────────────────────────────────────────────────────┘

┌─ MODAL VOZ (#voiceCard) ───────────────────────────────┐
│  Lançar por voz                                       │
│  [pulse animado]                                      │
│  #vTxt    (Texto reconhecido)                         │
│  #vMsg    (Mensagem status)                           │
│  #vIn     (Input fallback)                            │
│  [Terminar] [Lançar]                                  │
└────────────────────────────────────────────────────────┘


═══════════════════════════════════════════════════════════════
   FULL-SCREEN PAGES (position:fixed, display:none)
═══════════════════════════════════════════════════════════════

┌─ ACERTO DO MÊS (#acCard) ──────────────────────────────┐
│ [‹] Acerto do mês             [Pessoas →]            │
│ [‹] #acMon (mês) [›]  [#acGB Gráfico]                │
│ #acChart (visualização gráfico acerto - hidden)      │
│ #acBody  (renderizado com compras/contas/pessoas)    │
│                                                       │
│  Modal: #ppF (Pessoas)                               │
│    #ppList   (renderizado)                            │
│    #ppM      (mensagens)                              │
│                                                       │
│  Modal: #acpF (Nova compra)                          │
│    #apT      (Nova compra / Editar)                  │
│    #apc      (Bradesco / Santander / Nubank)         │
│    #apd      (Descrição)                             │
│    #apv      (Valor fatura)                          │
│    #apn, #aps (Parcelas)                             │
│    #apo      (Opções compra)                         │
│    #apDel    (Deletar)                               │
│    #apM      (Mensagens)                             │
│                                                       │
│  Modal: #acbF (Nova conta de casa)                   │
│    #abT      (Nova conta / Editar)                   │
│    #abd      (Nome)                                  │
│    #abv      (Valor padrão)                          │
│    #abo      (Valor mês específico)                  │
│    #abs      (Divisão: igual / personalizado)        │
│    #abx      (Personalização - hidden)               │
│    #abw      (Quem paga - chips)                     │
│    #abDel    (Deletar)                               │
│    #abM      (Mensagens)                             │
│                                                       │
│  Modal: #fxpF (Pagar conta fixa)                     │
│    #fxpD     (Descrição)                             │
│    #fxpC     (Checkbox descontar)                    │
└────────────────────────────────────────────────────────┘

┌─ ANÁLISE DETALHADA (#anCard) ──────────────────────────┐
│ [‹] Análise do mês                                    │
│ [‹] #anMon (mês) [›]                                  │
│ #anBody  (renderizado com análises)                  │
└────────────────────────────────────────────────────────┘

┌─ ORÇAMENTOS (#orCard) ──────────────────────────────────┐
│ [‹] Orçamentos           #orT  |  #orAct              │
│ #orBody (renderizado com orçamentos)                 │
│                                                       │
│  Modal: #orbF (Novo orçamento)                       │
│    #orbT     (Novo / Editar)                         │
│    #obn      (Nome)                                  │
│    #obt      (Viagem / Reforma / Outro)              │
│    #obl      (Limite total)                          │
│    #obr      (Reserva %)                             │
│    #obDel    (Deletar)                               │
│    #orbM     (Mensagens)                             │
│                                                       │
│  Modal: #oiF (Novo item)                             │
│    #oiT      (Novo item / Editar)                    │
│    #oid      (Item)                                  │
│    #oig      (Grupo)                                 │
│    #oigl     (Datalist grupos)                       │
│    #oiq, #oiu (Quantidade / Valor unitário)          │
│    #oir      (Valor real)                            │
│    #oip      (Checkbox: já pago)                     │
│    #oixW     (Wrapper: lançar no extrato - hidden)   │
│    #oix      (Checkbox: lançar no extrato)           │
│    #oic      (Select categoria para extrato)         │
│    #oiDel    (Deletar)                               │
│    #oiM      (Mensagens)                             │
└────────────────────────────────────────────────────────┘

┌─ IMPORTAÇÃO (#impCard) ────────────────────────────────┐
│ [‹] Revisar fatura                                   │
│ #impBody (renderizado)                               │
└────────────────────────────────────────────────────────┘


═══════════════════════════════════════════════════════════════
   FOOTER / NAVEGAÇÃO
═══════════════════════════════════════════════════════════════

<nav class="nav"> (position: fixed, bottom: 0)
├─ #tab-home   [🏠 Início]
├─ #tab-list   [🧾 Extrato]
├─ #tab-stats  [📊 Estatísticas]
└─ [🗄️ Backup]  → abre #backCard


═══════════════════════════════════════════════════════════════
   EXTRAS
═══════════════════════════════════════════════════════════════

#demoBar (position: fixed, top; display:none)
└─ Modo apresentação · dados fictícios
   [Sair]

```

## Padrão de Nomeação de IDs

| Padrão | Significado | Exemplos |
|--------|-------------|----------|
| `...Card` | Modal ou container principal | `formCard`, `fxCard`, `repCard` |
| `...F` | Modal (Form) | `ppF`, `acpF`, `acbF`, `orbF`, `oiF` |
| `l...` | Elemento de bloqueio/lock | `lock`, `lkP`, `lkU`, `lkBio`, `lkM` |
| `fx...` | Conta fixa (fixed account) | `fxCard`, `fxd`, `fxv`, `fxList` |
| `r...` | Relatório (report) | `rExt`, `rPan`, `rtype`, `rcat` |
| `ac...` | Acerto (settlement) | `acCard`, `acMon`, `acGB`, `acBody` |
| `ap...` | Acerto - Purchase | `apT`, `apd`, `apv`, `apc` |
| `ab...` | Acerto - Bill (home) | `abT`, `abd`, `abv`, `abw` |
| `pp...` | Pessoas (people) | `ppF`, `ppList`, `ppM` |
| `fxp...` | Pagar conta fixa | `fxpF`, `fxpD`, `fxpC` |
| `an...` | Análise (analysis) | `anCard`, `anMon`, `anBody` |
| `or...` | Orçamento (budget) | `orCard`, `orT`, `orBody` |
| `orb...` | Orçamento - Budget | `orbF`, `orbT`, `obn` |
| `oi...` | Orçamento - Item | `oiF`, `oid`, `oig` |
| `o...` | Opções PDF | `oCh`, `oCt`, `oLs` |
| `v...` | Voz (voice) | `voiceCard`, `vTxt`, `vMsg`, `vIn` |
| `q` | Query/pesquisa | `q`, `qc` |
| `bal` | Balance (saldo) | `bal` |
| `tin` | Total in (entradas) | `tin` |
| `tout` | Total out (saídas) | `tout` |
| `...Chart` | Gráficos | `acChart` |
| `...List` | Listas | `fxList`, `ppList` |
| `...Body` | Container conteúdo | `acBody`, `anBody`, `orBody` |
| `...Opts` | Opções | `rExtOpts`, `rPanOpts` |

## Estrutura Hierárquica por Funcionalidade

```
Login (#lock, #lkP, #lkU, #lkBio, #lkM)
  ↓
Home (#tab-home)
  ├─ Saldo (#bal, #tin, #tout)
  ├─ Ações (#formCard, #voiceCard)
  ├─ Acesso Rápido (#qa → tabs, #acCard, #anCard, #orCard)
  ├─ Contas Fixas (#fxCard, #fxHome, #fxpF)
  ├─ Gastos (#gch, #gcl, #gtl, #gtv)
  └─ Orçamentos (#orCard, #orHome)

Extrato (#tab-list, #listCard, #q, #list)
  └─ Relatório PDF (#repCard, #rExt, #rPan)

Estatísticas (#tab-stats, #catCard, #kpi, #donut, #cats, #months)

Acerto (#acCard, #acMon, #acChart, #acBody)
  ├─ Pessoas (#ppF, #ppList)
  ├─ Compras (#acpF, #apd, #apv, #apc, #apn, #aps)
  └─ Contas Casa (#acbF, #abd, #abv, #abs, #abw)

Análise (#anCard, #anMon, #anBody)

Orçamentos (#orCard, #orT, #orBody)
  ├─ Novo Orçamento (#orbF, #obn, #obt, #obl, #obr)
  └─ Itens (#oiF, #oid, #oig, #oiq, #oiu, #oir, #oip, #oix, #oic)

Segurança (#secCard, #secBody, #secM)

Backup (#backCard, #dbs, #bk, #bkm)

Demo (#demoBar, #mDemo, #demo)
```
