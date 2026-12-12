#version 300 es
layout(location = 0) in vec3 aPosition;
layout(location = 1) in vec3 aNormal;
layout(location = 2) in float aHeigth;

uniform mat4 uViewProj;

out vec3 vWorldPos;
out vec3 vNormal;
out float vHeight;

void main() {
    vWorldPos = aPosition;
    vNormal = aNormal;
    vHeight = aHeigth;
    gl_Position = uViewProj * vec4(aPosition, 1);
}