import { CHUNK_SIZE, FLOATS_PER_VERTEX, buildChunkVertices, buildChunkIndices } from './terrain.js';

export class ChunkManager {
    constructor(gl, viewRadius = 6) {
        this.gl = gl;
        this.viewRadius = viewRadius;
        this.maxBuildsPerFrame = 2;
        this.chunks = new Map();

        const indices = buildChunkIndices();
        this.indexCount = indices.length;
        this.ibo = gl.createBuffer();
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.ibo);
        gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);

    }

    createChunk(cx ,cy) {
        const gl = this.gl;
        const vertices = buildChunkVertices(cx, cy);

        const vao = gl.createVertexArray();
        gl.bindVertexArray(vao);

        const vbo = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
        gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);

        const stride = FLOATS_PER_VERTEX * 4;
        gl.enableVertexAttribArray(0);
        gl.vertexAttribPointer(0, 3, gl.FLOAT, false, stride, 0);
        gl.enableVertexAttribArray(1);
        gl.vertexAttribPointer(1, 3, gl.FLOAT, false, stride, 3 * 4);
        gl.enableVertexAttribArray(2);
        gl.vertexAttribPointer(2, 1, gl.FLOAT, false, stride, 6 * 4);

        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.ibo);

        gl.bindVertexArray(null);
        return { vao, vbo };
    }

    deleteChunk(chunk) {
        this.gl.deleteVertexArray(chunk.vao);
        this.gl.deleteBuffer(chunk.vbo);
    }

    update(camX, camY) {
        const ccx = Math.floor(camX / CHUNK_SIZE);
        const ccz = Math.floor(camY / CHUNK_SIZE);
        const r = this.viewRadius;

        const missing = [];
        for (let dz = -r; dz <= r; dz++) {
            for (let dx = -r; dx <= r; dx++) {
                const key = `${ccx + dx},${ccz + dz}`;
                if (!this.chunks.has(key)) missing.push({ x: ccx + dx, z: ccz + dz, d: dx * dx + dz * dz });
            }
        }
        missing.sort((a, b) => a.d - b.d);

        for (const c of missing.slice(0, this.maxBuildsPerFrame)) {
            this.chunks.set(`${c.x},${c.z}`, this.createChunk(c.x, c.z));
        }

        for (const [key, chunk] of this.chunks) {
            const [x, z] = key.split(',').map(Number);
            if (Math.abs(x - ccx) > r + 1 || Math.abs(z - ccz) > r + 1) {
                this.deleteChunk(chunk);
                this.chunks.delete(key);
            }
        }
    }

    draw() {
        const gl = this.gl;
        for (const chunk of this.chunks.values()) {
            gl.bindVertexArray(chunk.vao);
            gl.drawElements(gl.TRIANGLES, this.indexCount, gl.UNSIGNED_INT, 0);
        }
        gl.bindVertexArray(null);
    }
}