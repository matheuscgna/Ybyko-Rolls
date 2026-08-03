/* ============================================================
   YBYKO ROLLS — script.js
   ============================================================ */





/* ============================================================
 ── BANCO DE DADOS LOCAL ── 
============================================================ */

let usuarios = JSON.parse(localStorage.getItem('ybyko_usuarios') || '[]');
let rolagens  = JSON.parse(localStorage.getItem('ybyko_rolagens') || '[]');
let logs      = JSON.parse(localStorage.getItem('ybyko_logs')     || '[]');

// Conta de demonstração para jogadores comuns
if (usuarios.length === 0) {
  usuarios.push({ id:1, nome:'Aventureiro', email:'demo@rpg.com', senha:'123456', perfil:'player' });
  localStorage.setItem('ybyko_usuarios', JSON.stringify(usuarios));

  // Conta de demonstração para ADMIN
  usuarios.push({ id:2, nome:'Administrador', email:'admin@rpg.com', senha:'admin123', perfil:'admin' });

  localStorage.setItem('ybyko_usuarios', JSON.stringify(usuarios));
}


function salvarUsuarios() { localStorage.setItem('ybyko_usuarios', JSON.stringify(usuarios)); }
function salvarRolagens()  { localStorage.setItem('ybyko_rolagens', JSON.stringify(rolagens)); }
function salvarLogs()      { localStorage.setItem('ybyko_logs',     JSON.stringify(logs)); }


/* ============================================================
 ── SESSÃO ── 
============================================================ */

function getUsuarioLogado() {
  const d = sessionStorage.getItem('ybyko_sessao');
  return d ? JSON.parse(d) : null;
}

function setUsuarioLogado(usuario) {
  sessionStorage.setItem('ybyko_sessao', JSON.stringify(usuario));
}

function limparSessao() {
  sessionStorage.removeItem('ybyko_sessao');
}

// Redireciona para o login se não houver sessão ativa
function exigirLogin() {
  if (!getUsuarioLogado()) window.location.href = '/login';
}

// Se for ADMIN, redireciona para a pág de Rolagem.
function exigirAdmin() {
  const u = getUsuarioLogado();
  if (!u) { window.location.href = '/login'; return; }
  if (u.perfil !== 'admin') { window.location.href = '/rolagem'; }
}

// Se estiver logado, vai para a pág de Rolagem.
function redirecionarSeLogado() {
  if (getUsuarioLogado()) window.location.href = '/rolagem';
}

/* ============================================================
 ── AUDITORIA ── 
============================================================ */

function registrarLog(acao) {
  const u = getUsuarioLogado();

  // Monta o LogDTO — mesmos campos de antes, agora vai para o servidor
  const logDTO = {
    usuario:   u ? u.nome : 'Anônimo',
    usuarioId: u ? u.id   : null,
    acao:      acao,
    dataHora:  new Date().toISOString()
  };

  // POST silencioso — não bloqueia a tela nem mostra erro ao usuário.
  // Log é operação de fundo: se falhar, a ação do usuário já aconteceu.
  fetch('http://localhost:8080/auditoria/registrar', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    },
    body: JSON.stringify(logDTO)
  })
      .catch(function(error) {
        // Só loga no console — não interrompe o fluxo do usuário
        console.error('Falha ao registrar log:', error);
      });
}

/* ── NAVBAR + SIDEBAR + PERFIL ── */
function inicializarNavbar() {
  const usuario     = getUsuarioLogado();
  const paginaAtual = document.body.dataset.pagina;

  /* Marca links ativos */
  if (paginaAtual) {
    document.querySelectorAll(`[data-pagina="${paginaAtual}"]`)
      .forEach(el => el.classList.add('ativo'));
  }

  /* Preenche o dropdown de perfil */
  const dropdown = document.getElementById('perfil-dropdown');
  if (!dropdown) return;

  if (usuario) {

    // Geração do Link de Auditoria condicionalmente
    const linkAuditoria = usuario.perfil === 'admin'
      ? `<a href="/auditoria" class="perfil-dropdown-item"><span>🔍</span> Auditoria</a>`
      : '';

    const badgeAdmin = usuario.perfil === 'admin'
      ? `<span class="badge-admin">admin</span>`
      : '';

    // Geração do Dropdown Condicionalmente (Com e Sem Login)
    dropdown.innerHTML = `
      <div class="perfil-dropdown-header">
        <div class="perfil-dropdown-nome">${usuario.nome}</div>
        <div class="perfil-dropdown-email">${usuario.email}</div>
      </div>
      <a href="/rolagem"     class="perfil-dropdown-item"><span>🎲</span> Rolagem</a>
      <a href="/historico"   class="perfil-dropdown-item"><span>📜</span> Histórico</a>
      <a href="/estatistica" class="perfil-dropdown-item"><span>📊</span> Estatísticas</a>
      <div class="perfil-dropdown-divider"></div>
      <button class="perfil-dropdown-item sair" onclick="fazerLogout()">
        <span>🚪</span> Sair
      </button>`;
  } else {
    dropdown.innerHTML = `
      <div class="perfil-dropdown-header">
        <div class="perfil-dropdown-nome">Olá, aventureiro!</div>
        <div class="perfil-dropdown-email">Faça login para continuar</div>
      </div>
      <a href="/login"    class="perfil-dropdown-item"><span>🔑</span> Entrar</a>
      <a href="/cadastro" class="perfil-dropdown-item"><span>✨</span> Criar conta</a>`;
  }

  /* Preenche a sidebar */
  const secaoLogado    = document.getElementById('sidebar-logado');
  const secaoDeslogado = document.getElementById('sidebar-deslogado');

  if (secaoLogado && secaoDeslogado) {
    if (usuario) {
      secaoLogado.style.display    = 'block';
      secaoDeslogado.style.display = 'none';

      const el = document.getElementById('sidebar-nome');

      if (el) el.textContent = usuario.nome;

      // Link de Auditoria (UNICAMENTE VIA JS)
      if (usuario.perfil === 'admin') {
        const linkAuditoria = document.createElement('a');
        linkAuditoria.href = '/auditoria';
        linkAuditoria.className = 'sidebar-item';
        linkAuditoria.setAttribute('data-pagina', 'auditoria');
        linkAuditoria.innerHTML = '<span class="sidebar-item-icone">🔍</span> Auditoria';

        /* Insere antes do botão de Sair (último filho da seção) */
        const divider = secaoLogado.querySelector('.sidebar-divider');
        if (divider) secaoLogado.insertBefore(linkAuditoria, divider);
      }
    } else {
      secaoLogado.style.display    = 'none';
      secaoDeslogado.style.display = 'block';
    }
  }
}

/* Abre/fecha a sidebar */
function toggleSidebar() {
  const sidebar   = document.getElementById('sidebar');
  const overlay   = document.getElementById('sidebar-overlay');
  const hamburger = document.getElementById('navbar-hamburger');
  const aberta    = sidebar.classList.contains('aberta');

  if (aberta) {
    sidebar.classList.remove('aberta');
    overlay.classList.remove('ativo');
    hamburger.classList.remove('aberto');
  } else {
    sidebar.classList.add('aberta');
    overlay.classList.add('ativo');
    hamburger.classList.add('aberto');
  }
}

function fecharSidebar() {
  document.getElementById('sidebar').classList.remove('aberta');
  document.getElementById('sidebar-overlay').classList.remove('ativo');
  document.getElementById('navbar-hamburger').classList.remove('aberto');
}

/* Abre/fecha o dropdown de perfil */
function togglePerfil() {
  document.getElementById('perfil-dropdown').classList.toggle('aberto');
}

/* Fecha o dropdown ao clicar fora */
document.addEventListener('click', function(e) {
  const dropdown = document.getElementById('perfil-dropdown');
  const icone    = document.getElementById('perfil-icone');
  if (!dropdown || !icone) return;
  if (!dropdown.contains(e.target) && !icone.contains(e.target)) {
    dropdown.classList.remove('aberto');
  }
});

/* Logout */
function fazerLogout() {
  const u = getUsuarioLogado();
  if (u) registrarLog('Logout: ' + u.email);
  limparSessao();
  window.location.href = '/';
}

/* ============================================================
 ── UTILITÁRIO ── 
============================================================ */
function mostrarAlerta(elemento, mensagem, tipo) {
  elemento.textContent = mensagem;
  elemento.className   = 'alerta ' + tipo;
}

/* ============================================================
 ── LOGIN ── 
============================================================ */
function fazerLogin() {
  const email  = document.getElementById('login-email').value.trim();
  const senha  = document.getElementById('login-senha').value;
  const alerta = document.getElementById('alerta-login');

  // Validação de front-end: evita chamada desnecessária ao servidor
  // quando os campos estão visivelmente vazios
  if (!email || !senha) {
    mostrarAlerta(alerta, '⚠ Preencha e-mail e senha.', 'erro');
    return;
  }

  // Monta o AutenticacaoDTO — objeto com exatamente os campos
  // que o LoginController.java espera receber
  const autenticacaoDTO = { email: email, senha: senha };

  // fetch() envia uma requisição HTTP ao servidor.
  // Antes, buscávamos no localStorage (local).
  // Agora, a viagem vai até o Java e volta com a resposta.
  fetch('http://localhost:8080/login/autenticar', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    },
    body: JSON.stringify(autenticacaoDTO)
  })
      .then(function(response) {
        if (response.ok) {
          // Verifica se o servidor realmente mandou JSON antes de tentar ler
          // Sem essa verificação, .json() em corpo vazio causa o SyntaxError que você viu
          const tipo = response.headers.get('Content-Type');
          if (tipo && tipo.includes('application/json')) {
            return response.json();
          }
          // Se chegou aqui: servidor disse 200 mas não mandou JSON
          // Isso indica erro no Controller (falta @Produces ou .entity())
          mostrarAlerta(alerta, '✕ Resposta inválida do servidor.', 'erro');
          return null;
        }

        if (response.status === 401) {
          mostrarAlerta(alerta, '✕ E-mail ou senha incorretos.', 'erro');
        } else {
          mostrarAlerta(alerta, '✕ Erro no servidor. Tente novamente.', 'erro');
        }
        return null;
      })
      .then(function(usuario) {
        // Se qualquer passo acima retornou null, para aqui sem erro
        if (!usuario) return;

        setUsuarioLogado(usuario);
        registrarLog('Login: ' + usuario.email);
        window.location.href = '/rolagem';
      })
      .catch(function(error) {
        // Só cai aqui em erro de REDE (sem internet, servidor desligado)
        console.error(error);
        mostrarAlerta(alerta, '✕ Sem conexão com o servidor.', 'erro');
      });
}

/* ============================================================
 ── CADASTRO ── 
============================================================ */
function fazerCadastro() {
  const nome   = document.getElementById('cad-nome').value.trim();
  const email  = document.getElementById('cad-email').value.trim();
  const senha  = document.getElementById('cad-senha').value;
  const termos = document.getElementById('aceitar-termos').checked;
  const alerta = document.getElementById('alerta-cadastro');

  // Validações de front-end permanecem aqui — aliviam o servidor
  // de requisições obviamente inválidas
  if (!nome || !email || !senha) {
    mostrarAlerta(alerta, '⚠ Preencha todos os campos.', 'erro'); return;
  }
  if (senha.length < 6) {
    mostrarAlerta(alerta, '⚠ Senha com mínimo 6 caracteres.', 'erro'); return;
  }
  if (!termos) {
    mostrarAlerta(alerta, '⚠ Aceite os Termos de Uso.', 'erro'); return;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    mostrarAlerta(alerta, '⚠ E-mail inválido.', 'erro'); return;
  }

  // Monta o CadastroDTO — note que "termos" não vai ao servidor
  // (é uma validação de UI, não de negócio)
  const cadastroDTO = { nome: nome, email: email, senha: senha };

  const url = 'http://localhost:8080/usuario/cadastro';
  const configRequest = {
    method: 'POST',
    headers: {
      'Accept': 'application/json',
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(cadastroDTO)
  };

  fetch(url, configRequest)
      .then(function(response) {
        if (response.status === 201) {
          // HTTP 201: conta criada com sucesso → lê o UsuarioDTO retornado
          return response.json();
        } else if (response.status === 409) {
          // HTTP 409 Conflict: e-mail já existe (para implementar no controller depois)
          mostrarAlerta(alerta, '✕ E-mail já cadastrado.', 'erro');
        } else if (response.status === 400) {
          // HTTP 400: servidor recusou por dados inválidos
          mostrarAlerta(alerta, '✕ Dados inválidos. Verifique os campos.', 'erro');
        } else {
          mostrarAlerta(alerta, '✕ Erro no servidor. Tente novamente.', 'erro');
        }
      })
      .then(function(usuario) {
        if (!usuario) return;

        registrarLog('Cadastro: ' + usuario.email);
        mostrarAlerta(alerta, '✓ Conta criada! Redirecionando...', 'sucesso');
        setTimeout(() => window.location.href = '/login', 1500);
      })
      .catch(function(error) {
        console.error(error);
        mostrarAlerta(alerta, '✕ Sem conexão com o servidor.', 'erro');
      });
}


/* ============================================================
 ── ROLAGEM ── 
============================================================ */
let facesSelecionadas = 6;

function selecionarDado(faces) {
  facesSelecionadas = faces;
  document.querySelectorAll('.dado-btn').forEach(b => b.classList.remove('selecionado'));
  document.getElementById('dado-' + faces).classList.add('selecionado');
  document.getElementById('faces-display').value = 'd' + faces;
  atualizarNotacao();
}

function atualizarNotacao() {
  const qtd   = parseInt(document.getElementById('qtd-dados').value) || 1;
  const bonus = parseInt(document.getElementById('bonus-valor').value) || 0;
  let notacao = qtd + 'd' + facesSelecionadas;
  if (bonus > 0) notacao += '+' + bonus;
  if (bonus < 0) notacao += bonus;
  document.getElementById('notacao-atual').textContent = notacao;
}

function executarRolagem() {
  const qtd   = Math.min(20, Math.max(1, parseInt(document.getElementById('qtd-dados').value) || 1));
  const faces = facesSelecionadas;
  const bonus = parseInt(document.getElementById('bonus-valor').value) || 0;

  const btn = document.getElementById('btn-rolar');
  btn.classList.add('rolando');
  btn.disabled = true;
  animarDadosVoando(qtd);

  setTimeout(() => {
    btn.classList.remove('rolando');
    btn.disabled = false;

    const resultados = [];
    for (let i = 0; i < qtd; i++) {
      resultados.push(Math.floor(Math.random() * faces) + 1);
    }

    const somaDados = resultados.reduce((acc, val) => acc + val, 0);
    const total     = somaDados + bonus;

    let notacao = qtd + 'd' + faces;
    if (bonus > 0) notacao += '+' + bonus;
    if (bonus < 0) notacao += bonus;

    const usuario = getUsuarioLogado();
    const rolagem = { id: Date.now(), usuarioId: usuario.id, notacao, qtd, faces, bonus, resultados, somaDados, total, dataHora: new Date().toISOString() };

    rolagens.unshift(rolagem);
    salvarRolagens();
    registrarLog('Rolagem: ' + notacao + ' = ' + total);
    mostrarResultado(rolagem);
    renderizarRecentes();
  }, 600);
}

function mostrarResultado(r) {
  const area = document.getElementById('area-resultado');
  let detalhe = '';
  if (r.qtd > 1 || r.bonus !== 0) {
    detalhe = '[' + r.resultados.join(', ') + ']';
    if (r.bonus !== 0) detalhe += (r.bonus > 0 ? ' + ' : ' ') + r.bonus;
    detalhe += ' = ' + r.total;
  }
  area.innerHTML = `
    <div class="resultado-notacao">${r.notacao}</div>
    <div class="dados-valores">
      ${r.resultados.map((val, i) => `<div class="dado-resultado" style="animation-delay:${i*70}ms">${val}</div>`).join('')}
    </div>
    <div class="resultado-total">${r.total}</div>
    ${detalhe ? `<div class="resultado-detalhe">${detalhe}</div>` : ''}`;
}

function renderizarRecentes() {
  const usuario = getUsuarioLogado();
  const recentes = rolagens.filter(r => r.usuarioId === usuario.id).slice(0, 8);
  const lista = document.getElementById('lista-recentes');
  if (recentes.length === 0) {
    lista.innerHTML = `<div class="vazio"><span class="vazio-icon">🎲</span><p>Nenhuma rolagem ainda</p></div>`;
    return;
  }
  lista.innerHTML = recentes.map(r => {
    const hora = new Date(r.dataHora).toLocaleTimeString('pt-BR', { hour:'2-digit', minute:'2-digit' });
    return `<div class="rolagem-recente">
      <span class="badge-notacao">${r.notacao}</span>
      <span class="rolagem-hora">${hora}</span>
      <span class="rolagem-total-badge">${r.total}</span>
    </div>`;
  }).join('');
}

/* ============================================================
 ── ANIMAÇÃO ── 
============================================================ */
function animarDadosVoando(qtd) {
  const overlay = document.getElementById('overlay-dados');
  if (!overlay) return;
  overlay.classList.add('ativo');
  overlay.innerHTML = '';
  const simbolos = ['⚀','⚁','⚂','⚃','⚄','⚅','🎲'];
  for (let i = 0; i < Math.min(qtd + 2, 7); i++) {
    const el = document.createElement('div');
    el.className   = 'dado-voando';
    el.textContent = simbolos[Math.floor(Math.random() * simbolos.length)];
    el.style.left  = (15 + Math.random() * 70) + '%';
    el.style.top   = (15 + Math.random() * 70) + '%';
    el.style.animationDelay = (i * 80) + 'ms';
    overlay.appendChild(el);
  }
  setTimeout(() => { overlay.classList.remove('ativo'); overlay.innerHTML = ''; }, 900);
}

/* ============================================================
 ── HISTÓRICO ── 
============================================================ */
const ITENS_POR_PAGINA = 8;
let paginaAtual    = 1;
let rolesFiltradas = [];

function inicializarHistorico() {
  const u = getUsuarioLogado();
  rolesFiltradas = rolagens.filter(r => r.usuarioId === u.id);
  paginaAtual = 1;
  renderizarHistorico();
}

function aplicarFiltros() {
  const u          = getUsuarioLogado();
  const dataInicio = document.getElementById('filtro-inicio').value;
  const dataFim    = document.getElementById('filtro-fim').value;
  const faces      = document.getElementById('filtro-dado').value;
  let filtradas    = rolagens.filter(r => r.usuarioId === u.id);
  if (dataInicio) filtradas = filtradas.filter(r => r.dataHora >= dataInicio);
  if (dataFim)    filtradas = filtradas.filter(r => r.dataHora <= dataFim + 'T23:59:59');
  if (faces)      filtradas = filtradas.filter(r => r.faces === parseInt(faces));
  rolesFiltradas = filtradas;
  paginaAtual = 1;
  renderizarHistorico();
}

function limparFiltros() {
  document.getElementById('filtro-inicio').value = '';
  document.getElementById('filtro-fim').value    = '';
  document.getElementById('filtro-dado').value   = '';
  inicializarHistorico();
}

function renderizarHistorico() {
  const lista = document.getElementById('lista-historico');
  const total = rolesFiltradas.length;
  if (total === 0) {
    lista.innerHTML = `<div class="vazio"><span class="vazio-icon">📜</span><p>Nenhuma rolagem encontrada</p></div>`;
    document.getElementById('paginacao').innerHTML = '';
    return;
  }
  const inicio      = (paginaAtual - 1) * ITENS_POR_PAGINA;
  const paginaDados = rolesFiltradas.slice(inicio, inicio + ITENS_POR_PAGINA);
  const emojiDado   = { 2:'🪙', 4:'△', 6:'🎲', 8:'◇', 10:'⬠', 12:'⬡', 20:'⬟', 100:'💯' };

  lista.innerHTML = paginaDados.map(r => {
    const data     = new Date(r.dataHora);
    const dataStr  = data.toLocaleDateString('pt-BR') + ' ' + data.toLocaleTimeString('pt-BR', { hour:'2-digit', minute:'2-digit' });
    const bonusTxt = r.bonus > 0 ? ' +'+r.bonus+' bônus' : r.bonus < 0 ? ' '+r.bonus+' bônus' : '';
    return `<div class="historico-card">
      <div class="historico-dado-emoji">${emojiDado[r.faces] || '🎲'}</div>
      <div class="historico-info">
        <div class="historico-notacao">${r.notacao}</div>
        <div class="historico-detalhes">[${r.resultados.join(', ')}]${bonusTxt} · ${dataStr}</div>
      </div>
      <div class="historico-total">${r.total}</div>
    </div>`;
  }).join('');
  renderizarPaginacao(Math.ceil(total / ITENS_POR_PAGINA));
}

function renderizarPaginacao(totalPaginas) {
  const pag = document.getElementById('paginacao');
  if (totalPaginas <= 1) { pag.innerHTML = ''; return; }
  let html = '';
  if (paginaAtual > 1) html += `<button class="btn-pagina" onclick="irPagina(${paginaAtual-1})">‹</button>`;
  for (let i = Math.max(1, paginaAtual-2); i <= Math.min(totalPaginas, paginaAtual+2); i++) {
    html += `<button class="btn-pagina ${i===paginaAtual?'ativa':''}" onclick="irPagina(${i})">${i}</button>`;
  }
  if (paginaAtual < totalPaginas) html += `<button class="btn-pagina" onclick="irPagina(${paginaAtual+1})">›</button>`;
  pag.innerHTML = html;
}

function irPagina(p) { paginaAtual = p; renderizarHistorico(); }

/* ============================================================
 ── ESTATÍSTICA ── 
============================================================ */
function inicializarEstatisticas() {
  const u      = getUsuarioLogado();
  const minhas = rolagens.filter(r => r.usuarioId === u.id);
  const cards  = document.getElementById('stats-cards');

  if (minhas.length === 0) {
    cards.innerHTML = `<div class="vazio" style="grid-column:1/-1"><span class="vazio-icon">📊</span><p>Faça rolagens para ver estatísticas</p></div>`;
    document.getElementById('grafico-dados').innerHTML = '<div class="vazio"><p>Sem dados</p></div>';
    document.getElementById('grafico-dist').innerHTML  = '<div class="vazio"><p>Sem dados</p></div>';
    return;
  }

  const totais   = minhas.map(r => r.total);
  const soma     = totais.reduce((a,b) => a+b, 0);
  const media    = soma / totais.length;
  const maximo   = Math.max(...totais);
  const minimo   = Math.min(...totais);
  const criticos = minhas.filter(r => r.resultados.some(v => v === r.faces)).length;

  cards.innerHTML = [
    { label:'Total de Rolagens', valor: minhas.length,    sub:'realizadas'    },
    { label:'Média',             valor: media.toFixed(1), sub:'média geral'   },
    { label:'Maior Resultado',   valor: maximo,           sub:'valor máximo'  },
    { label:'Menor Resultado',   valor: minimo,           sub:'valor mínimo'  },
    { label:'Críticos',          valor: criticos,         sub:'face máxima'   },
  ].map(s => `<div class="stat-card">
    <div class="stat-label">${s.label}</div>
    <div class="stat-valor">${s.valor}</div>
    <div class="stat-sub">${s.sub}</div>
  </div>`).join('');

  const uso      = {};
  minhas.forEach(r => { const k='d'+r.faces; uso[k]=(uso[k]||0)+1; });
  const usoPares = Object.entries(uso).sort((a,b) => b[1]-a[1]);
  const maxUso   = usoPares[0][1];
  document.getElementById('grafico-dados').innerHTML = usoPares.map(([nome,n]) => `
    <div class="barra-linha">
      <span class="barra-label">${nome}</span>
      <div class="barra-trilho"><div class="barra-fill verde" style="width:${Math.round(n/maxUso*100)}%"></div></div>
      <span class="barra-valor">${n}</span>
    </div>`).join('');

  const faixas      = {};
  minhas.forEach(r => { const f=Math.floor(r.total/5)*5; faixas[f]=(faixas[f]||0)+1; });
  const faixasPares = Object.entries(faixas).sort((a,b) => +a[0]-+b[0]);
  const maxF        = Math.max(...faixasPares.map(e => e[1]));
  document.getElementById('grafico-dist').innerHTML = `
    <div style="display:flex;align-items:flex-end;gap:3px;height:110px;padding-bottom:1.5rem;border-bottom:1px solid var(--borda);">
      ${faixasPares.map(([k,v]) => `
        <div style="flex:1;height:${Math.max(2,Math.round(v/maxF*90))}px;
                    background:linear-gradient(0deg,var(--roxo),var(--roxo-claro));
                    border-radius:3px 3px 0 0;transition:height 0.8s;"
             title="${k}–${+k+4}: ${v} rolagem(ns)"></div>`).join('')}
    </div>
    <div style="display:flex;gap:3px;margin-top:4px;">
      ${faixasPares.map(([k]) => `<span style="flex:1;text-align:center;font-family:'Share Tech Mono',monospace;font-size:0.58rem;color:var(--texto-sub);overflow:hidden;">${k}</span>`).join('')}
    </div>`;
}

/* ============================================================
 ── AUDITÓRIA ADMIN ── 
============================================================ */

function inicializarAuditoria() {

  // Busca os logs do servidor em vez do localStorage
  fetch('http://localhost:8080/auditoria/lista', {
    method: 'GET',
    headers: { 'Accept': 'application/json' }
  })
      .then(function(response) {
        if (response.ok) return response.json();
        console.error('Erro ao buscar logs: ' + response.status);
      })
      .then(function(lista) {
        if (!lista) return;

        // Atualiza o contador de registros
        const totalEl = document.getElementById('auditoria-total');
        if (totalEl) totalEl.textContent = lista.length + ' registro(s) no total';

        // Renderiza a tabela com os dados do servidor
        renderizarTabelaLogs(lista);
      })
      .catch(function(error) {
        console.error(error);
      });

  // Campo de busca — filtra localmente sobre os dados já carregados
  const campoBusca = document.getElementById('auditoria-busca');
  if (campoBusca) {
    campoBusca.addEventListener('input', function() {
      filtrarLogs(this.value.trim().toLowerCase());
    });
  }
}
  

/* Filtra logs pelo texto digitado — busca em usuário e ação */
function filtrarLogs(termo){
  if (!termo) { renderizarTabelaLogs(logs); return;}

  
  //Semelhante a uma busca de SQL, só que feita na mémoria, no frontend
   
  const filtrados = logs.filter(l =>
    (l.usuario || '').toLowerCase().includes(termo) ||
    (l.acao    || '').toLowerCase().includes(termo)
  );
  renderizarTabelaLogs(filtrados);
}


/* Monta as linhas da tabela de auditoria */
function renderizarTabelaLogs(lista) {
  
  const tbody = document.getElementById('auditoria-tbody');
  if (!tbody) return;

  if (lista.length === 0) {
    tbody.innerHTML = `<tr><td colspan="3" style="text-align:center;padding:2rem;color:var(--texto-sub);">Nenhum registro encontrado</td></tr>`;
    return;
  }

    /*
   * Por que "slice().reverse()" e não "reverse()" direto?
   * O método "reverse()" muta o array original. Se mutarmos 'logs',
   * a próxima filtragem receberia os dados já invertidos e daria
   * resultados errados. "slice()" cria uma cópia rasa antes de inverter.
   * Boas práticas: NUNCA MUTE DADOS QUE SERÃO REUSADOS.
   */
  tbody.innerHTML = lista.slice().reverse().map(l => {
    const data = new Date(l.dataHora);
    const dataFormatada = data.toLocaleDateString('pt-BR') + ' ' +
      data.toLocaleTimeString('pt-BR', { hour:'2-digit', minute:'2-digit', second:'2-digit'
  });

  /* Coloração semântica: cada tipo de ação ganha uma cor distinta */
    const acaoLower = (l.acao || '').toLowerCase();
    let corAcao = 'var(--texto)';
    if (acaoLower.startsWith('login'))    corAcao = 'var(--verde)';
    if (acaoLower.startsWith('logout'))   corAcao = 'rgba(255,150,50,0.9)';
    if (acaoLower.startsWith('rolagem'))  corAcao = 'var(--roxo-claro)';
    if (acaoLower.startsWith('cadastro')) corAcao = 'rgba(100,200,255,0.9)';

    return `<tr>
      <td style="color:var(--texto-sub);font-family:'Share Tech Mono',monospace;font-size:0.78rem;white-space:nowrap;">${dataFormatada}</td>
      <td style="font-weight:600;">${l.usuario || 'Anônimo'}</td>
      <td style="color:${corAcao};font-family:'Share Tech Mono',monospace;font-size:0.85rem;">${l.acao || '-'}</td>
    </tr>`;
  }).join('');

}