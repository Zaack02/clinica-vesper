document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('form-tarefa');
    const inputFile = document.getElementById('input-file');
    const btnCamera = document.getElementById('btn-camera');
    const imagePreview = document.getElementById('image-preview');
    const cameraPlaceholder = document.getElementById('camera-placeholder');
    const inputId = document.getElementById('tarefa-id');
    const inputTitulo = document.getElementById('titulo');
    const inputCategoria = document.getElementById('categoria');
    const inputDescricao = document.getElementById('descricao');
    
    let imagemBase64 = '';

    // Verificar modo de edição via Parâmetro da URL
    const urlParams = new URLSearchParams(window.location.search);
    const idEdicao = urlParams.get('id');

    if (idEdicao) {
        carregarDadosEdicao(idEdicao);
    }

    // Carregar imagem de input file
    inputFile.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
                exibirImagem(event.target.result);
            };
            reader.readAsDataURL(file);
        }
    });

    // Simular / Disparar acesso à câmera nativa
    btnCamera.addEventListener('click', () => {
        inputFile.setAttribute('capture', 'environment');
        inputFile.click();
    });

    function exibirImagem(src) {
        imagemBase64 = src;
        imagePreview.src = src;
        imagePreview.classList.remove('hidden');
        cameraPlaceholder.classList.add('hidden');
    }

    function carregarDadosEdicao(id) {
        const tarefas = JSON.parse(localStorage.getItem('elysium_tarefas') || '[]');
        const tarefa = tarefas.find(t => t.id === id);

        if (tarefa) {
            document.getElementById('form-title').textContent = 'Editar Tarefa';
            inputId.value = tarefa.id;
            inputTitulo.value = tarefa.titulo;
            inputCategoria.value = tarefa.categoria;
            inputDescricao.value = tarefa.descricao || '';
            if (tarefa.imagem) {
                exibirImagem(tarefa.imagem);
            }
        }
    }

    // Submissão do Formulário (Create / Update)
    form.addEventListener('submit', (e) => {
        e.preventDefault();

        const id = inputId.value || Date.now().toString();
        const titulo = inputTitulo.value.trim();
        const categoria = inputCategoria.value;
        const descricao = inputDescricao.value.trim();

        if (!titulo || !categoria) {
            alert('Preencha os campos obrigatórios.');
            return;
        }

        const tarefas = JSON.parse(localStorage.getItem('elysium_tarefas') || '[]');
        const indexExistente = tarefas.findIndex(t => t.id === id);

        const novaTarefa = {
            id,
            titulo,
            categoria,
            descricao,
            imagem: imagemBase64,
            concluida: indexExistente !== -1 ? tarefas[indexExistente].concluida : false,
            dataCriacao: indexExistente !== -1 ? tarefas[indexExistente].dataCriacao : new Date().toISOString()
        };

        if (indexExistente !== -1) {
            tarefas[indexExistente] = novaTarefa;
        } else {
            tarefas.push(novaTarefa);
        }

        localStorage.setItem('elysium_tarefas', JSON.stringify(tarefas));
        window.location.href = 'index.html';
    });
});
