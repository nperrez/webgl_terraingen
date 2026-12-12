async function loadText(url) {
    const response = await fetch(url);
    if (!response.ok) {
        throw new Error(`Couldn't load Shader file: ${url} (HTTP ${response.status})`);
    }
    return response.text();
}

function compile(gl, type, source, name) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        const log = gl.getShaderInfoLog(shader);
        gl.deleteShader(shader);
        throw new Error(`Shader Error in ${name}:\n${log}`);
    }
    return shader;
}

export async function loadProgram(gl, name) {
    const vsUrl = new URL(`../shaders/${name}.vert`, import.meta.url);
    const fsUrl = new URL(`../shaders/${name}.frag`, import.meta.url);

    const [vsSource, fsSource] = await Promise.all([loadText(vsUrl), loadText(fsUrl)]);

    const program = gl.createProgram();
    gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, vsSource, `${name}.vert`));
    gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, fsSource, `${name}.frag`));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        throw new Error(`Couldn't link Shader Program ${name}: ${gl.getProgramInfoLog(program)}`);
    }
    return program;
}