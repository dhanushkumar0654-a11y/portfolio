// App Logic using Global Objects
// No imports needed as scripts are loaded sequentially

document.addEventListener('DOMContentLoaded', () => {
    // Access globals
    const data = window.portfolioData;
    const ChatbotClass = window.Chatbot;

    if (!data || !ChatbotClass) {
        console.error("Failed to load data or chatbot logic.");
        return;
    }

    // 1. Render Hero Content
    document.getElementById('hero-name').textContent = `Hi, I'm ${data.personal.name}`;
    document.getElementById('hero-tagline').textContent = data.personal.role; // Using Role as main tag

    // Add Objective below tagline if needed, or update HTML structure. 
    // For now appending to tagline container or creating a sub-tagline.
    const taglineEl = document.getElementById('hero-tagline');
    taglineEl.innerHTML = `
        <strong style="display:block; margin-bottom:0.5rem; color:var(--text-primary); font-size:1.5rem;">${data.personal.role}</strong>
        ${data.objective}
    `;

    // 2. Render About Section
    const aboutContainer = document.getElementById('about-content');
    aboutContainer.innerHTML = `<p style="font-size: 1.1rem; color: var(--text-secondary); max-width: 800px;">${data.personal.about}</p>`;

    // 2b. Render Education
    const eduContainer = document.getElementById('education-content');
    if (eduContainer && data.academic) {
        eduContainer.innerHTML = `
            <div style="display:flex; justify-content:space-between; flex-wrap:wrap; gap:1rem;">
                <div>
                    <h4 style="font-size:1.2rem; color:var(--text-primary);">${data.academic.degree}</h4>
                    <p style="color:var(--text-secondary);">${data.academic.institution}</p>
                </div>
                <div style="text-align:right;">
                    <span style="display:block; color:var(--accent); font-weight:bold;">${data.academic.year}</span>
                    <span style="font-size:0.9rem; color:var(--text-secondary);">CGPA: ${data.academic.cgpa}</span>
                </div>
            </div>
        `;
    }

    // 2c. Render Learning
    const learningList = document.getElementById('learning-list');
    if (learningList && data.learning) {
        data.learning.forEach(item => {
            const li = document.createElement('li');
            li.textContent = item;
            learningList.appendChild(li);
        });
    }

    // 3. Render Skills
    const skillsContainer = document.getElementById('skills-grid');
    Object.entries(data.skills).forEach(([category, skills]) => {
        const formattedTitle = category.replace('_', ' ').toUpperCase();

        const skillCard = document.createElement('div');
        skillCard.className = 'skill-category';
        skillCard.innerHTML = `
            <h3>${formattedTitle}</h3>
            <div class="skill-tags">
                ${skills.map(skill => `<span class="skill-tag">${skill}</span>`).join('')}
            </div>
        `;
        skillsContainer.appendChild(skillCard);
    });

    // 4. Render Projects
    const projectsContainer = document.getElementById('projects-grid');
    data.projects.forEach(project => {
        const projectCard = document.createElement('div');
        projectCard.className = 'project-card';
        projectCard.innerHTML = `
            <div style="margin-bottom: 1rem;">
                <span style="font-size: 0.8rem; text-transform: uppercase; letter-spacing: 0.05em; color: var(--text-secondary);">${project.category}</span>
                <h3 style="margin: 0.5rem 0; color: var(--text-primary);">${project.title}</h3>
            </div>
            <p style="color: var(--text-secondary); margin-bottom: 1.5rem; font-size: 0.95rem;">
                ${project.description}
            </p>
            <div class="project-tags">
                ${project.tech.map(t => `<span class="project-tag">${t}</span>`).join('')}
            </div>
            <!-- Removed Demo Link if '#' to clean up UI, or keep it -->
             <a href="${project.link}" class="btn btn-outline" style="padding: 0.5rem 1rem; font-size: 0.9rem; margin-top: 1rem;">View Details</a>
        `;
        projectsContainer.appendChild(projectCard);
    });

    // 5. Contact Links
    document.getElementById('email-link').href = `mailto:${data.personal.email}`;
    document.getElementById('linkedin-link').href = data.personal.linkedin;
    document.getElementById('github-link').href = data.personal.github;

    // --- Theme Toggle ---
    const themeBtn = document.getElementById('themeToggle');
    const icon = themeBtn.querySelector('i');

    // Check saved theme or system preference
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'light') {
        document.body.classList.add('light-theme');
        icon.classList.replace('ph-moon', 'ph-sun');
    }

    themeBtn.addEventListener('click', () => {
        document.body.classList.toggle('light-theme');
        const isLight = document.body.classList.contains('light-theme');

        // Update Icon
        if (isLight) {
            icon.classList.replace('ph-moon', 'ph-sun');
            localStorage.setItem('theme', 'light');
        } else {
            icon.classList.replace('ph-sun', 'ph-moon');
            localStorage.setItem('theme', 'dark');
        }
    });

    // --- Initialize Chatbot ---
    const bot = new ChatbotClass(data);

    // Attach to window for the HTML onclick handlers (which are globally scoped)
    window.toggleChat = () => {
        document.querySelector('.chat-window').classList.toggle('open');
    };

    const chatInput = document.getElementById('chat-input');
    const sendBtn = document.getElementById('send-btn');
    const messagesContainer = document.getElementById('chat-messages');

    function appendMessage(text, isUser) {
        const msgDiv = document.createElement('div');
        msgDiv.className = `message ${isUser ? 'user' : 'bot'}`;
        msgDiv.textContent = text;
        messagesContainer.appendChild(msgDiv);
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }

    async function handleSend() {
        const query = chatInput.value.trim();
        if (!query) return;

        appendMessage(query, true);
        chatInput.value = '';

        // Simulate "Thinking" delay
        const loadingId = 'loading-' + Date.now();
        const loadingDiv = document.createElement('div');
        loadingDiv.className = 'message bot';
        loadingDiv.id = loadingId;
        loadingDiv.textContent = '...';
        messagesContainer.appendChild(loadingDiv);

        setTimeout(() => {
            document.getElementById(loadingId).remove();
            const response = bot.generateResponse(query);
            appendMessage(response, false);
        }, 600);
    }

    sendBtn.addEventListener('click', handleSend);
    chatInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleSend();
    });
});
