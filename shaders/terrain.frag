#version 300 es
precision highp float;

in vec3 vWorldPos;
in vec3 vNormal;
in float vHeight;

uniform vec3 uCameraPos;
uniform vec3 uLightDir;
uniform vec3 uFogColor;
uniform float uFogNear;
uniform float uFogFar;
uniform float uSeaLevel;

out vec4 fragColor;

const vec3 DEEP_WATER = vec3(0.05, 0.18, 0.4);
const vec3 SHALLOW_WATER = vec3(0.12, 0.42, 0.62);
const vec3 SAND = vec3(0.86, 0.8, 0.56);
const vec3 GRASS = vec3(0.3, 0.58, 0.22);
const vec3 FOREST = vec3(0.13, 0.36, 0.14);
const vec3 ROCK = vec3(0.45, 0.42, 0.4);
const vec3 SNOW = vec3(0.95, 0.96, 0.98);

vec3 terrainColor(float h, float slope) {
    if (h < uSeaLevel) {
        float depth = clamp((uSeaLevel - h) / 60.0, 0.0, 1.0);
        return mix(SHALLOW_WATER, DEEP_WATER, depth);
    }

    vec3 c =SAND;
    c = mix(c, GRASS, smoothstep(uSeaLevel+ 4.0, uSeaLevel + 50.0, h));
    c = mix(c, FOREST, smoothstep(70.0, 180.0, h));
    c = mix(c, ROCK, smoothstep(200.0, 260.0, h));
    c = mix(c, SNOW, smoothstep(300.0, 330.0, h));

    float rockiness = smoothstep(0.45, 0.7, slope) * (1.0 - smoothstep(230.0, 260.0, h));
    return mix(c, ROCK, rockiness);
}

void main() {
    vec3 n = normalize(vNormal);
    float slope = 1.0 - n.y;

    vec3 base = terrainColor(vHeight, slope);

    //Lighting
    float diffuse = max(dot(n, uLightDir), 0.0);
    vec3 color = base * (0.35 + 0.75 * diffuse);

    //Fog
    float dist = distance(vWorldPos, uCameraPos);
    float fog = smoothstep(uFogNear, uFogFar, dist);
    color = mix(color, uFogColor, fog);

    fragColor = vec4(color, 1);
}