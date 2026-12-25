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

navbar.addEventListener('click', () => toggleMenu(false));

document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menuIcon.getAttribute('aria-expanded') === 'true') {
        toggleMenu(false);
        menuIcon.focus();
    }
});

/* Highlight the current section */
const sections = document.querySelectorAll('main section');
const navLinks = document.querySelectorAll('.navbar a');
let currentSection = 'home';

function updateSection() {
    const line = window.innerHeight * 0.4;

    sections.forEach((section) => {
        if (section.getBoundingClientRect().top <= line) {
            currentSection = section.id;
        }
    });

    navLinks.forEach((link) => {
        link.classList.toggle('active', link.hash === '#' + currentSection);
    });
}

window.addEventListener('scroll', updateSection, { passive: true });
updateSection();

/* Keep the current section when switching language */
document.querySelectorAll('.language a').forEach((link) => {
    link.addEventListener('click', () => {
        link.hash = currentSection === 'home' ? '' : currentSection;
    });
});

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

/* Home drawing: loose messages on the left line up in queues on the right */
const canvas = document.querySelector('#flow');
const context = canvas.getContext('2d');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const LANES = 4;
const COLORS = ['#ffffff', '#ffb0bd', '#8fa0ff'];
let width, height, messages;
let frame = 0;

function setup() {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);

    const perLane = Math.ceil(width / 46) + 1;
    messages = [];

    for (let lane = 0; lane < LANES; lane++) {
        for (let i = 0; i < perLane; i++) {
            messages.push({
                slot: i * 46,
                lane,
                y: Math.random() * height,
                angle: (Math.random() - 0.5) * 5,
                drift: (Math.random() - 0.5) * 70,
                color: COLORS[(i * 2 + lane) % COLORS.length]
            });
        }
    }
}

function draw(time) {
    const lanesTop = height - LANES * 24 - 8;
    const loop = (Math.ceil(width / 46) + 1) * 46;

    context.clearRect(0, 0, width, height);

    messages.forEach((message) => {
        const base = ((message.slot + time * 0.022) % loop) - 46;
        const t = Math.min(Math.max((base / width - 0.22) / 0.36, 0), 1);
        const order = t * t * (3 - 2 * t);
        const chaos = 1 - order;
        const y = message.y + Math.sin(time * 0.0008 + message.slot) * 10;

        context.save();
        context.translate(
            base + message.drift * chaos + 17,
            y * chaos + (lanesTop + message.lane * 24 + 8) * order
        );
        context.rotate((message.angle + time * 0.0002) * chaos);
        context.fillStyle = message.color;
        context.fillRect(-17, -7, 34, 14);
        context.restore();
    });
}

function animate(time) {
    draw(time);
    frame = requestAnimationFrame(animate);
}

function play(visible) {
    cancelAnimationFrame(frame);

    if (visible && !reduceMotion.matches) {
        frame = requestAnimationFrame(animate);
    }
}

setup();
draw(0);
new IntersectionObserver(([entry]) => play(entry.isIntersecting)).observe(canvas);
window.addEventListener('resize', () => {
    if (canvas.clientWidth !== width) {
        setup();
        draw(0);
    }
});
