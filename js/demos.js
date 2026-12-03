/**
 * Démonstrations techniques pour le portfolio
 * Compatible GitHub.io (statique uniquement)
 */

// ============================================
// DEMO 1: TODO LIST (Vanilla JavaScript)
// ============================================
function initTodoList() {
    const todoInput = document.getElementById('todo-input');
    const todoAddBtn = document.getElementById('todo-add');
    const todoList = document.getElementById('todo-list');

    if (!todoInput || !todoAddBtn || !todoList) return;

    // Charger les todos depuis localStorage
    const todos = JSON.parse(localStorage.getItem('portfolio-todos')) || [];
    renderTodos();

    // Ajouter un todo
    function addTodo() {
        const text = todoInput.value.trim();
        if (text) {
            todos.push({ text, completed: false, id: Date.now() });
            saveAndRender();
            todoInput.value = '';
        }
    }

    // Supprimer un todo
    function deleteTodo(id) {
        const index = todos.findIndex(t => t.id === id);
        if (index !== -1) {
            todos.splice(index, 1);
            saveAndRender();
        }
    }

    // Toggle complet
    function toggleTodo(id) {
        const todo = todos.find(t => t.id === id);
        if (todo) {
            todo.completed = !todo.completed;
            saveAndRender();
        }
    }

    // Sauvegarder et rafraîchir
    function saveAndRender() {
        localStorage.setItem('portfolio-todos', JSON.stringify(todos));
        renderTodos();
    }

    // Rendre la liste
    function renderTodos() {
        todoList.innerHTML = '';
        if (todos.length === 0) {
            todoList.innerHTML = '<li class="todo-empty">Aucune tâche. Ajoutez-en une !</li>';
            return;
        }

        todos.forEach(todo => {
            const li = document.createElement('li');
            li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
            li.innerHTML = `
                <span class="todo-checkbox" onclick="toggleTodoDemo(${todo.id})">
                    <i class="fas fa-${todo.completed ? 'check-square' : 'square'}"></i>
                </span>
                <span class="todo-text">${todo.text}</span>
                <span class="todo-delete" onclick="deleteTodoDemo(${todo.id})">
                    <i class="fas fa-trash"></i>
                </span>
            `;
            todoList.appendChild(li);
        });
    }

    // Événements
    todoAddBtn.addEventListener('click', addTodo);
    todoInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') addTodo();
    });

    // Exposé les fonctions pour onclick
    window.toggleTodoDemo = toggleTodo;
    window.deleteTodoDemo = deleteTodo;
}

// ============================================
// DEMO 2: GITHUB STATS (Fetch API)
// ============================================
async function initGitHubStats() {
    const statsContainer = document.getElementById('github-stats');
    if (!statsContainer) return;

    try {
        statsContainer.innerHTML = '<div class="loading"><i class="fas fa-spinner fa-spin"></i> Chargement...</div>';

        // Utiliser l'API GitHub (sans auth pour éviter les limites)
        const response = await fetch('https://api.github.com/users/MGShio');
        const user = await response.json();

        // Récupérer les repos
        const reposResponse = await fetch('https://api.github.com/users/MGShio/repos?sort=updated&per_page=6');
        const repos = await reposResponse.json();

        // Calculer les stats
        const totalStars = repos.reduce((sum, repo) => sum + (repo.stargazers_count || 0), 0);
        const totalForks = repos.reduce((sum, repo) => sum + (repo.forks_count || 0), 0);
        const publicRepos = user.public_repos || repos.length;

        // Languages (approximation à partir des repos)
        const languages = {};
        repos.forEach(repo => {
            if (repo.language) {
                languages[repo.language] = (languages[repo.language] || 0) + 1;
            }
        });

        // Créer le HTML
        let html = `
            <div class="github-stats-grid">
                <div class="github-stat-card">
                    <div class="github-avatar">
                        <img src="${user.avatar_url}&s=100" alt="${user.login}">
                    </div>
                    <h4>${user.name || user.login}</h4>
                    <p>@${user.login}</p>
                </div>

                <div class="github-stat-card">
                    <div class="stat-value">${publicRepos}</div>
                    <div class="stat-label">Dépôts publics</div>
                </div>

                <div class="github-stat-card">
                    <div class="stat-value">${user.followers || 0}</div>
                    <div class="stat-label">Abonnés</div>
                </div>

                <div class="github-stat-card">
                    <div class="stat-value">${totalStars}</div>
                    <div class="stat-label">Stars totales</div>
                </div>
            </div>

            <div class="github-repos">
                <h5>Derniers projets mis à jour :</h5>
                <ul>
        `;

        repos.slice(0, 4).forEach(repo => {
            html += `
                <li>
                    <a href="${repo.html_url}" target="_blank">
                        <span class="repo-name">${repo.name}</span>
                        <span class="repo-meta">
                            ${repo.language ? `<span class="repo-language">${repo.language}</span>` : ''}
                            <span class="repo-stars"><i class="fas fa-star"></i> ${repo.stargazers_count || 0}</span>
                        </span>
                    </a>
                </li>
            `;
        });

        html += `
                </ul>
                <a href="https://github.com/MGShio" target="_blank" class="btn btn-default">
                    <i class="fab fa-github"></i> Voir tous mes dépôts
                </a>
            </div>
        `;

        statsContainer.innerHTML = html;

    } catch (error) {
        console.error('Erreur GitHub API:', error);
        statsContainer.innerHTML = `
            <div class="error">
                <i class="fas fa-exclamation-triangle"></i>
                <p>Impossible de charger les stats GitHub (limite API atteinte).</p>
                <p><a href="https://github.com/MGShio" target="_blank">Voir mon profil GitHub</a></p>
            </div>
        `;
    }
}

// ============================================
// DEMO 3: 3D CUBE ANIMATION (Pure CSS)
// ============================================
function initCubeAnimation() {
    const cube = document.querySelector('.cube-3d');
    if (!cube) return;

    // Ajouter les faces du cube
    cube.innerHTML = `
        <div class="cube-face front"><i class="fab fa-react"></i></div>
        <div class="cube-face back"><i class="fab fa-node-js"></i></div>
        <div class="cube-face right"><i class="fas fa-database"></i></div>
        <div class="cube-face left"><i class="fab fa-js"></i></div>
        <div class="cube-face top"><i class="fab fa-html5"></i></div>
        <div class="cube-face bottom"><i class="fab fa-css3"></i></div>
    `;
}

// ============================================
// DEMO 4: TYPEWRITER EFFECT (Compétences)
// ============================================
function initTypewriter() {
    const typewriterElement = document.getElementById('typewriter-skills');
    if (!typewriterElement) return;

    const skills = [
        "JavaScript", "TypeScript", "React", "Next.js", 
        "Node.js", "Express", "PostgreSQL", "MongoDB",
        "PHP", "MVC", "HTML5", "CSS3"
    ];

    let index = 0;
    let charIndex = 0;
    let isDeleting = false;
    let currentText = '';

    function type() {
        const currentSkill = skills[index];
        
        if (isDeleting) {
            currentText = currentSkill.substring(0, charIndex - 1);
            charIndex--;
        } else {
            currentText = currentSkill.substring(0, charIndex + 1);
            charIndex++;
        }

        typewriterElement.textContent = currentText;

        let typeSpeed = isDeleting ? 50 : 100;

        if (!isDeleting && charIndex === currentSkill.length) {
            typeSpeed = 2000;
            isDeleting = true;
        } else if (isDeleting && charIndex === 0) {
            isDeleting = false;
            index = (index + 1) % skills.length;
            typeSpeed = 500;
        }

        setTimeout(type, typeSpeed);
    }

    setTimeout(type, 500);
}

// ============================================
// INITIALISATION
// ============================================
document.addEventListener('DOMContentLoaded', () => {
    // Attendre que fullPage ait fini de charger
    setTimeout(() => {
        initTodoList();
        initGitHubStats();
        initCubeAnimation();
        initTypewriter();
    }, 1000);
});
