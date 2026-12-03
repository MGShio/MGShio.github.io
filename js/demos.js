/**
 * Démonstrations techniques pour le portfolio
 * Compatible GitHub.io (statique uniquement)
 */

function translate(key, parameters) {
    return window.portfolioI18n.translate(key, parameters);
}

// ============================================
// DEMO 1: TODO LIST (Vanilla JavaScript)
// ============================================
function initTodoList() {
    const todoInput = document.getElementById('todo-input');
    const todoAddBtn = document.getElementById('todo-add');
    const todoList = document.getElementById('todo-list');

    if (!todoInput || !todoAddBtn || !todoList) return;

    // Charger les todos depuis localStorage
    const todos = JSON.parse(localStorage.getItem('portfolio-todos') || '[]');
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
        todoList.replaceChildren();
        if (todos.length === 0) {
            const emptyMessage = document.createElement('li');
            emptyMessage.className = 'todo-empty';
            emptyMessage.textContent = translate('demos.todo.empty');
            todoList.appendChild(emptyMessage);
            return;
        }

        todos.forEach(todo => {
            const li = document.createElement('li');
            li.className = `todo-item ${todo.completed ? 'completed' : ''}`;

            const checkbox = document.createElement('button');
            checkbox.type = 'button';
            checkbox.className = 'todo-checkbox';
            checkbox.setAttribute(
                'aria-label',
                translate(todo.completed ? 'demos.todo.reopen' : 'demos.todo.complete', { text: todo.text })
            );
            checkbox.addEventListener('click', () => toggleTodo(todo.id));

            const checkboxIcon = document.createElement('i');
            checkboxIcon.className = `fas fa-${todo.completed ? 'check-square' : 'square'}`;
            checkboxIcon.setAttribute('aria-hidden', 'true');
            checkbox.appendChild(checkboxIcon);

            const text = document.createElement('span');
            text.className = 'todo-text';
            text.textContent = todo.text;

            const deleteButton = document.createElement('button');
            deleteButton.type = 'button';
            deleteButton.className = 'todo-delete';
            deleteButton.setAttribute('aria-label', translate('demos.todo.delete', { text: todo.text }));
            deleteButton.addEventListener('click', () => deleteTodo(todo.id));

            const deleteIcon = document.createElement('i');
            deleteIcon.className = 'fas fa-trash';
            deleteIcon.setAttribute('aria-hidden', 'true');
            deleteButton.appendChild(deleteIcon);

            li.append(checkbox, text, deleteButton);
            todoList.appendChild(li);
        });
    }

    // Événements
    todoAddBtn.addEventListener('click', addTodo);
    todoInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') addTodo();
    });

    document.addEventListener('portfolio:languagechange', renderTodos);
}

// ============================================
// DEMO 2: GITHUB STATS (Fetch API)
// ============================================
async function initGitHubStats() {
    const statsContainer = document.getElementById('github-stats');
    if (!statsContainer) return;

    try {
        const loading = document.createElement('div');
        loading.className = 'loading';
        const loadingIcon = document.createElement('i');
        loadingIcon.className = 'fas fa-spinner fa-spin';
        loadingIcon.setAttribute('aria-hidden', 'true');
        const loadingText = document.createElement('span');
        loadingText.dataset.i18n = 'demos.github.loading';
        loadingText.textContent = translate('demos.github.loading');
        loading.append(loadingIcon, loadingText);
        statsContainer.replaceChildren(loading);

        // Utiliser l'API GitHub (sans auth pour éviter les limites)
        const response = await fetch('https://api.github.com/users/MGShio');
        if (!response.ok) {
            throw new Error(`GitHub profile request failed with status ${response.status}`);
        }
        const user = await response.json();

        // Récupérer les repos
        const reposResponse = await fetch('https://api.github.com/users/MGShio/repos?sort=updated&per_page=6');
        if (!reposResponse.ok) {
            throw new Error(`GitHub repositories request failed with status ${reposResponse.status}`);
        }
        const repos = await reposResponse.json();
        if (!Array.isArray(repos)) {
            throw new Error('GitHub returned an invalid repository list');
        }

        // Calculer les stats
        const totalStars = repos.reduce((sum, repo) => sum + (repo.stargazers_count || 0), 0);
        const publicRepos = user.public_repos || repos.length;

        const statsGrid = document.createElement('div');
        statsGrid.className = 'github-stats-grid';

        const profileCard = document.createElement('div');
        profileCard.className = 'github-stat-card';
        const avatar = document.createElement('div');
        avatar.className = 'github-avatar';
        const avatarImage = document.createElement('img');
        avatarImage.src = user.avatar_url;
        avatarImage.dataset.i18nAlt = 'demos.github.avatar';
        avatarImage.dataset.i18nLogin = user.login;
        avatarImage.alt = translate('demos.github.avatar', { login: user.login });
        avatar.appendChild(avatarImage);
        const name = document.createElement('h4');
        name.textContent = user.name || user.login;
        const login = document.createElement('p');
        login.textContent = `@${user.login}`;
        profileCard.append(avatar, name, login);
        statsGrid.appendChild(profileCard);

        function appendStat(value, labelKey) {
            const card = document.createElement('div');
            card.className = 'github-stat-card';
            const statValue = document.createElement('div');
            statValue.className = 'stat-value';
            statValue.textContent = value;
            const statLabel = document.createElement('div');
            statLabel.className = 'stat-label';
            statLabel.dataset.i18n = labelKey;
            statLabel.textContent = translate(labelKey);
            card.append(statValue, statLabel);
            statsGrid.appendChild(card);
        }

        appendStat(publicRepos, 'demos.github.repositories');
        appendStat(user.followers || 0, 'demos.github.followers');
        appendStat(totalStars, 'demos.github.stars');

        const reposSection = document.createElement('div');
        reposSection.className = 'github-repos';
        const reposHeading = document.createElement('h5');
        reposHeading.dataset.i18n = 'demos.github.latest';
        reposHeading.textContent = translate('demos.github.latest');
        const reposList = document.createElement('ul');

        repos.slice(0, 4).forEach(repo => {
            const item = document.createElement('li');
            const link = document.createElement('a');
            link.href = repo.html_url;
            link.target = '_blank';
            link.rel = 'noopener noreferrer';

            const repoName = document.createElement('span');
            repoName.className = 'repo-name';
            repoName.textContent = repo.name;
            const repoMeta = document.createElement('span');
            repoMeta.className = 'repo-meta';
            if (repo.language) {
                const language = document.createElement('span');
                language.className = 'repo-language';
                language.textContent = repo.language;
                repoMeta.appendChild(language);
            }

            const stars = document.createElement('span');
            stars.className = 'repo-stars';
            const starIcon = document.createElement('i');
            starIcon.className = 'fas fa-star';
            starIcon.setAttribute('aria-hidden', 'true');
            stars.append(starIcon, document.createTextNode(` ${repo.stargazers_count || 0}`));
            repoMeta.appendChild(stars);
            link.append(repoName, repoMeta);
            item.appendChild(link);
            reposList.appendChild(item);
        });

        const profileLink = document.createElement('a');
        profileLink.href = 'https://github.com/MGShio';
        profileLink.target = '_blank';
        profileLink.rel = 'noopener noreferrer';
        profileLink.className = 'btn btn-default';
        profileLink.dataset.i18n = 'demos.github.all';
        profileLink.textContent = translate('demos.github.all');
        reposSection.append(reposHeading, reposList, profileLink);
        statsContainer.replaceChildren(statsGrid, reposSection);

    } catch (error) {
        console.error('Erreur GitHub API:', error);
        const errorMessage = document.createElement('div');
        errorMessage.className = 'error';
        const errorIcon = document.createElement('i');
        errorIcon.className = 'fas fa-exclamation-triangle';
        errorIcon.setAttribute('aria-hidden', 'true');
        const message = document.createElement('p');
        message.dataset.i18n = 'demos.github.error';
        message.textContent = translate('demos.github.error');
        const profileLink = document.createElement('a');
        profileLink.href = 'https://github.com/MGShio';
        profileLink.dataset.i18n = 'demos.github.profile';
        profileLink.textContent = translate('demos.github.profile');
        errorMessage.append(errorIcon, message, profileLink);
        statsContainer.replaceChildren(errorMessage);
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
    initTodoList();
    initGitHubStats();
    initCubeAnimation();
    initTypewriter();
});
