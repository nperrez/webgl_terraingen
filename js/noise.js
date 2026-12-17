function mulberry32(seed) {
    return function () {
        seed |= 0;
        seed = (seed + 0x6d2b79f5) | 0;
        let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

function fade(t) {
    return t * t * t * (t * (t * 6 - 15) + 10);
}

function lerp(a, b, t) {
    return a + t * (b - a);
}

function grad(hash, x, y) {
    switch (hash & 7) {
        case 0: return x + y;
        case 1: return -x + y;
        case 2: return x - y;
        case 3: return -x - y;
        case 4: return x;
        case 5: return -x;
        case 6: return y;
        default: return -y;
    }
}

export class PerlinNoise {
    constructor(seed = 39458) {
        const rnd = mulberry32(seed);
        const p = new Uint8Array(256);
        for (let i = 0; i < 256; i++) {
            p[i] = i;
        }
        for (let i = 255; i > 0; i--) {
            const j = Math.floor(rnd() * (i + 1));
            [p[i], p[j]] = [p[j], p[i]];
        }
        this.perm = new Uint8Array(512);
        for (let i = 0; i < 512; i++) {
            this.perm[i] = p[i & 255];
        }
    }

    noise2D(x, y) {
        const perm = this.perm;
        const xi = Math.floor(x), yi = Math.floor(y);
        const X = xi & 255, Y = yi & 255;
        const xf = x - xi, yf = y - yi;

        const u = fade(xf), v = fade(yf);

        const aa = perm[perm[X] + Y];
        const ab = perm[perm[X] + (Y + 1)];
        const ba = perm[perm[X + 1] + Y];
        const bb = perm[perm[X + 1] + (Y + 1)];

        const x1 = lerp(grad(aa, xf, yf), grad(ba, xf - 1, yf), u);
        const x2 = lerp(grad(ab, xf, yf - 1), grad(bb, xf - 1, yf - 1), u);
        return lerp(x1, x2, v);
    }

    fbm(x, y, octaves = 8, lacunarity = 2, persistence = 0.5) {
        let sum = 0, amplitude = 0.5, frequency = 1, maxAmp = 0;
        for (let i = 0; i < octaves; i++) {
            sum += amplitude * this.noise2D(x * frequency, y * frequency);
            maxAmp += amplitude;
            amplitude *= persistence;
            frequency *= lacunarity;
        }
        return sum / maxAmp;
    }
}