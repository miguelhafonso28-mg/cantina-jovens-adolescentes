# Cantina Jovens e Adolescentes

Site da cantina com cardápio, carrinho e contas das pessoas — **sem login e sem conta de cliente**.

🌐 **Site:** https://miguelhafonso28-mg.github.io/cantina-jovens-adolescentes/

## O que o site faz

- Cardápio com preços, estoque e promoção **leve 2 sorvetes de frutas por R$ 5,00**.
- Carrinho com quantidades e total do pedido.
- O pedido entra na conta da pessoa pelo nome; nomes repetidos são agrupados.
- Cada conta guarda **o histórico dos produtos que a pessoa pegou**, com quantidade, preço, total e o que já foi pago.
- Painel aberto: qualquer pessoa com o link pode marcar pagamentos, remover itens, excluir contas e editar o cardápio.
- **Histórico de alterações com botão “Desfazer”** para pedidos, pagamentos, exclusões e mudanças no cardápio.
- Tabela **“Formulário de contas registradas”** com todas as contas.
- Exportação das contas para CSV.

## Contas antigas (migração)

As 16 contas atuais foram cadastradas com **os produtos que cada pessoa pegou**, conforme a planilha antiga:

| Conta | Total |
| --- | ---: |
| Audrey | R$ 25,50 |
| Dilva | R$ 11,25 |
| Filha do Mauro | R$ 35,00 |
| jejeco | R$ 5,00 |
| Marcelo | R$ 66,00 |
| Pastor | R$ 44,00 |
| Paulinho | R$ 30,00 |
| Priscila | R$ 6,00 |
| seu Luiz | R$ 8,00 |
| Silvane | R$ 144,50 |
| tia Marília | R$ 12,00 |
| Tia Sueli | R$ 36,00 |
| Tia Zéila | R$ 5,00 |
| Tio Altair | R$ 20,00 |
| Tio Anderson | R$ 44,00 |
| Tio Phe | R$ 137,50 |
| **Total geral** | **R$ 629,75** |

O banco já está preenchido com as **16 contas e os 40 itens da planilha**, somando R$ 629,75. Para trazer também os pagamentos antigos que estão salvos no navegador, abra o site no mesmo navegador onde as contas eram usadas e clique em **Administração → 📥 Importar contas antigas deste navegador**. O site mostra um resumo de cada conta (paga, parcial ou em aberto) antes de substituir os dados do banco.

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
| `planilha-contas.csv` | Cópia do histórico detalhado das 16 contas |
