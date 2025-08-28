const API_URL = "https://670305f7bd7c8c1ccd4069e0.mockapi.io/tasks"

async function fetchTasks() {
    try {
        const response = await fetch(API_URL);
        const tasks = await response.json();
        mostrarTask(tasks);
    } catch (error) {
        console.error("Error al obtener las tareas:", error);
    }
}

fetchTasks();

async function createTask(task) {
    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(task)
        });

        if (response.ok) {
            const createdTask = await response.json();
            console.log("Tarea creada:", createdTask);

            fetchTasks();

            closeModal('newTaskModal');
        } else {
            console.error('Error al crear la tarea:', response.statusText);
        }
    } catch (error) {
        console.error('Error al guardar la tarea:', error);
    }
}

function mostrarTask(tasks) {
    tasks.sort((a, b) => {
        if (a.estado === 'finalizado' && b.estado !== 'finalizado') return 1;
        if (a.estado !== 'finalizado' && b.estado === 'finalizado') return -1;
        return new Date(b.fechaCreacion) - new Date(a.fechaCreacion);
    });

    const container = document.getElementById('task-container');
    container.innerHTML = ''; 

    tasks.forEach(task => {
        const taskCard = document.createElement('div');
        taskCard.className = 'task-card';
        
        if (task.estado === 'finalizado') {
            taskCard.classList.add('completed');
        }

        let estadoLegible = task.estado.replace(/-/g, ' ').toLowerCase();  
        estadoLegible = estadoLegible.charAt(0).toUpperCase() + estadoLegible.slice(1);  

        let stateDisplay;
        switch(estadoLegible) {
            case 'Finalizado':
                stateDisplay = `<span class="status-chip completed">Finalizado</span>`;
                break;
            case 'Pendiente':
                stateDisplay = `<span class="status-chip">Por Hacer</span>`;
                break;
            case 'En progreso':
                stateDisplay = `<span class="status-chip">En Progreso</span>`;
                break;
            default:
                stateDisplay = `<span class="status-chip">${estadoLegible}</span>`;
        }
        

        taskCard.innerHTML = `
            <h3>${task.titulo}</h3>
            <p>Descripción: ${task.descripcion}</p>
            <p>Estado: ${stateDisplay}</p>
            <p>Creado el: ${new Date(task.fechaCreacion).toLocaleString()}</p>
            <button class="play-btn" onclick="playTaskDescription('${task.descripcion}')">
            <i class="fa fa-play"></i>
            </button>
            <button onclick="openChangeStatusModal('${task.id}', '${task.estado}')">Cambiar Estado</button>
            <button class="delete-btn" onclick="deleteTaskApi('${task.id}')">
            <i class="fas fa-trash"></i> Eliminar
            </button>        
        `;

        if (task.estado === 'finalizado') {
            taskCard.classList.add('finalized');
        }
        
        container.appendChild(taskCard);
    });
}

function deleteTask(index) {
    tasks.splice(index, 1);
    saveTasks();
    renderTasks();
}

async function deleteTaskApi(taskId) {
    if (!confirm('¿Seguro que deseas eliminar esta tarea?')) return;
    try {
        const response = await fetch(`${API_URL}/${taskId}`, {
            method: 'DELETE'
        });
        if (response.ok) {
            fetchTasks();
        } else {
            alert('Error al eliminar la tarea.');
        }
    } catch (error) {
        console.error('Error al eliminar la tarea:', error);
    }
}

async function changeTaskState() {
    const taskId = document.getElementById('changeStatusForm').dataset.taskId;
    const newState = document.getElementById('taskState').value;
    const fechaFinalizacion = newState === 'finalizado' ? new Date().toISOString() : null;

    const response = await fetch(`${API_URL}/${taskId}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            estado: newState,
            fechaFinalizacion: fechaFinalizacion
        })
    });

    const updatedTask = await response.json();
    fetchTasks();
    closeModal('changeStatusModal');
}

function openChangeStatusModal(taskId, currentState) {
    const modal = document.getElementById('changeStatusModal');
    const taskStateSelect = document.getElementById('taskState');
    taskStateSelect.value = currentState; 
    modal.style.display = 'flex';
    document.getElementById('changeStatusForm').dataset.taskId = taskId; 
}



document.getElementById('changeStatusForm').addEventListener('submit', function(event) {
    event.preventDefault();
    changeTaskState();
});

document.getElementById('newTaskForm').addEventListener('submit', function(event) {
    event.preventDefault();  
    
    const title = document.getElementById('taskTitle').value;
    const description = document.getElementById('taskDescription').value;

    const newTask = {
        titulo: title,
        descripcion: description,
        estado: 'Por hacer', 
        fechaCreacion: new Date().toISOString() 
    };

    createTask(newTask);
});


function openModal(modalId) {
    document.getElementById(modalId).style.display = 'flex';
    const sideMenu = document.getElementById(`sideMenu`);
    if(sideMenu.classList.contains(`open`)) {
        sideMenu.classList.remove(`open`);
    }
}

function closeModal(modalId) {
    document.getElementById(modalId).style.display = 'none';
}

function toggleMenu() {
    const menu = document.getElementById('sideMenu');
    menu.classList.toggle('open');
}

window.onclick = function(event) {
    const modals = document.querySelectorAll('.modal');
    const sideMenu = document.getElementById('sideMenu');

    modals.forEach(modal => {
        if (event.target === modal) {
            modal.style.display = 'none';
        }
    });

    if (sideMenu.classList.contains('open') && !sideMenu.contains(event.target) && !event.target.classList.contains('menu-icon')) {
        sideMenu.classList.remove('open');
    }
};


function populateVoices() {
    const voiceSelect = document.getElementById('voiceSelect');
    const voices = window.speechSynthesis.getVoices();

    
    voiceSelect.innerHTML = '';
    voices.forEach((voice, index) => {
        const option = document.createElement('option');
        option.value = index; 
        option.textContent = `${voice.name} (${voice.lang})`;
        voiceSelect.appendChild(option);
    });

    
    const savedVoice = localStorage.getItem('selectedVoice');
    if (savedVoice) voiceSelect.value = savedVoice;
}


function saveAudioConfig() {
    const voiceSelect = document.getElementById('voiceSelect');
    const speedRange = document.getElementById('speedRange');

    localStorage.setItem('selectedVoice', voiceSelect.value);
    localStorage.setItem('speechSpeed', speedRange.value);

    // alert('Configuración guardada exitosamente.');

    closeModal('settingsModal');
}


function loadAudioConfig() {
    const voiceSelect = document.getElementById('voiceSelect');
    const speedRange = document.getElementById('speedRange');
    const speedValue = document.getElementById('speedValue');

    const savedVoice = localStorage.getItem('selectedVoice');
    const savedSpeed = localStorage.getItem('speechSpeed');

    if (savedVoice) voiceSelect.value = savedVoice;
    if (savedSpeed) {
        speedRange.value = savedSpeed;
        speedValue.textContent = savedSpeed;
    }
}

document.getElementById('speedRange').addEventListener('input', (e) => {
    document.getElementById('speedValue').textContent = e.target.value;
});

window.speechSynthesis.onvoiceschanged = populateVoices;
window.addEventListener('DOMContentLoaded', loadAudioConfig);

function playTaskDescription(description) {
    if (!description) {
        alert('No hay descripción disponible para esta tarea.');
        return;
    }

    const selectedVoiceIndex = localStorage.getItem('selectedVoice') || 0;
    const speechSpeed = parseFloat(localStorage.getItem('speechSpeed')) || 1;

    const voices = window.speechSynthesis.getVoices();
    const selectedVoice = voices[selectedVoiceIndex];

    const utterance = new SpeechSynthesisUtterance(description);
    utterance.voice = selectedVoice;
    utterance.rate = speechSpeed;

    const taskCards = document.querySelectorAll('.task-card');
    taskCards.forEach(card => card.classList.remove('playing')); 

    const currentTaskCard = Array.from(taskCards).find(card => card.innerHTML.includes(description));
    if (currentTaskCard) {
        currentTaskCard.classList.add('playing'); 
    }

    window.speechSynthesis.speak(utterance);

    utterance.onend = () => {
        if (currentTaskCard) currentTaskCard.classList.remove('playing');
    };
}
