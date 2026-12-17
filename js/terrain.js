import { PerlinNoise } from "./noise.js";

export const CHUNK_SIZE = 128;
export const CHUNK_RES = 64;
export const MAX_HEIGHT = 600;
export const SEA_LEVEL = 20;
const NOISE_SCALE = 0.0010;

const noise = new PerlinNoise(1234);

export function getHeight(x, y) {
    const e = noise.fbm(x * NOISE_SCALE, y * NOISE_SCALE);
    const h01 = Math.min(Math.max(e * 1.2 + 0.5, 0), 1);
    return Math.pow(h01, 1) * MAX_HEIGHT;
}

export const FLOATS_PER_VERTEX = 7;

export function buildChunkVertices(chunkX, chunkZ) {
    const step = CHUNK_SIZE / CHUNK_RES;
    const originX = chunkX * CHUNK_SIZE;
    const originZ = chunkZ * CHUNK_SIZE;

    const G = CHUNK_RES + 3;
    const heights = new Float32Array(G * G);
    for (let j = 0; j < G; j++) {
        for (let i = 0; i < G; i++) {
            heights[j * G + i] = getHeight(originX + (i -1) * step, originZ + (j - 1) * step);
        }
    }
    const H = (i, j) => heights[(j + 1) * G + (i + 1)];

    const n = CHUNK_RES + 1;
    const data = new Float32Array(n * n * FLOATS_PER_VERTEX);
    let o = 0;
    for (let j = 0; j < n; j++) {
        for (let i = 0; i < n; i++) {
            const h = H(i, j);
            const isWater = h < SEA_LEVEL;

            let nx = H(i - 1, j) - H(i + 1, j);
            let ny = step * 2;
            let nz = H(i, j - 1) - H(i, j + 1);
            if (isWater) {
                nx = 0;
                ny = 1;
                nz = 0;
            }
            const len = Math.hypot(nx, ny, nz);

            data[o++] = originX + i * step;
            data[o++] = isWater ? SEA_LEVEL : h;
            data[o++] = originZ + j * step;
            data[o++] = nx / len;
            data[o++] = ny / len;
            data[o++] = nz / len;
            data[o++] = h;
        }
    }
    return data;
}

export function buildChunkIndices() {
    const n = CHUNK_RES;
    const indices = new Uint32Array(CHUNK_RES * CHUNK_RES * 6);
    let o = 0;
    for (let j = 0; j < n; j++) {
        for (let i = 0; i < n; i++) {
            const a = j * (n + 1) + i;
            const b = a + 1;
            const c = a + n + 1;
            const d = c + 1;

            indices[o++] = a;
            indices[o++] = c;
            indices[o++] = b;
            indices[o++] = b;
            indices[o++] = c;
            indices[o++] = d;
        }
    }
    return indices;
}