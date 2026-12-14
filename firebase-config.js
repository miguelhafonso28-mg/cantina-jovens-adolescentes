/*
  Configuração pública do Firebase.

  Projeto: crud-alunos-nosql (o mesmo já usado na atividade de Banco de Dados).
  Os dados da cantina ficam nas coleções contas, lancamentos, cardapio,
  historico e config. A coleção alunos continua bloqueada pelas regras.

  Estas chaves são públicas. A proteção vem das regras do Firestore.
*/
window.CANTINA_FIREBASE_CONFIG = {
  apiKey: 'AIzaSyBDa8cq9HPcumAxZTy55nQ9ADP9wSfkobI',
  authDomain: 'crud-alunos-nosql.firebaseapp.com',
  projectId: 'crud-alunos-nosql',
  storageBucket: 'crud-alunos-nosql.firebasestorage.app',
  messagingSenderId: '111635433783',
  appId: '1:111635433783:web:2ad3b63a0f28ced627b2b2'
};
