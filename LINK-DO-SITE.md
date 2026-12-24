# Link do site — Cantina Jovens e Adolescentes

**https://miguelhafonso28-mg.github.io/cantina-jovens-adolescentes/**

Salve este endereço nos favoritos. Ele abre o painel da cantina sem login e mostra as contas sincronizadas em tempo real entre os dispositivos.

## Onde os dados estão salvos

- **Nuvem (principal):** Firestore do projeto Firebase `crud-alunos-nosql`, coleções `contas`, `lancamentos`, `cardapio`, `historico` e `config` (a coleção `alunos` não é usada).
- **Cópia de segurança neste repositório:**
  - `backup-dados-cantina.json` — cópia completa de todas as coleções da cantina, com data do salvamento e resumo dos valores.
  - `planilha-contas-nova.csv` — resumo das contas (status, total, em aberto).
  - `planilha-contas-nova-detalhada.csv` — histórico de cada produto de cada conta.
- **Planilha do Google:** `apps-script/atualizar-planilha.gs` atualiza automaticamente a aba `Contas` a partir do Firestore.

## Resumo salvo no último backup

25 contas • 17 pagas • 123 lançamentos • total **R$ 925,25** • em aberto **R$ 230,50** • 21 produtos no cardápio.

Se algum dia o site parecer vazio ou com dados antigos, abra o link em outro navegador / sem modo privado e confira se o status no topo está **Tempo real**. A cópia em `backup-dados-cantina.json` permite restaurar os dados completos no Firestore.
