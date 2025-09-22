Sistema de Autenticação Local com JWT
Introdução
Este é um sistema de autenticação simples e local desenvolvido em Node.js para o backend e HTML/JavaScript para o frontend. Utiliza JSON Web Tokens (JWT) para autenticação, com armazenamento de dados de usuários em um arquivo JSON local (Database.json). O sistema inclui funcionalidades de registro, login, refresh token e logout. Os tokens são armazenados em cookies HTTP-only para maior segurança, e o frontend é minimalista, focando na funcionalidade.
Documentação e Código: O sistema está bem comentado e explicativo, facilitando o aprendizado e compreensão do uso, ideal para iniciantes e desenvolvedores que desejam entender a implementação.
Funcionalidades

Registro de Usuário: Cria uma nova conta com email e senha (hasheada com bcrypt).
Login: Autentica o usuário e gera tokens JWT (access e refresh).
Refresh Token: Atualiza o token de acesso usando o refresh token.
Logout: Limpa os cookies de tokens.
Verificação de Autenticação: Rota protegida para verificar o usuário autenticado.
Armazenamento Local: Dados de usuários salvos em Database.json.
Frontend Simples: Páginas de login, registro e boas-vindas com interações via fetch API.

Estrutura do backend
Sistema_de_autenticacao/
├── backend/
│   ├── database/
│   │   └── Database.json
│   ├── routes/
│   │   └── auth.js
│   ├── package.json
│   └── server.js
└── README.md

Instalação

Clone o repositório:
git clone https://repositorio.git
cd Sistema_de_autenticacao/backend


Instale as dependências:
npm install


Inicie o servidor:
npm start

O servidor rodará em http://localhost:3000.


Uso

Acesse http://localhost:3000/login.html no navegador para iniciar.
Registre uma conta via register.html.
Faça login e seja redirecionado para welcome.html.
Use o botão "Sair" para logout.

Bibliotecas Utilizadas

Backend:
Express: Framework web.
jsonwebtoken: Geração e verificação de JWT.
bcrypt: Hash de senhas.
cookie-parser: Manipulação de cookies.


Frontend: Vanilla JavaScript com fetch API.

Segurança

Senhas são hasheadas.
Tokens em cookies HTTP-only.
Use chaves secretas fortes em produção.

Contribuições
Sinta-se à vontade para fork e pull requests!

Licença
MIT License. O sistema está livre para qualquer uso pessoal e comercial, permitindo modificações, distribuição e integração em projetos sob os termos da licença MIT.

Link para a documentação completa da API > https://lewd-brake.surge.sh