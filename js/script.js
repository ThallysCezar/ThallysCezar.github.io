const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Mobile menu */
const menuIcon = document.querySelector('#menu-icon');
const navbar = document.querySelector('.navbar');

function toggleMenu(open) {
    menuIcon.setAttribute('aria-expanded', open);
    navbar.classList.toggle('active', open);
}

menuIcon.addEventListener('click', () => {
    toggleMenu(menuIcon.getAttribute('aria-expanded') !== 'true');
});

document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menuIcon.getAttribute('aria-expanded') === 'true') {
        toggleMenu(false);
        menuIcon.focus();
    }
});

/* Highlight the current section and close the menu on scroll */
const header = document.querySelector('.header');
const sections = document.querySelectorAll('section');
const navLinks = document.querySelectorAll('.navbar a');

window.addEventListener('scroll', () => {
    const top = window.scrollY;

    sections.forEach((section) => {
        const offset = section.offsetTop - 150;

        if (top >= offset && top < offset + section.offsetHeight) {
            navLinks.forEach((link) => {
                link.classList.toggle('active', link.hash === '#' + section.id);
            });
        }
    });

    header.classList.toggle('sticky', top > 100);
    toggleMenu(false);
}, { passive: true });

/* Keep the current section when switching language */
document.querySelectorAll('.language a').forEach((link) => {
    link.addEventListener('click', () => {
        const current = document.querySelector('.navbar a.active');
        link.hash = current && current.hash !== '#home' ? current.hash : '';
    });
});

/* Reveal elements on scroll */
if (!reduceMotion && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    });

    document
        .querySelectorAll('.heading, .about-img, .education-column, .skills-column, .services-container, .portfolio-box, .contact-content')
        .forEach((element) => {
            element.classList.add('reveal');
            observer.observe(element);
        });
}

/* Typing effect: without it, the text already in the HTML stays */
if (!reduceMotion && window.Typed) {
    const typedText = document.querySelector('.multiple-text');
    const strings = JSON.parse(typedText.dataset.strings);
    typedText.textContent = '';

    new Typed(typedText, {
        strings,
        typeSpeed: 100,
        backSpeed: 100,
        backDelay: 1000,
        loop: true
    });
}

/* Copy email address */
const copyButton = document.querySelector('#copy-email');
const copyStatus = document.querySelector('#copy-status');

if (navigator.clipboard) {
    copyButton.hidden = false;
    copyButton.addEventListener('click', async () => {
        try {
            await navigator.clipboard.writeText(document.querySelector('#contact-email').textContent);
            copyStatus.textContent = copyStatus.dataset.success;
        } catch {
            copyStatus.textContent = copyStatus.dataset.error;
        }
    });
}
