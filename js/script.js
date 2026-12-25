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
const navLinks = document.querySelectorAll('.navbar a');
let currentSection = 'home';

/* the current section is the one crossing a line at 40% of the screen */
const sectionObserver = new IntersectionObserver((entries) => {
    entries.filter((entry) => entry.isIntersecting).forEach(({ target }) => {
        currentSection = target.id;
        navLinks.forEach((link) => {
            link.classList.toggle('active', link.hash === '#' + currentSection);
        });
    });
}, { rootMargin: '-40% 0px -60% 0px' });

document.querySelectorAll('main section').forEach((section) => sectionObserver.observe(section));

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

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const wait = (time) => new Promise((resolve) => setTimeout(resolve, reduceMotion.matches ? 0 : time));

/* Sparks on every button click */
function burst(x, y) {
    if (reduceMotion.matches) {
        return;
    }

    for (let i = 0; i < 12; i++) {
        const spark = document.createElement('i');
        const angle = (i / 12) * Math.PI * 2;
        const distance = 36 + (i % 3) * 18;

        spark.className = 'spark';
        spark.style.left = x - 4 + 'px';
        spark.style.top = y - 4 + 'px';
        spark.style.background = ['#f4c95d', '#7bd389', '#eef3e4'][i % 3];
        document.body.append(spark);
        spark.animate([
            { transform: 'none', opacity: 1 },
            { transform: `translate(${Math.cos(angle) * distance}px, ${Math.sin(angle) * distance}px)`, opacity: 1, offset: 0.7 },
            { transform: `translate(${Math.cos(angle) * distance}px, ${Math.sin(angle) * distance + 24}px)`, opacity: 0 }
        ], { duration: 550, easing: 'steps(9)' }).onfinish = () => spark.remove();
    }
}

document.addEventListener('click', (event) => {
    const button = event.target.closest('.btn, .zoom, .social a');

    if (button) {
        /* clicks made with the keyboard have no position */
        const box = button.getBoundingClientRect();
        burst(event.clientX || box.left + box.width / 2, event.clientY || box.top + box.height / 2);
    }
});

/* Project simulations */
async function simulateUpload(visual) {
    const [file, storage] = [...visual.querySelectorAll('.scale:not(.ram) .chunks')].map((row) => [...row.children]);
    const memory = visual.querySelector('.ram i');

    storage.forEach((chunk) => { chunk.className = 'todo'; });
    file.forEach((chunk) => { chunk.className = ''; });

    for (let i = 0; i < file.length; i++) {
        file[i].className = 'now';
        memory.className = 'now empty';
        await wait(40);
        memory.className = 'now';
        await wait(110);
        file[i].className = 'todo';
        storage[i].className = 'done';
    }

    memory.className = 'now empty';
}

async function simulatePurchase(visual) {
    const packet = visual.querySelector('.packet');
    const nodes = {};

    visual.querySelectorAll('[data-node]').forEach((node) => { nodes[node.dataset.node] = node; });

    /* each request goes through the gateway, its service, the queue and the database */
    for (const [service, x] of [['orders', 347], ['payments', 482]]) {
        const route = [['gateway', 280, 50], ['', 280, 101], ['', x, 101], [service, x, 152], ['queue', x, 234], ['', 280, 234], ['database', 280, 300]];
        let from = route[0];

        for (const stop of route) {
            const steps = Math.max(Math.round(Math.hypot(stop[1] - from[1], stop[2] - from[2]) / 14), 1);

            for (let i = 1; i <= steps; i++) {
                packet.setAttribute('x', from[1] + ((stop[1] - from[1]) * i) / steps - 20);
                packet.setAttribute('y', from[2] + ((stop[2] - from[2]) * i) / steps - 20);
                packet.classList.add('sent');
                await wait(35);
            }

            if (stop[0]) {
                nodes[stop[0]].classList.add('lit');
                await wait(260);
                nodes[stop[0]].classList.remove('lit');
            }

            from = stop;
        }
    }

    packet.classList.remove('sent');
}

const simulations = { upload: simulateUpload, shop: simulatePurchase };

document.querySelectorAll('[data-play]').forEach((button) => {
    const visual = button.closest('.visual');
    const status = visual.querySelector('[role="status"]');
    let running = false;

    async function play() {
        if (running) {
            return;
        }

        running = true;
        status.textContent = '';
        await simulations[button.dataset.play](visual);
        status.textContent = status.dataset.done;
        running = false;
    }

    button.hidden = false;
    visual.style.cursor = 'pointer';
    visual.addEventListener('click', play);
});

/* One round of the Game Quiz project */
function createQuiz(panel) {
    const { q: questions, right, wrong, end, again } = JSON.parse(panel.dataset.quiz);
    const score = panel.querySelector('.score b');
    const ask = panel.querySelector('.ask');
    const buttons = [...panel.querySelectorAll('.options .btn')];
    const result = panel.querySelector('.result');
    let current = 0;
    let points = 0;
    let state = 'asking';

    function show(index) {
        current = index;
        state = 'asking';
        panel.classList.remove('answered');
        ask.textContent = questions[index].ask;
        result.textContent = '';
        buttons.forEach((button, i) => {
            button.className = 'btn btn-line';
            button.textContent = questions[index].options[i];
        });
    }

    async function answer(choice) {
        const { correct, options } = questions[current];
        const isRight = choice === correct;

        state = 'waiting';
        panel.classList.add('answered');
        points += isRight ? 100 : 0;
        score.textContent = points;
        buttons[choice].classList.add('wrong');
        buttons[correct].classList.remove('wrong');
        buttons[correct].classList.add('right');
        result.textContent = isRight ? right : wrong + options[correct] + '.';

        /* time to read the answer, also with reduced motion */
        await new Promise((resolve) => setTimeout(resolve, isRight ? 1500 : 2600));

        if (current + 1 < questions.length) {
            show(current + 1);
            return;
        }

        state = 'over';
        panel.classList.remove('answered');
        ask.textContent = end;
        result.textContent = `${points} / ${questions.length * 100} ${panel.querySelector('.score i').textContent}`;
        buttons.forEach((button, i) => { button.className = i > 0 ? 'btn gone' : 'btn'; });
        buttons[0].textContent = again;

        if (buttons.includes(document.activeElement) || document.activeElement === document.body) {
            buttons[0].focus({ preventScroll: true });
        }
    }

    buttons.forEach((button, i) => {
        button.addEventListener('click', () => {
            if (state === 'asking') {
                answer(i);
            } else if (state === 'over') {
                points = 0;
                score.textContent = 0;
                show(0);
            }
        });
    });
}

document.querySelectorAll('[data-quiz]').forEach(createQuiz);

/* Enlarged project screen */
const viewer = document.querySelector('.viewer');

document.querySelector('[data-zoom]').addEventListener('click', () => viewer.showModal());
viewer.addEventListener('click', (event) => {
    if (event.target === viewer) {
        viewer.close();
    }
});

/* Blocks appear when they enter the screen */
if (!reduceMotion.matches) {
    const arrival = new IntersectionObserver((entries) => {
        entries.filter((entry) => entry.isIntersecting).forEach(({ target }, i) => {
            arrival.unobserve(target);
            target.style.animationDelay = i * 50 + 'ms';
            target.classList.replace('waiting', 'arrived');
        });
    }, { rootMargin: '0px 0px 120px' });

    document.querySelectorAll('.project, .all, .job, .stack dl > div, .about > *, main h2').forEach((block) => {
        if (block.getBoundingClientRect().top > window.innerHeight) {
            block.classList.add('waiting');
            arrival.observe(block);
        }
    });
}

/* After the page loads, prepare the images below so that scrolling never waits for them */
window.addEventListener('load', () => {
    const idle = window.requestIdleCallback || setTimeout;

    idle(() => document.querySelectorAll('img[loading="lazy"]').forEach((image) => {
        image.loading = 'eager';
        image.decode().catch(() => {});
    }));
});
