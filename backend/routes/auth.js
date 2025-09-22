// Importa o módulo Express para criar um roteador que gerencia as rotas de autenticação.
const express = require('express');

// Importa o módulo jsonwebtoken para gerar e verificar tokens JWT (JSON Web Tokens), usados na autenticação.
const jwt = require('jsonwebtoken');

// Importa o módulo bcrypt para hashear senhas de forma segura e compará-las durante o login.
const bcrypt = require('bcrypt');

// Importa o módulo fs.promises para manipulação assíncrona de arquivos, usado para ler e escrever no Database.json.
const fs = require('fs').promises;

// Cria uma instância do roteador Express para definir as rotas relacionadas à autenticação.
const router = express.Router();

// Define a chave secreta para assinar tokens JWT. Em produção, deve ser uma string longa, única e armazenada em variáveis de ambiente.
const JWT_SECRET = 'sua-chave-secreta-muito-segura';

// Define a chave secreta para assinar refresh tokens. Também deve ser única e segura em produção.
const REFRESH_SECRET = 'sua-chave-secreta-refresh-muito-segura';

// Define o tempo de expiração do access token (15 minutos), após o qual o token se torna inválido.
const TOKEN_EXPIRY = '15m';

// Define o tempo de expiração do refresh token (7 dias), usado para gerar novos access tokens sem relogin.
const REFRESH_EXPIRY = '7d';

// Define o caminho do arquivo Database.json, que armazena os dados dos usuários (email e senha hasheada).
const DB_PATH = './database/Database.json';

// Função assíncrona para ler o conteúdo do Database.json.
// Retorna o objeto JSON parseado contendo o array de usuários.
async function readDB() {
  // Lê o arquivo de forma assíncrona e converte o conteúdo de string JSON para objeto JavaScript.
  const data = await fs.readFile(DB_PATH, 'utf-8');
  return JSON.parse(data);
}

// Função assíncrona para escrever dados no Database.json.
// Recebe um objeto JavaScript, converte para JSON com formatação (null, 2 para indentação) e salva no arquivo.
async function writeDB(data) {
  await fs.writeFile(DB_PATH, JSON.stringify(data, null, 2));
}

// Rota POST para registro de novos usuários, acessível em /api/auth/register.
router.post('/register', async (req, res) => {
  // Extrai email e password do corpo da requisição (req.body), enviados pelo formulário de registro.
  const { email, password } = req.body;

  console.log('Tentativa de registro com email:', email);

  // Valida se email e senha foram fornecidos. Se não, retorna erro 400 (Bad Request).
  if (!email || !password) {
    console.error('Erro no registro: Email ou senha não fornecidos');
    return res.status(400).json({ message: 'Email e senha são obrigatórios' });
  }

  // Lê o banco de dados para verificar se o email já existe.
  const db = await readDB();

  // Verifica se já existe um usuário com o mesmo email. Se sim, retorna erro 400.
  if (db.users.find(user => user.email === email)) {
    console.error('Erro no registro: Usuário já existe com email:', email);
    return res.status(400).json({ message: 'Usuário já existe' });
  }

  // Hashea a senha com bcrypt usando 10 rounds de salt para maior segurança.
  const hashedPassword = await bcrypt.hash(password, 10);

  // Adiciona o novo usuário (email e senha hasheada) ao array de usuários no banco de dados.
  db.users.push({ email, password: hashedPassword });

  // Escreve o banco de dados atualizado no arquivo Database.json.
  await writeDB(db);

  console.log('Registro bem-sucedido para email:', email);

  // Responde com status 201 (Created) e mensagem de sucesso.
  res.status(201).json({ message: 'Usuário registrado com sucesso' });
});

// Rota POST para login de usuários, acessível em /api/auth/login.
router.post('/login', async (req, res) => {
  // Extrai email e password do corpo da requisição.
  const { email, password } = req.body;

  console.log('Tentativa de login com email:', email);

  // Lê o banco de dados para buscar o usuário pelo email.
  const db = await readDB();

  // Busca o usuário no array de usuários pelo email fornecido.
  const user = db.users.find(user => user.email === email);

  // Verifica se o usuário existe e se a senha fornecida corresponde ao hash armazenado.
  // Se o usuário não existe ou a senha está incorreta, retorna erro 401 (Unauthorized).
  if (!user || !await bcrypt.compare(password, user.password)) {
    console.error('Erro no login: Credenciais inválidas para email:', email);
    return res.status(401).json({ message: 'Credenciais inválidas' });
  }

  // Gera um access token JWT contendo o email do usuário, assinado com JWT_SECRET e com expiração de 15 minutos.
  const token = jwt.sign({ email }, JWT_SECRET, { expiresIn: TOKEN_EXPIRY });

  // Gera um refresh token JWT contendo o email do usuário, assinado com REFRESH_SECRET e com expiração de 7 dias.
  const refreshToken = jwt.sign({ email }, REFRESH_SECRET, { expiresIn: REFRESH_EXPIRY });

  // Define o access token em um cookie HTTP-only para maior segurança (impede acesso via JavaScript).
  res.cookie('token', token, { httpOnly: true });

  // Define o refresh token em um cookie HTTP-only.
  res.cookie('refreshToken', refreshToken, { httpOnly: true });

  console.log('Login bem-sucedido para email:', email);

  // Responde com mensagem de sucesso, o access token (para depuração no frontend) e o email do usuário.
  res.json({ message: 'Login bem-sucedido', token, email });
});

// Rota POST para atualizar o access token usando o refresh token, acessível em /api/auth/refresh.
router.post('/refresh', async (req, res) => {
  // Obtém o refresh token do cookie enviado na requisição.
  const refreshToken = req.cookies.refreshToken;

  console.log('Tentativa de refresh token');

  // Verifica se o refresh token foi fornecido. Se não, retorna erro 401.
  if (!refreshToken) {
    console.error('Erro no refresh: Refresh token não fornecido');
    return res.status(401).json({ message: 'Refresh token não fornecido' });
  }

  try {
    // Verifica a validade do refresh token usando a chave secreta REFRESH_SECRET.
    // Decodifica o payload do token, que contém o email do usuário.
    const decoded = jwt.verify(refreshToken, REFRESH_SECRET);

    console.log('Refresh token verificado com sucesso para email:', decoded.email);

    // Gera um novo access token com o email do usuário decodificado, assinado com JWT_SECRET e com expiração de 15 minutos.
    const token = jwt.sign({ email: decoded.email }, JWT_SECRET, { expiresIn: TOKEN_EXPIRY });

    // Define o novo access token em um cookie HTTP-only.
    res.cookie('token', token, { httpOnly: true });

    console.log('Novo token gerado com sucesso para email:', decoded.email);

    // Responde com mensagem de sucesso e o novo access token (para depuração no frontend).
    res.json({ message: 'Token atualizado', token });
  } catch (err) {
    console.error('Erro no refresh: Refresh token inválido ou expirado', err.message);
    // Se o refresh token for inválido (expirado ou corrompido), retorna erro 401.
    res.status(401).json({ message: 'Refresh token inválido' });
  }
});

// Rota POST para logout, acessível em /api/auth/logout.
router.post('/logout', (req, res) => {
  console.log('Tentativa de logout');

  // Remove o cookie do access token.
  res.clearCookie('token');

  // Remove o cookie do refresh token.
  res.clearCookie('refreshToken');

  console.log('Logout bem-sucedido');

  // Responde com mensagem de sucesso.
  res.json({ message: 'Logout bem-sucedido' });
});

// Rota GET para verificar a autenticação do usuário, acessível em /api/auth/me.
router.get('/me', (req, res) => {
  // Obtém o access token do cookie enviado na requisição.
  const token = req.cookies.token;

  console.log('Verificação de autenticação em /me');

  // Verifica se o token foi fornecido. Se não, retorna erro 401.
  if (!token) {
    console.error('Erro em /me: Nenhum token fornecido');
    return res.status(401).json({ message: 'Não autenticado' });
  }

  try {
    // Verifica a validade do access token usando a chave secreta JWT_SECRET.
    // Decodifica o payload do token, que contém o email do usuário.
    const decoded = jwt.verify(token, JWT_SECRET);

    console.log('Token verificado com sucesso para email:', decoded.email);

    // Responde com o email do usuário extraído do token.
    res.json({ email: decoded.email });
  } catch (err) {
    console.error('Erro em /me: Token inválido ou expirado', err.message);
    // Se o token for inválido (expirado ou corrompido), retorna erro 401.
    res.status(401).json({ message: 'Token inválido' });
  }
});

// Exporta o roteador para uso no arquivo principal (server.js).
module.exports = router;