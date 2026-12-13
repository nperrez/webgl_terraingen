import { lookAt } from "./math.js";

export class FlyCamera {
    constructor(canvas, position = [0, 150, 0]) {
        this.position = position;
        this.yaw = -Math.PI / 2;
        this.pitch = -0.2;
        this.speed = 60;
        this.sensitivity = 0.0025;
        this.keys = new Set();

        canvas.addEventListener('click', () => canvas.requestPointerLock());

        document.addEventListener('mousemove', (e) => {
            if (document.pointerLockElement !== canvas) return;
            this.yaw += e.movementX * this.sensitivity;
            this.pitch -= e.movementY * this.sensitivity;

            const limit = Math.PI / 2 - 0.01;
            this.pitch = Math.max(-limit, Math.min(limit, this.pitch));
        });

        window.addEventListener('keydown', (e) => this.keys.add(e.code));
        window.addEventListener('keyup', (e) => this.keys.delete(e.code));
        window.addEventListener('blur', () => this.keys.clear());
    }

    get forward() {
        const cp = Math.cos(this.pitch);
        return [Math.cos(this.yaw) * cp, Math.sin(this.pitch), Math.sin(this.yaw) * cp];
    }

    update(dt) {
        const f = this.forward;
        const right = [-Math.sin(this.yaw), 0, Math.cos(this.yaw)];

        let mx = 0;
        let my = 0;
        let mz = 0;
        const k = this.keys;
        if (k.has('KeyW')) { mx += f[0]; my += f[1]; mz += f[2]; }
        if (k.has('KeyS')) { mx -= f[0]; my -= f[1]; mz -= f[2]; }
        if (k.has('KeyD')) { mx += right[0]; mz += right[2]; }
        if (k.has('KeyA')) { mx -= right[0]; mz -= right[2]; }
        if (k.has('KeyE') || k.has('Space')) my += 1;
        if (k.has('KeyQ')) my -= 1;

        const len = Math.hypot(mx, my, mz);
        if (len > 0) {
            const boost = k.has('ShiftLeft') || k.has('ShiftRight') ? 5 : 1;
            const s = (this.speed * boost * dt) / len;
            this.position[0] += mx * s;
            this.position[1] += my * s;
            this.position[2] += mz * s;
        }
    }

    getViewMatrix() {
        const p = this.position;
        const f = this.forward;
        return lookAt(p, [p[0] + f[0], p[1] + f[1], p[2] + f[2]], [0, 1, 0]);
    }
}