# Cantina Jovens e Adolescentes

Site da cantina com cardápio, carrinho e contas das pessoas — **sem login e sem conta de cliente**.

🌐 **Site:** https://miguelhafonso28-mg.github.io/cantina-jovens-adolescentes/

📌 **Link salvo para não perder:** o endereço acima também está em `LINK-DO-SITE.md`. Os dados atuais estão salvos no Firestore e têm cópia de segurança em `backup-dados-cantina.json` e nas duas planilhas CSV deste repositório.

## O que o site faz

- Cardápio com preços, estoque e promoção **leve 2 sorvetes de frutas por R$ 5,00**.
- Carrinho com quantidades e total do pedido.
- O pedido entra na conta da pessoa pelo nome; nomes repetidos são agrupados.
- Cada conta guarda **o histórico dos produtos que a pessoa pegou**, com quantidade, preço, total e o que já foi pago.
- Painel aberto: qualquer pessoa com o link pode marcar pagamentos, remover itens, excluir contas e editar o cardápio.
- **Histórico de alterações com botão “Desfazer”** para pedidos, pagamentos, exclusões e mudanças no cardápio.
- Tabela **“Formulário de contas registradas”** com todas as contas.
- Exportação das contas para CSV.

## Contas cadastradas

O banco está preenchido com as **25 contas e os 123 lançamentos** da planilha atual, com o histórico detalhado do que cada pessoa pegou, quantidade, preço e situação de pagamento:

| Conta | Status | Total | Em aberto |
| --- | --- | ---: | ---: |
| Audrey | Em aberto | R$ 57,00 | R$ 57,00 |
| Dalton | Pago | R$ 3,00 | R$ 0,00 |
| Dilva | Pago | R$ 11,25 | R$ 0,00 |
| Elvin | Pago | R$ 4,00 | R$ 0,00 |
| Filha do Mauro | Pago | R$ 47,00 | R$ 0,00 |
| Jejeco | Pago | R$ 15,00 | R$ 0,00 |
| Juan | Pago | R$ 9,00 | R$ 0,00 |
| Luigi | Pago | R$ 13,00 | R$ 0,00 |
| Marcelo | Parcial | R$ 137,50 | R$ 16,00 |
| Mychele | Pago | R$ 20,00 | R$ 0,00 |
| Pastor | Pago | R$ 64,00 | R$ 0,00 |
| Paulinho | Pago | R$ 63,00 | R$ 0,00 |
| Phayga | Pago | R$ 4,00 | R$ 0,00 |
| Priscila | Parcial | R$ 21,00 | R$ 10,00 |
| Seu Luiz | Pago | R$ 15,00 | R$ 0,00 |
| Silvane | Em aberto | R$ 54,50 | R$ 54,50 |
| tia Marilia | Pago | R$ 20,00 | R$ 0,00 |
| tia Solange | Pago | R$ 28,00 | R$ 0,00 |
| Tia Sueli | Pago | R$ 88,50 | R$ 0,00 |
| Tia Zéila | Parcial | R$ 18,00 | R$ 13,00 |
| Tio Altair | Em aberto | R$ 56,00 | R$ 56,00 |
| Tio Anderson | Pago | R$ 44,00 | R$ 0,00 |
| Tio Phe | Parcial | R$ 55,50 | R$ 8,00 |
| Vó Marli | Parcial | R$ 58,00 | R$ 16,00 |
| Yuri | Pago | R$ 19,00 | R$ 0,00 |
| **TOTAL GERAL (25 contas, 17 pagas)** | | **R$ 925,25** | **R$ 230,50** |

Para trazer os pagamentos antigos salvos em um navegador, abra o site nesse navegador e clique em **Administração → 📥 Importar contas antigas deste navegador**. O site mostra um resumo de cada conta e do total no banco antes de substituir os dados, sem apagar contas que só existem na nuvem.

## Tempo real com Firebase (Firestore)

O site já está configurado no projeto Firebase **`crud-alunos-nosql`** (o mesmo da atividade de Banco de Dados). As chaves públicas ficam em `firebase-config.js` e as regras em `firestore.rules`.

As coleções usadas são `contas`, `lancamentos`, `cardapio`, `historico` e `config`. A coleção `alunos` da faculdade continua bloqueada pelas regras — o site da cantina não a acessa.

- **Painel aberto:** qualquer pessoa com o link pode ler e editar os dados da cantina.
- **Tempo real:** `onSnapshot` atualiza todas as telas assim que algo muda.
- **Sem internet:** o site continua com os últimos dados salvos e envia as alterações quando a conexão volta.
- **Histórico:** toda alteração feita pelo painel aparece na seção de histórico com o botão **↩️ Desfazer**.

> A chave Web do Firebase é pública; a proteção vem das regras do Firestore. Como o painel é aberto por escolha do projeto, não use dados pessoais sensíveis nele.

## Planilha do Google automática

O arquivo `apps-script/atualizar-planilha.gs` consulta o Firestore e atualiza a planilha a cada 5 minutos.

1. Abra a planilha no Google Sheets.
2. **Extensões > Apps Script**.
3. Apague o conteúdo e cole o arquivo `apps-script/atualizar-planilha.gs`.
4. Preencha `PROJECT_ID` e `API_KEY` com os mesmos valores do Firebase.
5. Execute `atualizarPlanilha` uma vez para autorizar.
6. Execute `instalarAtualizacaoAutomatica` uma vez.

A aba **Contas** passa a mostrar nome, status, itens, total, valor em aberto e a última atualização.

## Arquivos

| Arquivo | O que faz |
| --- | --- |
| `index.html` | Estrutura das telas |
| `style.css` | Tema azul, layout e modo escuro |
| `app.js` | Contas, produtos, carrinho, sincronização e histórico |
| `firebase-config.js` | Configuração pública do Firebase |
| `firestore.rules` | Regras abertas do Firestore |
| `apps-script/atualizar-planilha.gs` | Atualização automática da planilha |
| `planilha-contas-nova.csv` | Resumo das 25 contas com status, total e em aberto |
| `planilha-contas-nova-detalhada.csv` | Histórico detalhado dos 123 produtos por conta |
| `backup-dados-cantina.json` | Cópia completa (contas, lançamentos, cardápio, histórico e config) |
| `LINK-DO-SITE.md` | Link do site e instruções de recuperação |

## Backup e recuperação dos dados

Para não perder as contas, existe uma cópia completa em `backup-dados-cantina.json` (todas as coleções da cantina) e as planilhas `planilha-contas-nova.csv` e `planilha-contas-nova-detalhada.csv`, todas versionadas neste repositório.

O link do site é **https://miguelhafonso28-mg.github.io/cantina-jovens-adolescentes/** e os dados ficam no Firestore do projeto `crud-alunos-nosql`. Para restaurar uma cópia antiga, basta carregar os documentos salvos no JSON de volta nas coleções `contas`, `lancamentos`, `cardapio`, `historico` e `config` (não mexer em `alunos`).
