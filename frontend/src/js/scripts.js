document.addEventListener('DOMContentLoaded', () => {
  // Seleciona os elementos do DOM para login, registro, logout e exibição do email
  const loginForm = document.getElementById('loginForm');
  const registerForm = document.getElementById('registerForm');
  const logoutBtn = document.getElementById('logoutBtn');
  const userEmailSpan = document.getElementById('userEmail');

  // Função para atualizar o token via refresh
  async function refreshToken() {
    console.log('Atualizando token via refresh');
    try {
      const response = await fetch('http://localhost:3000/api/auth/refresh', {
        method: 'POST',
        credentials: 'include'
      });
      const data = await response.json();
      if (response.ok) {
        console.log('Token atualizado com sucesso:', data.token);
        return true;
      } else {
        console.error('Erro ao atualizar token:', data.message);
        return false;
      }
    } catch (err) {
      console.error('Erro de conexão ao atualizar token:', err.message);
      return false;
    }
  }

  // Função para verificar autenticação com tentativa de refresh se necessário
  async function checkAuth() {
    console.log('Verificando autenticação');
    try {
      const response = await fetch('http://localhost:3000/api/auth/me', {
        credentials: 'include'
      });
      if (response.ok) {
        const data = await response.json();
        console.log('Usuário autenticado com sucesso:', data.email);
        return data.email;
      } else {
        const data = await response.json();
        console.error('Falha na verificação. Motivo:', data.message);
        if (data.message === 'Token inválido') {
          const refreshed = await refreshToken();
          if (refreshed) {
            // Tenta novamente após refresh
            return checkAuth();
          }
        }
        return null;
      }
    } catch (err) {
      console.error('Erro ao verificar autenticação:', err.message);
      return null;
    }
  }

  // Manipula o formulário de login, se presente
  if (loginForm) {
      loginForm.addEventListener('submit', async (e) => {
          e.preventDefault(); // Impede o envio padrão do formulário
          const email = document.getElementById('email').value;
          const password = document.getElementById('password').value;

          // Envia requisição POST para a rota de login
          const response = await fetch('http://localhost:3000/api/auth/login', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ email, password }),
              credentials: 'include' // Inclui cookies na requisição
          });

          const data = await response.json();
          if (response.ok) {
              // Em caso de sucesso, armazena o email no localStorage e loga informações
              localStorage.setItem('userEmail', email);
              console.log('Login bem-sucedido:');
              console.log('Token:', data.token);
              console.log('Email:', email);
              console.log('Senha:', password); // Nota: Evite logar senhas em produção
              window.location.href = 'welcome.html'; // Redireciona para a página de boas-vindas
          } else {
              // Exibe mensagem de erro retornada pelo servidor
              console.error('Erro no login:', data.message);
              alert(data.message);
          }
      });
  }

  // Manipula o formulário de registro, se presente
  if (registerForm) {
      registerForm.addEventListener('submit', async (e) => {
          e.preventDefault(); // Impede o envio padrão do formulário
          const email = document.getElementById('email').value;
          const password = document.getElementById('password').value;

          // Envia requisição POST para a rota de registro
          const response = await fetch('http://localhost:3000/api/auth/register', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ email, password })
          });

          const data = await response.json();
          if (response.ok) {
              // Em caso de sucesso, exibe mensagem e redireciona para login
              console.log('Registro bem-sucedido:', data.message);
              alert('Conta criada com sucesso! Faça login.');
              window.location.href = 'login.html';
          } else {
              // Exibe mensagem de erro retornada pelo servidor
              console.error('Erro no registro:', data.message);
              alert(data.message);
          }
      });
  }

  // Manipula a página de boas-vindas (logout e verificação de autenticação)
  if (logoutBtn) {
      // Manipula o clique no botão de logout
      logoutBtn.addEventListener('click', async () => {
          // Envia requisição POST para a rota de logout
          await fetch('http://localhost:3000/api/auth/logout', {
              method: 'POST',
              credentials: 'include' // Inclui cookies na requisição
          });
          // Remove o email do localStorage e redireciona para login
          localStorage.removeItem('userEmail');
          console.log('Logout realizado com sucesso');
          window.location.href = 'login.html';
      });

      // Verifica o email no localStorage e a autenticação do usuário
      const email = localStorage.getItem('userEmail');
      if (email) {
          // Se o email existe, exibe-o na página inicialmente
          userEmailSpan.textContent = email;
          // Verifica e atualiza autenticação
          checkAuth().then(authEmail => {
            if (authEmail) {
              userEmailSpan.textContent = authEmail;
            } else {
              userEmailSpan.textContent = 'Não autenticado';
            }
          });
      } else {
          // Loga que não há email no localStorage
          console.error('Usuário não autenticado. Motivo: Nenhum email encontrado no localStorage');
          userEmailSpan.textContent = 'Não autenticado';
      }
  }
});