/* The story of the page: he plays at home, walks along while the visitor scrolls
   and fights the giant bug at the end. Everything is drawn in low resolution. */
const CAST = { w: 56, h: 46, play: 0, windUp: 2, slash: 3, cheer: 4, bug: 5, bugHurt: 7 };
const SKY = ['#0b1030', '#101a42', '#172657', '#1f356b', '#2a4a7a', '#3a6488'];

function loadImage(name) {
    const image = new Image();
    image.src = document.querySelector('link[rel="icon"]').href.replace('icone.png', name);
    return image;
}

const cast = loadImage('pixel-cast.png');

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

function drawCast(ctx, frame, x, y) {
    ctx.drawImage(cast, frame * CAST.w, 0, CAST.w, CAST.h, Math.round(x), Math.round(y), CAST.w, CAST.h);
}

/* Home: his room, with the castle outside the window */
function createRoom(w, h, narrow) {
    const floor = h - (narrow ? 38 : 44);
    const small = w < 270;

    /* Everything is measured against him: standing, he is 36 cells tall, so 20 cells are about a metre */
    const seat = { x: Math.min(Math.round(w * (narrow ? 0.54 : 0.74)), w - CAST.w - 2), y: floor - 24 };
    const tv = { x: seat.x - (narrow ? 60 : 70), y: floor - 20, w: 38, h: 26 };
    const view = narrow || small ? { w: 40, h: 32 } : { w: 62, h: 46 };
    view.x = narrow ? w - view.w - 14 : seat.x + (small ? 0 : 10) - Math.round(view.w / 2);
    view.y = floor - (narrow ? 30 : 44) - view.h;
    /* the desk stands under the text, lined up with it */
    const desk = narrow ? null : { x: Math.round(Math.max(w * 0.07, 6)), y: floor + 3, w: 46 };

    /* The castle far away, seen through the window */
    function drawFarCastle(ctx, x, base) {
        const wall = '#2b4a7a';
        const shade = '#223c66';

        [[0, 6, 14], [6, 12, 10], [8, 8, 21], [18, 6, 15]].forEach(([left, width, tall]) => {
            paint(ctx, wall, x + left, base - tall, width, tall);
            paint(ctx, shade, x + left + width - 2, base - tall, 2, tall);

            for (let i = 0; i < width; i += 2) {
                paint(ctx, wall, x + left + i, base - tall - 1, 1, 1);
            }
        });
        [[2, 10], [11, 16], [13, 16], [11, 11], [20, 11]].forEach(([left, up]) => paint(ctx, '#f4c95d', x + left, base - up, 1, 2));
        paint(ctx, shade, x + 12, base - 28, 1, 7);
        paint(ctx, '#e5555b', x + 13, base - 28, 4, 2);
    }

    function drawView(ctx) {
        const outside = document.createElement('canvas');
        const art = outside.getContext('2d');

        outside.width = view.w;
        outside.height = view.h;
        drawSky(art, view.w, view.h);

        const random = randomizer(12);

        for (let i = 0; i < view.w / 3; i++) {
            paint(art, '#dfe8f2', random() * view.w, random() * view.h * 0.6);
        }

        [[-2, 5], [-4, 9], [-5, 11], [-5, 11], [-5, 11], [-5, 11], [-5, 11], [-4, 9], [-2, 5]].forEach(([left, size], row) => {
            paint(art, '#fff1c9', Math.round(view.w * 0.24) + left, 5 + row, size, 1);
        });
        paint(art, '#e2cf98', Math.round(view.w * 0.24) - 2, 7, 2, 2);
        paint(art, '#e2cf98', Math.round(view.w * 0.24) + 2, 10, 2, 1);
        drawHills(art, view.w, view.h, '#22406a', view.h - 15, 3, 21);
        drawFarCastle(art, Math.round(view.w * 0.68) - 12, view.h - 6);
        drawHills(art, view.w, view.h, '#1b3a4e', view.h - 6, 2, 13);

        for (let x = 2; x < view.w; x += 6) {
            drawPine(art, x, view.h + 3, 7 + Math.round(random() * 5), '#14323a');
        }

        paint(ctx, '#0b0f14', view.x - 5, view.y - 5, view.w + 10, view.h + 10);
        paint(ctx, '#8a5a35', view.x - 4, view.y - 4, view.w + 8, view.h + 8);
        ctx.drawImage(outside, view.x, view.y);
        paint(ctx, '#8a5a35', view.x + Math.round(view.w / 2) - 1, view.y, 3, view.h);
        paint(ctx, '#8a5a35', view.x, view.y + Math.round(view.h * 0.42), view.w, 3);
        paint(ctx, '#a8713f', view.x - 8, view.y + view.h + 3, view.w + 16, 4);
        paint(ctx, '#0b0f14', view.x - 8, view.y + view.h + 7, view.w + 16, 1);

        /* curtains */
        const cloth = narrow || small ? 6 : 8;

        [[view.x - 7, 1], [view.x + view.w + 7 - cloth, -1]].forEach(([x]) => {
            paint(ctx, '#7a2230', x, view.y - 6, cloth, view.h + 4);

            for (let i = 1; i < cloth; i += 4) {
                paint(ctx, '#a8323f', x + i, view.y - 6, 2, view.h + 4);
            }
        });
        paint(ctx, '#f4c95d', view.x - 11, view.y - 9, view.w + 22, 3);
    }

    /* A shield with a winged bird, a tribute to the adventure games he likes */
    function drawShield(ctx, x, y) {
        [[0, 17], [1, 17], [2, 17], [3, 17], [4, 17], [5, 17], [6, 17], [7, 17], [8, 17], [9, 17], [10, 17], [11, 17],
            [12, 15], [13, 15], [14, 13], [15, 13], [16, 11], [17, 9], [18, 7], [19, 5], [20, 3]].forEach(([row, size]) => {
            const left = x + (17 - size) / 2;
            paint(ctx, '#0b0f14', left - 1, y + row, size + 2, 1);
            paint(ctx, '#dfe8f2', left, y + row, size, 1);

            if (row > 1 && size > 5) {
                paint(ctx, '#2f6fae', left + 2, y + row, size - 4, 1);
            }
        });
        paint(ctx, '#0b0f14', x, y - 1, 17, 1);
        paint(ctx, '#f4c95d', x + 8, y + 3, 1, 1);
        paint(ctx, '#f4c95d', x + 7, y + 4, 3, 1);
        paint(ctx, '#f4c95d', x + 6, y + 5, 5, 1);
        paint(ctx, '#e5555b', x + 3, y + 7, 2, 2);
        paint(ctx, '#e5555b', x + 12, y + 7, 2, 2);
        paint(ctx, '#e5555b', x + 4, y + 9, 9, 2);
        paint(ctx, '#e5555b', x + 7, y + 8, 3, 7);
        paint(ctx, '#e5555b', x + 6, y + 14, 5, 1);
    }

    function drawSword(ctx, x, y) {
        paint(ctx, '#0b0f14', x - 2, y - 1, 5, 19);
        paint(ctx, '#dfe8f2', x - 1, y, 2, 17);
        paint(ctx, '#93a9c4', x + 1, y + 1, 1, 16);
        paint(ctx, '#6b4a9e', x - 4, y + 17, 9, 2);
        paint(ctx, '#f4c95d', x - 1, y + 17, 3, 2);
        paint(ctx, '#4a3276', x - 1, y + 19, 3, 5);
        paint(ctx, '#f4c95d', x - 1, y + 24, 3, 1);
    }

    /* Magic cube, still unsolved */
    function drawCube(ctx, x, y) {
        const colors = ['#e5555b', '#f4c95d', '#3a86c8', '#fff8e7', '#3f9a5b', '#ff9d3d'];
        paint(ctx, '#0b0f14', x, y, 9, 9);

        for (let row = 0; row < 3; row++) {
            for (let column = 0; column < 3; column++) {
                paint(ctx, colors[(row * 5 + column * 2 + 1) % 6], x + 1 + column * 2, y + 3 + row * 2);
            }

            paint(ctx, colors[(row * 4 + 3) % 6], x + 2 + row * 2, y + 1);
            paint(ctx, colors[(row * 5 + 2) % 6], x + 7, y + 2 + row * 2);
        }
    }

    function drawShelf(ctx, x, y, length) {
        paint(ctx, '#0b0f14', x - 1, y - 1, length + 2, 4);
        paint(ctx, '#8a5a35', x, y, length, 2);

        const colors = ['#a8323f', '#2f6fae', '#3f9a5b', '#f4c95d', '#6b4a9e', '#ee9fac'];
        const random = randomizer(5);

        for (let i = 2, n = 0; i < length * 0.45; n++) {
            const width = 2 + Math.round(random());
            const tall = 6 + Math.round(random() * 3);
            paint(ctx, colors[n % colors.length], x + i, y - tall, width, tall);
            paint(ctx, '#fff8e7', x + i, y - tall + 2, width, 1);
            i += width + 1;
        }

        /* red potion and plant */
        const potion = x + Math.round(length * 0.65);
        paint(ctx, '#a8713f', potion + 1, y - 7, 2, 1);
        paint(ctx, '#dfe8f2', potion + 1, y - 6, 2, 1);
        paint(ctx, '#dfe8f2', potion, y - 5, 4, 5);
        paint(ctx, '#e5555b', potion, y - 3, 4, 3);
        paint(ctx, '#a8713f', x + length - 6, y - 3, 4, 3);
        paint(ctx, '#3f9a5b', x + length - 6, y - 6, 4, 3);
        paint(ctx, '#7bd389', x + length - 8, y - 7, 3, 2);
        paint(ctx, '#7bd389', x + length - 3, y - 8, 2, 3);
    }

    /* Map of an imaginary world */
    function drawMap(ctx, x, y) {
        paint(ctx, '#0b0f14', x - 1, y - 1, 32, 24);
        paint(ctx, '#5d3a22', x, y, 30, 22);
        paint(ctx, '#d8c08a', x + 1, y + 1, 28, 20);
        paint(ctx, '#3a86c8', x + 1, y + 15, 10, 6);
        paint(ctx, '#3a86c8', x + 1, y + 12, 5, 3);
        paint(ctx, '#5aa05a', x + 3, y + 3, 8, 4);
        paint(ctx, '#5aa05a', x + 6, y + 7, 4, 2);
        paint(ctx, '#8a7355', x + 20, y + 3, 2, 2);
        paint(ctx, '#8a7355', x + 18, y + 5, 6, 2);
        paint(ctx, '#fff8e7', x + 20, y + 3, 2, 1);
        [[9, 11], [12, 12], [15, 12], [18, 14]].forEach(([a, b]) => paint(ctx, '#8a5a35', x + a, y + b, 2, 1));
        [[22, 14], [24, 14], [23, 15], [22, 16], [24, 16]].forEach(([a, b]) => paint(ctx, '#a8323f', x + a, y + b));
    }

    function drawChest(ctx, x, y) {
        paint(ctx, '#0b0f14', x, y, 22, 15);
        paint(ctx, '#8a5a35', x + 1, y + 1, 20, 4);
        paint(ctx, '#a8713f', x + 1, y + 1, 20, 1);
        paint(ctx, '#f4c95d', x + 1, y + 5, 20, 1);
        paint(ctx, '#6b4428', x + 1, y + 6, 20, 8);
        [3, 17].forEach((i) => paint(ctx, '#c98f2b', x + i, y + 1, 2, 13));
        paint(ctx, '#f4c95d', x + 9, y + 4, 4, 4);
        paint(ctx, '#0b0f14', x + 10, y + 6, 2, 1);
    }

    function drawPot(ctx, x, y) {
        paint(ctx, '#0b0f14', x, y + 2, 11, 8);
        paint(ctx, '#0b0f14', x + 2, y, 7, 11);
        paint(ctx, '#b0673f', x + 1, y + 3, 9, 6);
        paint(ctx, '#d08a5c', x + 3, y + 1, 5, 1);
        paint(ctx, '#7c4327', x + 3, y + 2, 5, 1);
        paint(ctx, '#d08a5c', x + 2, y + 4, 2, 3);
        paint(ctx, '#f4c95d', x + 4, y + 6, 3, 1);
    }

    /* Small lights hanging across the wall */
    function drawLights(ctx, from, to, y) {
        const span = (to - from) / 3;

        for (let x = from; x < to; x++) {
            const drop = Math.round(Math.sin((((x - from) % span) / span) * Math.PI) * 9);
            paint(ctx, '#0b0f14', x, y + drop);

            if ((x - from) % 12 === 6) {
                paint(ctx, '#3a3550', x - 1, y + drop, 4, 5);
                paint(ctx, ['#f4c95d', '#ff9d3d', '#fff8e7'][Math.floor((x - from) / 12) % 3], x, y + drop + 1, 2, 3);
            }
        }
    }

    /* Work desk: computer, keyboard and a cup of coffee */
    function drawDesk(ctx) {
        const { x, y } = desk;
        paint(ctx, '#0b0f14', x - 1, y - 1, desk.w + 2, 5);
        paint(ctx, '#a8713f', x, y, desk.w, 2);
        paint(ctx, '#6b4428', x, y + 2, desk.w, 1);
        [x + 1, x + desk.w - 4].forEach((leg) => {
            paint(ctx, '#0b0f14', leg - 1, y + 4, 5, 14);
            paint(ctx, '#6b4428', leg, y + 4, 3, 13);
        });

        /* tower */
        paint(ctx, '#0b0f14', x + 7, y + 6, 9, 12);
        paint(ctx, '#2b2f3a', x + 8, y + 7, 7, 10);
        paint(ctx, '#3f4554', x + 9, y + 8, 5, 1);
        paint(ctx, '#3f4554', x + 9, y + 10, 5, 1);

        /* monitor */
        paint(ctx, '#0b0f14', x + 7, y - 22, 28, 19);
        paint(ctx, '#3f4554', x + 8, y - 21, 26, 17);
        paint(ctx, '#0b0f14', x + 19, y - 3, 4, 2);
        paint(ctx, '#3f4554', x + 16, y - 1, 10, 1);

        /* keyboard and cup */
        paint(ctx, '#93a9c4', x + 14, y, 14, 1);
        paint(ctx, '#dfe8f2', x + 30, y, 2, 1);
        paint(ctx, '#0b0f14', x + 38, y - 5, 6, 5);
        paint(ctx, '#e5555b', x + 39, y - 4, 3, 4);
        paint(ctx, '#e5555b', x + 43, y - 3, 1, 2);

        /* chair, turned to the desk */
        const chair = x + desk.w - 1;
        paint(ctx, '#0b0f14', chair + 11, y - 11, 5, 21);
        paint(ctx, '#6b4a9e', chair + 12, y - 10, 3, 18);
        paint(ctx, '#8f6cc4', chair + 12, y - 10, 1, 18);
        paint(ctx, '#0b0f14', chair, y + 6, 16, 5);
        paint(ctx, '#6b4a9e', chair + 1, y + 7, 13, 3);
        paint(ctx, '#8f6cc4', chair + 1, y + 7, 11, 1);
        paint(ctx, '#0b0f14', chair + 7, y + 11, 3, 5);
        paint(ctx, '#0b0f14', chair + 2, y + 15, 13, 2);
        [2, 8, 13].forEach((i) => paint(ctx, '#3f4554', chair + i, y + 17, 2, 1));
    }

    /* The program on the monitor is typed line by line */
    const CODE = [
        [[0, 5, '#c792ea'], [6, 6, '#f4c95d'], [13, 1, '#dfe8f2']], [[2, 3, '#e5555b'], [6, 6, '#7bd389']],
        [[2, 3, '#c792ea'], [6, 4, '#5aa9e6'], [11, 5, '#ff9d3d']], [[4, 4, '#5aa9e6'], [9, 8, '#7bd389']],
        [[4, 2, '#c792ea'], [7, 5, '#dfe8f2']], [[6, 6, '#5aa9e6'], [13, 4, '#ff9d3d']],
        [[2, 1, '#dfe8f2']], [[0, 8, '#5c719c']], [[0, 1, '#dfe8f2']]
    ];

    function drawCode(ctx, t) {
        const x = desk.x + 9;
        const y = desk.y - 20;
        const typed = t * 10 + 120;
        const row = Math.floor(typed / 20);
        const first = Math.max(row - 5, 0);

        paint(ctx, '#0f1420', x, y, 24, 15);
        paint(ctx, '#1b2336', x, y, 3, 15);

        for (let i = 0; i < 6 && first + i <= row; i++) {
            const limit = first + i === row ? typed % 20 : 20;
            const top = y + 2 + i * 2;

            paint(ctx, '#5c719c', x + 1, top);
            CODE[(first + i) % CODE.length].forEach(([from, size, color]) => {
                if (from < limit) {
                    paint(ctx, color, x + 5 + from, top, Math.ceil(Math.min(size, limit - from)), 1);
                }
            });

            if (first + i === row && Math.floor(t * 3) % 2) {
                paint(ctx, '#fff8e7', x + 5 + Math.min(limit, 18), top - 1, 1, 2);
            }
        }

        paint(ctx, Math.floor(t * 4) % 3 ? '#7bd389' : '#3f9a5b', desk.x + 9, desk.y + 14);

        /* steam from the coffee */
        for (let i = 0; i < 2; i++) {
            const rise = (t * 3 + i * 3) % 6;
            paint(ctx, '#7f86a8', desk.x + 40 + Math.sin(t * 2 + i), desk.y - 6 - rise, 1, 1);
        }
    }

    function drawBack(ctx) {
        /* wall */
        paint(ctx, '#141a3c', 0, 0, w, floor);

        for (let x = 0; x < w; x += 24) {
            paint(ctx, '#171e45', x, 0, 12, floor);
        }

        paint(ctx, '#0b1030', 0, 0, w, 3);
        paint(ctx, '#33304f', 0, floor - 5, w, 5);
        paint(ctx, '#0b0f14', 0, floor - 6, w, 1);

        drawView(ctx);

        if (narrow) {
            drawShield(ctx, tv.x + 2, view.y - 2);
        } else {
            const right = view.x + view.w + 14;
            const shelf = desk.x + desk.w + 28;
            const length = Math.min(56, tv.x - shelf - 8);

            drawShield(ctx, right + 2, view.y + 8);

            if (w - right > 42) {
                drawSword(ctx, right + 33, view.y + 6);
            }

            if (!small) {
                /* the wall under the text stays clear */
                if (view.x - 48 > w * 0.53) {
                    drawMap(ctx, view.x - 48, view.y + 8);
                }

                drawLights(ctx, Math.round(Math.max(view.x - 52, w * 0.56)), Math.min(right + 44, w), view.y - 34);
            }

            if (length > 34) {
                drawShelf(ctx, shelf, floor - 25, length);
            }
        }

        /* wooden floor */
        paint(ctx, '#4a2e1c', 0, floor, w, h - floor);

        const random = randomizer(9);

        for (let y = floor, board = 4; y < h - 6; y += board + 1, board += 1) {
            paint(ctx, '#5d3a22', 0, y, w, board);
            paint(ctx, '#69432a', 0, y, w, 1);

            for (let x = Math.round(random() * 90); x < w; x += 90 + Math.round(random() * 60)) {
                paint(ctx, '#4a2e1c', x, y, 1, board);
            }
        }

        /* rug */
        const left = tv.x + 8;
        const right = Math.min(seat.x + CAST.w + 6, w);

        for (let y = 0; y < 16; y++) {
            const cut = Math.abs(y - 8) > 6 ? 4 : 0;
            paint(ctx, y % 15 === 0 ? '#c98f2b' : '#2a4a7a', left + cut, floor + 11 + y, right - left - cut * 2, 1);
        }

        paint(ctx, '#f4c95d', left + 5, floor + 14, right - left - 10, 1);
        paint(ctx, '#f4c95d', left + 5, floor + 23, right - left - 10, 1);

        /* television, stand and console */
        paint(ctx, '#0b0f14', tv.x - 4, floor + 6, tv.w + 8, 12);
        paint(ctx, '#8a5a35', tv.x - 3, floor + 7, tv.w + 6, 2);
        paint(ctx, '#5d3a22', tv.x - 3, floor + 9, tv.w + 6, 8);
        paint(ctx, '#0b0f14', tv.x, floor + 10, tv.w, 6);
        paint(ctx, '#d9d4e6', tv.x + 12, floor + 12, 14, 3);
        paint(ctx, '#8f6cc4', tv.x + 14, floor + 12, 4, 1);
        paint(ctx, '#0b0f14', tv.x - 1, tv.y - 1, tv.w + 2, tv.h + 2);
        paint(ctx, '#3f4554', tv.x, tv.y, tv.w, tv.h);
        paint(ctx, '#5b6376', tv.x, tv.y, tv.w, 1);
        paint(ctx, '#0b0f14', tv.x + 2, tv.y + 2, 30, 21);
        paint(ctx, '#2b2f3a', tv.x + 34, tv.y + 4, 2, 2);
        paint(ctx, '#2b2f3a', tv.x + 34, tv.y + 8, 2, 2);
        paint(ctx, '#93a9c4', tv.x + 10, tv.y - 7, 1, 6);
        paint(ctx, '#93a9c4', tv.x + 16, tv.y - 7, 1, 6);

        drawCube(ctx, tv.x + 25, tv.y - 10);

        if (!narrow) {
            drawDesk(ctx);
            if (!small) {
                drawPot(ctx, tv.x - 22, floor + 7);
            }


            if (w - seat.x - CAST.w > 34) {
                drawChest(ctx, seat.x + CAST.w + 9, floor + 3);
            }
        }

        /* controller cable */
        for (let x = tv.x + 26; x < seat.x + 10; x++) {
            const sag = Math.sin(((x - tv.x - 26) / (seat.x + 10 - tv.x - 26)) * Math.PI) * 5;
            paint(ctx, '#0b0f14', x, floor + 14 + sag);
        }

        /* the floor ends and the outside begins */
        paint(ctx, '#0b0f14', 0, h - 6, w, 1);
        paint(ctx, '#8a5a35', 0, h - 5, w, 2);
        paint(ctx, '#0f1c1a', 0, h - 3, w, 3);
    }

    /* The game on the television: he crosses a small world and cuts slimes */
    function drawGame(ctx, t) {
        const x = tv.x + 3;
        const y = tv.y + 3;
        const cycle = t % 6;
        const step = Math.min(cycle, 2.4) + Math.max(Math.min(cycle - 3.4, 2.6), 0);
        const hero = x + 2 + step * 4.2;
        const alive = cycle < 3;
        const fighting = cycle > 2.4 && cycle < 3.4;

        paint(ctx, '#4d9a4a', x, y, 28, 19);

        for (let i = 0; i < 28; i += 4) {
            paint(ctx, '#23623a', x + i, y + 3, 3, 3);
            paint(ctx, '#23623a', x + i, y + 17, 3, 2);
            paint(ctx, '#62b25c', x + ((i * 7) % 26), y + 8 + ((i * 3) % 8), 2, 1);
        }

        paint(ctx, '#d8c08a', x, y + 11, 28, 3);
        paint(ctx, '#3a86c8', x + 21, y + 14, 6, 3);

        /* hearts and coins */
        paint(ctx, '#0b0f14', x, y, 28, 3);
        [1, 4, 7].forEach((i) => paint(ctx, '#e5555b', x + i, y + 1, 2, 1));
        paint(ctx, '#f4c95d', x + 24, y + 1, 1, 1);
        paint(ctx, '#fff8e7', x + 26, y + 1, 1, 1);

        if (alive) {
            const hop = Math.floor(t * 4) % 2;
            paint(ctx, '#8f6cc4', x + 18, y + 10 - hop, 5, 4);
            paint(ctx, '#0b0f14', x + 19, y + 11 - hop);
            paint(ctx, '#0b0f14', x + 21, y + 11 - hop);
        } else if (cycle < 3.6) {
            paint(ctx, '#fff8e7', x + 17, y + 9, 1, 1);
            paint(ctx, '#fff8e7', x + 22, y + 9, 1, 1);
            paint(ctx, '#f4c95d', x + 19, y + 11, 2, 2);
        }

        const bob = Math.floor(t * 6) % 2;
        paint(ctx, '#3a2418', hero, y + 7, 3, 1);
        paint(ctx, '#c98a63', hero, y + 8, 3, 1);
        paint(ctx, '#2a1810', hero, y + 9, 3, 1);
        paint(ctx, '#625b6b', hero, y + 10, 3, 2);
        paint(ctx, '#2f3d6b', hero + bob, y + 12, 1, 1);
        paint(ctx, '#2f3d6b', hero + 2 - bob, y + 12, 1, 1);

        if (fighting && Math.floor(t * 5) % 2) {
            paint(ctx, '#fff8e7', hero + 3, y + 10, 4, 1);
        }
    }

    return {
        drawBack,
        draw(ctx, t, hits) {
            drawGame(ctx, t);

            if (desk) {
                drawCode(ctx, t);
            }

            paint(ctx, Math.floor(t * 2) % 2 ? '#7bd389' : '#3f9a5b', tv.x + 23, floor + 13, 1, 1);

            /* he jumps on the seat when the scene is clicked */
            const jump = Math.min((t - hits.last) / 0.5, 1);
            drawCast(ctx, CAST.play + (Math.floor(t * 2.5) % 2), seat.x, seat.y - (jump < 1 ? Math.sin(jump * Math.PI) * 9 : 0));
        }
    };
}

/* Contact: the fight against the giant bug */
function createBattle(w, h, narrow) {
    const ground = h - 36;
    const feet = ground + 16;
    const bug = Math.min(Math.round(w * 0.5) + 92, w - CAST.w - 2);
    const hero = Math.max(bug - 92, 2);
    const LIVES = 5;
    const PAUSE = 2.4;
    let lives = LIVES;
    let attackAt = 1.5;
    let landed = true;
    let wonAt = -1;
    let seen = 0;

    return {
        drawBack(ctx) {
            const random = randomizer(77);
            drawSky(ctx, w, ground);

            for (let i = 0; i < (w * h) / (narrow ? 1400 : 1000); i++) {
                /* no stars behind the text */
                const from = w * (narrow ? 0.75 : 0.45);
                paint(ctx, '#7f93b8', from + random() * (w - from), random() * (ground - 60));
            }

            drawMoon(ctx, Math.round(w * 0.9), narrow ? 14 : 26, narrow ? 8 : 12);
            drawHills(ctx, w, h, '#22406a', ground - 44, 7, 38);
            drawCastle(ctx, Math.round(w * (narrow ? 0.36 : 0.46)), ground - (narrow ? 34 : 46));
            drawHills(ctx, w, h, '#1b3a4e', ground - 20, 5, 27);

            for (let x = 4; x < w; x += 9 + random() * 9) {
                drawPine(ctx, Math.round(x), ground, Math.round(14 + random() * 12), '#14323a');
            }

            drawGround(ctx, w, h, ground, random);

            if (!narrow) {
                drawTree(ctx, Math.round(w * 0.95), ground);
                drawBush(ctx, Math.round(w * 0.05), ground);
            }
        },
        draw(ctx, t, hits) {
            /* a click brings the next attack forward */
            if (hits.last > seen) {
                seen = hits.last;

                if (wonAt < 0 && t < attackAt) {
                    attackAt = t;
                }
            }

            if (wonAt >= 0 && t - wonAt > 4.5) {
                wonAt = -1;
                lives = LIVES;
                attackAt = t + 2;
            }

            const since = t - attackAt;
            const reach = bug - hero - 42;
            let frame = CAST.windUp;
            let x = hero;
            let y = feet - CAST.h;
            let hurt = false;
            let push = 0;

            if (wonAt >= 0) {
                /* victory */
                frame = CAST.cheer;
                y -= Math.abs(Math.sin((t - wonAt) * 5)) * 7;
            } else if (since >= 0) {
                if (since < 0.35) {
                    x += reach * (since / 0.35);
                    landed = false;
                } else if (since < 0.75) {
                    x += reach;
                    frame = CAST.slash;
                    hurt = since < 0.6;
                    push = 5;

                    if (!landed) {
                        landed = true;
                        lives--;
                    }
                } else if (since < 1.2) {
                    x += reach * (1 - (since - 0.75) / 0.45);
                } else {
                    attackAt = t + PAUSE;
                }

                if (lives === 0 && since >= 0.75) {
                    wonAt = t;
                }
            } else {
                y += Math.floor(t * 2.5) % 2;
            }

            if (wonAt < 0) {
                /* it stomps and leans towards him */
                const lean = since < 0 ? Math.max(Math.sin(t * 2.2), 0) * -5 : push;
                drawCast(ctx, hurt ? CAST.bugHurt : CAST.bug + (Math.floor(t * 3) % 2), bug + lean, feet - CAST.h + 1);

                paint(ctx, '#0b0f14', bug + 8, feet - CAST.h - 7, 42, 5);

                for (let i = 0; i < LIVES; i++) {
                    paint(ctx, i < lives ? '#e5555b' : '#3a2230', bug + 9 + i * 8, feet - CAST.h - 6, 7, 3);
                }
            } else {
                /* the bug breaks into pieces and leaves coins */
                const age = t - wonAt;

                for (let i = 0; i < 26; i++) {
                    const angle = i * 2.4;
                    const force = 14 + (i % 5) * 7;
                    const px = bug + 28 + Math.cos(angle) * force * Math.min(age * 1.6, 1.4);
                    const py = feet - 20 + Math.sin(angle) * force * Math.min(age * 1.6, 1) + age * age * 26;

                    if (py < feet) {
                        paint(ctx, ['#6b4a9e', '#8f6cc4', '#7bd389'][i % 3], px, py, 3, 3);
                    }
                }

                for (let i = 0; i < 5; i++) {
                    const wide = [4, 2, 1, 2][(Math.floor(t * 8) + i) % 4];
                    const drop = Math.abs(Math.cos(Math.min(age * 3, 4.71))) * 18;
                    paint(ctx, '#f4c95d', bug + 8 + i * 9 + (4 - wide) / 2, feet - 6 - drop, wide, 5);
                }
            }

            drawCast(ctx, frame, x, y);

            if (hurt) {
                [[0, -6], [5, -2], [6, 4], [1, 7]].forEach(([dx, dy]) => {
                    paint(ctx, '#fff8e7', x + 54 + dx, y + 24 + dy, 2, 2);
                });
            }
        }
    };
}

const stories = { room: createRoom, battle: createBattle };

function createScene(canvas) {
    const ctx = canvas.getContext('2d');
    const scenery = document.createElement('canvas');
    const hits = { last: -10 };
    let story;
    let cssWidth;
    let cssHeight;
    let timer = 0;

    function draw() {
        ctx.drawImage(scenery, 0, 0);
        story.draw(ctx, reduceMotion.matches ? 1 : performance.now() / 1000, hits);
    }

    function setup() {
        const narrow = window.matchMedia('(max-width: 640px)').matches;
        const pixel = canvas.clientWidth < 1800 ? 3 : 4;

        cssWidth = canvas.clientWidth;
        cssHeight = canvas.clientHeight;
        canvas.width = scenery.width = Math.ceil(cssWidth / pixel);
        canvas.height = scenery.height = Math.ceil(cssHeight / pixel);
        story = stories[canvas.dataset.scene](canvas.width, canvas.height, narrow);
        story.drawBack(scenery.getContext('2d'));
        draw();
    }

    setup();

    canvas.addEventListener('click', (event) => {
        hits.last = performance.now() / 1000;
        burst(event.clientX, event.clientY);
    });

    /* 15 frames per second is enough for pixel art, and only while visible */
    new IntersectionObserver(([entry]) => {
        clearInterval(timer);

        if (entry.isIntersecting && !reduceMotion.matches) {
            timer = setInterval(() => document.hidden || draw(), 66);
        }
    }).observe(canvas);

    new ResizeObserver(() => {
        if (canvas.clientWidth !== cssWidth || canvas.clientHeight !== cssHeight) {
            setup();
        }
    }).observe(canvas);
}

cast.decode().then(() => document.querySelectorAll('.scene').forEach(createScene));

/* The trail: he walks with the page and picks up one item in each section */
const trail = document.querySelector('.trail');

if (trail) {
    const walker = trail.querySelector('.walker');
    const items = [...trail.querySelectorAll('[data-item]')];
    let start = 0;
    let end = 1;
    let width = 1;
    let stops = [];
    let lastY = window.scrollY;
    let found = -1;
    let side = 1;
    let resting = 0;
    let waiting = false;

    function place() {
        waiting = false;

        const y = window.scrollY;
        const progress = Math.min(Math.max((y - start) / (end - start), 0), 1);
        const count = stops.filter((stop) => progress >= stop).length;

        trail.classList.toggle('visible', y > start && y < end);

        if (y !== lastY) {
            side = y < lastY ? -1 : 1;
            walker.classList.add('walking');
            clearTimeout(resting);
            resting = setTimeout(() => walker.classList.remove('walking'), 160);
            lastY = y;
        }

        walker.style.transform = `translateX(${Math.round(progress * width)}px) scaleX(${side})`;

        if (count !== found) {
            found = count;
            walker.dataset.found = found;
            items.forEach((item, i) => item.classList.toggle('taken', i < found));
        }
    }

    /* positions are read only when the layout changes, never while scrolling */
    function measure() {
        const screen = window.innerHeight;
        const top = (id) => document.getElementById(id).getBoundingClientRect().top + window.scrollY;

        /* he leaves home when most of the room is out of sight */
        start = Math.max(top('projects') - screen * 0.75, document.getElementById('home').offsetHeight * 0.6);
        end = top('contact') - screen * 0.6;
        width = trail.clientWidth - walker.offsetWidth;
        stops = items.map((item) => Math.max((top(item.dataset.item) - screen * 0.35 - start) / (end - start), 0.06));
        items.forEach((item, i) => {
            item.style.transform = `translateX(${Math.round(stops[i] * width + walker.offsetWidth * 0.6)}px)`;
        });
        place();
    }

    window.addEventListener('scroll', () => {
        if (!waiting) {
            waiting = true;
            requestAnimationFrame(place);
        }
    }, { passive: true });
    new ResizeObserver(measure).observe(document.body);
    window.addEventListener('resize', measure);
}
