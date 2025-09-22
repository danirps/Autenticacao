// Importa o módulo Express, um framework para criar servidores web em Node.js, facilitando o gerenciamento de rotas e requisições HTTP.
const express = require('express');

// Importa o módulo cookie-parser, que permite parsear e manipular cookies nas requisições e respostas HTTP.
const cookieParser = require('cookie-parser');

// Importa as rotas de autenticação definidas no arquivo './routes/auth.js', que contém as rotas relacionadas a login, registro, refresh token e logout.
const authRoutes = require('./routes/auth');

// Cria uma instância do aplicativo Express, que será usada para configurar o servidor, middlewares e rotas.
const app = express();

// Define a porta em que o servidor será executado. O valor 3000 é usado para desenvolvimento local.
const PORT = 3000;

// Middlewares
// Configura o middleware express.json() para parsear automaticamente o corpo (body) das requisições HTTP com formato JSON, permitindo acessar os dados via req.body.
app.use(express.json());

// Configura o middleware cookieParser() para parsear cookies enviados nas requisições, permitindo acesso via req.cookies.
app.use(cookieParser());

// Configura o middleware express.static para servir arquivos estáticos (como HTML, CSS e JavaScript) da pasta '../frontend', permitindo que o servidor entregue diretamente as páginas do frontend.
app.use(express.static('../frontend'));

// Rotas
// Associa todas as rotas definidas em authRoutes ao prefixo '/api/auth'. Por exemplo, uma rota POST '/login' em auth.js será acessível como '/api/auth/login'.
app.use('/api/auth', authRoutes);

// Inicia o servidor na porta especificada (PORT). Quando o servidor estiver ativo, executa a função de callback que exibe uma mensagem no console confirmando que o servidor está rodando.
app.listen(PORT, () => {
  console.log(`Servidor rodando na porta ${PORT}`);
});