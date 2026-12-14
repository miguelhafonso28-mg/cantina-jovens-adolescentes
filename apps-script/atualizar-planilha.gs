/*
  Atualiza a planilha do Google com as contas do Firestore.

  COMO INSTALAR
  1. Abra a planilha da cantina no Google Sheets.
  2. Extensões > Apps Script.
  3. Apague o conteúdo de Código.gs e cole este arquivo.
  4. Salve e execute "atualizarPlanilha" uma vez para autorizar.
  5. Execute "instalarAtualizacaoAutomatica" uma vez.
     A planilha passa a atualizar a cada 5 minutos.

  O projeto e a chave já estão preenchidos abaixo.
*/

const CONFIG = {
  PROJECT_ID: 'crud-alunos-nosql',
  API_KEY: 'AIzaSyBDa8cq9HPcumAxZTy55nQ9ADP9wSfkobI',
  SHEET_NAME: 'Contas',
  // Deixe vazio se o script estiver vinculado à planilha.
  SPREADSHEET_ID: ''
};

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('Cantina')
    .addItem('Atualizar planilha agora', 'atualizarPlanilha')
    .addItem('Ativar atualização automática', 'instalarAtualizacaoAutomatica')
    .addItem('Desativar atualização automática', 'removerAtualizacaoAutomatica')
    .addToUi();
}

function atualizarPlanilha() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(30000)) return;

  try {
    validarConfiguracao();

    const contas = buscarColecao('contas');
    const lancamentos = buscarColecao('lancamentos');
    const mapa = {};

    contas.forEach((documento) => {
      const campos = documento.fields || {};
      mapa[documento.name.split('/').pop()] = {
        nome: texto(campos.nome),
        itens: [],
        atualizadoEm: dataCampo(campos.atualizadoEm)
      };
    });

    lancamentos.forEach((documento) => {
      const campos = documento.fields || {};
      const contaId = texto(campos.contaId);
      if (!contaId) return;

      if (!mapa[contaId]) {
        mapa[contaId] = {
          nome: texto(campos.contaNome) || contaId,
          itens: [],
          atualizadoEm: null
        };
      }

      mapa[contaId].itens.push({
        nome: texto(campos.nome),
        quantidade: numero(campos.quantidade),
        preco: numero(campos.preco),
        pago: booleano(campos.pago),
        atualizadoEm: dataCampo(campos.atualizadoEm) || dataCampo(campos.criadoEm)
      });
    });

    const lista = Object.keys(mapa).map((id) => mapa[id]);
    lista.sort((a, b) => String(a.nome).localeCompare(String(b.nome), 'pt-BR'));

    const linhas = [[
      'Conta', 'Status', 'Itens', 'Total (R$)', 'Em aberto (R$)', 'Atualizada em'
    ]];

    let totalGeral = 0;
    let abertoGeral = 0;

    lista.forEach((conta) => {
      const total = conta.itens.reduce((soma, item) =>
        soma + item.preco * item.quantidade, 0);
      const aberto = conta.itens.filter((item) => !item.pago).reduce((soma, item) =>
        soma + item.preco * item.quantidade, 0);
      const status = statusConta(conta.itens);
      const itensResumo = conta.itens
        .map((item) => `${item.quantidade}× ${item.nome}`)
        .join(', ');
      const atualizacao = dataMaisRecente([
        conta.atualizadoEm,
        ...conta.itens.map((item) => item.atualizadoEm)
      ]);

      totalGeral += total;
      abertoGeral += aberto;

      linhas.push([
        conta.nome,
        status,
        itensResumo,
        total,
        aberto,
        atualizacao ? Utilities.formatDate(atualizacao, Session.getScriptTimeZone(), 'dd/MM/yyyy HH:mm') : ''
      ]);
    });

    linhas.push([]);
    linhas.push(['TOTAL GERAL', '', '', totalGeral, abertoGeral, '']);

    const aba = obterAba();
    aba.clear();
    aba.getRange(1, 1, linhas.length, 6).setValues(linhas);
    aba.getRange(1, 1, 1, 6).setFontWeight('bold').setBackground('#dbeafe').setFontColor('#1e3a8a');
    aba.getRange(2, 4, Math.max(1, linhas.length - 1), 2).setNumberFormat('R$ #,##0.00');
    aba.getRange(linhas.length, 1, 1, 6).setFontWeight('bold').setBackground('#eff6ff');
    aba.setFrozenRows(1);
    aba.autoResizeColumns(1, 6);
    SpreadsheetApp.flush();
    console.log(`Planilha atualizada: ${lista.length} contas, total ${totalGeral.toFixed(2)}.`);
  } catch (erro) {
    console.error(erro);
    throw erro;
  } finally {
    lock.releaseLock();
  }
}

function instalarAtualizacaoAutomatica() {
  removerAtualizacaoAutomatica();
  ScriptApp.newTrigger('atualizarPlanilha')
    .timeBased()
    .everyMinutes(5)
    .create();
  SpreadsheetApp.getUi().alert('Atualização automática ativada a cada 5 minutos.');
}

function removerAtualizacaoAutomatica() {
  ScriptApp.getProjectTriggers().forEach((trigger) => {
    if (trigger.getHandlerFunction() === 'atualizarPlanilha') {
      ScriptApp.deleteTrigger(trigger);
    }
  });
}

function buscarColecao(nome) {
  const documentos = [];
  let pageToken = '';

  do {
    const url = 'https://firestore.googleapis.com/v1/projects/'
      + encodeURIComponent(CONFIG.PROJECT_ID)
      + '/databases/(default)/documents/' + encodeURIComponent(nome)
      + '?key=' + encodeURIComponent(CONFIG.API_KEY)
      + '&pageSize=300'
      + (pageToken ? '&pageToken=' + encodeURIComponent(pageToken) : '');

    const resposta = UrlFetchApp.fetch(url, { muteHttpExceptions: true });
    const codigo = resposta.getResponseCode();
    const corpo = resposta.getContentText();

    if (codigo !== 200) {
      throw new Error(`Firestore (${nome}) respondeu HTTP ${codigo}: ${corpo}`);
    }

    const json = JSON.parse(corpo);
    if (json.documents) documentos.push.apply(documentos, json.documents);
    pageToken = json.nextPageToken || '';
  } while (pageToken);

  return documentos;
}

function obterAba() {
  const planilha = CONFIG.SPREADSHEET_ID
    ? SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID)
    : SpreadsheetApp.getActiveSpreadsheet();

  if (!planilha) {
    throw new Error('Abra a planilha ou preencha CONFIG.SPREADSHEET_ID.');
  }

  let aba = planilha.getSheetByName(CONFIG.SHEET_NAME);
  if (!aba) aba = planilha.insertSheet(CONFIG.SHEET_NAME);
  return aba;
}

function validarConfiguracao() {
  if (!CONFIG.PROJECT_ID || CONFIG.PROJECT_ID.indexOf('COLE_') === 0) {
    throw new Error('Preencha CONFIG.PROJECT_ID com o ID do projeto Firebase.');
  }
  if (!CONFIG.API_KEY || CONFIG.API_KEY.indexOf('COLE_') === 0) {
    throw new Error('Preencha CONFIG.API_KEY com a chave Web do Firebase.');
  }
}

function statusConta(itens) {
  if (!itens.length) return 'Em aberto';
  const pagos = itens.filter((item) => item.pago).length;
  if (pagos === itens.length) return 'Pago';
  if (pagos === 0) return 'Em aberto';
  return 'Parcial';
}

function texto(campo) {
  return campo && campo.stringValue ? campo.stringValue : '';
}

function numero(campo) {
  if (!campo) return 0;
  if (campo.integerValue != null) return Number(campo.integerValue) || 0;
  if (campo.doubleValue != null) return Number(campo.doubleValue) || 0;
  return 0;
}

function booleano(campo) {
  return Boolean(campo && campo.booleanValue === true);
}

function dataCampo(campo) {
  if (!campo || !campo.timestampValue) return null;
  return new Date(campo.timestampValue);
}

function dataMaisRecente(datas) {
  const validas = datas
    .filter((data) => data instanceof Date && !isNaN(data.getTime()))
    .sort((a, b) => b.getTime() - a.getTime());
  return validas[0] || null;
}
