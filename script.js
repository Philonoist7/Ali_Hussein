import { translations, projectsData, skillsData } from './config.js';

document.addEventListener('DOMContentLoaded', () => {
    // --- STATE MANAGEMENT ---
    let currentLang = localStorage.getItem('language') || 'en';
    let currentTheme = localStorage.getItem('theme') || 'dark';

    // --- INITIALIZATION ---
    initTheme();
    initLanguage();
    initModal();
    initScrollAnimations();
    initParticles();
    initMobileMenu();

    // ==================================
    //      THEME INITIALIZATION
    // ==================================
    function initTheme() {
        const themeToggle = document.getElementById('theme-toggle');
        const themeIcon = themeToggle.querySelector('i');

        // Apply saved theme on load
        document.documentElement.setAttribute('data-theme', currentTheme);
        themeIcon.className = `fas fa-${currentTheme === 'dark' ? 'sun' : 'moon'}`;

        // Theme toggle handler
        themeToggle.addEventListener('click', () => {
            currentTheme = currentTheme === 'dark' ? 'light' : 'dark';
            document.documentElement.setAttribute('data-theme', currentTheme);
            themeIcon.className = `fas fa-${currentTheme === 'dark' ? 'sun' : 'moon'}`;
            localStorage.setItem('theme', currentTheme);
        });
    }

    // ==================================
    //     LANGUAGE INITIALIZATION
    // ==================================
    function initLanguage() {
        const langToggle = document.getElementById('lang-toggle');
        
        // Apply saved language on load
        applyLanguage(currentLang);

        // Language toggle handler
        langToggle.addEventListener('click', () => {
            currentLang = currentLang === 'en' ? 'ar' : 'en';
            applyLanguage(currentLang);
            localStorage.setItem('language', currentLang);
        });
    }

    // ==================================
    //      APPLY LANGUAGE & RENDER
    // ==================================
    function applyLanguage(lang) {
        document.documentElement.lang = lang;
        document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';

        document.querySelectorAll('[data-key]').forEach(element => {
            const key = element.getAttribute('data-key');
            const translation = translations[lang][key];
            if (translation) {
                if (element.tagName === 'INPUT' || element.tagName === 'TEXTAREA') {
                    element.placeholder = translation;
                } else {
                    element.innerHTML = translation; // Use innerHTML to render bold/italic etc. if needed
                }
            }
        });

        renderProjects(lang);
        renderSkills(lang);
    }
    
    // ==================================
    //        RENDER PROJECTS
    // ==================================
    function renderProjects(lang) {
        const projectsList = document.getElementById('projects-list');
        if (!projectsList) return;
        
        projectsList.innerHTML = projectsData.map(project => `
            <div class="project-card" data-project-id="${project.id}" tabindex="0" role="button">
                <img src="${project.img}" alt="${project[lang].title}">
                <h3>${project[lang].title}</h3>
                <p>${project[lang].description}</p>
            </div>
        `).join('');
    }

    // ==================================
    //         RENDER SKILLS
    // ==================================
    function renderSkills(lang) {
        const skillsList = document.getElementById('skills-list');
        if (!skillsList) return;

        skillsList.innerHTML = skillsData[lang].map(skill => `
            <div class="skill-item">
                <span class="skill-title">${skill.icon} ${skill.title}</span>
                <span class="skill-level">${skill.level}</span>
                <span class="skill-apps">${skill.apps}</span>
            </div>
        `).join('');
    }

    // ==================================
    //         MODAL LOGIC
    // ==================================
    function initModal() {
        const modal = document.getElementById('project-modal');
        const projectsList = document.getElementById('projects-list');
        if (!modal || !projectsList) return;

        const closeButton = modal.querySelector('.close-button');

        // --- Open Modal (Event Delegation) ---
        projectsList.addEventListener('click', (e) => {
            const card = e.target.closest('.project-card');
            if (card) {
                const projectId = card.dataset.projectId;
                const project = projectsData.find(p => p.id == projectId);
                if (project) {
                    openModal(project);
                }
            }
        });
        
        // --- Open Modal with Enter Key ---
        projectsList.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                const card = e.target.closest('.project-card');
                if (card) {
                    const projectId = card.dataset.projectId;
                    const project = projectsData.find(p => p.id == projectId);
                    if (project) {
                        openModal(project);
                    }
                }
            }
        });
        
        // --- Populate and Show Modal ---
        function openModal(project) {
            modal.querySelector('#modal-img').src = project.img;
            modal.querySelector('#modal-img').alt = project[currentLang].title;
            modal.querySelector('#modal-title').textContent = project[currentLang].title;
            modal.querySelector('#modal-description').innerHTML = project[currentLang].modal_description;
            modal.querySelector('#modal-link').href = project.link;
            modal.classList.add('is-visible');
            document.body.style.overflow = 'hidden'; // Prevent background scroll
        }

        // --- Close Modal ---
        function closeModal() {
            modal.classList.remove('is-visible');
            document.body.style.overflow = 'auto';
        }
        
        closeButton.addEventListener('click', closeModal);
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                closeModal();
            }
        });
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && modal.classList.contains('is-visible')) {
                closeModal();
            }
        });
    }

    // ==================================
    //      SCROLL ANIMATIONS
    // ==================================
    function initScrollAnimations() {
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('is-visible');
                        observer.unobserve(entry.target); // Optional: stop observing after animation
                    }
                });
            },
            { threshold: 0.1 }
        );
        document.querySelectorAll('.animate-on-scroll').forEach(el => observer.observe(el));
    }
    
    // ==================================
    //    PARTICLE BACKGROUND
    // ==================================
    function initParticles() {
        const canvas = document.getElementById('particle-canvas');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        let particlesArray;

        const resizeCanvas = () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
            createParticles();
        };

        const createParticles = () => {
            particlesArray = [];
            let numberOfParticles = (canvas.height * canvas.width) / 9000;
            for (let i = 0; i < numberOfParticles; i++) {
                let size = (Math.random() * 2) + 1;
                let x = Math.random() * canvas.width;
                let y = Math.random() * canvas.height;
                let directionX = (Math.random() * 0.4) - 0.2;
                let directionY = (Math.random() * 0.4) - 0.2;
                particlesArray.push({ x, y, directionX, directionY, size });
            }
        };

        const animateParticles = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            const lineColor = getComputedStyle(document.documentElement).getPropertyValue('--text-color').trim();

            for (let i = 0; i < particlesArray.length; i++) {
                let p = particlesArray[i];
                if (p.x < 0 || p.x > canvas.width) p.directionX *= -1;
                if (p.y < 0 || p.y > canvas.height) p.directionY *= -1;
                p.x += p.directionX;
                p.y += p.directionY;
            }
            connectParticles(lineColor);
            requestAnimationFrame(animateParticles);
        };

        const connectParticles = (lineColor) => {
            ctx.strokeStyle = lineColor;
            ctx.lineWidth = 0.5;
            for (let a = 0; a < particlesArray.length; a++) {
                for (let b = a + 1; b < particlesArray.length; b++) {
                    let dx = particlesArray[a].x - particlesArray[b].x;
                    let dy = particlesArray[a].y - particlesArray[b].y;
                    let distance = Math.sqrt(dx * dx + dy * dy);

                    if (distance < 120) {
                        ctx.globalAlpha = 1 - (distance / 120);
                        ctx.beginPath();
                        ctx.moveTo(particlesArray[a].x, particlesArray[a].y);
                        ctx.lineTo(particlesArray[b].x, particlesArray[b].y);
                        ctx.stroke();
                    }
                }
            }
            ctx.globalAlpha = 1.0;
        };

        window.addEventListener('resize', resizeCanvas);
        resizeCanvas();
        animateParticles();
    }

    // ==================================
    //      MOBILE MENU HANDLER
    // ==================================
    function initMobileMenu() {
        const hamburger = document.querySelector('.hamburger');
        const nav = document.querySelector('.nav-links');
        const navLinks = document.querySelectorAll('.nav-links a');
        
        // Toggle menu
        hamburger?.addEventListener('click', () => {
            nav.classList.toggle('active');
            hamburger.querySelector('i').classList.toggle('fa-bars');
            hamburger.querySelector('i').classList.toggle('fa-times');
        });

        // Close menu when clicking links
        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                nav.classList.remove('active');
                hamburger.querySelector('i').classList.replace('fa-times', 'fa-bars');
            });
        });

        // Close menu when clicking outside
        document.addEventListener('click', (e) => {
            if (!e.target.closest('.nav-links') && !e.target.closest('.hamburger')) {
                nav.classList.remove('active');
                hamburger.querySelector('i').classList.replace('fa-times', 'fa-bars');
            }
        });
    }
});