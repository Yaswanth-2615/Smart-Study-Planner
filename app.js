class AcademicPlanner {
    constructor() {
        this.tasks = [];
        this.goals = [];
        this.currentView = 'timeline';
        this.editingTaskId = null;
        this.editingGoalId = null;
        this.notificationPermission = false;
        this.reminderCheckInterval = null;
        
        this.init();
    }

    init() {
        this.loadFromStorage();
        this.loadTheme();
        this.setupEventListeners();
        this.renderCurrentView();
        this.startReminderCheck();
        this.checkNotificationPermission();
    }

    loadFromStorage() {
        const storedTasks = localStorage.getItem('academicPlannerTasks');
        if (storedTasks) {
            this.tasks = JSON.parse(storedTasks);
        }
        const storedGoals = localStorage.getItem('academicPlannerGoals');
        if (storedGoals) {
            this.goals = JSON.parse(storedGoals);
        }
    }

    loadTheme() {
        const theme = localStorage.getItem('theme') || 'light';
        document.documentElement.setAttribute('data-theme', theme);
    }

    toggleTheme() {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
    }

    saveToStorage() {
        localStorage.setItem('academicPlannerTasks', JSON.stringify(this.tasks));
        localStorage.setItem('academicPlannerGoals', JSON.stringify(this.goals));
    }

    setupEventListeners() {
        const menuToggle = document.getElementById('menuToggle');
        const sidebar = document.getElementById('sidebar');
        const navItems = document.querySelectorAll('.nav-item');
        const addTaskBtn = document.getElementById('addTaskBtn');
        const modal = document.getElementById('taskModal');
        const closeModal = document.getElementById('closeModal');
        const cancelBtn = document.getElementById('cancelBtn');
        const taskForm = document.getElementById('taskForm');
        const todayBtn = document.getElementById('todayBtn');
        const taskFilter = document.getElementById('taskFilter');
        const notificationBtn = document.getElementById('notificationBtn');

        menuToggle.addEventListener('click', () => {
            menuToggle.classList.toggle('active');
            sidebar.classList.toggle('open');
        });

        document.addEventListener('click', (e) => {
            if (!sidebar.contains(e.target) && !menuToggle.contains(e.target) && sidebar.classList.contains('open')) {
                menuToggle.classList.remove('active');
                sidebar.classList.remove('open');
            }
        });

        navItems.forEach(item => {
            item.addEventListener('click', () => {
                const view = item.dataset.view;
                this.switchView(view);
                navItems.forEach(nav => nav.classList.remove('active'));
                item.classList.add('active');
                
                if (window.innerWidth < 768) {
                    menuToggle.classList.remove('active');
                    sidebar.classList.remove('open');
                }
            });
        });

        addTaskBtn.addEventListener('click', () => {
            this.openTaskModal();
        });

        closeModal.addEventListener('click', () => {
            this.closeTaskModal();
        });

        cancelBtn.addEventListener('click', () => {
            this.closeTaskModal();
        });

        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                this.closeTaskModal();
            }
        });

        taskForm.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleTaskSubmit();
        });

        todayBtn.addEventListener('click', () => {
            this.scrollToToday();
        });

        taskFilter.addEventListener('change', (e) => {
            this.renderTasksView(e.target.value);
        });

        notificationBtn.addEventListener('click', () => {
            this.requestNotificationPermission();
        });

        const themeToggle = document.getElementById('themeToggle');
        themeToggle.addEventListener('click', () => {
            this.toggleTheme();
        });

        const addGoalBtn = document.getElementById('addGoalBtn');
        const goalModal = document.getElementById('goalModal');
        const closeGoalModal = document.getElementById('closeGoalModal');
        const cancelGoalBtn = document.getElementById('cancelGoalBtn');
        const goalForm = document.getElementById('goalForm');

        if (addGoalBtn) {
            addGoalBtn.addEventListener('click', () => {
                this.openGoalModal();
            });
        }

        closeGoalModal.addEventListener('click', () => {
            this.closeGoalModal();
        });

        cancelGoalBtn.addEventListener('click', () => {
            this.closeGoalModal();
        });

        goalModal.addEventListener('click', (e) => {
            if (e.target === goalModal) {
                this.closeGoalModal();
            }
        });

        goalForm.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleGoalSubmit();
        });
    }

    switchView(view) {
        this.currentView = view;
        
        document.querySelectorAll('.view-container').forEach(container => {
            container.classList.add('hidden');
        });

        const viewMap = {
            'timeline': 'timelineView',
            'tasks': 'tasksView',
            'goals': 'goalsView',
            'statistics': 'statisticsView',
            'calendar': 'calendarView',
            'settings': 'settingsView'
        };

        document.getElementById(viewMap[view]).classList.remove('hidden');
        this.renderCurrentView();
    }

    renderCurrentView() {
        switch(this.currentView) {
            case 'timeline':
                this.renderTimelineView();
                break;
            case 'tasks':
                this.renderTasksView();
                break;
            case 'goals':
                this.renderGoalsView();
                break;
            case 'statistics':
                this.renderStatisticsView();
                break;
            case 'calendar':
                this.renderCalendarView();
                break;
            case 'settings':
                this.renderSettingsView();
                break;
        }
    }

    renderTimelineView() {
        const container = document.getElementById('timelineContent');
        
        if (this.tasks.length === 0) {
            container.innerHTML = this.getEmptyState('No tasks yet', 'Add your first task to get started with planning your studies');
            return;
        }

        const sortedTasks = [...this.tasks].sort((a, b) => 
            new Date(a.dueDate) - new Date(b.dueDate)
        );

        const groupedTasks = this.groupTasksByDate(sortedTasks);
        
        let html = '';
        
        Object.keys(groupedTasks).forEach(dateKey => {
            const tasks = groupedTasks[dateKey];
            html += `
                <div class="timeline-group" data-date="${dateKey}">
                    <div class="timeline-date">${this.formatDateGroup(dateKey)}</div>
                    <div class="timeline-tasks">
                        ${tasks.map(task => this.renderTaskCard(task)).join('')}
                    </div>
                </div>
            `;
        });

        container.innerHTML = html;
        this.attachTaskCardListeners();
    }

    renderTasksView(filter = 'all') {
        const container = document.getElementById('tasksContent');
        
        let filteredTasks = this.tasks;
        
        if (filter === 'pending') {
            filteredTasks = this.tasks.filter(task => !task.completed);
        } else if (filter === 'completed') {
            filteredTasks = this.tasks.filter(task => task.completed);
        }

        if (filteredTasks.length === 0) {
            container.innerHTML = this.getEmptyState('No tasks found', 'Try adjusting your filter or add a new task');
            return;
        }

        const sortedTasks = [...filteredTasks].sort((a, b) => 
            new Date(a.dueDate) - new Date(b.dueDate)
        );

        container.innerHTML = sortedTasks.map(task => this.renderTaskCard(task)).join('');
        this.attachTaskCardListeners();
    }

    renderGoalsView() {
        const container = document.getElementById('goalsContent');
        
        if (this.goals.length === 0) {
            container.innerHTML = this.getEmptyState('No study goals yet', 'Create your first goal to organize your academic tasks');
            return;
        }

        const sortedGoals = [...this.goals].sort((a, b) => 
            new Date(a.deadline) - new Date(b.deadline)
        );

        let html = sortedGoals.map(goal => {
            const goalTasks = this.tasks.filter(task => task.goalId === goal.id);
            const completed = goalTasks.filter(task => task.completed).length;
            const total = goalTasks.length;
            const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
            
            const deadline = new Date(goal.deadline);
            const now = new Date();
            const isOverdue = deadline < now;
            const timeUntil = this.getTimeUntilDate(deadline);

            return `
                <div class="goal-card">
                    <div class="goal-header">
                        <div>
                            <div class="goal-title">${this.escapeHtml(goal.title)}</div>
                            ${goal.description ? `<div class="task-description">${this.escapeHtml(goal.description)}</div>` : ''}
                            <div class="task-meta" style="margin-top: 8px;">
                                <span class="task-badge time ${isOverdue ? 'overdue' : ''}">${isOverdue ? '⚠️ Past due' : timeUntil}</span>
                            </div>
                        </div>
                        <div class="goal-progress">
                            <div class="progress-bar">
                                <div class="progress-fill" style="width: ${percentage}%"></div>
                            </div>
                            <div class="progress-text">${completed}/${total}</div>
                        </div>
                    </div>
                    <div class="task-actions">
                        <button class="btn-small btn-edit" data-goal-id="${goal.id}">Edit Goal</button>
                        <button class="btn-small btn-delete" data-goal-id="${goal.id}">Delete Goal</button>
                    </div>
                    <div class="goal-tasks">
                        ${goalTasks.length > 0 ? goalTasks.slice(0, 5).map(task => this.renderTaskCard(task)).join('') : '<p style="color: #9CA3AF; margin-top: 12px;">No tasks associated with this goal yet</p>'}
                    </div>
                </div>
            `;
        }).join('');

        container.innerHTML = html;
        this.attachTaskCardListeners();
        this.attachGoalCardListeners();
    }

    renderStatisticsView() {
        const container = document.getElementById('statisticsContent');
        
        const totalTasks = this.tasks.length;
        const completedTasks = this.tasks.filter(t => t.completed).length;
        const pendingTasks = totalTasks - completedTasks;
        const totalGoals = this.goals.length;
        
        const overdueTasks = this.tasks.filter(t => {
            return !t.completed && new Date(t.dueDate) < new Date();
        }).length;
        
        const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
        
        const html = `
            <div class="stat-card">
                <div class="stat-label">Total Tasks</div>
                <div class="stat-value">${totalTasks}</div>
                <div class="stat-icon">📝</div>
            </div>
            <div class="stat-card">
                <div class="stat-label">Completed</div>
                <div class="stat-value">${completedTasks}</div>
                <div class="stat-icon">✓</div>
            </div>
            <div class="stat-card">
                <div class="stat-label">Pending</div>
                <div class="stat-value">${pendingTasks}</div>
                <div class="stat-icon">⏳</div>
            </div>
            <div class="stat-card">
                <div class="stat-label">Overdue</div>
                <div class="stat-value">${overdueTasks}</div>
                <div class="stat-icon">⚠️</div>
            </div>
            <div class="stat-card">
                <div class="stat-label">Study Goals</div>
                <div class="stat-value">${totalGoals}</div>
                <div class="stat-icon">🎯</div>
            </div>
            <div class="stat-card">
                <div class="stat-label">Completion Rate</div>
                <div class="stat-value">${completionRate}%</div>
                <div class="stat-icon">📊</div>
            </div>
        `;
        
        container.innerHTML = html;
    }

    renderCalendarView() {
        const container = document.getElementById('calendarContent');
        const now = new Date();
        const currentMonth = now.getMonth();
        const currentYear = now.getFullYear();
        
        const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
            'July', 'August', 'September', 'October', 'November', 'December'];
        
        const firstDay = new Date(currentYear, currentMonth, 1).getDay();
        const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
        
        const tasksByDate = {};
        this.tasks.forEach(task => {
            const taskDate = new Date(task.dueDate);
            if (taskDate.getMonth() === currentMonth && taskDate.getFullYear() === currentYear) {
                const day = taskDate.getDate();
                if (!tasksByDate[day]) tasksByDate[day] = [];
                tasksByDate[day].push(task);
            }
        });
        
        let calendarHtml = `
            <div class="calendar-header">
                <div class="calendar-month">${monthNames[currentMonth]} ${currentYear}</div>
            </div>
            <div class="calendar-grid">
                <div class="calendar-day" style="font-weight: 600; cursor: default;">Sun</div>
                <div class="calendar-day" style="font-weight: 600; cursor: default;">Mon</div>
                <div class="calendar-day" style="font-weight: 600; cursor: default;">Tue</div>
                <div class="calendar-day" style="font-weight: 600; cursor: default;">Wed</div>
                <div class="calendar-day" style="font-weight: 600; cursor: default;">Thu</div>
                <div class="calendar-day" style="font-weight: 600; cursor: default;">Fri</div>
                <div class="calendar-day" style="font-weight: 600; cursor: default;">Sat</div>
        `;
        
        for (let i = 0; i < firstDay; i++) {
            calendarHtml += '<div class="calendar-day"></div>';
        }
        
        for (let day = 1; day <= daysInMonth; day++) {
            const hasTasks = tasksByDate[day] && tasksByDate[day].length > 0;
            const isToday = day === now.getDate();
            calendarHtml += `
                <div class="calendar-day ${hasTasks ? 'has-tasks' : ''}" 
                     style="${isToday ? 'background: var(--primary); color: white;' : ''}">
                    ${day}
                </div>
            `;
        }
        
        calendarHtml += '</div>';
        container.innerHTML = calendarHtml;
    }

    renderSettingsView() {
        const container = document.getElementById('settingsContent');
        const currentTheme = document.documentElement.getAttribute('data-theme');
        
        const html = `
            <div class="settings-section">
                <h3>Appearance</h3>
                <div class="settings-item">
                    <div>
                        <div class="settings-label">Dark Mode</div>
                        <div class="settings-description">Toggle between light and dark theme</div>
                    </div>
                    <div class="toggle-switch ${currentTheme === 'dark' ? 'active' : ''}" id="darkModeToggle"></div>
                </div>
            </div>
            
            <div class="settings-section">
                <h3>Notifications</h3>
                <div class="settings-item">
                    <div>
                        <div class="settings-label">Browser Notifications</div>
                        <div class="settings-description">Get reminders for upcoming tasks</div>
                    </div>
                    <button class="btn-secondary" id="enableNotifications">Enable</button>
                </div>
            </div>
            
            <div class="settings-section">
                <h3>Data</h3>
                <div class="settings-item">
                    <div>
                        <div class="settings-label">Clear All Data</div>
                        <div class="settings-description">Remove all tasks and goals from storage</div>
                    </div>
                    <button class="btn-secondary" style="color: #EF4444; border-color: #EF4444;" id="clearDataBtn">Clear Data</button>
                </div>
            </div>
        `;
        
        container.innerHTML = html;
        
        const darkModeToggle = document.getElementById('darkModeToggle');
        darkModeToggle.addEventListener('click', () => {
            this.toggleTheme();
            setTimeout(() => this.renderSettingsView(), 300);
        });
        
        const enableNotifications = document.getElementById('enableNotifications');
        enableNotifications.addEventListener('click', () => {
            this.requestNotificationPermission();
        });
        
        const clearDataBtn = document.getElementById('clearDataBtn');
        clearDataBtn.addEventListener('click', () => {
            if (confirm('Are you sure you want to delete all your tasks and goals? This action cannot be undone.')) {
                this.tasks = [];
                this.goals = [];
                this.saveToStorage();
                this.showToast('All data cleared', 'success');
                this.renderCurrentView();
            }
        });
    }

    renderTaskCard(task) {
        const dueDate = new Date(task.dueDate);
        const now = new Date();
        const isOverdue = dueDate < now && !task.completed;
        const timeUntil = this.getTimeUntil(dueDate);

        return `
            <div class="task-card ${task.completed ? 'completed' : ''} priority-${task.priority} category-${task.category}" data-task-id="${task.id}">
                <div class="task-header">
                    <div class="task-checkbox ${task.completed ? 'checked' : ''}" data-task-id="${task.id}"></div>
                    <div class="task-content">
                        <div class="task-title">${this.escapeHtml(task.title)}</div>
                        ${task.description ? `<div class="task-description">${this.escapeHtml(task.description)}</div>` : ''}
                        <div class="task-meta">
                            <span class="task-badge time ${isOverdue ? 'overdue' : ''}">${isOverdue ? '⚠️ Overdue' : timeUntil}</span>
                            <span class="task-badge category">${this.getCategoryName(task.category)}</span>
                            ${task.reminder ? '<span class="task-badge">🔔 Reminder</span>' : ''}
                        </div>
                        <div class="task-actions">
                            <button class="btn-small btn-edit" data-task-id="${task.id}">Edit</button>
                            <button class="btn-small btn-delete" data-task-id="${task.id}">Delete</button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    attachTaskCardListeners() {
        document.querySelectorAll('.task-checkbox').forEach(checkbox => {
            checkbox.addEventListener('click', (e) => {
                e.stopPropagation();
                const taskId = checkbox.dataset.taskId;
                this.toggleTaskComplete(taskId);
            });
        });

        document.querySelectorAll('.btn-edit').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const taskId = btn.dataset.taskId;
                this.editTask(taskId);
            });
        });

        document.querySelectorAll('.btn-delete').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const taskId = btn.dataset.taskId;
                this.deleteTask(taskId);
            });
        });
    }

    groupTasksByDate(tasks) {
        const groups = {};
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        tasks.forEach(task => {
            const taskDate = new Date(task.dueDate);
            taskDate.setHours(0, 0, 0, 0);

            const diffTime = taskDate - today;
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

            let groupKey;
            if (diffDays < 0) {
                groupKey = 'overdue';
            } else if (diffDays === 0) {
                groupKey = 'today';
            } else if (diffDays === 1) {
                groupKey = 'tomorrow';
            } else if (diffDays <= 7) {
                groupKey = 'thisweek';
            } else {
                groupKey = taskDate.toISOString().split('T')[0];
            }

            if (!groups[groupKey]) {
                groups[groupKey] = [];
            }
            groups[groupKey].push(task);
        });

        return groups;
    }

    formatDateGroup(dateKey) {
        if (dateKey === 'overdue') return '⚠️ Overdue';
        if (dateKey === 'today') return '📅 Today';
        if (dateKey === 'tomorrow') return '➡️ Tomorrow';
        if (dateKey === 'thisweek') return '📆 This Week';
        
        const date = new Date(dateKey);
        return date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
    }

    getTimeUntil(date) {
        const now = new Date();
        const diff = date - now;
        
        if (diff < 0) return 'Overdue';
        
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        
        if (days > 0) {
            return `in ${days} day${days > 1 ? 's' : ''}`;
        } else if (hours > 0) {
            return `in ${hours} hour${hours > 1 ? 's' : ''}`;
        } else {
            const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
            return `in ${minutes} minute${minutes > 1 ? 's' : ''}`;
        }
    }

    getCategoryName(category) {
        const names = {
            'assignment': 'Assignment',
            'exam': 'Exam',
            'project': 'Project',
            'study': 'Study Session',
            'reading': 'Reading',
            'other': 'Other'
        };
        return names[category] || category;
    }

    openTaskModal(task = null) {
        const modal = document.getElementById('taskModal');
        const form = document.getElementById('taskForm');
        const modalTitle = document.getElementById('modalTitle');
        const submitBtnText = document.getElementById('submitBtnText');

        this.populateGoalDropdown();

        if (task) {
            this.editingTaskId = task.id;
            modalTitle.textContent = 'Edit Task';
            submitBtnText.textContent = 'Save Changes';
            
            document.getElementById('taskTitle').value = task.title;
            document.getElementById('taskDescription').value = task.description || '';
            document.getElementById('taskDate').value = task.dueDate;
            document.getElementById('taskPriority').value = task.priority;
            document.getElementById('taskCategory').value = task.category;
            document.getElementById('taskGoal').value = task.goalId || '';
            document.getElementById('taskReminder').checked = task.reminder;
        } else {
            this.editingTaskId = null;
            modalTitle.textContent = 'Add Task';
            submitBtnText.textContent = 'Add Task';
            form.reset();
            
            const now = new Date();
            now.setHours(now.getHours() + 1);
            now.setMinutes(0);
            document.getElementById('taskDate').value = now.toISOString().slice(0, 16);
        }

        modal.classList.add('show');
    }

    closeTaskModal() {
        const modal = document.getElementById('taskModal');
        modal.classList.remove('show');
        this.editingTaskId = null;
    }

    handleTaskSubmit() {
        const title = document.getElementById('taskTitle').value.trim();
        const description = document.getElementById('taskDescription').value.trim();
        const dueDate = document.getElementById('taskDate').value;
        const priority = document.getElementById('taskPriority').value;
        const category = document.getElementById('taskCategory').value;
        const goalId = document.getElementById('taskGoal').value || null;
        const reminder = document.getElementById('taskReminder').checked;

        if (!title || !dueDate) {
            this.showToast('Please fill in all required fields', 'error');
            return;
        }

        if (this.editingTaskId) {
            const taskIndex = this.tasks.findIndex(t => t.id === this.editingTaskId);
            if (taskIndex !== -1) {
                this.tasks[taskIndex] = {
                    ...this.tasks[taskIndex],
                    title,
                    description,
                    dueDate,
                    priority,
                    category,
                    goalId,
                    reminder
                };
                this.showToast('Task updated successfully', 'success');
            }
        } else {
            const newTask = {
                id: this.generateId(),
                title,
                description,
                dueDate,
                priority,
                category,
                goalId,
                reminder,
                completed: false,
                createdAt: new Date().toISOString()
            };
            this.tasks.push(newTask);
            this.showToast('Task added successfully', 'success');
        }

        this.saveToStorage();
        this.closeTaskModal();
        this.renderCurrentView();
    }

    editTask(taskId) {
        const task = this.tasks.find(t => t.id === taskId);
        if (task) {
            this.openTaskModal(task);
        }
    }

    deleteTask(taskId) {
        if (confirm('Are you sure you want to delete this task?')) {
            this.tasks = this.tasks.filter(t => t.id !== taskId);
            this.saveToStorage();
            this.renderCurrentView();
            this.showToast('Task deleted', 'success');
        }
    }

    toggleTaskComplete(taskId) {
        const task = this.tasks.find(t => t.id === taskId);
        if (task) {
            task.completed = !task.completed;
            this.saveToStorage();
            this.renderCurrentView();
            
            if (task.completed) {
                this.showToast('Task completed! 🎉', 'success');
            }
        }
    }

    scrollToToday() {
        const todayGroup = document.querySelector('[data-date="today"]');
        if (todayGroup) {
            todayGroup.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } else {
            this.showToast('No tasks scheduled for today', 'error');
        }
    }

    populateGoalDropdown() {
        const goalSelect = document.getElementById('taskGoal');
        goalSelect.innerHTML = '<option value="">No goal</option>';
        
        this.goals.forEach(goal => {
            const option = document.createElement('option');
            option.value = goal.id;
            option.textContent = goal.title;
            goalSelect.appendChild(option);
        });
    }

    attachGoalCardListeners() {
        document.querySelectorAll('.btn-edit[data-goal-id]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const goalId = btn.dataset.goalId;
                this.editGoal(goalId);
            });
        });

        document.querySelectorAll('.btn-delete[data-goal-id]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const goalId = btn.dataset.goalId;
                this.deleteGoal(goalId);
            });
        });
    }

    openGoalModal(goal = null) {
        const modal = document.getElementById('goalModal');
        const form = document.getElementById('goalForm');
        const modalTitle = document.getElementById('goalModalTitle');
        const submitBtnText = document.getElementById('submitGoalBtnText');

        if (goal) {
            this.editingGoalId = goal.id;
            modalTitle.textContent = 'Edit Study Goal';
            submitBtnText.textContent = 'Save Changes';
            
            document.getElementById('goalTitle').value = goal.title;
            document.getElementById('goalDescription').value = goal.description || '';
            document.getElementById('goalDeadline').value = goal.deadline;
        } else {
            this.editingGoalId = null;
            modalTitle.textContent = 'Add Study Goal';
            submitBtnText.textContent = 'Add Goal';
            form.reset();
            
            const tomorrow = new Date();
            tomorrow.setDate(tomorrow.getDate() + 7);
            document.getElementById('goalDeadline').value = tomorrow.toISOString().split('T')[0];
        }

        modal.classList.add('show');
    }

    closeGoalModal() {
        const modal = document.getElementById('goalModal');
        modal.classList.remove('show');
        this.editingGoalId = null;
    }

    handleGoalSubmit() {
        const title = document.getElementById('goalTitle').value.trim();
        const description = document.getElementById('goalDescription').value.trim();
        const deadline = document.getElementById('goalDeadline').value;

        if (!title || !deadline) {
            this.showToast('Please fill in all required fields', 'error');
            return;
        }

        if (this.editingGoalId) {
            const goalIndex = this.goals.findIndex(g => g.id === this.editingGoalId);
            if (goalIndex !== -1) {
                this.goals[goalIndex] = {
                    ...this.goals[goalIndex],
                    title,
                    description,
                    deadline
                };
                this.showToast('Goal updated successfully', 'success');
            }
        } else {
            const newGoal = {
                id: this.generateId(),
                title,
                description,
                deadline,
                createdAt: new Date().toISOString()
            };
            this.goals.push(newGoal);
            this.showToast('Goal created successfully', 'success');
        }

        this.saveToStorage();
        this.closeGoalModal();
        this.renderCurrentView();
    }

    editGoal(goalId) {
        const goal = this.goals.find(g => g.id === goalId);
        if (goal) {
            this.openGoalModal(goal);
        }
    }

    deleteGoal(goalId) {
        if (confirm('Are you sure you want to delete this goal? Tasks associated with it will not be deleted.')) {
            this.goals = this.goals.filter(g => g.id !== goalId);
            this.tasks.forEach(task => {
                if (task.goalId === goalId) {
                    task.goalId = null;
                }
            });
            this.saveToStorage();
            this.renderCurrentView();
            this.showToast('Goal deleted', 'success');
        }
    }

    getTimeUntilDate(date) {
        const now = new Date();
        const diff = date - now;
        
        if (diff < 0) return 'Past due';
        
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        
        if (days > 30) {
            const months = Math.floor(days / 30);
            return `${months} month${months > 1 ? 's' : ''} left`;
        } else if (days > 0) {
            return `${days} day${days > 1 ? 's' : ''} left`;
        } else {
            return 'Due today';
        }
    }

    async requestNotificationPermission() {
        if (!('Notification' in window)) {
            this.showToast('Notifications not supported in this browser', 'error');
            return;
        }

        try {
            const permission = await Notification.requestPermission();
            if (permission === 'granted') {
                this.notificationPermission = true;
                this.showToast('Notifications enabled!', 'success');
                
                new Notification('Academic Planner', {
                    body: 'You will now receive reminders for your tasks',
                    icon: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><text y="0.9em" font-size="90">📚</text></svg>'
                });
            } else {
                this.showToast('Notification permission denied', 'error');
            }
        } catch (error) {
            this.showToast('Error requesting notification permission', 'error');
        }
    }

    checkNotificationPermission() {
        if ('Notification' in window && Notification.permission === 'granted') {
            this.notificationPermission = true;
        }
    }

    startReminderCheck() {
        this.reminderCheckInterval = setInterval(() => {
            this.checkReminders();
        }, 60000);
        
        this.checkReminders();
    }

    checkReminders() {
        if (!this.notificationPermission) return;

        const now = new Date();
        
        this.tasks.forEach(task => {
            if (task.reminder && !task.completed && !task.notified) {
                const taskDate = new Date(task.dueDate);
                const timeDiff = taskDate - now;
                const hoursDiff = timeDiff / (1000 * 60 * 60);

                if (hoursDiff <= 1 && hoursDiff > 0) {
                    this.sendNotification(task);
                    task.notified = true;
                    this.saveToStorage();
                }
            }
        });
    }

    sendNotification(task) {
        if ('Notification' in window && Notification.permission === 'granted') {
            const timeUntil = this.getTimeUntil(new Date(task.dueDate));
            new Notification(`Reminder: ${task.title}`, {
                body: `Due ${timeUntil}`,
                icon: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><text y="0.9em" font-size="90">⏰</text></svg>',
                tag: task.id
            });
        }
    }

    showToast(message, type = 'success') {
        const toast = document.getElementById('toast');
        toast.textContent = message;
        toast.className = `toast ${type} show`;

        setTimeout(() => {
            toast.classList.remove('show');
        }, 3000);
    }

    getEmptyState(title, message) {
        return `
            <div class="empty-state">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <circle cx="12" cy="12" r="10"></circle>
                    <line x1="12" y1="8" x2="12" y2="12"></line>
                    <line x1="12" y1="16" x2="12.01" y2="16"></line>
                </svg>
                <h3>${title}</h3>
                <p>${message}</p>
            </div>
        `;
    }

    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new AcademicPlanner();
});
