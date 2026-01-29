// Task data structure
let tasks = {
    priority: [],
    admin: [],
    other: []
};

// Initialize app!
document.addEventListener('DOMContentLoaded', () => {
    loadTasks();
    renderDate();
    renderAllTasks();
    setupEventListeners();
    scheduleMidnightUpdate();
});

// Display current date
function renderDate() {
    const dateDisplay = document.getElementById('date-display');
    const options = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' };
    const today = new Date();
    dateDisplay.textContent = today.toLocaleDateString('en-GB', options);
}

// Schedule update at midnight (local time)
function scheduleMidnightUpdate() {
    const now = new Date();
    const midnight = new Date(now);
    midnight.setHours(24, 0, 0, 0); // Next midnight
    
    const msUntilMidnight = midnight - now;
    
    setTimeout(() => {
        // It's a new day - reload tasks (removes completed) and update date
        loadTasks();
        renderDate();
        renderAllTasks();
        
        // Schedule next midnight update
        scheduleMidnightUpdate();
    }, msUntilMidnight);
}

// Load tasks from localStorage
function loadTasks() {
    const savedData = localStorage.getItem('productivityTasks');
    const savedDate = localStorage.getItem('productivityTasksDate');
    const today = new Date().toDateString();
    
    if (savedData) {
        const loadedTasks = JSON.parse(savedData);
        
        // If it's a new day, only keep uncompleted tasks
        if (savedDate !== today) {
            tasks = {
                priority: loadedTasks.priority.filter(t => !t.completed),
                admin: loadedTasks.admin.filter(t => !t.completed),
                other: loadedTasks.other.filter(t => !t.completed)
            };
            saveTasks();
        } else {
            tasks = loadedTasks;
        }
    }
}

// Save tasks to localStorage
function saveTasks() {
    localStorage.setItem('productivityTasks', JSON.stringify(tasks));
    localStorage.setItem('productivityTasksDate', new Date().toDateString());
}

// Render all tasks
function renderAllTasks() {
    ['priority', 'admin', 'other'].forEach(category => {
        renderTasks(category);
    });
}

// Sort tasks: active first, completed at bottom
function sortTasks(category) {
    const active = tasks[category].filter(t => !t.completed);
    const completed = tasks[category].filter(t => t.completed);
    tasks[category] = [...active, ...completed];
}

// Update task counts
function updateTaskCounts() {
    ['priority', 'admin', 'other'].forEach(category => {
        const count = tasks[category].filter(t => !t.completed).length;
        const countEl = document.querySelector(`.task-count[data-category="${category}"]`);
        if (countEl) {
            countEl.textContent = count;
            countEl.dataset.count = count;
        }
    });
}

// Create confetti explosion
function createConfetti(x, y) {
    const container = document.createElement('div');
    container.className = 'confetti-container';
    container.style.left = x + 'px';
    container.style.top = y + 'px';
    document.body.appendChild(container);
    
    const colors = ['#0a84ff', '#30d158', '#ff9f0a', '#ff375f', '#bf5af2', '#64d2ff'];
    const shapes = ['circle', 'square', 'star', 'ribbon', 'circle', 'ribbon'];
    const particleCount = 16;
    
    for (let i = 0; i < particleCount; i++) {
        const confetti = document.createElement('div');
        const shape = shapes[Math.floor(Math.random() * shapes.length)];
        confetti.className = `confetti ${shape}`;
        
        // Random properties - reduced spread
        const angle = (Math.PI * 2 * i) / particleCount + (Math.random() - 0.5) * 0.5;
        const velocity = 25 + Math.random() * 35;
        const xDist = Math.cos(angle) * velocity;
        const yDist = Math.sin(angle) * velocity - 15;
        const rotation = Math.random() * 540 - 270;
        const color = colors[Math.floor(Math.random() * colors.length)];
        
        confetti.style.setProperty('--x', xDist + 'px');
        confetti.style.setProperty('--y', yDist + 'px');
        confetti.style.setProperty('--r', rotation + 'deg');
        confetti.style.setProperty('--confetti-color', color);
        confetti.style.backgroundColor = color;
        confetti.style.left = (Math.random() - 0.5) * 6 + 'px';
        confetti.style.top = (Math.random() - 0.5) * 6 + 'px';
        
        container.appendChild(confetti);
    }
    
    // Clean up after animation
    setTimeout(() => container.remove(), 800);
}

// Render tasks for a specific category
function renderTasks(category, noHoverIndex = -1) {
    sortTasks(category);
    const taskList = document.querySelector(`.task-list[data-category="${category}"]`);
    taskList.innerHTML = '';
    
    tasks[category].forEach((task, index) => {
        const taskEl = createTaskElement(task, category, index);
        
        // Suspend hover animation for just-edited task
        if (index === noHoverIndex) {
            taskEl.classList.add('no-hover');
            taskEl.addEventListener('mouseleave', () => {
                taskEl.classList.remove('no-hover');
            }, { once: true });
        }
        
        taskList.appendChild(taskEl);
    });
    
    // Add the "add task" row at the end
    const addRow = createAddRow(category);
    taskList.appendChild(addRow);
    
    // Update counts
    updateTaskCounts();
}

// Create task DOM element
function createTaskElement(task, category, index) {
    const div = document.createElement('div');
    div.className = `task-item${task.completed ? ' completed' : ''}`;
    div.dataset.category = category;
    div.dataset.index = index;
    
    const content = document.createElement('div');
    content.className = 'task-content';
    
    const textSpan = document.createElement('span');
    textSpan.className = 'task-text';
    
    const textInner = document.createElement('span');
    textInner.className = 'task-text-inner';
    textInner.textContent = task.text;
    textSpan.appendChild(textInner);
    
    content.appendChild(textSpan);
    
    const dragHandle = document.createElement('div');
    dragHandle.className = 'drag-handle';
    dragHandle.draggable = true;
    dragHandle.innerHTML = `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 6a2 2 0 1 1 0-4 2 2 0 0 1 0 4zm0 8a2 2 0 1 1 0-4 2 2 0 0 1 0 4zm0 8a2 2 0 1 1 0-4 2 2 0 0 1 0 4zm8-16a2 2 0 1 1 0-4 2 2 0 0 1 0 4zm0 8a2 2 0 1 1 0-4 2 2 0 0 1 0 4zm0 8a2 2 0 1 1 0-4 2 2 0 0 1 0 4z"/></svg>`;
    
    div.appendChild(content);
    div.appendChild(dragHandle);
    
    // Click on text to toggle complete
    textSpan.addEventListener('click', (e) => {
        const wasCompleted = tasks[category][index].completed;
        const task = tasks[category][index];
        
        // Check position before modifying
        const activeCount = tasks[category].filter(t => !t.completed).length;
        const completedCount = tasks[category].filter(t => t.completed).length;
        const isAtTopOfActive = index === 0 && !wasCompleted;
        const isAtBottomOfCompleted = wasCompleted && index === tasks[category].length - 1;
        
        task.completed = !wasCompleted;
        
        // Move task to end of array so it appears at bottom of its section
        tasks[category].splice(index, 1);
        tasks[category].push(task);
        
        // Check if this completes all tasks in the category
        const remainingActive = tasks[category].filter(t => !t.completed).length;
        const justCompletedLast = !wasCompleted && remainingActive === 0;
        
        if (justCompletedLast) {
            // Trigger confetti at click position
            createConfetti(e.clientX, e.clientY);
        }
        
        saveTasks();
        
        // Animate if completing (moving to bottom)
        if (!wasCompleted) {
            // Only animate if not already at bottom of active tasks (i.e., there are completed tasks below)
            const shouldAnimate = completedCount > 0;
            if (shouldAnimate) {
                div.classList.add('moving-down');
                setTimeout(() => {
                    renderTasks(category);
                }, 200);
            } else {
                renderTasks(category);
            }
        } else {
            // Uncompleting - moving to top, suspend hover animation
            // Only animate if not already at top
            const shouldAnimate = activeCount > 0;
            if (shouldAnimate) {
                div.classList.add('moving-up');
                setTimeout(() => {
                    renderTasks(category, 0); // After sorting, uncompleted task will be at index 0
                }, 200);
            } else {
                renderTasks(category, 0);
            }
        }
    });
    
    // Right-click to edit (only for non-completed tasks)
    textSpan.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        
        // Don't allow editing completed tasks
        if (task.completed) return;
        
        // Replace the entire task-item with an editing row (same as add new task)
        const editingRow = document.createElement('div');
        editingRow.className = 'task-item editing';
        
        const input = document.createElement('input');
        input.type = 'text';
        input.className = 'task-input';
        input.value = task.text;
        
        editingRow.appendChild(input);
        div.replaceWith(editingRow);
        input.focus();
        input.setSelectionRange(input.value.length, input.value.length);
        
        const saveEdit = () => {
            const newText = input.value.trim();
            if (newText) {
                tasks[category][index].text = newText;
                saveTasks();
            }
            renderTasks(category, index);
        };
        
        input.addEventListener('keydown', (ev) => {
            if (ev.key === 'Enter') {
                saveEdit();
            } else if (ev.key === 'Escape') {
                renderTasks(category);
            }
        });
        
        input.addEventListener('blur', saveEdit);
    });
    
    // Drag events on handle only
    dragHandle.addEventListener('dragstart', (e) => handleDragStart.call(div, e));
    dragHandle.addEventListener('dragend', () => handleDragEnd.call(div));
    
    // Task-level drag over for positioning
    div.addEventListener('dragover', handleTaskDragOver);
    
    return div;
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Create add row element
function createAddRow(category) {
    const div = document.createElement('div');
    div.className = 'add-row';
    
    const addBtn = document.createElement('button');
    addBtn.className = 'add-btn';
    addBtn.type = 'button';
    addBtn.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>`;
    
    div.appendChild(addBtn);
    
    addBtn.addEventListener('click', () => {
        // Replace add-row with editing row
        const editingRow = document.createElement('div');
        editingRow.className = 'task-item editing';
        
        const input = document.createElement('input');
        input.type = 'text';
        input.className = 'task-input';
        input.placeholder = 'New task...';
        
        editingRow.appendChild(input);
        div.replaceWith(editingRow);
        input.focus();
        
        const saveTask = () => {
            const text = input.value.trim();
            if (text) {
                // Add before completed tasks
                const firstCompletedIndex = tasks[category].findIndex(t => t.completed);
                if (firstCompletedIndex === -1) {
                    tasks[category].push({ text, completed: false });
                } else {
                    tasks[category].splice(firstCompletedIndex, 0, { text, completed: false });
                }
                saveTasks();
            }
            renderTasks(category);
        };
        
        input.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                saveTask();
            } else if (e.key === 'Escape') {
                renderTasks(category);
            }
        });
        
        input.addEventListener('blur', saveTask);
    });
    
    return div;
}

// Setup event listeners
function setupEventListeners() {
    // Drop zones
    document.querySelectorAll('.task-list').forEach(list => {
        list.addEventListener('dragover', handleListDragOver);
        list.addEventListener('dragenter', handleDragEnter);
        list.addEventListener('dragleave', handleDragLeave);
        list.addEventListener('drop', handleDrop);
    });
    
    // Collapse toggles
    document.querySelectorAll('.category-header').forEach(header => {
        header.addEventListener('click', () => {
            const category = header.closest('.category');
            category.classList.toggle('collapsed');
        });
    });
}

// Drag and drop handlers
let draggedItem = null;
let sourceCategory = null;
let sourceIndex = null;
let dropTargetIndex = null;
let dropPosition = null; // 'before' or 'after'

function handleDragStart(e) {
    draggedItem = this;
    sourceCategory = this.dataset.category;
    sourceIndex = parseInt(this.dataset.index);
    this.classList.add('dragging');
    document.body.classList.add('is-dragging');
    e.dataTransfer.effectAllowed = 'move';
    
    // Create custom drag image (dark mode)
    const dragImage = this.cloneNode(true);
    dragImage.style.position = 'absolute';
    dragImage.style.top = '-1000px';
    dragImage.style.opacity = '0.9';
    dragImage.style.background = '#2c2c2e';
    dragImage.style.boxShadow = '0 4px 20px rgba(0,0,0,0.5)';
    dragImage.style.borderRadius = '10px';
    dragImage.style.width = this.offsetWidth + 'px';
    dragImage.style.pointerEvents = 'none';
    document.body.appendChild(dragImage);
    e.dataTransfer.setDragImage(dragImage, e.offsetX, e.offsetY);
    
    // Clean up drag image after browser captures it
    setTimeout(() => dragImage.remove(), 100);
}

function handleDragEnd() {
    this.classList.remove('dragging');
    document.body.classList.remove('is-dragging');
    clearDropIndicators();
}

function clearDropIndicators() {
    document.querySelectorAll('.task-item').forEach(item => {
        item.classList.remove('drag-over-top', 'drag-over-bottom');
    });
    document.querySelectorAll('.task-list').forEach(list => {
        list.classList.remove('drag-over-empty');
    });
}

function handleDragOver(e) {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
}

function handleDragEnter(e) {
    e.preventDefault();
}

function handleDragLeave(e) {
    // Only clear if leaving the task-list entirely
    if (!e.currentTarget.contains(e.relatedTarget)) {
        clearDropIndicators();
    }
}

function handleTaskDragOver(e) {
    e.preventDefault();
    if (!draggedItem) return;
    
    const taskItem = e.currentTarget;
    const rect = taskItem.getBoundingClientRect();
    const midY = rect.top + rect.height / 2;
    const isTaskCompleted = tasks[taskItem.dataset.category][taskItem.dataset.index].completed;
    const isDraggedCompleted = tasks[sourceCategory][sourceIndex].completed;
    
    clearDropIndicators();
    
    // Don't show indicator when dragging between completed/uncompleted sections
    if (isDraggedCompleted !== isTaskCompleted) {
        return;
    }
    
    if (e.clientY < midY) {
        taskItem.classList.add('drag-over-top');
        dropTargetIndex = parseInt(taskItem.dataset.index);
        dropPosition = 'before';
    } else {
        taskItem.classList.add('drag-over-bottom');
        dropTargetIndex = parseInt(taskItem.dataset.index);
        dropPosition = 'after';
    }
}

function handleListDragOver(e) {
    e.preventDefault();
    if (!draggedItem) return;
    
    const taskList = e.currentTarget;
    const targetCategory = taskList.dataset.category;
    const taskItems = taskList.querySelectorAll('.task-item');
    const isDraggedCompleted = tasks[sourceCategory][sourceIndex].completed;
    
    // Check if hovering over empty space (not over any task)
    let overTask = false;
    taskItems.forEach(item => {
        const rect = item.getBoundingClientRect();
        if (e.clientY >= rect.top && e.clientY <= rect.bottom) {
            overTask = true;
        }
    });
    
    if (!overTask && taskItems.length === 0) {
        clearDropIndicators();
        taskList.classList.add('drag-over-empty');
        dropTargetIndex = 0;
        dropPosition = 'before';
    } else if (!overTask && taskItems.length > 0) {
        // Dropping at the end - check if last item matches dragged item's completion status
        clearDropIndicators();
        const lastItem = taskItems[taskItems.length - 1];
        const lastItemIndex = parseInt(lastItem.dataset.index);
        const isLastItemCompleted = tasks[targetCategory][lastItemIndex].completed;
        
        // Only show indicator if dragging to same section (active to active, completed to completed)
        if (isDraggedCompleted === isLastItemCompleted) {
            lastItem.classList.add('drag-over-bottom');
            dropTargetIndex = taskItems.length - 1;
            dropPosition = 'after';
        }
    }
}

function handleDrop(e) {
    e.preventDefault();
    clearDropIndicators();
    
    const targetCategory = this.dataset.category;
    
    if (sourceCategory && targetCategory && sourceIndex !== null && dropTargetIndex !== null) {
        // Get the task being moved
        const task = tasks[sourceCategory][sourceIndex];
        
        // Calculate actual insert index
        let insertIndex = dropPosition === 'before' ? dropTargetIndex : dropTargetIndex + 1;
        
        // If same category and moving down, adjust for removal
        if (sourceCategory === targetCategory && sourceIndex < insertIndex) {
            insertIndex--;
        }
        
        // Remove from source
        tasks[sourceCategory].splice(sourceIndex, 1);
        
        // Ensure completed tasks stay at bottom, active tasks stay at top
        const targetTasks = tasks[targetCategory];
        const firstCompletedIdx = targetTasks.findIndex(t => t.completed);
        
        if (task.completed) {
            // Completed task: must be at or after first completed
            if (firstCompletedIdx !== -1 && insertIndex < firstCompletedIdx) {
                insertIndex = firstCompletedIdx;
            }
        } else {
            // Active task: must be before completed tasks
            if (firstCompletedIdx !== -1 && insertIndex > firstCompletedIdx) {
                insertIndex = firstCompletedIdx;
            }
        }
        
        // Insert at calculated position
        tasks[targetCategory].splice(insertIndex, 0, task);
        
        // Save and re-render
        saveTasks();
        renderAllTasks();
    }
    
    // Reset drag state
    draggedItem = null;
    sourceCategory = null;
    sourceIndex = null;
    dropTargetIndex = null;
    dropPosition = null;
}
