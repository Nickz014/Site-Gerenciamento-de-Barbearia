// ============================================
// SISTEMA DE AGENDAMENTOS - JAVASCRIPT
// ============================================

// Variáveis globais
let currentDate = new Date(); // Data atual selecionada
let editingIndex = -1; // Índice do agendamento sendo editado (-1 = novo)
let agendamentos = []; // Array de agendamentos

// ============================================
// INICIALIZAÇÃO
// ============================================

// Quando a página carregar, inicializa tudo
document.addEventListener('DOMContentLoaded', function() {
    loadAgendamentos();
    updateDateDisplay();
    setupEventListeners();
});

// ============================================
// FUNÇÕES DE NAVEGAÇÃO DE DATAS
// ============================================

/**
 * Atualiza o texto da data exibida
 * Explicação: Esta função formata e mostra a data atual no formato brasileiro
 */
function updateDateDisplay() {
    const dateText = document.getElementById('dateText');
    const dateStr = currentDate.toLocaleDateString('pt-BR', { 
        weekday: 'long', 
        day: 'numeric', 
        month: 'long' 
    });
    
    // Capitaliza a primeira letra (ex: "segunda-feira" -> "Segunda-feira")
    dateText.textContent = dateStr.charAt(0).toUpperCase() + dateStr.slice(1);
    
    // Atualiza o horário de fechamento se existir para esta data
    updateClosingTime();
    
    // Recarrega os agendamentos do dia
    loadAgendamentos();
}

/**
 * Avança para o próximo dia
 */
function nextDate() {
    currentDate.setDate(currentDate.getDate() + 1);
    updateDateDisplay();
}

/**
 * Volta para o dia anterior
 */
function previousDate() {
    currentDate.setDate(currentDate.getDate() - 1);
    updateDateDisplay();
}

/**
 * Volta para hoje
 */
function goToToday() {
    currentDate = new Date();
    updateDateDisplay();
}

// ============================================
// FUNÇÕES DE HORÁRIO DE FECHAMENTO
// ============================================

/**
 * Obtém o horário de fechamento para a data atual
 * Explicação: Busca no localStorage se existe um horário customizado
 */
function getClosingTime() {
    const dateKey = formatDateKey(currentDate);
    const savedTimes = JSON.parse(localStorage.getItem('closingTimes') || '{}');
    return savedTimes[dateKey] || '20:00'; // Padrão: 20:00
}

/**
 * Salva o horário de fechamento para a data atual
 */
function saveClosingTime(time) {
    const dateKey = formatDateKey(currentDate);
    const savedTimes = JSON.parse(localStorage.getItem('closingTimes') || '{}');
    savedTimes[dateKey] = time;
    localStorage.setItem('closingTimes', JSON.stringify(savedTimes));
    updateClosingTime();
}

/**
 * Atualiza o display do horário de fechamento
 */
function updateClosingTime() {
    const closingHour = document.getElementById('closingHour');
    closingHour.textContent = getClosingTime();
}

/**
 * Formata a data como chave (YYYY-MM-DD)
 */
function formatDateKey(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

// ============================================
// FUNÇÕES DE AGENDAMENTOS
// ============================================

/**
 * Carrega os agendamentos do dia atual
 * Explicação: Busca no localStorage os agendamentos salvos para esta data
 */
function loadAgendamentos() {
    const dateKey = formatDateKey(currentDate);
    const allAgendamentos = JSON.parse(localStorage.getItem('agendamentos') || '{}');
    agendamentos = allAgendamentos[dateKey] || [];
    
    // Ordena por horário
    agendamentos.sort((a, b) => a.horario.localeCompare(b.horario));
    
    renderAgendamentos();
}

/**
 * Salva os agendamentos no localStorage
 */
function saveAgendamentos() {
    const dateKey = formatDateKey(currentDate);
    const allAgendamentos = JSON.parse(localStorage.getItem('agendamentos') || '{}');
    allAgendamentos[dateKey] = agendamentos;
    localStorage.setItem('agendamentos', JSON.stringify(allAgendamentos));
}

/**
 * Renderiza a lista de agendamentos na tela
 * Explicação: Cria os elementos HTML para cada agendamento
 */
function renderAgendamentos() {
    const listContainer = document.getElementById('agendamentosList');
    
    if (agendamentos.length === 0) {
        listContainer.innerHTML = `
            <div style="text-align: center; padding: 40px; color: rgba(255,255,255,0.6);">
                <i class="fas fa-calendar-times" style="font-size: 48px; margin-bottom: 15px; opacity: 0.5;"></i>
                <p>Nenhum agendamento para este dia.</p>
                <p style="font-size: 14px; margin-top: 10px;">Clique no botão + para adicionar um agendamento.</p>
            </div>
        `;
        return;
    }
    
    listContainer.innerHTML = agendamentos.map((agendamento, index) => {
        // Iniciais do cliente para a foto
        const iniciais = agendamento.cliente.substring(0, 2).toUpperCase();
        
        // Mapeia status para classes CSS
        const statusClass = `status-${agendamento.status}`;
        
        return `
            <div class="agendamento-card">
                <div class="agendamento-horario">${agendamento.horario}</div>
                <div class="agendamento-foto">${iniciais}</div>
                <div class="agendamento-info">
                    <div class="agendamento-nome">${agendamento.cliente}</div>
                    <div class="agendamento-detalhes">${agendamento.barbeiro || 'Não especificado'}</div>
                    <div class="agendamento-servico">${agendamento.servico}</div>
                </div>
                <div class="agendamento-status ${statusClass}">${agendamento.status}</div>
                <div class="agendamento-foto-small">${iniciais.charAt(0)}</div>
                <div class="agendamento-actions">
                    <button class="btn-edit" onclick="editAgendamento(${index})" title="Editar">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn-delete" onclick="deleteAgendamento(${index})" title="Excluir">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `;
    }).join('');
}

/**
 * Adiciona um novo agendamento
 */
function addAgendamento() {
    editingIndex = -1;
    openAgendamentoModal();
}

/**
 * Edita um agendamento existente
 */
function editAgendamento(index) {
    editingIndex = index;
    const agendamento = agendamentos[index];
    
    // Preenche o formulário com os dados do agendamento
    document.getElementById('agendamentoHorario').value = agendamento.horario;
    document.getElementById('agendamentoCliente').value = agendamento.cliente;
    document.getElementById('agendamentoBarbeiro').value = agendamento.barbeiro || '';
    document.getElementById('agendamentoServico').value = agendamento.servico;
    document.getElementById('agendamentoStatus').value = agendamento.status;
    
    // Atualiza o título do modal
    document.getElementById('modalTitle').textContent = 'Editar Agendamento';
    
    openAgendamentoModal();
}

/**
 * Exclui um agendamento
 */
function deleteAgendamento(index) {
    if (confirm('Tem certeza que deseja excluir este agendamento?')) {
        agendamentos.splice(index, 1);
        saveAgendamentos();
        loadAgendamentos();
    }
}

/**
 * Salva o agendamento (novo ou editado)
 */
function saveAgendamento(formData) {
    const agendamento = {
        horario: formData.horario,
        cliente: formData.cliente,
        barbeiro: formData.barbeiro,
        servico: formData.servico,
        status: formData.status
    };
    
    if (editingIndex === -1) {
        // Novo agendamento
        agendamentos.push(agendamento);
    } else {
        // Editar agendamento existente
        agendamentos[editingIndex] = agendamento;
    }
    
    // Ordena por horário
    agendamentos.sort((a, b) => a.horario.localeCompare(b.horario));
    
    saveAgendamentos();
    loadAgendamentos();
    closeAgendamentoModal();
}

// ============================================
// FUNÇÕES DE MODAL
// ============================================

/**
 * Abre o modal de agendamento
 */
function openAgendamentoModal() {
    const modal = document.getElementById('agendamentoModal');
    if (editingIndex === -1) {
        // Novo agendamento - limpa o formulário
        document.getElementById('agendamentoForm').reset();
        document.getElementById('modalTitle').textContent = 'Adicionar Agendamento';
    }
    modal.classList.add('active');
}

/**
 * Fecha o modal de agendamento
 */
function closeAgendamentoModal() {
    const modal = document.getElementById('agendamentoModal');
    modal.classList.remove('active');
    document.getElementById('agendamentoForm').reset();
    editingIndex = -1;
}

/**
 * Abre o modal de horário de fechamento
 */
function openClosingTimeModal() {
    const modal = document.getElementById('closingTimeModal');
    const currentTime = getClosingTime();
    document.getElementById('newClosingTime').value = currentTime;
    modal.classList.add('active');
}

/**
 * Fecha o modal de horário de fechamento
 */
function closeClosingTimeModal() {
    const modal = document.getElementById('closingTimeModal');
    modal.classList.remove('active');
}

// ============================================
// CONFIGURAÇÃO DE EVENT LISTENERS
// ============================================

/**
 * Configura todos os event listeners da página
 * Explicação: Conecta os botões e formulários às suas funções
 */
function setupEventListeners() {
    // Navegação de datas
    document.getElementById('btnNextDate').addEventListener('click', nextDate);
    document.getElementById('btnPrevDate').addEventListener('click', previousDate);
    document.getElementById('dateText').addEventListener('click', goToToday);
    
    // Botão adicionar agendamento
    document.getElementById('btnAddAgendamento').addEventListener('click', addAgendamento);
    
    // Editar horário de fechamento
    document.getElementById('editClosingTime').addEventListener('click', openClosingTimeModal);
    
    // Modal de agendamento
    document.getElementById('closeModal').addEventListener('click', closeAgendamentoModal);
    document.getElementById('cancelForm').addEventListener('click', closeAgendamentoModal);
    document.getElementById('agendamentoForm').addEventListener('submit', function(e) {
        e.preventDefault();
        
        const formData = {
            horario: document.getElementById('agendamentoHorario').value,
            cliente: document.getElementById('agendamentoCliente').value,
            barbeiro: document.getElementById('agendamentoBarbeiro').value,
            servico: document.getElementById('agendamentoServico').value,
            status: document.getElementById('agendamentoStatus').value
        };
        
        saveAgendamento(formData);
    });
    
    // Modal de horário de fechamento
    document.getElementById('closeClosingModal').addEventListener('click', closeClosingTimeModal);
    document.getElementById('cancelClosingTime').addEventListener('click', closeClosingTimeModal);
    document.getElementById('closingTimeForm').addEventListener('submit', function(e) {
        e.preventDefault();
        const newTime = document.getElementById('newClosingTime').value;
        saveClosingTime(newTime);
        closeClosingTimeModal();
    });
    
    // Fechar modais ao clicar fora
    document.getElementById('agendamentoModal').addEventListener('click', function(e) {
        if (e.target === this) {
            closeAgendamentoModal();
        }
    });
    
    document.getElementById('closingTimeModal').addEventListener('click', function(e) {
        if (e.target === this) {
            closeClosingTimeModal();
        }
    });
    
    // Dados de exemplo (apenas na primeira vez)
    initializeExampleData();
}

/**
 * Inicializa dados de exemplo se não existirem agendamentos
 */
function initializeExampleData() {
    const todayKey = formatDateKey(new Date());
    const allAgendamentos = JSON.parse(localStorage.getItem('agendamentos') || '{}');
    
    // Se não há dados e estamos no dia atual, cria exemplos
    if (!allAgendamentos[todayKey] || allAgendamentos[todayKey].length === 0) {
        const exampleAgendamentos = [
            {
                horario: '09:00',
                cliente: 'Luca',
                barbeiro: 'João · João',
                servico: 'Cartura',
                status: 'CONFIRMADO'
            },
            {
                horario: '10:00',
                cliente: 'Ana',
                barbeiro: 'Bruno · Bruno',
                servico: 'Barbea',
                status: 'CONCLUÍDO'
            },
            {
                horario: '11:00',
                cliente: 'Carlos',
                barbeiro: 'Tiago · Tiago',
                servico: 'Combo',
                status: 'PENDENTE'
            },
            {
                horario: '12:00',
                cliente: 'Marta',
                barbeiro: 'João · João',
                servico: 'Cortura',
                status: 'CANCELADO'
            }
        ];
        
        allAgendamentos[todayKey] = exampleAgendamentos;
        localStorage.setItem('agendamentos', JSON.stringify(allAgendamentos));
        
        // Recarrega se estamos visualizando hoje
        if (formatDateKey(currentDate) === todayKey) {
            loadAgendamentos();
        }
    }
}















