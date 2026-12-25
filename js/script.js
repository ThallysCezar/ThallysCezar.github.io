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

/* Pixel art scenes, drawn in low resolution and enlarged by CSS */
const sprites = new Image();
const HERO = { w: 16, h: 24 };
const LETTER = { x: 48, w: 11, h: 7 };
const FIRE = { x: 70, w: 16, h: 12 };
const SKY = ['#0b1030', '#101a42', '#172657', '#1f356b', '#2a4a7a', '#3a6488'];

/* Same "random" numbers on every visit, so the scenery never changes */
function randomizer(seed) {
    return () => {
        seed = (seed * 16807) % 2147483647;
        return seed / 2147483647;
    };
}

function paint(ctx, color, x, y, w = 1, h = 1) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), w, h);
}

function drawDisc(ctx, color, cx, cy, r) {
    for (let y = -r; y <= r; y++) {
        const half = Math.floor(Math.sqrt(r * r - y * y));
        paint(ctx, color, cx - half, cy + y, half * 2 + 1, 1);
    }
}

/* Color bands with a checkered transition between them */
function drawSky(ctx, w, horizon) {
    const band = Math.ceil(horizon / SKY.length);

    SKY.forEach((color, i) => {
        paint(ctx, color, 0, i * band, w, band + 1);

        for (let x = 0; i > 0 && x < w; x += 2) {
            paint(ctx, color, x, i * band - 1);
            paint(ctx, color, x + 1, i * band - 2);
            paint(ctx, color, x, i * band - 3);
        }
    });
}

function drawMoon(ctx, cx, cy, r) {
    drawDisc(ctx, '#d9cf9f', cx, cy, r);
    drawDisc(ctx, '#fff4cf', cx - 1, cy - 1, r - 1);
    [[-4, -3, 3], [2, 2, 2], [-3, 4, 2], [3, -5, 2]].forEach(([x, y, size]) => {
        paint(ctx, '#d9cf9f', cx + x, cy + y, size, size);
    });
}

function drawHills(ctx, w, bottom, color, base, size, step) {
    for (let x = 0; x < w; x++) {
        const hill = Math.sin(x / step) * size + Math.sin(x / (step * 0.43) + 2) * size * 0.4;
        const top = Math.round(base + hill);
        paint(ctx, color, x, top, 1, bottom - top);
    }
}

function drawCastle(ctx, x, y) {
    const wall = '#2b4270';
    const dark = '#1c2d52';
    const tower = (tx, ty, tw, th) => {
        paint(ctx, wall, tx, ty, tw, th);
        paint(ctx, dark, tx + tw - 3, ty, 3, th);

        for (let i = 0; i < tw; i += 4) {
            paint(ctx, wall, tx + i, ty - 3, 2, 3);
        }
    };

    tower(x, y + 14, 60, 40);
    tower(x - 6, y + 4, 14, 50);
    tower(x + 52, y + 4, 14, 50);
    tower(x + 20, y - 10, 20, 64);
    paint(ctx, dark, x + 29, y - 26, 1, 14);
    paint(ctx, '#e5555b', x + 30, y - 26, 9, 3);
    paint(ctx, '#e5555b', x + 30, y - 23, 6, 2);
    [[25, -2], [32, -2], [25, 10], [32, 10], [0, 12], [57, 12], [13, 22], [45, 22]].forEach(([wx, wy]) => {
        paint(ctx, '#f4c95d', x + wx, y + wy, 2, 4);
    });
}

function drawPine(ctx, x, ground, size, color) {
    for (let i = 0; i < size; i++) {
        const half = Math.floor((i % 7) * 0.8 + i * 0.22);
        paint(ctx, color, x - half, ground - size + i, half * 2 + 1, 1);
    }
}

function drawTree(ctx, x, ground) {
    paint(ctx, '#4a2e1c', x - 3, ground - 18, 7, 18);
    paint(ctx, '#6b4428', x - 3, ground - 18, 3, 18);
    paint(ctx, '#4a2e1c', x - 5, ground - 2, 11, 2);
    drawDisc(ctx, '#1b4a36', x - 9, ground - 24, 10);
    drawDisc(ctx, '#1b4a36', x + 9, ground - 24, 10);
    drawDisc(ctx, '#246045', x, ground - 32, 13);
    drawDisc(ctx, '#246045', x - 10, ground - 27, 7);
    drawDisc(ctx, '#338257', x - 3, ground - 36, 7);
    drawDisc(ctx, '#338257', x - 11, ground - 29, 4);
}

function drawBush(ctx, x, ground) {
    paint(ctx, '#1b4a36', x, ground - 6, 14, 6);
    paint(ctx, '#1b4a36', x + 2, ground - 8, 10, 2);
    paint(ctx, '#338257', x + 2, ground - 7, 5, 2);
    paint(ctx, '#338257', x + 8, ground - 5, 3, 1);
}

function drawGround(ctx, w, h, top, random) {
    paint(ctx, '#1f5a3c', 0, top, w, h - top);
    paint(ctx, '#49a05c', 0, top, w, 2);

    for (let x = 0; x < w; x += 2) {
        if (random() > 0.55) {
            paint(ctx, '#49a05c', x, top - 1 - Math.round(random()), 1, 2);
        }

        if (random() > 0.5) {
            paint(ctx, '#2f7a4a', x, top + 2, 2, 1 + Math.round(random() * 2));
        }
    }

    /* dirt path */
    paint(ctx, '#7a5636', 0, top + 9, w, 9);
    paint(ctx, '#94704a', 0, top + 9, w, 2);

    for (let i = 0; i < w / 5; i++) {
        paint(ctx, random() > 0.5 ? '#5f4128' : '#a98258', random() * w, top + 12 + random() * 5, 2, 1);
        paint(ctx, random() > 0.8 ? '#f4c95d' : '#2f7a4a', random() * w, top + 20 + random() * 5, 1, 1);
    }

    /* fade into the page background */
    for (let y = top + 22; y < h; y++) {
        const amount = (y - top - 22) / (h - top - 24);

        for (let x = 0; x < w; x++) {
            if (((x * 3 + y * 5) % 8) / 8 < amount) {
                paint(ctx, '#0f1c1a', x, y);
            }
        }
    }
}

function createScene(canvas) {
    const ctx = canvas.getContext('2d');
    const scenery = document.createElement('canvas');
    const camp = canvas.dataset.scene === 'camp';
    let w, h, ground, narrow, stars, flies, letters, cssWidth, cssHeight;
    let timer = 0;
    let jumpStart = -1000;

    function setup() {
        cssWidth = canvas.clientWidth;
        cssHeight = canvas.clientHeight;

        const pixel = cssWidth < 700 ? 3 : 4;
        const random = randomizer(camp ? 77 : 2026);
        w = canvas.width = scenery.width = Math.ceil(cssWidth / pixel);
        h = canvas.height = scenery.height = Math.ceil(cssHeight / pixel);
        ground = h - 36;
        narrow = w < 200;

        const art = scenery.getContext('2d');
        drawSky(art, w, ground);
        drawMoon(art, Math.round(w * 0.88), narrow ? 14 : 26, narrow ? 8 : 12);
        drawHills(art, w, h, '#22406a', ground - 44, 7, 38);

        if (!camp) {
            drawCastle(art, Math.round(w * (narrow ? 0.42 : 0.68)), ground - (narrow ? 40 : 76));
        }

        drawHills(art, w, h, '#1b3a4e', ground - 24, 5, 27);

        for (let x = 4; x < w; x += 9 + random() * 9) {
            drawPine(art, Math.round(x), ground, Math.round(16 + random() * 14), '#14323a');
        }

        drawGround(art, w, h, ground, random);
        drawTree(art, Math.round(w * 0.94), ground);
        drawBush(art, Math.round(w * (camp ? 0.05 : 0.36)), ground);

        if (!camp) {
            drawBush(art, Math.round(w * 0.82), ground);
        }

        /* no stars behind the text or in front of the castle */
        const origin = canvas.getBoundingClientRect();
        const texts = [...canvas.parentElement.querySelectorAll('h1, h2, p')].map((element) => {
            const box = element.getBoundingClientRect();
            return {
                left: (box.left - origin.left) / pixel,
                right: (box.right - origin.left) / pixel,
                top: (box.top - origin.top) / pixel,
                bottom: (box.bottom - origin.top) / pixel
            };
        });

        if (!camp) {
            const left = Math.round(w * (narrow ? 0.42 : 0.68));
            texts.push({ left: left - 6, right: left + 66, top: ground - (narrow ? 66 : 102), bottom: ground });
        }

        stars = Array.from({ length: Math.round((w * h) / 420) }, () => ({
            x: Math.floor(random() * w * 0.8),
            y: Math.floor(random() * (ground - 80)),
            phase: random() * 6
        })).filter((star) => !texts.some((box) => (
            star.x > box.left - 2 && star.x < box.right + 2 && star.y > box.top - 2 && star.y < box.bottom + 2
        )));
        flies = Array.from({ length: Math.round(w / 22) }, () => ({
            x: random() * w,
            y: ground - 4 - random() * 34,
            phase: random() * 6
        }));
        letters = camp ? [] : Array.from({ length: Math.ceil((w + 20) / 17) }, (_, i) => ({
            slot: i * 17,
            y: ground - 8 - random() * 18,
            drift: (random() - 0.5) * 16,
            gold: i % 3 === 0 ? 1 : 0
        }));
    }

    function drawHero(x, step) {
        const jump = Math.min((performance.now() - jumpStart) / 500, 1);
        const height = Math.round(Math.sin(jump * Math.PI) * 14);

        ctx.drawImage(sprites, step * HERO.w, 0, HERO.w, HERO.h, Math.round(x), ground + 15 - HERO.h - height, HERO.w, HERO.h);
    }

    function draw(time) {
        const t = time / 1000;
        ctx.drawImage(scenery, 0, 0);

        stars.forEach((star) => {
            paint(ctx, Math.sin(t * 1.3 + star.phase) > 0.4 ? '#dfe8f2' : '#5c719c', star.x, star.y);
        });

        /* loose letters on the left line up on the right */
        letters.forEach((letter) => {
            const x = ((letter.slot + t * 5) % (letters.length * 17)) - 14;
            const progress = Math.min(Math.max((x / w - 0.25) / 0.3, 0), 1);
            const order = progress * progress * (3 - 2 * progress);
            const chaos = 1 - order;
            const y = (letter.y + Math.sin(t * 1.6 + letter.slot) * 4) * chaos + (ground - 5) * order;

            ctx.drawImage(
                sprites, LETTER.x + letter.gold * LETTER.w, 0, LETTER.w, LETTER.h,
                Math.round(x + letter.drift * chaos), Math.round(y), LETTER.w, LETTER.h
            );
        });

        if (camp) {
            const x = Math.round(w * (narrow ? 0.4 : 0.6));
            const flame = Math.floor(t * 5) % 2;

            ctx.drawImage(sprites, FIRE.x + flame * FIRE.w, 0, FIRE.w, FIRE.h, x, ground + 3, FIRE.w, FIRE.h);
            paint(ctx, '#ff9d3d', x + 5 + Math.sin(t * 3) * 3, ground - ((t * 9) % 16));
            paint(ctx, '#f4c95d', x + 9 + Math.sin(t * 2 + 2) * 3, ground - ((t * 7 + 8) % 18));
            drawHero(x + 22, 0);
        } else {
            /* walks, stops for a while and comes back */
            const from = w * (narrow ? 0.2 : 0.56);
            const range = w * (narrow ? 0.5 : 0.24);
            const cycle = (t / 9) % 2;
            const walk = Math.min((cycle % 1) / 0.7, 1);
            const x = from + range * (cycle < 1 ? walk : 1 - walk);

            drawHero(x, walk < 1 && time ? 1 + (Math.floor(t * 5) % 2) : 0);
        }

        flies.forEach((fly) => {
            if (Math.sin(t * 1.7 + fly.phase) > -0.2) {
                paint(ctx, '#e6f58a', fly.x + Math.sin(t * 0.6 + fly.phase) * 7, fly.y + Math.cos(t * 0.8 + fly.phase) * 4);
            }
        });
    }

    setup();
    draw(0);

    /* the character jumps when the scene is clicked */
    canvas.addEventListener('click', (event) => {
        jumpStart = performance.now();
        burst(event.clientX, event.clientY);
    });

    /* 15 frames per second is enough for pixel art, and only while visible */
    new IntersectionObserver(([entry]) => {
        clearInterval(timer);

        if (entry.isIntersecting && !reduceMotion.matches) {
            timer = setInterval(() => document.hidden || draw(performance.now()), 66);
        }
    }).observe(canvas);

    new ResizeObserver(() => {
        if (canvas.clientWidth !== cssWidth || canvas.clientHeight !== cssHeight) {
            setup();
            draw(reduceMotion.matches ? 0 : performance.now());
        }
    }).observe(canvas);
}

sprites.addEventListener('load', async () => {
    await document.fonts.ready;
    document.querySelectorAll('.scene').forEach(createScene);
});
sprites.src = document.querySelector('link[rel="icon"]').href.replace('icone.png', 'sprites.png');
