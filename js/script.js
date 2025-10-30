const STORAGE_KEY = 'todoAppTasks';

let tasksData = [];

let currentFilter = 'all'; 
let currentSearchQuery = '';
let draggedTaskId = null;


function saveTasks() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(tasksData));
    } catch (e) {
        console.error('Error saving tasks:', e);
    }
}



function loadTasks() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
            tasksData = JSON.parse(saved);
        } else {
            tasksData = [];
        }
    } catch (e) {
        console.error('Error loading tasks:', e);
        tasksData = [];
    }
}



function createAppContainer() {
  const container = document.createElement('div');
  container.className = 'app-container';
  return container;
}


function createHeader() {
  const header = document.createElement('header');
  header.className = 'app-header';

  const title = document.createElement('h1');
  title.className = 'app-title';
  title.textContent = 'Список задач';

  header.appendChild(title);
  return header;
}


function createTaskForm() {
  const form = document.createElement('form');
  form.className = 'task-form';
  form.setAttribute('id', 'taskForm');


  const textGroup = document.createElement('div');
  textGroup.className = 'form-group';

  const textLabel = document.createElement('label');
  textLabel.className = 'form-label';
  textLabel.textContent = 'Название задачи';
  textLabel.setAttribute('for', 'taskText');

  const textInput = document.createElement('input');
  textInput.className = 'form-input';
  textInput.setAttribute('type', 'text');
  textInput.setAttribute('id', 'taskText');
  textInput.setAttribute('placeholder', 'Введите название задачи...');
  textInput.setAttribute('required', 'true');

  const textError = document.createElement('div');
  textError.className = 'error-message';
  textError.setAttribute('id', 'textError');
  textError.textContent = 'Пожалуйста, введите название задачи';

  textGroup.appendChild(textLabel);
  textGroup.appendChild(textInput);
  textGroup.appendChild(textError);


  const dateGroup = document.createElement('div');
  dateGroup.className = 'form-group';

  const dateLabel = document.createElement('label');
  dateLabel.className = 'form-label';
  dateLabel.textContent = 'Дедлайн';
  dateLabel.setAttribute('for', 'taskDate');

  const dateInput = document.createElement('input');
  dateInput.className = 'form-date';
  dateInput.setAttribute('type', 'date');
  dateInput.setAttribute('id', 'taskDate');
  dateInput.setAttribute('required', 'true');

  const dateError = document.createElement('div');
  dateError.className = 'error-message';
  dateError.setAttribute('id', 'dateError');
  dateError.textContent = 'Пожалуйста, выберите дату';

  dateGroup.appendChild(dateLabel);
  dateGroup.appendChild(dateInput);
  dateGroup.appendChild(dateError);


  const submitButton = document.createElement('button');
  submitButton.className = 'btn btn-add';
  submitButton.setAttribute('type', 'submit');
  submitButton.textContent = 'Добавить задачу';

  form.appendChild(textGroup);
  form.appendChild(dateGroup);
  form.appendChild(submitButton);

  return form;
}

function createControlsSection() {
  const section = document.createElement('section');
  section.className = 'controls-section';

  const controlsGrid = document.createElement('div');
  controlsGrid.className = 'controls-grid';


  const searchGroup = document.createElement('div');
  searchGroup.className = 'control-group';

  const searchLabel = document.createElement('label');
  searchLabel.className = 'control-label';
  searchLabel.textContent = 'Поиск';
  searchLabel.setAttribute('for', 'searchInput');

  const searchInput = document.createElement('input');
  searchInput.className = 'search-input';
  searchInput.setAttribute('type', 'text');
  searchInput.setAttribute('id', 'searchInput');
  searchInput.setAttribute('placeholder', 'Поиск задач...');

  searchGroup.appendChild(searchLabel);
  searchGroup.appendChild(searchInput);


  const filterGroup = document.createElement('div');
  filterGroup.className = 'control-group';

  const filterLabel = document.createElement('label');
  filterLabel.className = 'control-label';
  filterLabel.textContent = 'Фильтр';
  filterLabel.setAttribute('for', 'filterSelect');

  const filterSelect = document.createElement('select');
  filterSelect.className = 'filter-select';
  filterSelect.setAttribute('id', 'filterSelect');

  const filterOptions = [
    { value: 'all', text: 'Все задачи' },
    { value: 'incomplete', text: 'Невыполненные' },
    { value: 'completed', text: 'Выполненные' }
  ];

  filterOptions.forEach(optionData => {
    const option = document.createElement('option');
    option.setAttribute('value', optionData.value);
    option.textContent = optionData.text;
    filterSelect.appendChild(option);
  });

  filterGroup.appendChild(filterLabel);
  filterGroup.appendChild(filterSelect);


  const sortGroup = document.createElement('div');
  sortGroup.className = 'control-group';

  const sortLabel = document.createElement('label');
  sortLabel.className = 'control-label';
  sortLabel.textContent = '\u00A0'; 

  const sortButton = document.createElement('button');
  sortButton.className = 'btn btn-sort';
  sortButton.setAttribute('type', 'button');
  sortButton.setAttribute('id', 'sortButton');
  sortButton.textContent = 'Сортировать по дате';

  sortGroup.appendChild(sortLabel);
  sortGroup.appendChild(sortButton);

  controlsGrid.appendChild(searchGroup);
  controlsGrid.appendChild(filterGroup);
  controlsGrid.appendChild(sortGroup);
  section.appendChild(controlsGrid);

  return section;
}

function createTaskListContainer() {
  const container = document.createElement('section');
  container.className = 'task-list-container';

  const list = document.createElement('ul');
  list.className = 'task-list';
  list.setAttribute('id', 'taskList');

  container.appendChild(list);
  return container;
}

function createTaskItem(task) {
  const li = document.createElement('li');
  li.className = 'task-item';
  li.setAttribute('data-task-id', task.id);
  li.setAttribute('draggable', 'true');

  if (task.completed) {
    li.classList.add('completed');
  }

  const checkbox = document.createElement('input');
  checkbox.className = 'task-checkbox';
  checkbox.setAttribute('type', 'checkbox');
  checkbox.setAttribute('aria-label', 'Отметить как выполненную');
  checkbox.checked = task.completed;


  const contentDiv = document.createElement('div');
  contentDiv.className = 'task-content';


  const textSpan = document.createElement('span');
  textSpan.className = 'task-text';
  textSpan.textContent = task.text;
  textSpan.setAttribute('data-field', 'text');


  const dateSpan = document.createElement('time');
  dateSpan.className = 'task-date';
  dateSpan.textContent = formatDate(task.date);
  dateSpan.setAttribute('datetime', task.date);
  dateSpan.setAttribute('data-field', 'date');

  contentDiv.appendChild(textSpan);
  contentDiv.appendChild(dateSpan);


  const actionsDiv = document.createElement('div');
  actionsDiv.className = 'task-actions';


  const editButton = document.createElement('button');
  editButton.className = 'btn-icon btn-edit';
  editButton.setAttribute('type', 'button');
  editButton.setAttribute('aria-label', 'Редактировать задачу');
  editButton.textContent = '✎';


  const deleteButton = document.createElement('button');
  deleteButton.className = 'btn-icon btn-delete';
  deleteButton.setAttribute('type', 'button');
  deleteButton.setAttribute('aria-label', 'Удалить задачу');
  deleteButton.textContent = '×';

  actionsDiv.appendChild(editButton);
  actionsDiv.appendChild(deleteButton);

  li.appendChild(checkbox);
  li.appendChild(contentDiv);
  li.appendChild(actionsDiv);

  return li;
}

function createEmptyState() {
  const emptyDiv = document.createElement('div');
  emptyDiv.className = 'empty-state';

  const textP = document.createElement('p');
  textP.className = 'empty-state-text';
  textP.textContent = 'Нет задач';

  const subtextP = document.createElement('p');
  subtextP.className = 'empty-state-subtext';
  subtextP.textContent = 'Займись хоть чем-то!';

  emptyDiv.appendChild(textP);
  emptyDiv.appendChild(subtextP);

  return emptyDiv;
}


function createFooter() {
  const footer = document.createElement('footer');
  footer.className = 'app-footer';

  const footerText = document.createElement('p');
  footerText.textContent = 'Всего задач: ';

  const countSpan = document.createElement('span');
  countSpan.className = 'task-count';
  countSpan.setAttribute('id', 'taskCount');
  countSpan.textContent = '0';

  footerText.appendChild(countSpan);
  footer.appendChild(footerText);

  return footer;
}



function formatDate(dateString) {
  const [year, month, day] = dateString.split('-');
  return `До ${day}.${month}.${year}`;
}


function getFilteredTasks() {
  let filtered = tasksData;


  if (currentFilter === 'completed') {
    filtered = filtered.filter(task => task.completed);
  } else if (currentFilter === 'incomplete') {
    filtered = filtered.filter(task => !task.completed);
  }


  if (currentSearchQuery) {
    const query = currentSearchQuery.toLowerCase();
    filtered = filtered.filter(task => 
      task.text.toLowerCase().includes(query)
    );
  }

  return filtered;
}

function updateTaskCount() {
  const countElement = document.getElementById('taskCount');
  if (countElement) {
    countElement.textContent = tasksData.length.toString();
  }
}



function handleAddTask(event) {
  event.preventDefault();

  const textInput = document.getElementById('taskText');
  const dateInput = document.getElementById('taskDate');
  const textError = document.getElementById('textError');
  const dateError = document.getElementById('dateError');


  textInput.classList.remove('error');
  dateInput.classList.remove('error');
  textError.classList.remove('visible');
  dateError.classList.remove('visible');

  let isValid = true;


  const taskText = textInput.value.trim();
  if (!taskText) {
    textInput.classList.add('error');
    textError.classList.add('visible');
    isValid = false;
  }


  const taskDate = dateInput.value;
  if (!taskDate) {
    dateInput.classList.add('error');
    dateError.classList.add('visible');
    isValid = false;
  }

  if (!isValid) {
    return;
  }


  const newTask = {
    id: Date.now(),
    text: taskText,
    date: taskDate,
    completed: false,
    order: tasksData.length
  };


  tasksData.push(newTask);
  saveTasks();


  textInput.value = '';
  dateInput.value = '';


  renderTasks();
  updateTaskCount();
}

function handleDeleteTask(taskId) {
  const confirmed = confirm('Вы уверены, что хотите удалить эту задачу?');
  if (!confirmed) {
    return;
  }

  const index = tasksData.findIndex(task => task.id === taskId);
  if (index !== -1) {
    tasksData.splice(index, 1);
    

    tasksData.forEach((task, idx) => {
      task.order = idx;
    });

    saveTasks();
    renderTasks();
    updateTaskCount();
  }
}


function handleToggleComplete(taskId) {
  const task = tasksData.find(t => t.id === taskId);
  if (task) {
    task.completed = !task.completed;
    saveTasks();
    renderTasks();
  }
}


function handleEditField(taskId, field, element) {
  const task = tasksData.find(t => t.id === taskId);
  if (!task) return;

  const currentValue = field === 'text' ? task.text : task.date;
  

  const input = document.createElement('input');
  input.className = 'task-edit-input';
  input.setAttribute('type', field === 'date' ? 'date' : 'text');
  input.value = currentValue;


  element.style.display = 'none';
  element.parentNode.insertBefore(input, element);
  input.focus();


  const saveEdit = () => {
    const newValue = input.value.trim();
    
    if (newValue && newValue !== currentValue) {
      if (field === 'text') {
        task.text = newValue;
      } else {
        task.date = newValue;
      }
      saveTasks();
    }


    input.remove();
    element.style.display = '';
    

    if (field === 'text') {
      element.textContent = task.text;
    } else {
      element.textContent = formatDate(task.date);
      element.setAttribute('datetime', task.date);
    }
  };

  input.addEventListener('blur', saveEdit);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      saveEdit();
    } else if (e.key === 'Escape') {
      input.remove();
      element.style.display = '';
    }
  });
}


function handleSearch(searchText) {
  currentSearchQuery = searchText.trim();
  renderTasks();
}


function handleFilter(filterValue) {
  currentFilter = filterValue;
  renderTasks();
}

function handleSort() {
  tasksData.sort((a, b) => {
    const dateA = new Date(a.date);
    const dateB = new Date(b.date);
    return dateA - dateB;
  });


  tasksData.forEach((task, index) => {
    task.order = index;
  });

  saveTasks();
  renderTasks();
}


function handleDragStart(event) {
  const taskId = parseInt(event.target.getAttribute('data-task-id'));
  draggedTaskId = taskId;
  event.target.classList.add('dragging');
  event.dataTransfer.effectAllowed = 'move';
}


function handleDragEnd(event) {
  event.target.classList.remove('dragging');
  

  const items = document.querySelectorAll('.task-item');
  items.forEach(item => item.classList.remove('drag-over'));
  
  draggedTaskId = null;
}


function handleDragOver(event) {
  event.preventDefault();
  event.dataTransfer.dropEffect = 'move';
}


function handleDragEnter(event) {
  const target = event.target.closest('.task-item');
  if (target) {
    target.classList.add('drag-over');
  }
}


function handleDragLeave(event) {
  const target = event.target.closest('.task-item');
  if (target) {
    target.classList.remove('drag-over');
  }
}


function handleDrop(event) {
  event.preventDefault();
  
  const target = event.target.closest('.task-item');
  if (!target) return;
  
  target.classList.remove('drag-over');
  
  const targetTaskId = parseInt(target.getAttribute('data-task-id'));
  
  if (draggedTaskId === targetTaskId) return;
  

  const draggedTask = tasksData.find(t => t.id === draggedTaskId);
  const targetTask = tasksData.find(t => t.id === targetTaskId);
  
  if (!draggedTask || !targetTask) return;
  

  const draggedIndex = tasksData.indexOf(draggedTask);
  const targetIndex = tasksData.indexOf(targetTask);
  
  tasksData.splice(draggedIndex, 1);
  tasksData.splice(targetIndex, 0, draggedTask);
  

  tasksData.forEach((task, index) => {
    task.order = index;
  });
  
  saveTasks();
  renderTasks();
}


function clearTaskList() {
  const taskList = document.getElementById('taskList');
  if (taskList) {
    while (taskList.firstChild) {
      taskList.removeChild(taskList.firstChild);
    }
  }
}


function renderTasks() {
  const taskList = document.getElementById('taskList');
  if (!taskList) return;

  clearTaskList();

  const filteredTasks = getFilteredTasks();

  if (filteredTasks.length === 0) {
    const emptyState = createEmptyState();
    taskList.appendChild(emptyState);
    return;
  }

  filteredTasks.sort((a, b) => a.order - b.order);

  filteredTasks.forEach(task => {
    const taskItem = createTaskItem(task);
    taskList.appendChild(taskItem);


    const checkbox = taskItem.querySelector('.task-checkbox');
    const textSpan = taskItem.querySelector('[data-field="text"]');
    const dateSpan = taskItem.querySelector('[data-field="date"]');
    const editButton = taskItem.querySelector('.btn-edit');
    const deleteButton = taskItem.querySelector('.btn-delete');

    checkbox.addEventListener('change', () => handleToggleComplete(task.id));
    textSpan.addEventListener('click', () => handleEditField(task.id, 'text', textSpan));
    dateSpan.addEventListener('click', () => handleEditField(task.id, 'date', dateSpan));
    editButton.addEventListener('click', () => handleEditField(task.id, 'text', textSpan));
    deleteButton.addEventListener('click', () => handleDeleteTask(task.id));


    taskItem.addEventListener('dragstart', handleDragStart);
    taskItem.addEventListener('dragend', handleDragEnd);
    taskItem.addEventListener('dragover', handleDragOver);
    taskItem.addEventListener('dragenter', handleDragEnter);
    taskItem.addEventListener('dragleave', handleDragLeave);
    taskItem.addEventListener('drop', handleDrop);
  });
}


function init() {
  console.log('=== Initializing ToDo App ===');
  console.log('Environment: Sandboxed Preview');
  console.log('Note: Data will not persist on page refresh in preview mode');
  console.log('To enable persistence: Deploy to a real web server');
  

  loadTasks();
  console.log('Initial tasks loaded:', tasksData);


  const appContainer = createAppContainer();
  const header = createHeader();
  const taskForm = createTaskForm();
  const controlsSection = createControlsSection();
  const taskListContainer = createTaskListContainer();
  const footer = createFooter();


  appContainer.appendChild(header);
  appContainer.appendChild(taskForm);
  appContainer.appendChild(controlsSection);
  appContainer.appendChild(taskListContainer);
  appContainer.appendChild(footer);


  document.body.appendChild(appContainer);


  const form = document.getElementById('taskForm');
  const searchInput = document.getElementById('searchInput');
  const filterSelect = document.getElementById('filterSelect');
  const sortButton = document.getElementById('sortButton');

  form.addEventListener('submit', handleAddTask);
  searchInput.addEventListener('input', (e) => handleSearch(e.target.value));
  filterSelect.addEventListener('change', (e) => handleFilter(e.target.value));
  sortButton.addEventListener('click', handleSort);


  renderTasks();
  updateTaskCount();
}


if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}