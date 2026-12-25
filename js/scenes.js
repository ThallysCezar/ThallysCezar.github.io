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

function drawCastle(ctx, x, y, wall = '#2b4270', dark = '#1c2d52') {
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

/* Glowing mist that circles something. Each ring is a ribbon going around an ellipse;
   "hides" tells which points are behind the thing (or behind something closer) */
function drawMist(ctx, rings, t, hides) {
    rings.forEach(({ x, y, r, speed, size = 2.6 }, n) => {
        const points = Math.round(r * size * 0.8);

        for (let i = 0; i < points; i++) {
            const along = i / points;
            const angle = t * speed + n * 2.3 + along * size;
            const front = Math.sin(angle) > 0;
            const px = Math.round(x + Math.cos(angle) * r);
            const py = Math.round(y + Math.sin(angle) * r * 0.24 + Math.sin(angle * 3 + t + n) * 2);

            /* torn in places, like smoke */
            if (hides(px, py, front) || Math.sin(angle * 6 + n * 2 - t * 0.7) > 0.8) {
                continue;
            }

            /* thin at both ends, brighter in the middle */
            const body = Math.sin(along * Math.PI);
            ctx.fillStyle = 'rgba(214, 48, 110, 0.12)';
            ctx.fillRect(px - 2, py - 3, 5, body > 0.4 ? 8 : 5);
            ctx.fillStyle = 'rgba(214, 48, 110, 0.25)';
            ctx.fillRect(px - 1, py - 1, 3, body > 0.4 ? 4 : 3);
            paint(ctx, front ? '#ee4a80' : '#a52f62', px, py, 2, body > 0.5 ? 2 : 1);

            if (front && body > 0.65 && i % 5 < 3) {
                paint(ctx, '#ffb3c8', px, py);
            }
        }
    });
}

/* His house far away, with the light on */
function drawFarHouse(ctx, x, ground) {
    [3, 5, 7, 9, 11].forEach((size, row) => paint(ctx, '#a8323f', x + 6 - (size - 1) / 2, ground - 11 + row, size, 1));
    paint(ctx, '#e3d3ae', x + 2, ground - 6, 9, 6);
    paint(ctx, '#ffd76b', x + 4, ground - 4, 5, 3);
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

/* Opening: his house at night. He plays by the big window, his shield hangs on the wall
   and the castle stands behind */
function createHouse(w, h) {
    /* on narrow screens the house goes under the text instead of beside it */
    const stacked = w < 287;
    const ground = h - (stacked ? 24 : 32);
    const wide = w >= 430;
    /* where there is room, the house is wider and has a desk for his laptop */
    const office = stacked ? w >= 170 : w >= 340;
    const house = { w: office ? 156 : 126, h: 76, roof: 48 };
    house.x = stacked ? Math.round((w - house.w) / 2) : w - house.w - (wide ? 60 : office ? 9 : 14);
    house.y = ground - house.h;
    const top = house.y - house.roof;

    /* the big window shows the living room */
    const view = { x: house.x + 6, y: house.y + 8, w: house.w - 12, h: 58 };
    const floor = view.y + view.h - 20;
    const tv = { x: view.x + 4, y: floor - 25, w: 50, h: 31 };
    const seat = { x: view.x + 60, y: floor - 25 };
    /* the laptop is on a desk or, in the narrow house, on a shelf */
    const desk = office ? { x: view.x + 114, y: floor + 3, w: 28 } : { x: view.x + 94, y: view.y + 18, w: 19 };
    const screen = { w: office ? 22 : 15, h: office ? 14 : 11 };
    screen.x = desk.x + Math.round((desk.w - screen.w) / 2);
    screen.y = desk.y - 4 - screen.h;
    const attic = { x: house.x + house.w / 2 - 21, y: house.y - 34, w: 42, h: 28 };
    const castle = {
        x: stacked ? house.x + 54 : Math.round(Math.max(house.x - 62, w * 0.5)),
        y: stacked ? top - 12 : Math.max(top - 42, 32)
    };
    const chimney = { x: house.x + house.w - 28, y: top - 4 };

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

    /* The sword waits in the stone */
    function drawSword(ctx, x, base) {
        paint(ctx, '#0b0f14', x - 3, base - 32, 7, 26);
        paint(ctx, '#0b0f14', x - 6, base - 25, 13, 4);
        paint(ctx, '#f4c95d', x - 1, base - 31, 3, 1);
        paint(ctx, '#6b4a9e', x - 1, base - 30, 3, 6);
        paint(ctx, '#8f6cc4', x - 5, base - 24, 11, 2);
        paint(ctx, '#f4c95d', x - 1, base - 24, 3, 2);
        paint(ctx, '#dfe8f2', x - 2, base - 22, 3, 15);
        paint(ctx, '#93a9c4', x + 1, base - 22, 2, 15);
        [[8, 9], [11, 7], [13, 4], [14, 2]].forEach(([half, up], i) => {
            paint(ctx, '#0b0f14', x - half - 1, base - up - 1, half * 2 + 3, up + 1);
            paint(ctx, ['#8fa0b5', '#75869c', '#627289', '#627289'][i], x - half, base - up, half * 2 + 1, up);
        });
        paint(ctx, '#49a05c', x - 12, base - 4, 5, 2);
        paint(ctx, '#49a05c', x + 4, base - 7, 4, 2);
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

    function drawFence(ctx, from, to, base) {
        paint(ctx, '#6b4428', from, base - 9, to - from, 2);
        paint(ctx, '#6b4428', from, base - 4, to - from, 2);

        for (let x = from; x < to; x += 9) {
            paint(ctx, '#0b0f14', x - 1, base - 13, 5, 14);
            paint(ctx, '#a8713f', x, base - 12, 3, 12);
        }
    }

    /* The castle on its hill, behind the house */
    function drawKingdom(ctx) {
        const { x, y } = castle;

        for (let row = 0; y + 46 + row < ground; row++) {
            const half = Math.round(44 + row * 1.5 + Math.sin(row / 4) * 2);
            paint(ctx, '#22406a', x + 30 - half, y + 46 + row, half * 2, 1);
        }

        drawCastle(ctx, x, y, '#6484bb', '#425f93');

        for (let i = 0; i < 12; i++) {
            drawPine(ctx, x - 12 + i * 8, y + 60 + ((i * 5) % 4), 9 + ((i * 7) % 6), '#1a3358');
        }
    }

    function drawHouse(ctx) {
        const { x, y } = house;

        /* chimney */
        paint(ctx, '#0b0f14', chimney.x - 1, chimney.y - 1, 14, 34);
        paint(ctx, '#8d5a50', chimney.x, chimney.y, 12, 33);
        paint(ctx, '#b5776a', chimney.x - 1, chimney.y, 14, 3);

        for (let row = 6; row < 30; row += 4) {
            paint(ctx, '#6e423b', chimney.x, chimney.y + row, 12, 1);
        }

        /* walls: wood and plaster over a stone base */
        paint(ctx, '#0b0f14', x - 1, y, house.w + 2, house.h);
        paint(ctx, '#e3d3ae', x, y, house.w, house.h);
        paint(ctx, '#c9b68c', x, y, house.w, 5);
        [x, x + house.w - 4].forEach((post) => paint(ctx, '#7a4c2c', post, y, 4, house.h));
        paint(ctx, '#6f7f92', x, y + house.h - 7, house.w, 7);

        for (let i = 0; i < house.w; i += 9) {
            paint(ctx, '#56657a', x + i, y + house.h - 7, 1, 4);
            paint(ctx, '#56657a', x + i + 4, y + house.h - 3, 1, 3);
        }

        paint(ctx, '#56657a', x, y + house.h - 4, house.w, 1);

        /* roof */
        for (let row = 0; row < house.roof; row++) {
            const side = Math.round(30 * (1 - row / house.roof)) - 7;
            const left = x + side;
            const size = house.w - side * 2;
            paint(ctx, '#0b0f14', left - 1, top + row, size + 2, 1);
            paint(ctx, row % 6 === 5 ? '#7a2230' : '#a8323f', left, top + row, size, 1);

            if (row % 6 < 5) {
                for (let tile = left + (Math.floor(row / 6) % 2) * 5; tile < left + size; tile += 10) {
                    paint(ctx, '#7a2230', tile, top + row, 1, 1);
                }
            }
        }

        paint(ctx, '#0b0f14', x + 22, top - 1, house.w - 44, 1);
        paint(ctx, '#d0505a', x + 23, top, house.w - 46, 2);
        paint(ctx, '#5a1824', x - 7, y - 2, house.w + 14, 2);
        paint(ctx, '#0b0f14', x - 7, y, house.w + 14, 1);

        /* gable with the shield on the wall */
        for (let row = 0; row < 11; row++) {
            const half = 5 + row * 2;
            paint(ctx, '#0b0f14', attic.x + 20 - half, attic.y - 14 + row, half * 2 + 2, 1);
            paint(ctx, '#d0505a', attic.x + 21 - half, attic.y - 14 + row, half * 2, 1);
        }

        paint(ctx, '#0b0f14', attic.x - 5, attic.y - 4, attic.w + 10, attic.h + 8);
        paint(ctx, '#e3d3ae', attic.x - 4, attic.y - 3, attic.w + 8, attic.h + 6);
        paint(ctx, '#c9b68c', attic.x - 4, attic.y - 3, attic.w + 8, 2);
        [attic.x - 4, attic.x + attic.w + 1].forEach((post) => paint(ctx, '#7a4c2c', post, attic.y - 3, 3, attic.h + 6));
        paint(ctx, '#7a4c2c', attic.x - 4, attic.y + attic.h + 1, attic.w + 8, 2);
        drawShield(ctx, attic.x + 13, attic.y + 4);

        /* a lamp on each side of the shield */
        [attic.x + 4, attic.x + attic.w - 7].forEach((lamp) => {
            paint(ctx, '#f0dfae', lamp - 2, attic.y + 6, 7, 11);
            paint(ctx, '#0b0f14', lamp - 1, attic.y + 7, 5, 9);
            paint(ctx, '#ffd76b', lamp, attic.y + 9, 3, 5);
            paint(ctx, '#fff8e7', lamp + 1, attic.y + 10, 1, 3);
        });

        /* living room */
        paint(ctx, '#0b0f14', view.x - 3, view.y - 3, view.w + 6, view.h + 6);
        paint(ctx, '#7a4c2c', view.x - 2, view.y - 2, view.w + 4, view.h + 4);
        paint(ctx, '#d9a14e', view.x, view.y, view.w, view.h);

        for (let i = 0; i < view.w; i += 12) {
            paint(ctx, '#e2ae60', view.x + i, view.y, 6, view.h);
        }

        paint(ctx, '#6b4428', view.x, floor + 8, view.w, view.h - (floor + 8 - view.y));
        paint(ctx, '#2a4a7a', tv.x + 34, floor + 15, 74, 5);
        paint(ctx, '#f4c95d', tv.x + 37, floor + 18, 68, 1);

        paint(ctx, '#0b0f14', tv.x - 3, floor + 6, tv.w + 4, 13);
        paint(ctx, '#8a5a35', tv.x - 2, floor + 7, tv.w + 2, 11);
        paint(ctx, '#0b0f14', tv.x + 2, floor + 10, tv.w - 6, 6);
        paint(ctx, '#d9d4e6', tv.x + 18, floor + 12, 14, 3);
        paint(ctx, '#8f6cc4', tv.x + 20, floor + 12, 4, 1);
        paint(ctx, '#0b0f14', tv.x - 1, tv.y - 1, tv.w + 2, tv.h + 2);
        paint(ctx, '#3f4554', tv.x, tv.y, tv.w, tv.h);
        paint(ctx, '#0b0f14', tv.x + 2, tv.y + 2, 46, 27);
        drawCube(ctx, tv.x + 34, tv.y - 10);

        const { x: left, y: board, w: size } = desk;

        if (office) {
            [left + 1, left + size - 4].forEach((leg) => {
                paint(ctx, '#0b0f14', leg - 1, board + 3, 5, 15);
                paint(ctx, '#7a4c2c', leg, board + 3, 3, 14);
            });
        }

        paint(ctx, '#0b0f14', left - 1, board - 1, size + 1, 5);
        paint(ctx, '#a8713f', left, board, size, 3);
        paint(ctx, '#0b0f14', screen.x - 2, screen.y - 2, screen.w + 4, screen.h + 4);
        paint(ctx, '#5b6376', screen.x - 1, screen.y - 1, screen.w + 2, screen.h + 2);
        paint(ctx, '#93a9c4', screen.x - 2, board - 2, screen.w + 4, 2);

        paint(ctx, '#a8713f', view.x - 5, view.y + view.h + 2, view.w + 10, 3);
        paint(ctx, '#0b0f14', view.x - 5, view.y + view.h + 5, view.w + 10, 1);
    }

    function drawBack(ctx) {
        const random = randomizer(12);
        drawSky(ctx, w, ground);

        for (let i = 0; i < (w * h) / 900; i++) {
            /* no stars behind the text */
            const from = stacked ? 0 : w * 0.5;
            const y = random() * (stacked ? 110 : ground - 40) + (stacked ? top - 70 : 0);
            paint(ctx, '#7f93b8', from + random() * (w - from), y);
        }

        if (stacked) {
            drawMoon(ctx, house.x + 16, top - 14, 8);
        } else {
            drawMoon(ctx, house.x + house.w - 22, Math.max(top - 48, 20), 14);
        }

        drawHills(ctx, w, h, '#1c3763', ground - 26, 6, 38);
        drawKingdom(ctx);
        drawHills(ctx, w, h, '#1b3a4e', ground - 13, 4, 27);

        for (let x = 4; x < w; x += 9 + random() * 9) {
            drawPine(ctx, Math.round(x), ground, Math.round(11 + random() * 11), '#14323a');
        }

        drawGround(ctx, w, h, ground, random);

        if (!stacked) {
            if (house.x > w * 0.5 + 30) {
                drawFence(ctx, Math.round(w * 0.5) + 2, house.x - 4, ground + 3);
            }

            if (wide) {
                drawTree(ctx, w - 28, ground + 3);
            }
        } else if (house.x > 40) {
            drawTree(ctx, house.x - 28, ground + 3);
            drawTree(ctx, house.x + house.w + 28, ground + 3);
        }

        drawHouse(ctx);

        /* light from the windows on the grass */
        for (let row = 0; row < 12; row++) {
            ctx.fillStyle = `rgba(255, 215, 107, ${(0.3 * (1 - row / 12)).toFixed(3)})`;
            ctx.fillRect(view.x - row, ground + 2 + row, view.w + row * 2, 1);
        }

        /* his things in the garden */
        if (stacked) {
            const left = Math.max(house.x - 28, 1);
            drawPot(ctx, left + 2, ground + 2);
            drawPot(ctx, left + 15, ground + 5);
            drawChest(ctx, Math.min(house.x + house.w + 4, w - 24), ground);
        } else {
            const step = w * 0.5 - 20;
            const from = Math.round(w * 0.06);
            drawSword(ctx, from + 16, ground + 12);
            drawChest(ctx, Math.round(from + step * 0.36), ground - 1);
            drawPot(ctx, Math.round(from + step * 0.72), ground + 2);
            drawPot(ctx, Math.round(from + step * 0.72) + 13, ground + 5);
        }
    }

    /* The program on the laptop is typed line by line */
    const CODE = [
        [[0, 4, '#c792ea'], [5, 5, '#f4c95d']], [[2, 3, '#e5555b'], [6, 4, '#7bd389']],
        [[2, 5, '#5aa9e6'], [8, 4, '#ff9d3d']], [[4, 3, '#5aa9e6'], [8, 5, '#7bd389']],
        [[2, 1, '#dfe8f2']], [[0, 7, '#5c719c']], [[0, 1, '#dfe8f2']]
    ];

    /* Small pixel versions of the symbols of Claude and Gemini */
    const CLAUDE = {
        colors: ['#e08560'],
        rows: ['.....#.....', '.#...#...#.', '..#..#..#..', '...#.#.#...', '....###....', '###########',
            '....###....', '...#.#.#...', '..#..#..#..', '.#...#...#.', '.....#.....']
    };
    const GEMINI = {
        colors: ['#4f8df7', '#7d86f5', '#b07be0', '#e58aa8'],
        rows: ['.....#.....', '.....#.....', '....###....', '....###....', '..#######..', '###########',
            '..#######..', '....###....', '....###....', '.....#.....', '.....#.....']
    };

    function drawCode(ctx, t) {
        const { x, y } = screen;
        const typed = t * 9 + 100;
        const row = Math.floor(typed / 16);
        const first = Math.max(row - 3, 0);

        /* the code gives way to the assistants he works with, one after the other */
        const cycle = t % 12;
        const slide = [[5, 0], [5.6, 1], [8, 1], [8.6, 2], [11.4, 2], [12, 3]];
        const next = slide.findIndex(([time]) => cycle < time);
        const [from, start] = slide[next - 1] || [0, 0];
        const [until, stop] = slide[next];
        const shift = Math.round((start + ((stop - start) * (cycle - from)) / (until - from)) * screen.w);

        ctx.save();
        ctx.beginPath();
        ctx.rect(x, y, screen.w, screen.h);
        ctx.clip();
        paint(ctx, '#0f1420', x, y, screen.w, screen.h);

        [0, 3].forEach((page) => {
            const left = x + page * screen.w - shift;

            for (let i = 0; i < 4 && first + i <= row; i++) {
                const limit = first + i === row ? typed % 16 : 16;
                const line = y + 1 + i * 3;

                CODE[(first + i) % CODE.length].forEach(([begin, size, color]) => {
                    if (begin < limit) {
                        paint(ctx, color, left + 2 + begin, line, Math.ceil(Math.min(size, limit - begin)), 2);
                    }
                });
            }
        });

        [CLAUDE, GEMINI].forEach(({ rows, colors }, i) => {
            const left = x + (i + 1) * screen.w - shift + Math.round((screen.w - 11) / 2);

            rows.forEach((line, dy) => [...line].forEach((cell, dx) => {
                if (cell === '#') {
                    paint(ctx, colors[Math.floor((dx * colors.length) / 11)], left + dx, y + Math.floor((screen.h - 11) / 2) + dy);
                }
            }));
        });
        ctx.restore();
    }

    /* Mist around the castle, hidden by the house and by the far side of the towers */
    function drawCurse(ctx, t) {
        const { x, y } = castle;
        const rings = [
            { x: x + 30, y: y - 12, r: 19, speed: 0.55, size: 3 },
            { x: x + 30, y: y + 6, r: 41, speed: 0.4 },
            { x: x + 30, y: y + 24, r: 45, speed: 0.5, size: 2.2 },
            { x: x + 30, y: y + 42, r: 42, speed: 0.36, size: 2.8 }
        ];

        drawMist(ctx, rings, t, (px, py, front) => {
            const row = py - top + 2;
            const slope = Math.max(30 * (1 - row / house.roof) - 9, -9);
            const behindHouse = row >= 0 && px > house.x + slope && px < house.x + house.w - slope;
            const behindChimney = py >= chimney.y - 3 && px > chimney.x - 4 && px < chimney.x + 15;
            const underText = !stacked && px < w * 0.475;
            const insideCastle = py > y - 13 && px > x + 18 && px < x + 40
                || py > y + 1 && (px > x - 8 && px < x + 8 || px > x + 50 && px < x + 66)
                || py > y + 11 && px > x - 6 && px < x + 66;

            return behindHouse || behindChimney || underText || (!front && insideCastle);
        });
    }

    function drawSmoke(ctx, t) {
        for (let i = 0; i < 5; i++) {
            const life = (t * 0.22 + i / 5) % 1;
            const size = 3 + Math.round(life * 4);
            ctx.fillStyle = `rgba(174, 190, 214, ${(0.6 * (1 - life)).toFixed(2)})`;
            ctx.fillRect(Math.round(chimney.x + 4 + Math.sin(life * 5 + i) * 3 + life * 9), Math.round(chimney.y - 4 - life * 30), size, size);
        }
    }

    function drawFireflies(ctx, t) {
        for (let i = 0; i < (stacked ? 6 : 14); i++) {
            const x = ((i * 0.618) % 1) * w + Math.sin(t * 0.6 + i * 2) * 8;
            const y = ground - 4 - ((i * 7) % 20) + Math.sin(t * 0.9 + i) * 4;

            if (Math.sin(t * 2 + i * 1.7) > -0.2) {
                paint(ctx, '#ffe98a', x, y);
            }
        }
    }

    /* The game on the television: he crosses a small world and cuts slimes */
    function drawGame(ctx, t) {
        const x = tv.x + 3;
        const y = tv.y + 3;
        const cycle = t % 6;
        const step = Math.min(cycle, 2.4) + Math.max(Math.min(cycle - 3.4, 2.6), 0);
        const hero = x + 3 + step * 7;
        const alive = cycle < 3;
        const fighting = cycle > 2.4 && cycle < 3.4;

        paint(ctx, '#4d9a4a', x, y, 44, 25);

        for (let i = 0; i < 44; i += 6) {
            paint(ctx, '#23623a', x + i, y + 4, 5, 4);
            paint(ctx, '#23623a', x + i, y + 22, 5, 3);
            paint(ctx, '#62b25c', x + ((i * 7) % 42), y + 9 + ((i * 3) % 12), 2, 1);
        }

        paint(ctx, '#d8c08a', x, y + 15, 44, 4);
        paint(ctx, '#3a86c8', x + 34, y + 19, 8, 3);

        /* hearts and coins */
        paint(ctx, '#0b0f14', x, y, 44, 4);
        [2, 6, 10].forEach((i) => paint(ctx, '#e5555b', x + i, y + 1, 3, 2));
        paint(ctx, '#f4c95d', x + 38, y + 1, 2, 2);
        paint(ctx, '#fff8e7', x + 41, y + 1, 1, 2);

        if (alive) {
            const hop = Math.floor(t * 4) % 2;
            paint(ctx, '#6b4a9e', x + 27, y + 12 - hop, 7, 6);
            paint(ctx, '#b48be8', x + 28, y + 11 - hop, 5, 5);
            paint(ctx, '#0b0f14', x + 28, y + 13 - hop, 1, 2);
            paint(ctx, '#0b0f14', x + 31, y + 13 - hop, 1, 2);
        } else if (cycle < 3.6) {
            [[26, 9], [34, 9], [26, 18], [34, 18]].forEach(([a, b]) => paint(ctx, '#fff8e7', x + a, y + b, 2, 2));
            paint(ctx, '#f4c95d', x + 29, y + 12, 4, 4);
        }

        const bob = Math.floor(t * 6) % 2;
        paint(ctx, '#3a2418', hero, y + 8, 5, 2);
        paint(ctx, '#e0a57c', hero, y + 10, 5, 1);
        paint(ctx, '#2a1810', hero, y + 11, 5, 1);
        paint(ctx, '#625b6b', hero, y + 12, 5, 3);
        paint(ctx, '#2f3d6b', hero + bob, y + 15, 2, 2);
        paint(ctx, '#2f3d6b', hero + 3 - bob, y + 15, 2, 2);

        if (fighting && Math.floor(t * 5) % 2) {
            paint(ctx, '#fff8e7', hero + 5, y + 12, 6, 1);
        }
    }

    return {
        drawBack,
        draw(ctx, t, hits) {
            drawCurse(ctx, t);
            drawSmoke(ctx, t);
            drawGame(ctx, t);

            drawCode(ctx, t);

            /* he jumps on the seat when the scene is clicked */
            const jump = Math.min((t - hits.last) / 0.5, 1);
            const y = seat.y - (jump < 1 ? Math.sin(jump * Math.PI) * 5 : 0);
            drawCast(ctx, CAST.play + (Math.floor(t * 2.5) % 2), seat.x, y);
            drawFireflies(ctx, t);
        }
    };
}

/* Contact: he arrives at the castle and fights the giant bug in the throne room */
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

    const pillars = narrow
        ? [Math.round(w * 0.47)]
        : [bug - 152, bug - 44, bug + 64, bug + 172].filter((x) => x > w * 0.42 && x < w + 12);

    function drawOutside(ctx, x, y, width, height, home) {
        const outside = document.createElement('canvas');
        const art = outside.getContext('2d');
        const random = randomizer(x + 3);
        outside.width = width;
        outside.height = height;
        drawSky(art, width, height);

        for (let i = 0; i < (width * height) / 60; i++) {
            paint(art, '#7f93b8', random() * width, random() * height * 0.6);
        }

        drawHills(art, width, height, '#1b3a4e', height - 9, 2, 9);

        if (home) {
            drawFarHouse(art, Math.round(width / 2) - 6, height - 5);
        }

        paint(art, '#1f5a3c', 0, height - 5, width, 5);

        /* round top */
        for (let row = 0; row < width / 2; row++) {
            const half = Math.round(Math.sqrt((width / 2) ** 2 - (width / 2 - row) ** 2));
            art.clearRect(0, row, width / 2 - half, 1);
            art.clearRect(width / 2 + half, row, width, 1);
        }

        for (let row = -3; row < height; row++) {
            const depth = Math.min(row + 3, width / 2 + 3);
            const half = Math.round(Math.sqrt((width / 2 + 3) ** 2 - (width / 2 + 3 - depth) ** 2));
            paint(ctx, '#4a5675', x + width / 2 - half, y + row, half * 2, 1);
        }

        ctx.drawImage(outside, x, y);
    }

    function drawWindow(ctx, x, y, width, height, home) {
        drawOutside(ctx, x, y, width, height, home);

        if (!home) {
            paint(ctx, '#2b3450', x + Math.round(width / 2) - 1, y, 2, height);
            paint(ctx, '#2b3450', x, y + Math.round(height * 0.55), width, 2);
        }

        paint(ctx, '#5f6c8c', x - 5, y + height, width + 10, 3);
    }

    function drawBanner(ctx, x, y, tall) {
        paint(ctx, '#c98f2b', x - 2, y - 2, 20, 2);
        paint(ctx, '#8a2436', x, y, 16, tall);
        paint(ctx, '#6b1a2a', x + 13, y, 3, tall);

        for (let row = 0; row < 7; row++) {
            paint(ctx, '#8a2436', x, y + tall + row, 7 - row, 1);
            paint(ctx, '#6b1a2a', x + 9 + row, y + tall + row, 7 - row, 1);
        }

        [[7, 2], [6, 4], [5, 6], [4, 8]].forEach(([left, size], row) => paint(ctx, '#f4c95d', x + left, y + 9 + row * 2, size, 2));
    }

    function drawThrone(ctx, x) {
        const y = ground - 66;
        paint(ctx, '#0b0f14', x - 21, y - 1, 42, 70);
        paint(ctx, '#6e5a2c', x - 20, y, 40, 68);
        paint(ctx, '#c98f2b', x - 20, y, 40, 3);
        paint(ctx, '#5a1a34', x - 15, y + 6, 30, 58);
        paint(ctx, '#7a2646', x - 12, y + 9, 24, 40);
        [-20, 0, 18].forEach((dx, i) => {
            paint(ctx, '#0b0f14', x + dx - 2, y - (i === 1 ? 12 : 9), 6, i === 1 ? 12 : 9);
            paint(ctx, '#f4c95d', x + dx - 1, y - (i === 1 ? 11 : 8), 4, i === 1 ? 11 : 8);
        });
        paint(ctx, '#e5555b', x, y - 8, 2, 3);
    }

    function drawHall(ctx) {
        /* stone wall */
        paint(ctx, '#161c33', 0, 0, w, ground);

        for (let y = 0, row = 0; y < ground; y += 10, row++) {
            paint(ctx, '#10152a', 0, y, w, 1);

            for (let x = (row % 2) * 11; x < w; x += 22) {
                paint(ctx, '#10152a', x, y, 1, 10);
            }
        }

        const random = randomizer(31);

        for (let i = 0; i < (w * ground) / 1500; i++) {
            const row = Math.floor((random() * ground) / 10);
            const column = Math.floor((random() * w) / 22);
            paint(ctx, '#1b2240', column * 22 + (row % 2) * 11 + 1, row * 10 + 1, 21, 9);
        }

        paint(ctx, '#2b3450', 0, 0, w, 5);
        paint(ctx, '#0b0f14', 0, 5, w, 1);

        /* the way in, with his house in the distance, and the windows */
        if (narrow) {
            drawWindow(ctx, 14, ground - 56, 28, 34, true);
        } else {
            const gate = Math.round(w * 0.07);
            drawOutside(ctx, gate, ground - 52, 44, 52, true);
            drawBanner(ctx, gate + 66, ground - 54, 32);

            for (let i = 0; i < pillars.length; i++) {
                const middle = pillars[i] + 7 + 54;

                if (middle < w - 18 && Math.abs(middle - bug - 28) > 40) {
                    drawWindow(ctx, middle - 15, ground - 92, 30, 56, false);
                }
            }
        }

        drawThrone(ctx, bug + 28);

        pillars.forEach((x) => {
            if (!narrow) {
                paint(ctx, '#0b0f14', x - 1, 6, 16, ground - 6);
                paint(ctx, '#323c5c', x, 6, 14, ground - 6);
                paint(ctx, '#465274', x + 2, 6, 3, ground - 6);
                paint(ctx, '#252d48', x + 11, 6, 3, ground - 6);
                paint(ctx, '#465274', x - 3, ground - 6, 20, 6);
                paint(ctx, '#465274', x - 3, 6, 20, 5);
            }

            /* torch */
            for (let i = 4; i > 0; i--) {
                drawDisc(ctx, 'rgba(255, 157, 61, 0.07)', x + 7, ground - 48, i * 5);
            }

            paint(ctx, '#0b0f14', x + 4, ground - 44, 7, 4);
            paint(ctx, '#c98f2b', x + 5, ground - 43, 5, 2);
            paint(ctx, '#7a4c2c', x + 6, ground - 41, 3, 8);
        });

        /* floor and carpet */
        paint(ctx, '#2a3248', 0, ground, w, h - ground);
        paint(ctx, '#56627f', 0, ground, w, 1);

        for (let y = ground + 5, row = 0; y < h; y += 8, row++) {
            paint(ctx, '#1d2438', 0, y, w, 1);

            for (let x = (row % 2) * 14; x < w; x += 28) {
                paint(ctx, '#1d2438', x, y, 1, 8);
            }
        }

        paint(ctx, '#6b1a2a', 0, ground + 7, w, 15);
        paint(ctx, '#8a2436', 0, ground + 9, w, 11);
        paint(ctx, '#c98f2b', 0, ground + 8, w, 1);
        paint(ctx, '#c98f2b', 0, ground + 20, w, 1);
    }

    function drawFlames(ctx, t) {
        pillars.forEach((x, n) => {
            [[5, 5], [5, 5], [4, 5], [3, 6], [1, 7]].forEach(([size], row) => {
                const sway = row > 1 ? Math.round(Math.sin(t * 9 + n * 2 + row)) : 0;
                paint(ctx, row < 2 ? '#ffd76b' : '#ff9d3d', x + 7 - Math.floor(size / 2) + sway, ground - 45 - row * 2, size, 2);
            });
        });
    }

    return {
        drawBack: drawHall,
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

            /* the mist comes from the bug and vanishes when he wins */
            const middle = bug + 28;
            const rings = [
                { x: middle, y: ground - 62, r: 27, speed: 0.7, size: 2.8 },
                { x: middle, y: ground - 40, r: 38, speed: 0.55 },
                { x: middle, y: ground - 18, r: 43, speed: 0.65, size: 2.2 }
            ];
            const mist = (front) => wonAt < 0 && drawMist(ctx, rings, t, (px, py, near) => near !== front);
            drawFlames(ctx, t);
            mist(false);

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

                mist(true);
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

const stories = { room: createHouse, battle: createBattle };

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

/* The trail, on the right margin: he walks down with the page and picks up one item in each section */
const trail = document.querySelector('.trail');

if (trail) {
    const walker = trail.querySelector('.walker');
    const items = [...trail.querySelectorAll('[data-item]')];
    let start = 0;
    let end = 1;
    let length = 1;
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

        walker.style.transform = `translateY(${Math.round(progress * length)}px) scaleX(${side})`;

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
        length = trail.clientHeight - walker.offsetHeight;
        stops = items.map((item) => Math.max((top(item.dataset.item) - screen * 0.35 - start) / (end - start), 0.06));
        items.forEach((item, i) => {
            item.style.transform = `translateY(${Math.round(stops[i] * length + walker.offsetHeight * 0.6)}px)`;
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
