// Gerenciamento do LocalStorage
const STORAGE_KEY = 'elysium_tarefas';

function obterTarefas() {
    const tarefas = localStorage.getItem(STORAGE_KEY);
    return tarefas ? JSON.parse(tarefas) : [];
}

function salvarTarefas(tarefas) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tarefas));
}

// Renderização da Lista de Tarefas
function renderizarTarefas(lista = null) {
    const container = document.getElementById('container-tarefas');
    if (!container) return;

    const tarefas = lista || obterTarefas();
    container.innerHTML = '';

    if (tarefas.length === 0) {
        container.innerHTML = `
            <div style="text-align: center; padding: 2rem; color: var(--text-muted);">
                <i class="fa-solid fa-clipboard-list fa-3x" style="margin-bottom: 0.5rem;"></i>
                <p>Nenhuma tarefa encontrada.</p>
            </div>
        `;
        return;
    }

    tarefas.forEach(tarefa => {
        const card = document.createElement('div');
        card.className = `task-card ${tarefa.concluida ? 'completed' : ''}`;
        
        card.innerHTML = `
            <div class="task-header">
                <span class="task-title">${escapeHtml(tarefa.titulo)}</span>
                <span class="task-category">${escapeHtml(tarefa.categoria)}</span>
            </div>
            ${tarefa.descricao ? `<div class="task-body"><p>${escapeHtml(tarefa.descricao)}</p></div>` : ''}
            ${tarefa.imagem ? `<img src="${tarefa.imagem}" class="task-img-preview" alt="Anexo">` : ''}
            <div class="task-actions">
                <button class="btn-icon btn-check" onclick="alternarStatus('${tarefa.id}')" title="Concluir/Reabrir">
                    <i class="fa-solid ${tarefa.concluida ? 'fa-rotate-left' : 'fa-check'}"></i>
                </button>
                <button class="btn-icon btn-edit" onclick="editarTarefa('${tarefa.id}')" title="Editar">
                    <i class="fa-solid fa-pen"></i>
                </button>
                <button class="btn-icon btn-delete" onclick="excluirTarefa('${tarefa.id}')" title="Excluir">
                    <i class="fa-solid fa-trash"></i>
                </button>
            </div>
        `;
        container.appendChild(card);
    });
}

// Ações do CRUD
function alternarStatus(id) {
    const tarefas = obterTarefas();
    const index = tarefas.findIndex(t => t.id === id);
    if (index !== -1) {
        tarefas[index].concluida = !tarefas[index].concluida;
        salvarTarefas(tarefas);
        atualizarInterface();
    }
}

function excluirTarefa(id) {
    if (confirm('Deseja realmente excluir esta tarefa?')) {
        let tarefas = obterTarefas();
        tarefas = tarefas.filter(t => t.id !== id);
        salvarTarefas(tarefas);
        atualizarInterface();
    }
}

function editarTarefa(id) {
    window.location.href = `camera.html?id=${id}`;
}

// Filtros e Busca
function filtrarTarefasTexto() {
    const termo = document.getElementById('input-search').value.toLowerCase();
    const tarefas = obterTarefas();
    const filtradas = tarefas.filter(t => 
        t.titulo.toLowerCase().includes(termo) || 
        (t.descricao && t.descricao.toLowerCase().includes(termo))
    );
    renderizarTarefas(filtradas);
}

function filtrarPorCategoria(categoria) {
    const tarefas = obterTarefas();
    const container = document.getElementById('filtered-tasks');
    
    // Atualizar Chips ativos
    document.querySelectorAll('.chip').forEach(btn => {
        btn.classList.toggle('active', btn.textContent.toLowerCase() === categoria.toLowerCase() || (categoria === 'todas' && btn.textContent === 'Todas'));
    });

    if (!container) return;

    const filtradas = categoria === 'todas' 
        ? tarefas 
        : tarefas.filter(t => t.categoria.toLowerCase() === categoria.toLowerCase());

    const tempContainer = document.getElementById('container-tarefas');
    if (tempContainer) {
        renderizarTarefas(filtradas);
    } else {
        // Lógica de apoio para a página de filtros
        container.innerHTML = '';
        if (filtradas.length === 0) {
            container.innerHTML = `<p style="text-align:center; color: var(--text-muted); padding: 1rem;">Nenhuma tarefa nesta categoria.</p>`;
            return;
        }
        filtradas.forEach(tarefa => {
            const card = document.createElement('div');
            card.className = `task-card ${tarefa.concluida ? 'completed' : ''}`;
            card.innerHTML = `
                <div class="task-header">
                    <span class="task-title">${escapeHtml(tarefa.titulo)}</span>
                    <span class="task-category">${escapeHtml(tarefa.categoria)}</span>
                </div>
            `;
            container.appendChild(card);
        });
    }
}

function atualizarDashboard() {
    const tarefas = obterTarefas();
    const total = tarefas.length;
    const concluidas = tarefas.filter(t => t.concluida).length;
    const pendentes = total - concluidas;

    const elTotal = document.getElementById('total-tarefas');
    const elConcluidas = document.getElementById('concluidas-tarefas');
    const elPendentes = document.getElementById('pendentes-tarefas');

    if (elTotal) elTotal.textContent = total;
    if (elConcluidas) elConcluidas.textContent = concluidas;
    if (elPendentes) elPendentes.textContent = pendentes;
}

function atualizarInterface() {
    renderizarTarefas();
    atualizarDashboard();
}

function escapeHtml(string) {
    const div = document.createElement('div');
    div.innerText = string;
    return div.innerHTML;
}

// Inicialização e Registro do Service Worker
document.addEventListener('DOMContentLoaded', () => {
    renderizarTarefas();

    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('sw.js')
            .then(() => console.log('Service Worker registrado com sucesso.'))
            .catch(err => console.error('Erro ao registrar Service Worker:', err));
    }
});
