import { perspective, multiply } from './math.js';
import { loadProgram } from './shaders.js';
import { FlyCamera } from './camera.js';
import { ChunkManager } from './chunks.js';
import { CHUNK_SIZE, SEA_LEVEL, getHeight } from './terrain.js';

const canvas = document.getElementById('glcanvas');
const hud = document.getElementById('hud');
const gl = canvas.getContext('webgl2');
if (!gl) throw new Error('WebGL2 wird von diesem Browser nicht unterstützt.');

function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.floor(canvas.clientWidth * dpr);
    const h = Math.floor(canvas.clientHeight * dpr);
    if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
    }
    gl.viewport(0, 0, canvas.width, canvas.height);
}

//Setup
const program = await loadProgram(gl, 'terrain');
const u = {
    viewProj:  gl.getUniformLocation(program, 'uViewProj'),
    cameraPos: gl.getUniformLocation(program, 'uCameraPos'),
    lightDir:  gl.getUniformLocation(program, 'uLightDir'),
    fogColor:  gl.getUniformLocation(program, 'uFogColor'),
    fogNear:   gl.getUniformLocation(program, 'uFogNear'),
    fogFar:    gl.getUniformLocation(program, 'uFogFar'),
    seaLevel:  gl.getUniformLocation(program, 'uSeaLevel'),
};

const SKY = [0.62, 0.78, 0.92];
const VIEW_RADIUS = 16;
const VIEW_DISTANCE = VIEW_RADIUS * CHUNK_SIZE;

const camera = new FlyCamera(canvas, [0, getHeight(0, 0) + 120, 0]);
const chunks = new ChunkManager(gl, VIEW_RADIUS);

gl.enable(gl.DEPTH_TEST);
gl.enable(gl.CULL_FACE);
gl.clearColor(SKY[0], SKY[1], SKY[2], 1);

const sun = [0.5, 0.8, 0.3];
const sl = Math.hypot(...sun);
const lightDir = sun.map((v) => v / sl);

//Render-Loop
let last = performance.now();
let fpsTime = 0, fpsFrames = 0, fps = 0;

function frame(now) {
    const dt = Math.min((now - last) / 1000, 0.1);
    last = now;

    resize();
    camera.update(dt);
    const p = camera.position;
    const ground = Math.max(getHeight(p[0], p[2]), SEA_LEVEL) + 3;
    if (p[1] < ground) p[1] = ground;
    chunks.update(camera.position[0], camera.position[2]);

    const aspect = canvas.width / canvas.height;
    const proj = perspective(Math.PI / 3, aspect, 0.5, VIEW_DISTANCE * 1.5);
    const viewProj = multiply(proj, camera.getViewMatrix());

    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.useProgram(program);
    gl.uniformMatrix4fv(u.viewProj, false, viewProj);
    gl.uniform3fv(u.cameraPos, camera.position);
    gl.uniform3fv(u.lightDir, lightDir);
    gl.uniform3fv(u.fogColor, SKY);
    gl.uniform1f(u.fogNear, VIEW_DISTANCE * 0.4);
    gl.uniform1f(u.fogFar, VIEW_DISTANCE * 0.95);
    gl.uniform1f(u.seaLevel, SEA_LEVEL);
    chunks.draw();

    fpsTime += dt; fpsFrames++;
    if (fpsTime >= 0.5) { fps = Math.round(fpsFrames / fpsTime); fpsTime = 0; fpsFrames = 0; }
    const [x, y, z] = camera.position.map((v) => v.toFixed(0));
    hud.textContent =
        `Klicken zum Steuern · WASD bewegen · Maus umsehen · E/Q hoch/runter · Shift schneller\n` +
        `Position ${x}, ${y}, ${z} · Chunks ${chunks.chunks.size} · ${fps} FPS`;

    requestAnimationFrame(frame);
}
requestAnimationFrame(frame);