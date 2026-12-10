/* eslint-disable */
// Delivered by Originkit · stack: nextjs · styling: tailwind
"use client"
import { useEffect, useRef, type CSSProperties } from "react"

/**
 * GlyphMorph: forms drawn as a grid of glowing glyphs (a rose, a snowflake, a
 * feather, a daisy, a blossom, a leaf, a ginkgo leaf, a maple leaf) that burn
 * from one into the next.
 *
 * Each form is a small 3D mesh built once; it is rasterised at two samples per
 * glyph cell and every cell picks a glyph: silhouette and overlap edges become
 * strokes along the edge, veined surfaces (leaves, feather vanes, snowflake
 * arms) become strokes along their grain, and petals step through a brightness
 * ramp ( · √ π △ = ꝏ ⊚ ). On a tap a fire front spreads from the tapped point:
 * the old form chars and burns away behind a white-orange band, sparks rise,
 * and the next form lights up in the front's wake and cools to its own colour.
 * Glow is blurred at cell resolution, so the only full-resolution work is one
 * texture lookup per pixel. A Canvas2D layer carries the readouts, the only
 * text the component draws; Font and Text Color inside the Readouts group
 * style them and show only while Readouts is on.
 *
 * @framerSupportedLayoutWidth any
 * @framerSupportedLayoutHeight any
 * @framerIntrinsicWidth 1080
 * @framerIntrinsicHeight 1350
 */

// ---------------------------------------------------------------- types

interface FontValue {
    fontFamily?: string
    fontWeight?: number | string
    fontStyle?: string
    fontSize?: number | string
    letterSpacing?: number | string
    lineHeight?: number | string
    textAlign?: string
    variant?: string
}

type Shape = "rose" | "snowflake" | "feather" | "daisy" | "blossom" | "leaf" | "ginkgo" | "maple"

export interface GlyphMorphItem {
    shape?: Shape
    /** Main colour of the form. */
    color?: string
    /** Second colour: a rose's heart, a daisy's disc, a blossom's stamens, stems and midribs. */
    accent?: string
}

export interface GlyphMorphProps {
    /** The forms, in the order they burn into each other. */
    items?: GlyphMorphItem[]
    /** Ground behind the forms. Transparent lets the page show through the glow. */
    background?: string
    /** Callouts, coordinates and the burn readout, with the Font and Text Color that style them. */
    readouts?: Partial<typeof DEFAULT_READOUTS> & { font?: FontValue; textColor?: string }
    /** How big the form draws in its frame. */
    scale?: number
    /** Height of one glyph cell in the 1080×1350 reference frame. */
    glyphSize?: number
    /** Glow, shimmer and drifting dust. */
    look?: Partial<typeof DEFAULT_LOOK>
    /** Colours and width of the burning front. */
    fire?: Partial<typeof DEFAULT_FIRE>
    placement?: Partial<typeof DEFAULT_PLACEMENT>
    /** The first form burns in from below. */
    entrance?: Partial<typeof DEFAULT_ENTRANCE>
    /** Drag to turn, hover light. */
    pointer?: Partial<typeof DEFAULT_POINTER>
    /** When and how fast a form burns into the next. */
    morph?: Partial<typeof DEFAULT_MORPH>
    /** Idle rock, turn and float. */
    motion?: Partial<typeof DEFAULT_MOTION>
    advanced?: Partial<typeof DEFAULT_ADVANCED>
    style?: CSSProperties
}

// ---------------------------------------------------------------- defaults

const SHAPES: Shape[] = ["rose", "snowflake", "feather", "daisy", "blossom", "leaf", "ginkgo", "maple"]
const SHAPE_TITLES = ["Rose", "Snowflake", "Feather", "Daisy", "Blossom", "Leaf", "Ginkgo", "Maple"]
const DEFAULT_ITEMS: Required<GlyphMorphItem>[] = [
    { shape: "rose", color: "#e0406a", accent: "#7a0e2a" },
    { shape: "snowflake", color: "#cfe4ff", accent: "#ffffff" },
    { shape: "feather", color: "#d7dbe2", accent: "#3fa7c9" },
    { shape: "daisy", color: "#f7f3ea", accent: "#f2c43a" },
    { shape: "blossom", color: "#f7c5d3", accent: "#e0607e" },
    { shape: "leaf", color: "#5c9a24", accent: "#b9d94a" },
    { shape: "ginkgo", color: "#e8b630", accent: "#9cba3a" },
    { shape: "maple", color: "#d4471c", accent: "#f2c03a" },
]
const DEFAULT_FONT: FontValue = {
    fontFamily: "Share Tech Mono",
    fontWeight: 400,
    fontStyle: "normal",
    fontSize: 26,
    letterSpacing: "0.02em",
    lineHeight: "0.95em",
}
const DEFAULT_READOUTS = { show: true, tags: 1, every: 3.5 }
const DEFAULT_LOOK = { glow: 5, shimmer: 4, dust: 3 }
const DEFAULT_FIRE = { core: "#fff4d6", flame: "#ff7a1a", ember: "#a01808", band: 5 }
const DEFAULT_PLACEMENT = { x: 0, y: 0, angle: 0, tilt: 0 }
const DEFAULT_ENTRANCE = { animate: true, delay: 0.3 }
const DEFAULT_POINTER = { drag: true, light: 6 }
const DEFAULT_MORPH = { auto: false, every: 6, time: 2.6, onTap: "next" as "next" | "none" }
const DEFAULT_MOTION = { rock: 4, turn: 0, float: 3 }
const DEFAULT_ADVANCED = {
    fov: 26,
    elevation: 6,
    glyphAspect: 0.742,
    edgeDepth: 0.35,
    exposure: 1,
    reach: 150,
    maxDpr: 2,
}

type Readouts = typeof DEFAULT_READOUTS
type Look = typeof DEFAULT_LOOK
type Fire = typeof DEFAULT_FIRE
type Placement = typeof DEFAULT_PLACEMENT
type Entrance = typeof DEFAULT_ENTRANCE
type Pointer = typeof DEFAULT_POINTER
type Morph = typeof DEFAULT_MORPH
type Motion = typeof DEFAULT_MOTION
type Advanced = typeof DEFAULT_ADVANCED

interface Settings {
    items: GlyphMorphItem[]
    background: string
    font: FontValue
    textColor: string
    readouts: Readouts
    scale: number
    glyphSize: number
    look: Look
    fire: Fire
    placement: Placement
    entrance: Entrance
    pointer: Pointer
    morph: Morph
    motion: Motion
    advanced: Advanced
}


// ---------------------------------------------------------------- constants

/** Reference frame: the 4:5 portrait the composition is laid out in. */
const REF_W = 1080
const REF_H = 1350
const REF_ASPECT = REF_W / REF_H
const FRAME_MS = 1000 / 60
/** Visible height (world units) at the form's centre. */
const VIEW_H = 12
/** Every form is fitted into this half-height and half-width (world units). */
const FIT_H = 4.7
const FIT_W = 3.9
/** Scene colours are stored ×SCENE_GAIN in 8-bit targets so highlights above 1 survive. */
const SCENE_GAIN = 0.6
/** Where the new form lights up, behind the burning edge of the old one (share of the frame height). */
const REVEAL_LAG = 0.1
/** How deep the charred rim of the old form runs behind its burning edge. */
const CHAR_DEPTH = 0.035
const STRIDE = 12 // pos3 nrm3 tan3 (u, v, part)

// Glyph atlas: 0 blank, 1 ·, 2 -, 3 |, 4 /, 5 —, 6 \, 7 ‖, 8 ⫽, 9 =, 10 ⑊,
// 11 √, 12 π, 13 △, 14 ×, 15 ꝏ, 16 ▯, 17 ⊚, 18 ●, 19 ◎. Line glyphs come in
// four orientations, single (5 4 3 6) and double (9 8 7 10).
const GLYPHS = 20

// ---------------------------------------------------------------- shaders

const SCENE_VS = `#version 300 es
layout(location=0) in vec3 aP;
layout(location=1) in vec3 aN;
layout(location=2) in vec3 aT;
layout(location=3) in vec3 aX;
uniform mat4 uVP;
uniform mat4 uM;
uniform vec2 uFbo;
out vec3 vN;
out vec3 vW;
out vec3 vX;
out vec3 vO;
out vec2 vG;
out float vD;
void main() {
    vec4 w = uM * vec4(aP, 1.0);
    vec4 c = uVP * w;
    vec4 c2 = uVP * (uM * vec4(aP + aT * 0.05, 1.0));
    vec2 d = (c2.xy / c2.w - c.xy / c.w) * uFbo;
    float a = atan(d.y, d.x + 1e-9);
    vG = vec2(cos(2.0 * a), sin(2.0 * a));
    vN = mat3(uM) * aN;
    vW = w.xyz;
    vX = aX;
    vO = aP;
    vD = c.w;
    gl_Position = c;
}`

// Parts: 0 petal, 1 accent surface, 2 petal shading from accent (base) to colour (edge),
// 3 stem / midrib / rachis, 4 veined surface drawn as strokes along its grain.
const SCENE_FS = `#version 300 es
precision highp float;
in vec3 vN;
in vec3 vW;
in vec3 vX;
in vec3 vO;
in vec2 vG;
in float vD;
uniform vec3 uEye;
uniform vec3 uKey;
uniform vec3 uColor;
uniform vec3 uAccent;
uniform vec3 uCore;
uniform vec3 uFlame;
uniform vec3 uEmber;
uniform vec2 uPtr;
uniform vec2 uFboPx;
uniform float uPtrAmt;
uniform float uPtrR;
uniform float uDepth0;
uniform float uGain;
uniform float uExpo;
uniform float uTime;
uniform int uRole;
uniform vec2 uBurnO;
uniform float uBurnR;
uniform float uBurnW;
uniform float uSdev;
layout(location=0) out vec4 o0;
layout(location=1) out vec4 o1;
float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float vnoise(vec2 p) {
    vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p) { return vnoise(p) * 0.55 + vnoise(p * 2.13 + 7.3) * 0.3 + vnoise(p * 4.37 + 1.7) * 0.15; }
void main() {
    // The fire front: distance from where the burn started, roughened so it eats in tongues.
    float heat = 0.0;
    float charr = 0.0;
    if (uRole > 0) {
        vec2 d = (gl_FragCoord.xy - uBurnO) * uFboPx / uSdev;
        float f = length(d) + (fbm(vO.xy * 0.85 + vO.z * 0.4 + vec2(0.0, -uTime * 0.35)) - 0.5) * 0.5;
        if (uRole == 1) {
            float e = f - uBurnR;
            if (e < -${CHAR_DEPTH}) discard;
            if (e < 0.0) charr = 1.0;
            else heat = 1.0 - smoothstep(0.0, uBurnW, e);
        } else {
            float e = (uBurnR - ${REVEAL_LAG}) - f;
            if (e < 0.0) discard;
            heat = (1.0 - smoothstep(0.0, uBurnW * 1.2, e)) * 0.95;
        }
    }
    vec3 V = normalize(uEye - vW);
    vec3 N = normalize(vN);
    if (dot(N, V) < 0.0) N = -N;
    float part = vX.z;
    float u = vX.x;
    float v = vX.y;
    float mot = vnoise(vec2(u * 11.0, v * 6.0)) * 0.6 + vnoise(vec2(u * 29.0, v * 17.0)) * 0.4;
    vec3 alb;
    if (part < 0.5) alb = uColor * (0.55 + 0.75 * mot);
    else if (part < 1.5) alb = uAccent * (0.5 + 0.9 * vnoise(vO.xy * 9.0));
    else if (part < 2.5) alb = mix(uAccent, uColor, smoothstep(0.0, 0.55, u)) * (0.6 + 0.65 * mot);
    else if (part < 3.5) alb = mix(uColor, uAccent, 0.55) * 0.9;
    else alb = uColor * (0.5 + 0.7 * mot) * mix(1.0, 0.75, smoothstep(0.85, 1.0, abs(v)));
    float wrap = 0.5 + 0.5 * dot(N, uKey);
    float ndl = max(dot(N, uKey), 0.0);
    float fres = pow(1.0 - max(dot(N, V), 0.0), 2.0);
    vec3 H = normalize(uKey + V);
    float spec = pow(max(dot(N, H), 0.0), 18.0);
    vec3 hi = mix(uColor, vec3(1.0), 0.7);
    vec3 c = alb * (0.06 + 1.0 * pow(wrap, 2.6) + 0.35 * ndl) + hi * (spec * 0.55 + fres * 0.22);
    vec2 pd = (gl_FragCoord.xy - uPtr) * uFboPx / uPtrR;
    float pl = uPtrAmt * exp(-dot(pd, pd));
    vec3 iri = 0.5 + 0.5 * cos(6.2831 * (vec3(0.0, 0.33, 0.67) + dot(N, V) * 1.3 + u * 0.6));
    c += pl * (mix(hi, iri, 0.55) * 0.85 + c * 0.6);
    c *= uExpo;
    float partOut = part;
    if (charr > 0.0) {
        // Charred rim: dim embers breathing in the dark.
        c = uEmber * (0.25 + 0.55 * vnoise(vO.xy * 6.0 + uTime * 2.0));
        partOut = 0.0;
    } else if (heat > 0.0) {
        vec3 fire = heat < 0.55 ? mix(uEmber, uFlame, heat / 0.55) : mix(uFlame, uCore, (heat - 0.55) / 0.45);
        float flick = 0.7 + 0.6 * vnoise(vO.xy * 3.0 + vec2(0.0, -uTime * 3.0));
        c = mix(c, fire * (0.7 + 1.3 * heat) * flick, smoothstep(0.0, 0.3, heat));
        if (heat > 0.25) partOut = 0.0;
    }
    o0 = vec4(min(c * uGain, vec3(1.0)), 1.0);
    o1 = vec4(vG * 0.5 + 0.5, clamp((vD - uDepth0) / 16.0 + 0.5, 0.0, 1.0), partOut / 5.0);
}`

const QUAD_VS = `#version 300 es
void main() {
    vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
    gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`

// One fragment per glyph cell: which glyph, and in what colour.
const CELL_FS = `#version 300 es
precision highp float;
precision highp int;
uniform sampler2D uS0;
uniform sampler2D uS1;
uniform sampler2D uHalo;
uniform ivec2 uGrid;
uniform float uTime;
uniform float uShim;
uniform float uDust;
uniform float uEdgeD;
uniform float uCellAsp;
uniform float uGain;
uniform vec2 uPtrC;
uniform float uPtrAmt;
uniform float uPtrR;
out vec4 o;
const float PI = 3.14159265;
float h12(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
int lineG(float a, bool dbl) {
    a = mod(a, PI);
    int k = int(floor(a / (PI * 0.25) + 0.5)) % 4;
    if (dbl) return k == 0 ? 9 : k == 1 ? 8 : k == 2 ? 7 : 10;
    return k == 0 ? 5 : k == 1 ? 4 : k == 2 ? 3 : 6;
}
void main() {
    ivec2 c = ivec2(gl_FragCoord.xy);
    ivec2 b = c * 2;
    ivec2 hi = uGrid * 2 - 1;
    float cv[16];
    for (int j = 0; j < 4; j++)
        for (int i = 0; i < 4; i++)
            cv[j * 4 + i] = texelFetch(uS0, clamp(b + ivec2(i - 1, j - 1), ivec2(0), hi), 0).a;
    float gx = 0.0, gy = 0.0;
    for (int k = 0; k < 4; k++) {
        float w = (k == 1 || k == 2) ? 2.0 : 1.0;
        gx += w * (cv[k * 4 + 2] + cv[k * 4 + 3] - cv[k * 4] - cv[k * 4 + 1]);
        gy += w * (cv[8 + k] + cv[12 + k] - cv[k] - cv[4 + k]);
    }
    float inner = (cv[5] + cv[6] + cv[9] + cv[10]) * 0.25;
    vec3 col = vec3(0.0);
    vec2 gr = vec2(0.0);
    float dmin = 1.0, dmax = 0.0, mat = 0.0, ws = 0.0;
    vec4 dd = vec4(0.0);
    for (int k = 0; k < 4; k++) {
        ivec2 p = b + ivec2(k & 1, k >> 1);
        vec4 a = texelFetch(uS0, p, 0);
        vec4 s = texelFetch(uS1, p, 0);
        dd[k] = s.z;
        if (a.a > 0.5) {
            col += a.rgb;
            gr += s.xy * 2.0 - 1.0;
            dmin = min(dmin, s.z);
            dmax = max(dmax, s.z);
            mat = max(mat, s.w);
            ws += 1.0;
        }
    }
    vec2 pc = (vec2(c) + 0.5 - uPtrC) * vec2(uCellAsp, 1.0) / uPtrR;
    float hv = uPtrAmt * exp(-dot(pc, pc));
    vec2 cf = vec2(c);
    float rate = uShim + hv * 14.0;
    float seed = h12(cf * 1.7 + 3.1);
    float tick = floor(uTime * rate + seed * 13.0);
    float hs = h12(cf + tick * vec2(17.31, 9.13));
    float h2 = h12(cf * 1.31 + tick * vec2(5.17, 13.7) + 41.0);
    int g = 0;
    vec3 tint = vec3(0.0);
    if (ws < 0.5 || inner < 0.12) {
        // Dust: sparse glyphs in the glow around the plant, drifting upward.
        vec3 halo = texelFetch(uHalo, c, 0).rgb;
        float hl = max(halo.r, max(halo.g, halo.b));
        if (uDust > 0.0 && hl > 0.012) {
            float col0 = h12(vec2(cf.x, 7.0));
            vec2 q = vec2(cf.x, cf.y - floor(uTime * (1.2 + col0 * 1.4) + col0 * 9.0));
            float pr = uDust * 0.011 * smoothstep(0.012, 0.18, hl);
            float hq = h12(q * 1.13 + 0.5);
            if (hq < pr) {
                g = hq < pr * 0.12 ? 17 : (hq < pr * 0.25 ? 12 : 1);
                tint = halo / max(hl, 1e-4) * (0.55 + 0.4 * h12(q + 9.0));
            }
        }
        o = vec4(tint, float(g) / 255.0);
        return;
    }
    col /= ws * uGain;
    gr /= ws;
    float ga = 0.5 * atan(gr.y, gr.x + 1e-9);
    float mx = max(col.r, max(col.g, col.b));
    float L = 0.6 * mx + 0.4 * dot(col, vec3(0.3, 0.5, 0.2));
    vec3 hue = col / max(mx, 1e-3);
    float gl = length(vec2(gx, gy)) / 12.0;
    bool sil = inner < 0.9 && gl > 0.22;
    bool dedge = (dmax - dmin) * 16.0 > uEdgeD;
    float br;
    if (sil) {
        g = lineG(atan(gy, gx) + PI * 0.5, inner > 0.55);
        br = L * 0.95 + 0.1;
    } else if (dedge) {
        float ex = (dd[1] + dd[3]) - (dd[0] + dd[2]);
        float ey = (dd[2] + dd[3]) - (dd[0] + dd[1]);
        g = lineG(atan(ey, ex) + PI * 0.5, false);
        br = L * 1.1 + 0.12;
    } else if (mat > 0.55) {
        float r = L * 1.3 + (hs - 0.5) * 0.3;
        if (r < 0.12) g = h2 < 0.4 ? 1 : 0;
        else if (h2 < 0.05) g = h2 < 0.025 ? 12 : 13;
        else g = lineG(ga, r > 0.38);
        br = L;
    } else {
        float r = L * 1.3 + (hs - 0.5) * 0.45 + hv * 0.25;
        if (r < 0.1) g = h2 < 0.35 ? 1 : 0;
        else if (r < 0.22) g = h2 < 0.4 ? 1 : (h2 < 0.7 ? 2 : lineG(ga, false));
        else if (r < 0.36) { int k = int(h2 * 5.0); g = k == 0 ? 11 : k == 1 ? 12 : k == 2 ? 13 : k == 3 ? 14 : lineG(ga, false); }
        else if (r < 0.5) { int k = int(h2 * 4.0); g = k == 0 ? 9 : k == 1 ? lineG(ga, true) : k == 2 ? 11 : 12; }
        else if (r < 0.66) { int k = int(h2 * 4.0); g = k < 2 ? 15 : k == 2 ? 9 : 16; }
        else if (r < 0.8) g = h2 < 0.55 ? 17 : (h2 < 0.85 ? 15 : 19);
        else g = h2 < 0.7 ? 17 : (h2 < 0.85 ? 18 : 19);
        br = L;
    }
    float hj = h12(cf * 0.73 + tick * 0.37 + 5.0);
    // Neighbouring glyphs differ in brightness, so a lit petal sparkles rather than glows flat.
    br *= 0.5 + 0.95 * h12(cf * 2.11 + tick * 0.53 + 17.0);
    vec3 jit = hj < 0.2 ? vec3(0.75, 1.12, 1.15) : (hj > 0.85 ? vec3(1.12, 0.85, 1.05) : vec3(1.0));
    tint = mix(hue * jit, vec3(1.0), smoothstep(0.85, 1.6, br) * 0.3) * (0.14 + 0.6 * br) * (1.0 + hv * 0.5);
    o = vec4(tint, float(g) / 255.0);
}`

const BLUR_FS = `#version 300 es
precision highp float;
uniform sampler2D uSrc;
uniform vec2 uOut;
uniform vec2 uStep;
out vec4 o;
void main() {
    vec2 uv = gl_FragCoord.xy / uOut;
    vec3 s = texture(uSrc, uv).rgb * 0.2042;
    s += (texture(uSrc, uv + uStep).rgb + texture(uSrc, uv - uStep).rgb) * 0.1802;
    s += (texture(uSrc, uv + uStep * 2.0).rgb + texture(uSrc, uv - uStep * 2.0).rgb) * 0.1238;
    s += (texture(uSrc, uv + uStep * 3.0).rgb + texture(uSrc, uv - uStep * 3.0).rgb) * 0.0663;
    s += (texture(uSrc, uv + uStep * 4.0).rgb + texture(uSrc, uv - uStep * 4.0).rgb) * 0.0276;
    o = vec4(s, 1.0);
}`

const FINAL_FS = `#version 300 es
precision highp float;
precision highp int;
uniform sampler2D uCells;
uniform sampler2D uAtlas;
uniform sampler2D uG1;
uniform sampler2D uG2;
uniform ivec2 uGrid;
uniform ivec2 uCell;
uniform vec2 uRes;
uniform vec2 uGridPx;
uniform float uGlowA;
uniform float uGlowB;
uniform int uSplit;
out vec4 o;
void main() {
    vec2 dp = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
    ivec2 ct = ivec2(dp) / uCell;
    ivec2 cc = ivec2(ct.x, uGrid.y - 1 - ct.y);
    vec4 B = texelFetch(uCells, cc, 0);
    int gi = int(B.a * 255.0 + 0.5);
    ivec2 lp = ivec2(dp) - ct * uCell;
    vec3 ink = vec3(0.0);
    if (gi > 0) {
        int x0 = gi * uCell.x;
        // A one-pixel colour split across each glyph, as through a cheap lens.
        ink.r = texelFetch(uAtlas, ivec2(x0 + clamp(lp.x - uSplit, 0, uCell.x - 1), lp.y), 0).r;
        ink.g = texelFetch(uAtlas, ivec2(x0 + lp.x, lp.y), 0).r;
        ink.b = texelFetch(uAtlas, ivec2(x0 + clamp(lp.x + uSplit, 0, uCell.x - 1), lp.y), 0).r;
    }
    vec2 tuv = vec2(dp.x, uGridPx.y - dp.y) / uGridPx;
    vec3 glow = texture(uG1, tuv).rgb * uGlowA + texture(uG2, tuv).rgb * uGlowB;
    float gy = dot(glow, vec3(0.3, 0.5, 0.2));
    glow = max(mix(vec3(gy), glow, 1.5), 0.0);
    // Stroke centres run hot toward white; the halo keeps the cell's colour.
    float lum = max(B.r, max(B.g, B.b));
    float core = ink.g * ink.g * ink.g;
    vec3 col = B.rgb * ink * 1.15 + vec3(lum) * core * 0.45 + glow;
    col = 1.0 - exp(-col * 1.15);
    float a = clamp(max(col.r, max(col.g, col.b)), 0.0, 1.0);
    o = vec4(col, a);
}`

// ---------------------------------------------------------------- helpers

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const DEG = Math.PI / 180
const num = (v: unknown, d: number) => (typeof v === "number" && isFinite(v) ? v : d)

const rgbCache = new Map<string, [number, number, number]>()
let probe: CanvasRenderingContext2D | null = null
function rgbOf(c: string): [number, number, number] {
    const hit = rgbCache.get(c)
    if (hit) return hit
    let src = String(c || "").trim()
    if (src.startsWith("var(") && src.includes(",")) src = src.slice(src.indexOf(",") + 1, src.lastIndexOf(")")).trim()
    let out: [number, number, number] = [1, 1, 1]
    if (!probe) probe = document.createElement("canvas").getContext("2d")
    if (probe) {
        probe.fillStyle = "#ffffff"
        probe.fillStyle = src
        const s = String(probe.fillStyle)
        if (s[0] === "#") {
            const n = parseInt(s.slice(1, 7), 16)
            out = [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]
        } else {
            const m = s.match(/[\d.]+/g)
            if (m && m.length >= 3) out = [+m[0] / 255, +m[1] / 255, +m[2] / 255]
        }
    }
    rgbCache.set(c, out)
    return out
}
const rgba = (c: [number, number, number], a: number) =>
    `rgba(${Math.round(c[0] * 255)},${Math.round(c[1] * 255)},${Math.round(c[2] * 255)},${a})`

function mulberry(seed: number) {
    let a = seed | 0 || 1
    return () => {
        a = (a + 0x6d2b79f5) | 0
        let t = Math.imul(a ^ (a >>> 15), 1 | a)
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296
    }
}

// ---- fonts

/** Framer sends sizes as numbers or CSS strings; em, % and bare line heights are relative to the size. */
function fontLen(v: unknown, size: number, fallback: number, bareIsEm: boolean): number {
    if (typeof v === "number" && isFinite(v)) return bareIsEm ? v * size : v
    if (typeof v !== "string" || !v.trim()) return fallback
    const n = parseFloat(v)
    if (!isFinite(n)) return fallback
    if (/r?em\s*$/i.test(v)) return n * size
    if (/%\s*$/.test(v)) return (n / 100) * size
    if (/px\s*$/i.test(v)) return n
    return bareIsEm ? n * size : n
}
const VARIANT_WEIGHTS: Record<string, number> = {
    thin: 100, hairline: 100, extralight: 200, ultralight: 200, light: 300, regular: 400, normal: 400,
    medium: 500, semibold: 600, demibold: 600, bold: 700, extrabold: 800, ultrabold: 800, black: 900, heavy: 900,
}
function familyOf(f: FontValue): string {
    const fam = typeof f.fontFamily === "string" ? f.fontFamily.trim() : ""
    return fam || (DEFAULT_FONT.fontFamily as string)
}
function weightOf(f: FontValue): number {
    const w = Number(f.fontWeight)
    if (isFinite(w) && w > 0) return clamp(Math.round(w), 100, 900)
    const v = typeof f.variant === "string" ? f.variant.toLowerCase().replace(/[\s-]|italic/g, "") : ""
    return VARIANT_WEIGHTS[v] ?? 400
}
function italicOf(f: FontValue): boolean {
    return f.fontStyle === "italic" || (typeof f.variant === "string" && /italic/i.test(f.variant))
}
function fontCss(f: FontValue, px: number): string {
    const fam = familyOf(f)
    const famCss = /[,"']/.test(fam) ? fam : `"${fam}"`
    return `${italicOf(f) ? "italic" : "normal"} ${weightOf(f)} ${px}px ${famCss}, "Share Tech Mono", ui-monospace, Menlo, Consolas, monospace`
}

const requestedFonts = new Set<string>()
/**
 * Framer loads a font picked in its panel itself; a Next.js page does not. Ask
 * Google Fonts for the exact weight and italic axis, wait for the stylesheet,
 * *then* load the face (loading first resolves empty and never retries).
 */
function ensureFont(doc: Document, f: FontValue, onReady: () => void): void {
    const fam = familyOf(f)
    const fonts = doc.fonts
    if (!fonts || /[,"']/.test(fam) || /^(serif|sans-serif|monospace|system-ui|cursive|fantasy)$/i.test(fam)) {
        onReady()
        return
    }
    const css = fontCss(f, 40)
    const load = () => fonts.load(css, "X -0.04 Y 0.72 #150").then(onReady, onReady)
    const w = weightOf(f)
    const it = italicOf(f)
    const key = `${fam}|${w}|${it}`
    let registered = false
    fonts.forEach((face) => {
        if (face.family.replace(/^["']|["']$/g, "") !== fam || (face.style === "italic") !== it) return
        const [lo, hi = lo] = String(face.weight).split(/\s+/).map(Number)
        if (w >= lo && w <= hi) registered = true
    })
    if (registered || requestedFonts.has(key)) {
        load()
        return
    }
    requestedFonts.add(key)
    const link = doc.createElement("link")
    link.rel = "stylesheet"
    link.href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(fam).replace(/%20/g, "+")}:ital,wght@${it ? 1 : 0},${w}&display=swap`
    link.onload = load
    link.onerror = onReady
    doc.head.appendChild(link)
}

// ---- matrices (column-major, as WebGL reads them)

function mul4(o: Float32Array, a: Float32Array, b: Float32Array) {
    for (let c = 0; c < 4; c++) {
        const b0 = b[c * 4], b1 = b[c * 4 + 1], b2 = b[c * 4 + 2], b3 = b[c * 4 + 3]
        for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b0 + a[4 + r] * b1 + a[8 + r] * b2 + a[12 + r] * b3
    }
}
function lookAt(o: Float32Array, ex: number, ey: number, ez: number, tx: number, ty: number, tz: number) {
    let zx = ex - tx, zy = ey - ty, zz = ez - tz
    let l = Math.hypot(zx, zy, zz) || 1
    zx /= l; zy /= l; zz /= l
    let xx = zz, xy = 0, xz = -zx // cross(up=(0,1,0), z)
    l = Math.hypot(xx, xy, xz) || 1
    xx /= l; xy /= l; xz /= l
    const yx = zy * xz - zz * xy, yy = zz * xx - zx * xz, yz = zx * xy - zy * xx
    o[0] = xx; o[1] = yx; o[2] = zx; o[3] = 0
    o[4] = xy; o[5] = yy; o[6] = zy; o[7] = 0
    o[8] = xz; o[9] = yz; o[10] = zz; o[11] = 0
    o[12] = -(xx * ex + xy * ey + xz * ez)
    o[13] = -(yx * ex + yy * ey + yz * ez)
    o[14] = -(zx * ex + zy * ey + zz * ez)
    o[15] = 1
}

// ---------------------------------------------------------------- glyph atlas

/**
 * Glyphs are drawn as strokes rather than typeset, so every device shows the
 * same marks and they land on whole device pixels at any cell size.
 */
function drawAtlas(cv: HTMLCanvasElement, cw: number, ch: number) {
    cv.width = cw * GLYPHS
    cv.height = ch
    const c = cv.getContext("2d")
    if (!c) return
    c.fillStyle = "#000"
    c.fillRect(0, 0, cv.width, ch)
    c.strokeStyle = "#fff"
    c.fillStyle = "#fff"
    const lw = Math.max(1.2, cw * 0.24)
    c.lineWidth = lw
    // A tight halo baked into each glyph, so strokes glow without a full-res blur.
    c.shadowColor = "rgba(255,255,255,0.5)"
    c.shadowBlur = Math.max(1, cw * 0.18)
    c.lineCap = "butt"
    c.lineJoin = "miter"
    for (let i = 1; i < GLYPHS; i++) {
        const ox = i * cw
        const X = (f: number) => ox + f * cw
        const Y = (f: number) => f * ch
        const line = (x0: number, y0: number, x1: number, y1: number) => {
            c.beginPath()
            c.moveTo(X(x0), Y(y0))
            c.lineTo(X(x1), Y(y1))
            c.stroke()
        }
        const ring = (x: number, y: number, r: number) => {
            c.beginPath()
            c.arc(X(x), Y(y), r, 0, Math.PI * 2)
            c.stroke()
        }
        c.save()
        c.beginPath()
        c.rect(ox, 0, cw, ch)
        c.clip()
        switch (i) {
            case 1: // ·
                c.fillRect(Math.round(X(0.5) - lw / 2), Math.round(Y(0.56) - lw / 2), lw, lw)
                break
            case 2: // -
                line(0.3, 0.55, 0.7, 0.55)
                break
            case 3: // |
                line(0.5, 0.1, 0.5, 0.9)
                break
            case 4: // /
                line(0.15, 0.9, 0.85, 0.1)
                break
            case 5: // —
                line(0.04, 0.52, 0.96, 0.52)
                break
            case 6: // \
                line(0.15, 0.1, 0.85, 0.9)
                break
            case 7: // ‖
                line(0.33, 0.1, 0.33, 0.9)
                line(0.67, 0.1, 0.67, 0.9)
                break
            case 8: // ⫽
                line(0.02, 0.86, 0.5, 0.14)
                line(0.5, 0.86, 0.98, 0.14)
                break
            case 9: // =
                line(0.08, 0.4, 0.92, 0.4)
                line(0.08, 0.64, 0.92, 0.64)
                break
            case 10: // ⑊
                line(0.02, 0.14, 0.5, 0.86)
                line(0.5, 0.14, 0.98, 0.86)
                break
            case 11: // √
                c.beginPath()
                c.moveTo(X(0.1), Y(0.56))
                c.lineTo(X(0.28), Y(0.5))
                c.lineTo(X(0.46), Y(0.84))
                c.lineTo(X(0.72), Y(0.16))
                c.lineTo(X(0.94), Y(0.16))
                c.stroke()
                break
            case 12: // π
                line(0.1, 0.32, 0.9, 0.32)
                line(0.34, 0.32, 0.3, 0.84)
                c.beginPath()
                c.moveTo(X(0.66), Y(0.32))
                c.lineTo(X(0.66), Y(0.76))
                c.quadraticCurveTo(X(0.68), Y(0.86), X(0.86), Y(0.82))
                c.stroke()
                break
            case 13: // △
                c.beginPath()
                c.moveTo(X(0.5), Y(0.24))
                c.lineTo(X(0.88), Y(0.8))
                c.lineTo(X(0.12), Y(0.8))
                c.closePath()
                c.stroke()
                break
            case 14: // ×
                line(0.2, 0.32, 0.8, 0.8)
                line(0.8, 0.32, 0.2, 0.8)
                break
            case 15: // ꝏ
                ring(0.29, 0.6, Math.max(1, cw * 0.19))
                ring(0.71, 0.6, Math.max(1, cw * 0.19))
                break
            case 16: // ▯
                c.strokeRect(X(0.24), Y(0.24), cw * 0.52, ch * 0.58)
                break
            case 17: // ⊚
                ring(0.5, 0.55, Math.max(1.2, cw * 0.36))
                c.beginPath()
                c.arc(X(0.5), Y(0.55), Math.max(0.8, cw * 0.17), 0, Math.PI * 2)
                c.fill()
                break
            case 18: // ●
                c.beginPath()
                c.arc(X(0.5), Y(0.55), Math.max(1, cw * 0.27), 0, Math.PI * 2)
                c.fill()
                break
            case 19: // ◎
                ring(0.5, 0.55, Math.max(1.2, cw * 0.4))
                ring(0.5, 0.55, Math.max(0.8, cw * 0.18))
                break
        }
        c.restore()
    }
}


// ---------------------------------------------------------------- forms

interface Mesh {
    verts: Float32Array
    index: Uint32Array
    /** Index range of each shape, in SHAPES order. */
    first: number[]
    count: number[]
    /** Callout spots of each shape (x y z triples, object space). */
    anchors: number[][]
    /** Left and right edge points of each shape at mid height (x y z ×2). */
    sides: number[][]
}

/**
 * Builds every form once, in object space, fitted into ±FIT_W × ±FIT_H and
 * facing +z (the camera). The forms never change shape; only their pose moves.
 */
function buildForms(): Mesh {
    const V: number[] = []
    const I: number[] = []
    const first: number[] = []
    const count: number[] = []
    const anchors: number[][] = []
    const sides: number[][] = []
    const gp = new Float64Array(80 * 80 * 3)
    let shapeStart = 0
    let anc: number[] = []

    function emit(nu: number, nv: number, part: number) {
        const W = nv + 1
        const n0 = V.length / STRIDE
        for (let i = 0; i <= nu; i++) {
            const i0 = Math.max(0, i - 1), i1 = Math.min(nu, i + 1)
            for (let j = 0; j <= nv; j++) {
                const j0 = Math.max(0, j - 1), j1 = Math.min(nv, j + 1)
                const a = (i0 * W + j) * 3, b = (i1 * W + j) * 3, c = (i * W + j0) * 3, d = (i * W + j1) * 3
                const ux = gp[b] - gp[a], uy = gp[b + 1] - gp[a + 1], uz = gp[b + 2] - gp[a + 2]
                const vx = gp[d] - gp[c], vy = gp[d + 1] - gp[c + 1], vz = gp[d + 2] - gp[c + 2]
                let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx
                let l = Math.hypot(nx, ny, nz) || 1
                nx /= l; ny /= l; nz /= l
                l = Math.hypot(ux, uy, uz) || 1
                const p = (i * W + j) * 3
                V.push(gp[p], gp[p + 1], gp[p + 2], nx, ny, nz, ux / l, uy / l, uz / l, i / nu, (j / nv) * 2 - 1, part)
            }
        }
        for (let i = 0; i < nu; i++)
            for (let j = 0; j < nv; j++) {
                const a = n0 + i * W + j, b = a + W
                I.push(a, b, a + 1, a + 1, b, b + 1)
            }
    }
    const anchorAt = (i: number, j: number, nv: number) => {
        const o = (i * (nv + 1) + j) * 3
        anc.push(gp[o], gp[o + 1], gp[o + 2])
    }

    // quadratic Bézier point and unit tangent
    const B = new Float64Array(6)
    function bez(P: number[], u: number) {
        const a = (1 - u) * (1 - u), b = 2 * (1 - u) * u, c = u * u
        for (let k = 0; k < 3; k++) B[k] = a * P[k] + b * P[k + 3] + c * P[k + 6]
        let tx = 2 * (1 - u) * (P[3] - P[0]) + 2 * u * (P[6] - P[3])
        let ty = 2 * (1 - u) * (P[4] - P[1]) + 2 * u * (P[7] - P[4])
        let tz = 2 * (1 - u) * (P[5] - P[2]) + 2 * u * (P[8] - P[5])
        const l = Math.hypot(tx, ty, tz) || 1
        tx /= l; ty /= l; tz /= l
        B[3] = tx; B[4] = ty; B[5] = tz
    }

    function tube(P: number[], r0: number, r1: number, nu: number, nv: number, part: number) {
        const W = nv + 1
        for (let i = 0; i <= nu; i++) {
            const u = i / nu
            bez(P, u)
            const tx = B[3], ty = B[4], tz = B[5]
            let sx = ty, sy = -tx
            const l = Math.hypot(sx, sy) || 1
            sx /= l; sy /= l
            const bx = -tz * sy, by = tz * sx, bz = tx * sy - ty * sx
            const r = r0 + (r1 - r0) * u
            for (let j = 0; j <= nv; j++) {
                const a = (j / nv) * Math.PI * 2, ca = Math.cos(a) * r, sa = Math.sin(a) * r
                const o = (i * W + j) * 3
                gp[o] = B[0] + sx * ca + bx * sa
                gp[o + 1] = B[1] + sy * ca + by * sa
                gp[o + 2] = B[2] + bz * sa
            }
        }
        emit(nu, nv, part)
    }

    /** A strap along a curve, facing +z, with a raised ridge; tapers to a point when `taper`. */
    function strap(P: number[], w0: number, ridge: number, taper: boolean, nu: number, part: number) {
        const nv = 2, W = nv + 1
        for (let i = 0; i <= nu; i++) {
            const u = i / nu
            bez(P, u)
            let sx = B[4], sy = -B[3]
            const l = Math.hypot(sx, sy) || 1
            sx /= l; sy /= l
            const w = w0 * (taper ? Math.min(1, (1 - u) * 3.2) : 1)
            for (let j = 0; j <= nv; j++) {
                const v = (j / nv) * 2 - 1
                const o = (i * W + j) * 3
                gp[o] = B[0] + sx * v * w
                gp[o + 1] = B[1] + sy * v * w
                gp[o + 2] = B[2] + ridge * (1 - Math.abs(v)) * w
            }
        }
        emit(nu, nv, part)
    }

    /**
     * A vane on one side of a curve (leaf blade, feather vane): u runs out from
     * the curve along the veins (raked toward the tip by `rake`), v along the curve.
     */
    function vane(P: number[], side: number, width: (s: number) => number, rake: number, fold: number, curl: number, s0: number, nu: number, nv: number, part: number) {
        const W = nv + 1
        for (let i = 0; i <= nu; i++) {
            const u = i / nu
            for (let j = 0; j <= nv; j++) {
                const s = s0 + (1 - s0) * (j / nv)
                bez(P, s)
                let sx = B[4] * side, sy = -B[3] * side
                const l = Math.hypot(sx, sy) || 1
                sx /= l; sy /= l
                const w = width(s) * u
                const o = (i * W + j) * 3
                gp[o] = B[0] + sx * w + B[3] * rake * w
                gp[o + 1] = B[1] + sy * w + B[4] * rake * w
                gp[o + 2] = B[2] - fold * w - curl * w * w
            }
        }
        emit(nu, nv, part)
    }

    // Petals around a head whose axis points along (ax, ay, az).
    const hb = new Float64Array(9)
    function headBasis(ax: number, ay: number, az: number) {
        let l = Math.hypot(ax, ay, az)
        const a0 = ax / l, a1 = ay / l, a2 = az / l
        // e1 = normalize(up × a), e2 = a × e1
        let e10 = a2, e11 = 0, e12 = -a0
        l = Math.hypot(e10, e11, e12) || 1
        e10 /= l; e11 /= l; e12 /= l
        hb[0] = e10; hb[1] = e11; hb[2] = e12
        hb[3] = a1 * e12 - a2 * e11; hb[4] = a2 * e10 - a0 * e12; hb[5] = a0 * e11 - a1 * e10
        hb[6] = a0; hb[7] = a1; hb[8] = a2
    }
    /**
     * One petal: its spine leaves the head at angle th0 above the head's plane and
     * bends by `curl` along its length; `cup` lifts the edges, `notch` cuts a
     * heart-shaped tip, `shape` 0 rounded, 1 pointed, 2 strap.
     */
    function petal(phi: number, L: number, Wd: number, th0: number, curl: number, cup: number, ruf: number, baseR: number, baseH: number, notch: number, shape: number, seed: number, part: number, nu: number, nv: number, anchor: boolean) {
        const cp = Math.cos(phi), sp = Math.sin(phi)
        const r0 = cp * hb[0] + sp * hb[3], r1 = cp * hb[1] + sp * hb[4], r2 = cp * hb[2] + sp * hb[5]
        const s0 = -sp * hb[0] + cp * hb[3], s1 = -sp * hb[1] + cp * hb[4], s2 = -sp * hb[2] + cp * hb[5]
        const a0 = hb[6], a1 = hb[7], a2 = hb[8]
        const W = nv + 1
        // spine sampled densely so a notch can pull single columns back along it
        const SN = 64
        const sx = new Float64Array(SN + 1), sy = new Float64Array(SN + 1), sz = new Float64Array(SN + 1)
        let px = baseR * r0 + baseH * a0, py = baseR * r1 + baseH * a1, pz = baseR * r2 + baseH * a2
        for (let k = 0; k <= SN; k++) {
            if (k > 0) {
                const th = th0 + curl * Math.pow((k - 0.5) / SN, 1.2)
                const ct = Math.cos(th), st = Math.sin(th)
                px += (L / SN) * (ct * r0 + st * a0)
                py += (L / SN) * (ct * r1 + st * a1)
                pz += (L / SN) * (ct * r2 + st * a2)
            }
            sx[k] = px; sy[k] = py; sz[k] = pz
        }
        for (let i = 0; i <= nu; i++) {
            const u = i / nu
            const tip = shape === 1
                ? (u < 0.5 ? 1 : Math.pow(Math.max(0, Math.cos(((u - 0.5) / 0.5) * Math.PI * 0.5)), 0.85))
                : shape === 2
                  ? (u < 0.8 ? 1 : Math.sqrt(Math.max(0, 1 - ((u - 0.8) / 0.2) ** 2)))
                  : (u < 0.55 ? 1 : Math.sqrt(Math.max(0, 1 - ((u - 0.55) / 0.45) ** 2)))
            const wu = Wd * (shape === 2 ? 0.55 + 0.45 * Math.min(1, u * 5) : 0.22 + 0.78 * Math.min(1, u / 0.5) ** 0.7) * tip
            for (let j = 0; j <= nv; j++) {
                const v = (j / nv) * 2 - 1
                let uu = u
                if (notch > 0) uu = u * (1 - notch * Math.exp(-(v * v) / 0.06) * Math.max(0, (u - 0.6) / 0.4))
                const kf = uu * SN, k0 = Math.floor(kf), k1 = Math.min(SN, k0 + 1), t = kf - k0
                const bx = sx[k0] + (sx[k1] - sx[k0]) * t, by = sy[k0] + (sy[k1] - sy[k0]) * t, bz = sz[k0] + (sz[k1] - sz[k0]) * t
                const th = th0 + curl * Math.pow(uu, 1.2)
                const n0 = -Math.sin(th) * r0 + Math.cos(th) * a0
                const n1 = -Math.sin(th) * r1 + Math.cos(th) * a1
                const n2 = -Math.sin(th) * r2 + Math.cos(th) * a2
                const lat = v * wu
                const lift = cup * wu * v * v + ruf * Wd * Math.sin(v * 6.5 + uu * 7 + seed) * v * v * (0.3 + uu)
                const o = (i * W + j) * 3
                gp[o] = bx + s0 * lat + n0 * lift
                gp[o + 1] = by + s1 * lat + n1 * lift
                gp[o + 2] = bz + s2 * lat + n2 * lift
            }
        }
        if (anchor) anchorAt(Math.round(nu * 0.85), nv >> 1, nv)
        emit(nu, nv, part)
    }
    /** A domed disc across the head (a daisy's eye, a blossom's heart). */
    function headDisc(R: number, dome: number, lift: number, part: number) {
        const nu = 4, nv = 18, W = nv + 1
        for (let i = 0; i <= nu; i++) {
            const r = (R * i) / nu
            for (let j = 0; j <= nv; j++) {
                const a = (j / nv) * Math.PI * 2
                const ca = Math.cos(a) * r, sa = Math.sin(a) * r
                const h = lift + dome * (1 - (i / nu) ** 2)
                const o = (i * W + j) * 3
                gp[o] = ca * hb[0] + sa * hb[3] + h * hb[6]
                gp[o + 1] = ca * hb[1] + sa * hb[4] + h * hb[7]
                gp[o + 2] = ca * hb[2] + sa * hb[5] + h * hb[8]
            }
        }
        emit(nu, nv, part)
    }
    /** A flat blade in the picture plane from a polar outline r(θ); u radial (the veins), v round. */
    function polar(cx: number, cy: number, a0: number, a1: number, R: (a: number) => number, cupK: number, nu: number, nv: number, part: number, inner: number) {
        const W = nv + 1
        for (let i = 0; i <= nu; i++) {
            const t = inner + (1 - inner) * (i / nu)
            for (let j = 0; j <= nv; j++) {
                const a = a0 + (a1 - a0) * (j / nv)
                const r = R(a) * t
                const o = (i * W + j) * 3
                gp[o] = cx + Math.cos(a) * r
                gp[o + 1] = cy + Math.sin(a) * r
                gp[o + 2] = cupK * t * t + 0.06 * Math.sin(a * 7) * t
            }
        }
        emit(nu, nv, part)
    }

    const DEG = Math.PI / 180

    for (const shape of SHAPES) {
        shapeStart = V.length / STRIDE
        const firstIndex = I.length
        anc = []
        if (shape === "rose") {
            headBasis(0, 0.75, 1)
            const N = 30
            for (let k = 0; k < N; k++) {
                const t = k / (N - 1)
                petal(k * 2.39996, 0.9 + 2.0 * Math.pow(t, 0.8), 0.6 + 1.2 * t, (84 - 66 * Math.pow(t, 1.2)) * DEG, (38 - 80 * t) * DEG,
                    1.15 - 0.8 * t, 0.06, 0.08 + 0.6 * t, -0.3 * t, 0, 0, k * 1.7, 2, 10, 6, k % 5 === 4)
            }
        } else if (shape === "snowflake") {
            // six arms in the picture plane, each with three pairs of side branches
            for (let k = 0; k < 6; k++) {
                const a = Math.PI / 2 + (k * Math.PI) / 3
                const ca = Math.cos(a), sa = Math.sin(a)
                const arm = [0.3 * ca, 0.3 * sa, 0, 2.1 * ca, 2.1 * sa, 0, 4.1 * ca, 4.1 * sa, 0]
                strap(arm, 0.17, 0.5, true, 12, 4)
                anc.push(4.0 * ca, 4.0 * sa, 0)
                const BR = [[0.32, 1.35], [0.52, 1.05], [0.72, 0.65]]
                for (const [s, len] of BR) {
                    const r = 0.3 + s * 3.8
                    for (const sd of [-1, 1]) {
                        const b = a + sd * (Math.PI / 3)
                        const x0 = r * ca, y0 = r * sa
                        strap([x0, y0, 0, x0 + Math.cos(b) * len * 0.5, y0 + Math.sin(b) * len * 0.5, 0, x0 + Math.cos(b) * len, y0 + Math.sin(b) * len, 0], 0.11, 0.5, true, 6, 4)
                    }
                }
            }
            // hexagonal plate at the heart
            polar(0, 0, 0, Math.PI * 2, (a) => 1.0 / Math.cos(((((a + Math.PI / 6) % (Math.PI / 3)) + Math.PI / 3) % (Math.PI / 3)) - Math.PI / 6), 0, 3, 36, 1, 0.02)
        } else if (shape === "feather") {
            const R = [-0.7, -4.8, 0, 0.25, 0, 0.35, 1.3, 4.6, 0]
            tube(R, 0.08, 0.02, 24, 5, 3)
            const split = (s: number, c: number) => 1 - 0.5 * Math.exp(-(((s - c) / 0.022) ** 2))
            const wide = (s: number) => split(s, 0.42) * 2.1 * Math.pow(Math.sin(Math.PI * Math.min(1, s * 1.02)), 0.55) * (0.55 + 0.45 * Math.min(1, s * 4))
            const narrow = (s: number) => split(s, 0.63) * 1.5 * Math.pow(Math.sin(Math.PI * Math.min(1, s * 1.02)), 0.6) * (0.55 + 0.45 * Math.min(1, s * 4))
            vane(R, 1, wide, 0.75, 0.08, 0.06, 0.1, 7, 30, 4)
            vane(R, -1, narrow, 0.75, 0.08, 0.06, 0.1, 7, 30, 4)
            bez(R, 0.97); anc.push(B[0], B[1], B[2])
            bez(R, 0.45); anc.push(B[0] + 1.2, B[1], B[2])
            bez(R, 0.6); anc.push(B[0] - 0.8, B[1], B[2])
            bez(R, 0.15); anc.push(B[0], B[1], B[2])
        } else if (shape === "daisy") {
            headBasis(0, 0.55, 1)
            for (let k = 0; k < 16; k++)
                petal((k / 16) * Math.PI * 2 + 0.2, 2.6, 0.3, 10 * DEG, -8 * DEG, 0.35, 0.03, 0.72, -0.06, 0, 2, k, 0, 8, 4, false)
            for (let k = 0; k < 21; k++)
                petal((k / 21) * Math.PI * 2, 3.0, 0.33, 3 * DEG, -12 * DEG, 0.35, 0.03, 0.75, 0, 0, 2, k + 30, 0, 9, 4, k % 5 === 0)
            headDisc(0.85, 0.32, 0.02, 1)
        } else if (shape === "blossom") {
            headBasis(0, 0.45, 1)
            for (let k = 0; k < 5; k++)
                petal(Math.PI / 2 + (k * 2 * Math.PI) / 5, 2.75, 1.12, 12 * DEG, 18 * DEG, 0.5, 0.05, 0.3, 0, 0.32, 0, k, 2, 12, 8, true)
            for (let k = 0; k < 20; k++)
                petal((k / 20) * Math.PI * 2 + 0.1, 0.95 + 0.25 * Math.sin(k * 2.7), 0.04, 62 * DEG, -14 * DEG, 0, 0, 0.18, 0.05, 0, 2, k, 1, 4, 1, false)
            headDisc(0.32, 0.12, 0.05, 1)
        } else if (shape === "leaf") {
            const R = [-1.4, -3.4, 0, 0.3, 0.2, 0.55, 1.5, 4.3, -0.2]
            const w = (s: number) => 2.0 * Math.pow(Math.sin(Math.PI * Math.min(1, s)), 0.8) * (1 - 0.3 * s) + 0.04 * Math.sin(s * 70) * Math.sin(Math.PI * s)
            vane(R, 1, w, 0.55, 0.32, 0.05, 0, 7, 30, 4)
            vane(R, -1, w, 0.55, 0.32, 0.05, 0, 7, 30, 4)
            tube(R, 0.08, 0.025, 24, 5, 3)
            tube([-1.4, -3.4, 0, -1.6, -4.0, 0.05, -1.9, -4.7, 0.1], 0.07, 0.08, 6, 5, 3)
            bez(R, 0.97); anc.push(B[0], B[1], B[2])
            bez(R, 0.5); anc.push(B[0] + 1.4, B[1] - 0.6, B[2])
            bez(R, 0.35); anc.push(B[0] - 1.4, B[1] + 0.6, B[2])
        } else if (shape === "ginkgo") {
            // a fan on a long stalk: veins fan out from where the stalk meets the blade
            const fan = (a: number) => 3.9 * (1 - 0.24 * Math.exp(-(((a - Math.PI / 2) / (9 * DEG)) ** 2))) + 0.09 * Math.sin(a * 23)
            polar(0, -1.2, (90 - 74) * DEG, (90 + 74) * DEG, fan, 0.45, 10, 40, 4, 0.04)
            tube([0, -1.2, 0.02, 0.15, -3.0, 0.05, 0.5, -4.8, 0.1], 0.08, 0.06, 10, 5, 3)
            for (const a of [40, 70, 110, 140]) anc.push(Math.cos(a * DEG) * 3.6, -1.2 + Math.sin(a * DEG) * 3.6, 0.4)
        } else {
            // maple: five pointed lobes, serrated, veins radiating to each lobe
            const lobes = [[90, 1.0, 34], [38, 0.92, 32], [142, 0.92, 32], [-22, 0.6, 30], [202, 0.6, 30]]
            const out = (a: number) => {
                let m = 0
                for (const [c, sc, w] of lobes) {
                    let d = (a / DEG - c) % 360
                    if (d > 180) d -= 360
                    if (d < -180) d += 360
                    m = Math.max(m, sc * Math.pow(Math.max(0, 1 - Math.abs(d) / w), 0.9))
                }
                return 4.0 * (0.28 + 0.72 * m) + 0.12 * Math.pow(Math.abs(Math.sin(a * 13)), 3) * m
            }
            polar(0, 0.2, -80 * DEG, 260 * DEG, out, 0.35, 10, 72, 4, 0.03)
            tube([0, 0.2, 0.02, 0.1, -2.0, 0.05, 0.35, -4.4, 0.1], 0.08, 0.06, 10, 5, 3)
            for (const [c, sc] of lobes) anc.push(Math.cos(c * DEG) * 3.8 * sc, 0.2 + Math.sin(c * DEG) * 3.8 * sc, 0.3)
        }
        // Fit the form into the frame: centre its bounds and scale to FIT_W × FIT_H.
        let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, z0 = 1e9, z1 = -1e9
        for (let p = shapeStart * STRIDE; p < V.length; p += STRIDE) {
            x0 = Math.min(x0, V[p]); x1 = Math.max(x1, V[p])
            y0 = Math.min(y0, V[p + 1]); y1 = Math.max(y1, V[p + 1])
            z0 = Math.min(z0, V[p + 2]); z1 = Math.max(z1, V[p + 2])
        }
        const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, cz = (z0 + z1) / 2
        const k = Math.min(FIT_W / Math.max(1e-3, (x1 - x0) / 2), FIT_H / Math.max(1e-3, (y1 - y0) / 2))
        for (let p = shapeStart * STRIDE; p < V.length; p += STRIDE) {
            V[p] = (V[p] - cx) * k
            V[p + 1] = (V[p + 1] - cy) * k
            V[p + 2] = (V[p + 2] - cz) * k
        }
        for (let p = 0; p < anc.length; p += 3) {
            anc[p] = (anc[p] - cx) * k
            anc[p + 1] = (anc[p + 1] - cy) * k
            anc[p + 2] = (anc[p + 2] - cz) * k
        }
        anchors.push(anc)
        sides.push([(x0 - cx) * k, 0.35 * (y1 - cy) * k, 0, (x1 - cx) * k, -0.3 * (y1 - cy) * k, 0])
        first.push(firstIndex)
        count.push(I.length - firstIndex)
    }
    return { verts: new Float32Array(V), index: new Uint32Array(I), first, count, anchors, sides }
}

let formsCache: Mesh | null = null
const forms = () => (formsCache ??= buildForms())

function itemsOf(s: { items: GlyphMorphItem[] }): Required<GlyphMorphItem>[] {
    const list = Array.isArray(s.items) ? s.items : []
    const out: Required<GlyphMorphItem>[] = []
    for (const it of list) {
        if (!it || typeof it !== "object") continue
        const shape = SHAPES.includes(it.shape as Shape) ? (it.shape as Shape) : "rose"
        const d = DEFAULT_ITEMS[SHAPES.indexOf(shape)]
        out.push({ shape, color: it.color || d.color, accent: it.accent || d.accent })
    }
    return out.length ? out : DEFAULT_ITEMS
}

// ---------------------------------------------------------------- engine

interface Els {
    root: HTMLDivElement
    canvas: HTMLCanvasElement
    hud: HTMLCanvasElement
}
interface Engine {
    update(): void
    dispose(): void
}
interface Prog {
    p: WebGLProgram
    u: Record<string, WebGLUniformLocation | null>
}
interface Target {
    tex: WebGLTexture
    fbo: WebGLFramebuffer
    w: number
    h: number
}
interface Tag {
    anchor: number
    id: number
    born: number
    a: number
}

function createEngine(el: Els, get: () => Settings): Engine {
    const { root, canvas, hud } = el
    const doc = root.ownerDocument
    const win = doc.defaultView || window
    const reduce = win.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false
    const mesh = forms()

    let gl: WebGL2RenderingContext | null = null
    let sceneP: Prog | null = null
    let cellP: Prog | null = null
    let blurP: Prog | null = null
    let finalP: Prog | null = null
    let vao: WebGLVertexArrayObject | null = null
    let quadVao: WebGLVertexArrayObject | null = null
    let half = false
    let sceneFbo: WebGLFramebuffer | null = null
    let sceneTex: WebGLTexture[] = []
    let sceneDepth: WebGLRenderbuffer | null = null
    let cells: Target | null = null
    let g1a: Target | null = null
    let g1b: Target | null = null
    let g2a: Target | null = null
    let g2b: Target | null = null
    let atlasTex: WebGLTexture | null = null
    const atlasCv = doc.createElement("canvas")
    let atlasKey = ""
    const hudCtx = hud.getContext("2d")

    // Layout in CSS px of the root, then device px of the canvas.
    let lw = 0, lh = 0, shown = 1
    let D = 1, Wd = 1, Hd = 1, cw = 7, ch = 10, cols = 1, rows = 1
    let k = 1, ox = 0, oy = 0 // reference px → CSS px

    // Loop.
    let raf = 0, last = 0, due = 0
    let dead = false, lost = false, onScreen = true
    let q = 1, slowN = 0, fastN = 0, gapEma = FRAME_MS, prevNow = 0, warm = 0
    let clk = 0 // idle clock (s)
    let entStarted = false
    let shown0 = false
    let delayLeft = 0
    let dirty = true
    let fontsReady = 0

    // Interaction.
    const ptr = { cx: 0, cy: 0, u: 0.5, v: 0.5, su: 0.5, sv: 0.5, has: false, moved: false, amt: 0, inside: 0, down: false, dragging: false, sx: 0, sy: 0, px: 0, py: 0, t0: 0, travel: 0 }
    let yaw = 0, yawV = 0, pitch = 0, pitchV = 0, turnA = 0
    let rectW = 1, rectH = 1, rectL = 0, rectT = 0, rectN = 0

    // Forms and the burn between them.
    let cur = 0
    const burn = { active: false, from: -1, to: 0, t: 0, ox: 0, oy: 0, rmax: 1.5, tapX: 0, tapY: 0, fromTap: false }
    let nextAuto = 4
    let sparks = 0

    // Matrices.
    const VP = new Float32Array(16)
    const VPf = new Float32Array(16)
    const M = new Float32Array(16)
    const FM = new Float32Array(16)
    const R = new Float32Array(16)
    const view = new Float32Array(16)
    const proj = new Float32Array(16)
    const post = new Float32Array(16)
    const tmpM = new Float32Array(16)
    const eye = new Float32Array(3)
    let depth0 = 30

    // HUD.
    const tags: Tag[] = []
    let nextHop = 0
    const rng = mulberry(0x1e15)
    const proj2 = new Float64Array(3)

    const alive = () => !dead && !lost && onScreen && !doc.hidden
    const ZERO4 = new Float32Array(4)
    const DB1 = [36064] // COLOR_ATTACHMENT0
    const DB2 = [36064, 36065]
    // ---- GL setup
    function shader(type: number, src: string) {
        const g = gl as WebGL2RenderingContext
        const s = g.createShader(type) as WebGLShader
        g.shaderSource(s, src)
        g.compileShader(s)
        if (!g.getShaderParameter(s, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(s) || "shader")
        return s
    }
    function program(vs: string, fs: string): Prog {
        const g = gl as WebGL2RenderingContext
        const p = g.createProgram() as WebGLProgram
        g.attachShader(p, shader(g.VERTEX_SHADER, vs))
        g.attachShader(p, shader(g.FRAGMENT_SHADER, fs))
        g.linkProgram(p)
        if (!g.getProgramParameter(p, g.LINK_STATUS)) throw new Error(g.getProgramInfoLog(p) || "link")
        const u: Record<string, WebGLUniformLocation | null> = {}
        const n = g.getProgramParameter(p, g.ACTIVE_UNIFORMS) as number
        for (let i = 0; i < n; i++) {
            const a = g.getActiveUniform(p, i)
            if (a) u[a.name.replace(/\[0\]$/, "")] = g.getUniformLocation(p, a.name)
        }
        return { p, u }
    }
    function tex(w: number, h: number, linear: boolean, float: boolean) {
        const g = gl as WebGL2RenderingContext
        const t = g.createTexture() as WebGLTexture
        g.bindTexture(g.TEXTURE_2D, t)
        const f = linear ? g.LINEAR : g.NEAREST
        g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, f)
        g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, f)
        g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE)
        g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE)
        if (float) g.texImage2D(g.TEXTURE_2D, 0, g.RGBA16F, w, h, 0, g.RGBA, g.HALF_FLOAT, null)
        else g.texImage2D(g.TEXTURE_2D, 0, g.RGBA8, w, h, 0, g.RGBA, g.UNSIGNED_BYTE, null)
        return t
    }
    function target(w: number, h: number, linear: boolean, float: boolean): Target {
        const g = gl as WebGL2RenderingContext
        const t = tex(w, h, linear, float)
        const fbo = g.createFramebuffer() as WebGLFramebuffer
        g.bindFramebuffer(g.FRAMEBUFFER, fbo)
        g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, t, 0)
        g.clearColor(0, 0, 0, 0)
        g.clear(g.COLOR_BUFFER_BIT)
        return { tex: t, fbo, w, h }
    }
    function dropTarget(t: Target | null) {
        if (!t || !gl) return
        gl.deleteTexture(t.tex)
        gl.deleteFramebuffer(t.fbo)
    }


    function init(): boolean {
        gl = canvas.getContext("webgl2", {
            antialias: false,
            alpha: true,
            premultipliedAlpha: true,
            depth: false,
            stencil: false,
            powerPreference: "low-power",
            preserveDrawingBuffer: false,
        })
        if (!gl) return false
        try {
            half = !!gl.getExtension("EXT_color_buffer_float")
            sceneP = program(SCENE_VS, SCENE_FS)
            cellP = program(QUAD_VS, CELL_FS)
            blurP = program(QUAD_VS, BLUR_FS)
            finalP = program(QUAD_VS, FINAL_FS)
            quadVao = gl.createVertexArray()
            vao = gl.createVertexArray()
            gl.bindVertexArray(vao)
            // The forms never change shape, so they are uploaded once.
            gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
            gl.bufferData(gl.ARRAY_BUFFER, mesh.verts, gl.STATIC_DRAW)
            const Bs = STRIDE * 4
            for (let i = 0; i < 4; i++) {
                gl.enableVertexAttribArray(i)
                gl.vertexAttribPointer(i, 3, gl.FLOAT, false, Bs, i * 12)
            }
            gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer())
            gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, mesh.index, gl.STATIC_DRAW)
            gl.bindVertexArray(null)
            atlasKey = ""
            atlasTex = null
            sceneFbo = null
            cells = null
            return true
        } catch {
            gl = null
            return false
        }
    }

    function buffers() {
        const g = gl
        if (!g) return
        const s = get()
        const sh = clamp(shown, 1, 2)
        const dpr = Math.min(s.advanced.maxDpr, win.devicePixelRatio || 1)
        D = Math.max(0.5, dpr * sh * q)
        // Pixel budget for the one full-resolution pass.
        const budget = 4.2e6
        if (lw * lh * D * D > budget) D = Math.sqrt(budget / Math.max(1, lw * lh))
        Wd = Math.max(1, Math.round(lw * D))
        Hd = Math.max(1, Math.round(lh * D))
        canvas.width = Wd
        canvas.height = Hd
        hud.width = Wd
        hud.height = Hd
        const S = Math.min(lh, lw / REF_ASPECT)
        k = S / REF_H
        ox = (lw - REF_W * k) / 2
        oy = (lh - REF_H * k) / 2
        // Cells snap to whole device pixels so glyphs never beat against the screen.
        const gs = clamp(s.glyphSize, 3, 40)
        ch = Math.max(4, Math.round(gs * k * D))
        cw = Math.max(3, Math.round(gs * clamp(s.advanced.glyphAspect, 0.4, 1.2) * k * D))
        cols = Math.ceil(Wd / cw)
        rows = Math.ceil(Hd / ch)

        if (sceneFbo) g.deleteFramebuffer(sceneFbo)
        for (const t of sceneTex) g.deleteTexture(t)
        if (sceneDepth) g.deleteRenderbuffer(sceneDepth)
        const sw = cols * 2, sh2 = rows * 2
        sceneTex = [tex(sw, sh2, false, false), tex(sw, sh2, false, false)]
        sceneDepth = g.createRenderbuffer()
        g.bindRenderbuffer(g.RENDERBUFFER, sceneDepth)
        g.renderbufferStorage(g.RENDERBUFFER, g.DEPTH_COMPONENT16, sw, sh2)
        sceneFbo = g.createFramebuffer()
        g.bindFramebuffer(g.FRAMEBUFFER, sceneFbo)
        g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, sceneTex[0], 0)
        g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT1, g.TEXTURE_2D, sceneTex[1], 0)
        g.framebufferRenderbuffer(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.RENDERBUFFER, sceneDepth)

        dropTarget(cells)
        dropTarget(g1a)
        dropTarget(g1b)
        dropTarget(g2a)
        dropTarget(g2b)
        cells = target(cols, rows, false, false)
        g1a = target(cols, rows, true, half)
        g1b = target(cols, rows, true, half)
        const hw = Math.max(1, Math.ceil(cols / 2)), hh = Math.max(1, Math.ceil(rows / 2))
        g2a = target(hw, hh, true, half)
        g2b = target(hw, hh, true, half)
        if (half && g.checkFramebufferStatus(g.FRAMEBUFFER) !== g.FRAMEBUFFER_COMPLETE) {
            half = false
            buffers()
            return
        }
        g.bindFramebuffer(g.FRAMEBUFFER, null)

        const key = `${cw}x${ch}`
        if (key !== atlasKey) {
            atlasKey = key
            drawAtlas(atlasCv, cw, ch)
            if (!atlasTex) atlasTex = tex(1, 1, false, false)
            g.bindTexture(g.TEXTURE_2D, atlasTex)
            g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, false)
            g.texImage2D(g.TEXTURE_2D, 0, g.RGBA8, g.RGBA, g.UNSIGNED_BYTE, atlasCv)
        }
        dirty = true
    }


    // ---- camera

    function matrices(s: Settings) {
        const A = s.advanced
        const fov = clamp(A.fov, 8, 80) * DEG
        const dist = VIEW_H / 2 / Math.tan(fov / 2)
        const el = A.elevation * DEG
        eye[0] = 0
        eye[1] = dist * Math.sin(el)
        eye[2] = dist * Math.cos(el)
        lookAt(view, eye[0], eye[1], eye[2], 0, 0, 0)
        depth0 = dist

        const aspect = lw / Math.max(1, lh)
        const fit = Math.min(1, aspect / REF_ASPECT)
        const f = (1 / Math.tan(fov / 2)) * fit * (clamp(s.scale, 10, 200) / 100)
        const near = Math.max(0.3, dist - 20), far = dist + 20
        proj.fill(0)
        proj[0] = f / aspect
        proj[5] = f
        proj[10] = (far + near) / (near - far)
        proj[11] = -1
        proj[14] = (2 * far * near) / (near - far)

        // Placement in the picture plane: roll about the content centre, then a lens shift.
        const P = s.placement
        const ang = clamp(P.angle, -180, 180) * DEG
        const ca = Math.cos(ang), sa = Math.sin(ang)
        post.fill(0)
        post[0] = ca
        post[1] = -sa * aspect
        post[4] = sa / aspect
        post[5] = ca
        post[10] = 1
        post[12] = (2 * clamp(P.x, -50, 50)) / 100
        post[13] = (-2 * clamp(P.y, -50, 50)) / 100
        post[15] = 1
        mul4(tmpM, proj, view)
        mul4(VP, post, tmpM)

        // Tilt leans the form about the camera's horizontal axis; positive tips its top away.
        const tilt = -clamp(P.tilt, -90, 90) * DEG
        const c = Math.cos(tilt), sn = Math.sin(tilt)
        M.fill(0)
        M[0] = 1
        M[5] = c
        M[6] = sn
        M[9] = -sn
        M[10] = c
        M[15] = 1

        // The scene target covers the whole cell grid (a little past the canvas).
        const Gw = cols * cw, Gh = rows * ch
        const kx = Wd / Gw, ky = Hd / Gh
        tmpM.fill(0)
        tmpM[0] = kx
        tmpM[5] = ky
        tmpM[10] = 1
        tmpM[15] = 1
        tmpM[12] = kx - 1
        tmpM[13] = 1 - ky
        mul4(VPf, tmpM, VP)

        // The form's own pose: rock, turn, float, drag.
        const mo = s.motion
        const rk = reduce ? 0 : mo.rock / 10
        const yw = yaw + turnA + rk * 22 * DEG * Math.sin(clk * 0.42)
        const pt = pitch + rk * 9 * DEG * Math.sin(clk * 0.31 + 1.3)
        const bob = reduce ? 0 : (mo.float / 10) * 0.35 * Math.sin(clk * 0.65)
        const cy = Math.cos(yw), sy = Math.sin(yw), cx = Math.cos(pt), sx = Math.sin(pt)
        // R = Ry(yaw) · Rx(pitch), then lifted by the float
        R[0] = cy; R[1] = 0; R[2] = -sy; R[3] = 0
        R[4] = sy * sx; R[5] = cx; R[6] = cy * sx; R[7] = 0
        R[8] = sy * cx; R[9] = -sx; R[10] = cy * cx; R[11] = 0
        R[12] = 0; R[13] = bob; R[14] = 0; R[15] = 1
        mul4(FM, M, R)
    }

    /** Object point of the shown form → reference px (x, y) and in-front flag. */
    function project(x: number, y: number, z: number, out: Float64Array) {
        const wx = FM[0] * x + FM[4] * y + FM[8] * z + FM[12]
        const wy = FM[1] * x + FM[5] * y + FM[9] * z + FM[13]
        const wz = FM[2] * x + FM[6] * y + FM[10] * z + FM[14]
        const cx = VP[0] * wx + VP[4] * wy + VP[8] * wz + VP[12]
        const cy = VP[1] * wx + VP[5] * wy + VP[9] * wz + VP[13]
        const cwv = VP[3] * wx + VP[7] * wy + VP[11] * wz + VP[15]
        const w = Math.abs(cwv) < 1e-6 ? 1e-6 : cwv
        const sx = ((cx / w) * 0.5 + 0.5) * lw
        const sy = (0.5 - (cy / w) * 0.5) * lh
        out[0] = (sx - ox) / k
        out[1] = (sy - oy) / k
        out[2] = cwv > 0 ? 1 : 0
    }

    // ---- morph

    /** Burn from `from` (−1: nothing) into `to`, starting at device px (x, y) from the top left. */
    function startBurn(from: number, to: number, x: number, y: number, fromTap: boolean) {
        burn.active = true
        burn.from = from
        burn.to = to
        burn.t = 0
        burn.ox = x
        burn.oy = y
        burn.fromTap = fromTap
        burn.tapX = x
        burn.tapY = y
        // The front only has to cross the form (its fitted box as it stands now),
        // plus its roughness and the reveal lag, so the whole Burn Time is spent on it.
        const Sd = Math.max(1, Math.min(Hd, Wd / REF_ASPECT))
        let m = 0
        for (const [bx, by] of [[-FIT_W, -FIT_H], [FIT_W, -FIT_H], [-FIT_W, FIT_H], [FIT_W, FIT_H]]) {
            project(bx, by, 0, proj2)
            m = Math.max(m, Math.hypot((proj2[0] * k + ox) * D - x, (proj2[1] * k + oy) * D - y))
        }
        if (!(m > 0)) for (const [cx, cy] of [[0, 0], [Wd, 0], [0, Hd], [Wd, Hd]]) m = Math.max(m, Math.hypot(cx - x, cy - y))
        burn.rmax = m / Sd + 0.3 + REVEAL_LAG
        tags.length = 0
        wake()
    }
    function nextIndex(s: Settings) {
        return (cur + 1) % itemsOf(s).length
    }
    function tapMorph() {
        const s = get()
        if (reduce) {
            cur = nextIndex(s)
            dirty = true
            return
        }
        if (burn.active || itemsOf(s).length < 2 || !shown0) return
        const r = root.getBoundingClientRect()
        const u = (ptr.cx - r.left) / (r.width || 1), v = (ptr.cy - r.top) / (r.height || 1)
        startBurn(cur, nextIndex(s), u * Wd, v * Hd, true)
    }

    // ---- frame

    function step(dt: number, s: Settings) {
        if (!reduce) clk += dt
        if (!entStarted) {
            delayLeft -= dt
            if (delayLeft <= 0) {
                entStarted = true
                shown0 = true
                // The first form burns in from below the frame.
                if (Wd > 1) startBurn(-1, cur, Wd * 0.5, Hd * 1.15, false)
            }
        }
        if (burn.active) {
            burn.t += dt / Math.max(0.3, s.morph.time)
            if (burn.t >= 1) {
                burn.active = false
                cur = burn.to
                nextAuto = clk + Math.max(1, s.morph.every)
            }
        }
        sparks = burn.active ? 7 * Math.sin(Math.PI * Math.min(1, burn.t)) : 0
        const n = itemsOf(s).length
        if (s.morph.auto && !burn.active && shown0 && n > 1 && clk >= nextAuto && !reduce) startBurn(cur, (cur + 1) % n, Wd * 0.5, Hd * 1.15, false)
        // Pointer: read the rect once per frame, only when something moved.
        if (ptr.moved) {
            ptr.moved = false
            if (rectN++ % 30 === 0 || ptr.down) {
                const r = root.getBoundingClientRect()
                rectW = r.width || 1
                rectH = r.height || 1
                rectL = r.left
                rectT = r.top
                shown = lw > 0 ? rectW / lw : 1
            }
            ptr.u = (ptr.cx - rectL) / rectW
            ptr.v = (ptr.cy - rectT) / rectH
        }
        const on = ptr.has && s.pointer.light > 0 && !ptr.dragging
        const ke = 1 - Math.exp(-dt / 0.06)
        ptr.su += (ptr.u - ptr.su) * ke
        ptr.sv += (ptr.v - ptr.sv) * ke
        ptr.amt += ((on ? 1 : 0) - ptr.amt) * (1 - Math.exp(-dt / 0.18))
        if (Math.abs(ptr.amt - (on ? 1 : 0)) < 0.002) ptr.amt = on ? 1 : 0
        ptr.inside += ((ptr.has ? 1 : 0) - ptr.inside) * (1 - Math.exp(-dt / 0.18))
        if (Math.abs(ptr.inside - (ptr.has ? 1 : 0)) < 0.002) ptr.inside = ptr.has ? 1 : 0
        // Drag turns the form; let go and it drifts home.
        if (!ptr.dragging) {
            const kk = 9, dmp = 2 * Math.sqrt(kk) * 0.9
            yawV += (-kk * yaw - dmp * yawV) * dt
            pitchV += (-kk * pitch - dmp * pitchV) * dt
            yaw += yawV * dt
            pitch += pitchV * dt
            if (Math.abs(yaw) < 1e-4 && Math.abs(yawV) < 1e-4) { yaw = 0; yawV = 0 }
            if (Math.abs(pitch) < 1e-4 && Math.abs(pitchV) < 1e-4) { pitch = 0; pitchV = 0 }
        }
        if (!reduce) turnA += (s.motion.turn / 10) * 0.35 * dt
    }

    function blurPass(bu: Record<string, WebGLUniformLocation | null>, src: Target, dst: Target, sx: number, sy: number) {
        const g = gl as WebGL2RenderingContext
        g.bindFramebuffer(g.FRAMEBUFFER, dst.fbo)
        g.viewport(0, 0, dst.w, dst.h)
        g.bindTexture(g.TEXTURE_2D, src.tex)
        g.uniform2f(bu.uOut, dst.w, dst.h)
        g.uniform2f(bu.uStep, sx, sy)
        g.drawArrays(g.TRIANGLES, 0, 3)
    }


    /** Draws one form with its colours; role 0 still, 1 burning away, 2 lighting up. */
    function drawForm(su: Record<string, WebGLUniformLocation | null>, item: Required<GlyphMorphItem>, role: number) {
        const g = gl as WebGL2RenderingContext
        const si = SHAPES.indexOf(item.shape)
        g.uniform3fv(su.uColor, rgbOf(item.color))
        g.uniform3fv(su.uAccent, rgbOf(item.accent))
        g.uniform1i(su.uRole, role)
        g.drawElements(g.TRIANGLES, mesh.count[si], g.UNSIGNED_INT, mesh.first[si] * 4)
    }

    function draw(s: Settings) {
        const g = gl
        matrices(s)
        const items = itemsOf(s)
        if (cur >= items.length) cur = 0
        if (g && sceneP && cellP && blurP && finalP && sceneFbo && cells && g1a && g1b && g2a && g2b && atlasTex) {
            const A = s.advanced
            const F = s.fire
            // -- scene
            g.bindVertexArray(vao)
            g.bindFramebuffer(g.FRAMEBUFFER, sceneFbo)
            g.drawBuffers(DB2)
            g.viewport(0, 0, cols * 2, rows * 2)
            g.clearBufferfv(g.COLOR, 0, ZERO4)
            g.clearBufferfv(g.COLOR, 1, ZERO4)
            g.clearDepth(1)
            g.clear(g.DEPTH_BUFFER_BIT)
            g.enable(g.DEPTH_TEST)
            g.disable(g.CULL_FACE)
            g.disable(g.BLEND)
            g.useProgram(sceneP.p)
            const u = sceneP.u
            g.uniformMatrix4fv(u.uVP, false, VPf)
            g.uniformMatrix4fv(u.uM, false, FM)
            g.uniform2f(u.uFbo, cols, rows)
            g.uniform3f(u.uEye, eye[0], eye[1], eye[2])
            const kx = -0.4, ky = 0.75, kz = 0.6
            const lk = Math.hypot(kx, ky, kz)
            g.uniform3f(u.uKey, kx / lk, ky / lk, kz / lk)
            g.uniform3fv(u.uCore, rgbOf(F.core))
            g.uniform3fv(u.uFlame, rgbOf(F.flame))
            g.uniform3fv(u.uEmber, rgbOf(F.ember))
            const Gw = cols * cw, Gh = rows * ch
            g.uniform2f(u.uPtr, ((ptr.su * Wd) / Gw) * cols * 2, (1 - (ptr.sv * Hd) / Gh) * rows * 2)
            g.uniform2f(u.uFboPx, cw / 2, ch / 2)
            const reach = Math.max(10, A.reach * k * D)
            g.uniform1f(u.uPtrAmt, ptr.amt * (s.pointer.light / 10) * 1.2)
            g.uniform1f(u.uPtrR, reach)
            g.uniform1f(u.uDepth0, depth0)
            g.uniform1f(u.uGain, SCENE_GAIN)
            g.uniform1f(u.uExpo, Math.max(0, A.exposure))
            g.uniform1f(u.uTime, clk)
            // The burn front, in scene-target px (bottom-up), and its radius in shares of the frame.
            const Sd = Math.max(1, Math.min(Hd, Wd / REF_ASPECT))
            g.uniform2f(u.uBurnO, (burn.ox / Gw) * cols * 2, (1 - burn.oy / Gh) * rows * 2)
            const bt = Math.min(1, burn.t)
            g.uniform1f(u.uBurnR, burn.rmax * (bt * 0.65 + bt * bt * (3 - 2 * bt) * 0.35))
            g.uniform1f(u.uBurnW, 0.04 + (clamp(F.band, 0, 10) / 10) * 0.3)
            g.uniform1f(u.uSdev, Sd)
            if (burn.active) {
                if (burn.from >= 0 && burn.from < items.length) drawForm(u, items[burn.from], 1)
                if (burn.to < items.length) drawForm(u, items[burn.to], 2)
            } else if (shown0) drawForm(u, items[cur], 0)
            g.disable(g.DEPTH_TEST)
            g.bindVertexArray(quadVao)

            // -- cells
            g.bindFramebuffer(g.FRAMEBUFFER, cells.fbo)
            g.drawBuffers(DB1)
            g.viewport(0, 0, cols, rows)
            g.useProgram(cellP.p)
            const cu = cellP.u
            g.activeTexture(g.TEXTURE0)
            g.bindTexture(g.TEXTURE_2D, sceneTex[0])
            g.activeTexture(g.TEXTURE1)
            g.bindTexture(g.TEXTURE_2D, sceneTex[1])
            g.activeTexture(g.TEXTURE2)
            g.bindTexture(g.TEXTURE_2D, g1b.tex)
            g.uniform1i(cu.uS0, 0)
            g.uniform1i(cu.uS1, 1)
            g.uniform1i(cu.uHalo, 2)
            g.uniform2i(cu.uGrid, cols, rows)
            g.uniform1f(cu.uTime, clk)
            g.uniform1f(cu.uShim, reduce ? 0 : (s.look.shimmer / 10) * 3.2)
            g.uniform1f(cu.uDust, reduce ? 0 : s.look.dust + sparks)
            g.uniform1f(cu.uEdgeD, Math.max(0.01, A.edgeDepth))
            g.uniform1f(cu.uCellAsp, cw / ch)
            g.uniform1f(cu.uGain, SCENE_GAIN)
            g.uniform2f(cu.uPtrC, (ptr.su * Wd) / cw, rows - (ptr.sv * Hd) / ch)
            g.uniform1f(cu.uPtrAmt, ptr.amt * (s.pointer.light / 10))
            g.uniform1f(cu.uPtrR, reach / ch)
            g.drawArrays(g.TRIANGLES, 0, 3)

            // -- glow at cell resolution
            g.useProgram(blurP.p)
            const bu = blurP.u
            g.activeTexture(g.TEXTURE0)
            g.uniform1i(bu.uSrc, 0)
            g.bindTexture(g.TEXTURE_2D, cells.tex)
            g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR)
            g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.LINEAR)
            blurPass(bu, cells, g1a, 0.9 / cols, 0)
            blurPass(bu, g1a, g1b, 0, 0.9 / rows)
            blurPass(bu, g1b, g2a, 2.2 / cols, 0)
            blurPass(bu, g2a, g2b, 0, 2.2 / rows)
            g.bindTexture(g.TEXTURE_2D, cells.tex)
            g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.NEAREST)
            g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.NEAREST)

            // -- final
            g.bindFramebuffer(g.FRAMEBUFFER, null)
            g.viewport(0, 0, Wd, Hd)
            g.clearColor(0, 0, 0, 0)
            g.clear(g.COLOR_BUFFER_BIT)
            g.useProgram(finalP.p)
            const fu = finalP.u
            g.activeTexture(g.TEXTURE0)
            g.bindTexture(g.TEXTURE_2D, cells.tex)
            g.activeTexture(g.TEXTURE1)
            g.bindTexture(g.TEXTURE_2D, atlasTex)
            g.activeTexture(g.TEXTURE2)
            g.bindTexture(g.TEXTURE_2D, g1b.tex)
            g.activeTexture(g.TEXTURE3)
            g.bindTexture(g.TEXTURE_2D, g2b.tex)
            g.uniform1i(fu.uCells, 0)
            g.uniform1i(fu.uAtlas, 1)
            g.uniform1i(fu.uG1, 2)
            g.uniform1i(fu.uG2, 3)
            g.uniform2i(fu.uGrid, cols, rows)
            g.uniform2i(fu.uCell, cw, ch)
            g.uniform2f(fu.uRes, Wd, Hd)
            g.uniform2f(fu.uGridPx, Gw, Gh)
            const gl0 = Math.max(0, s.look.glow) / 5
            g.uniform1f(fu.uGlowA, 0.36 * gl0)
            g.uniform1f(fu.uGlowB, 0.2 * gl0)
            g.uniform1i(fu.uSplit, Math.max(1, Math.round(D * 0.7)))
            g.drawArrays(g.TRIANGLES, 0, 3)
            g.bindVertexArray(null)
        }
        drawHud(s)
        dirty = false
    }

    // ---- readouts (the only text the component draws: Font and Text Color style it)

    function drawHud(s: Settings) {
        const c = hudCtx
        if (!c) return
        c.setTransform(1, 0, 0, 1, 0, 0)
        c.clearRect(0, 0, Wd, Hd)
        const R0 = s.readouts
        if (!R0.show || !gl || !shown0) return
        const f = s.font
        const size = Math.max(1, fontLen(f.fontSize, 0, num(DEFAULT_FONT.fontSize, 26), false))
        const spacing = fontLen(f.letterSpacing, size, 0, false)
        const lh = fontLen(f.lineHeight, size, size * 0.95, true)
        const tc = rgbOf(s.textColor)
        const fc = rgbOf(s.fire.flame)
        c.setTransform(D * k, 0, 0, D * k, D * ox, D * oy)
        c.font = fontCss(f, size)
        c.textBaseline = "alphabetic"
        c.textAlign = "left"
        const lsCtx = c as unknown as { letterSpacing?: string }
        if ("letterSpacing" in c) lsCtx.letterSpacing = `${spacing}px`
        c.shadowColor = rgba(tc, 0.55)
        c.shadowBlur = 7 * k * D
        const text = (t: string, x: number, y: number, col: [number, number, number], a: number) => {
            if (a <= 0.004) return
            c.fillStyle = rgba(col, clamp(a, 0, 1))
            c.fillText(t, x, y)
        }
        const items = itemsOf(s)
        const show = burn.active ? burn.to : cur
        const si = SHAPES.indexOf(items[Math.min(show, items.length - 1)].shape)
        const anc = mesh.anchors[si]
        const t = clk
        const settledA = burn.active ? clamp((burn.t - 0.75) * 4, 0, 1) : 1

        // Callouts hop between the form's tips.
        const nTags = clamp(Math.round(R0.tags), 0, 3)
        while (tags.length > nTags) tags.shift()
        if (nTags > 0 && settledA >= 1 && anc.length && (t >= nextHop || tags.length < nTags)) {
            const pick = Math.floor(rng() * (anc.length / 3))
            if (tags.length >= nTags) tags.shift()
            tags.push({ anchor: pick, id: 2 + Math.floor(rng() * 198), born: t, a: 0.5 + rng() * 0.5 })
            nextHop = t + Math.max(0.5, R0.every) / Math.max(1, nTags)
        }
        c.lineWidth = 1.6
        for (const tg of tags) {
            const i = tg.anchor
            if (i * 3 + 2 >= anc.length) continue
            project(anc[i * 3], anc[i * 3 + 1], anc[i * 3 + 2], proj2)
            if (!proj2[2]) continue
            const age = t - tg.born
            const life = Math.max(0.5, R0.every) * Math.max(1, nTags)
            const al = clamp(age * 5, 0, 1) * clamp((life - age) * 3, 0, 1) * settledA
            if (al <= 0) continue
            const x = proj2[0], y = proj2[1]
            const box = 46
            c.strokeStyle = rgba(tc, al * 0.85)
            c.beginPath()
            for (let q4 = 0; q4 < 4; q4++) {
                const sx = q4 & 1 ? 1 : -1, sy = q4 & 2 ? 1 : -1
                const cx = x + sx * box, cy = y + sy * box
                c.moveTo(cx, cy - sy * 9)
                c.lineTo(cx, cy)
                c.lineTo(cx - sx * 9, cy)
            }
            c.stroke()
            // Flip the label to the left when it would run off the right edge.
            const flip = x + box + 26 + 170 > REF_W + ox / k
            const lx = flip ? x - box - 26 - 150 : x + box + 26, ly = y - box - 30
            c.fillStyle = rgba(tc, al * 0.8)
            for (let d = 0; d <= 6; d++) {
                const fx = lerp(flip ? x - box : x + box, flip ? lx + 150 : lx - 4, d / 6), fy = lerp(y - box, ly + 8, d / 6)
                c.fillRect(fx - 1.2, fy - 1.2, 2.4, 2.4)
            }
            const l1 = `#${tg.id}`
            const l2 = `${tg.a.toFixed(2)}/1.00`
            const nCh = Math.floor(age * 38)
            text(l1.slice(0, nCh), lx, ly - lh, tc, al)
            text(l2.slice(0, Math.max(0, nCh - l1.length)), lx, ly, tc, al)
        }

        // Pointer coordinates and the view angle, top left, with a leader to the form's edge.
        const sd = mesh.sides[si]
        project(sd[0], sd[1], sd[2], proj2)
        let X = 0, Y = 0.5
        if (ptr.inside > 0.01) {
            X = lerp(X, (ptr.su - 0.5) * 2, ptr.inside)
            Y = lerp(Y, 1 - ptr.sv, ptr.inside)
        }
        const fmt = (v: number) => (v < -0.005 ? "-" : "") + Math.abs(v).toFixed(2)
        const lx0 = 44 - ox / k + 0, ly0 = 96 - oy / k
        text(`X ${fmt(X)} Y ${fmt(Y)}`, lx0, ly0, tc, settledA * 0.92)
        const rk = reduce ? 0 : s.motion.rock / 10
        const theta = 90 + (yaw + turnA + rk * 22 * DEG * Math.sin(clk * 0.42)) / DEG
        const thetaS = `θ ${(((theta % 360) + 360) % 360).toFixed(1)}°`
        const ty0 = ly0 + lh * 1.6
        text(thetaS, lx0, ty0, tc, settledA * 0.92)
        c.fillStyle = rgba(tc, settledA * 0.6)
        const tw = c.measureText(thetaS).width
        const ax0 = lx0 + tw + 12, ay0 = ty0 - size * 0.3
        for (let d = 1; d <= 9; d++) {
            const t9 = d / 10
            c.fillRect(lerp(ax0, proj2[0], t9) - 1.2, lerp(ay0, proj2[1], t9) - 1.2, 2.4, 2.4)
        }

        // While burning: the burn's progress beside where it started.
        if (burn.active) {
            const p = Math.min(1, burn.t)
            const bx = clamp((burn.ox / D - ox) / k + 26, 30, REF_W - 230)
            const by = clamp((burn.oy / D - oy) / k - 26, 60, REF_H - 40)
            const al = clamp(p * 8, 0, 1) * clamp((1 - p) * 6, 0, 1)
            text(`BURN ${p.toFixed(2)}`, bx, by, fc, al)
            text(`${String(burn.from + 1).padStart(2, "0")} → ${String(burn.to + 1).padStart(2, "0")}`, bx, by + lh, tc, al * 0.85)
        }
    }

    // ---- loop

    function animating(s: Settings): boolean {
        if (reduce) return dirty || ptr.amt !== (ptr.has ? 1 : 0) || ptr.inside !== (ptr.has ? 1 : 0)
        const idle = s.motion.rock > 0 || s.motion.turn !== 0 || s.motion.float > 0 || s.look.shimmer > 0 || s.look.dust > 0 || (s.readouts.show && s.readouts.tags > 0) || (s.morph.auto && itemsOf(s).length > 1)
        const moving = !entStarted || burn.active || yaw !== 0 || pitch !== 0 || ptr.dragging || (ptr.amt !== 0 && ptr.amt !== 1) || (ptr.inside !== 0 && ptr.inside !== 1) || ptr.has
        return dirty || idle || moving
    }

    function frame(now: number) {
        raf = 0
        if (!alive()) return
        if (prevNow) {
            const gap = now - prevNow
            gapEma += (Math.min(gap, 100) - gapEma) * 0.1
        }
        prevNow = now
        // Pace to 60 fps by accumulator, so 120/144 Hz screens draw every other tick.
        if (due && now < due - 3) {
            raf = requestAnimationFrame(frame)
            return
        }
        due = due && now - due < 40 ? due + FRAME_MS : now + FRAME_MS
        const dt = last ? Math.min(0.05, (now - last) / 1000) : FRAME_MS / 1000
        last = now
        const s = get()
        step(dt, s)
        const t0 = performance.now()
        draw(s)
        const cost = performance.now() - t0
        // Resolution ladder on sustained slow frames (ignoring shader warm-up).
        if (++warm > 30) {
            // Judge only clear trouble: a 30 Hz host (Framer's canvas) ticks at 33 ms and is fine.
            const slow = cost > 12 || gapEma > 40
            if (slow) { slowN++; fastN = 0 } else { fastN++; slowN = Math.max(0, slowN - 1) }
            if (slowN > 45 && q > 0.6) {
                q = Math.max(0.6, q * 0.85)
                slowN = 0
                buffers()
            } else if (fastN > 300 && q < 1 && gapEma < 24) {
                q = Math.min(1, q / 0.85)
                fastN = 0
                buffers()
            }
        }
        if (animating(s)) raf = requestAnimationFrame(frame)
        else last = 0
    }

    function wake() {
        if (raf || !alive() || !gl) return
        due = 0
        prevNow = 0
        raf = requestAnimationFrame(frame)
    }
    // ---- input
    const onMove = (e: PointerEvent) => {
        if (ptr.has && e.clientX === ptr.cx && e.clientY === ptr.cy) return
        ptr.cx = e.clientX
        ptr.cy = e.clientY
        if (!ptr.has) {
            ptr.has = true
            rectN = 0
        }
        ptr.moved = true
        if (ptr.down) ptr.travel = Math.max(ptr.travel, Math.hypot(e.clientX - ptr.sx, e.clientY - ptr.sy))
        if (ptr.down && get().pointer.drag) {
            const dx = e.clientX - ptr.px, dy = e.clientY - ptr.py
            ptr.travel = Math.max(ptr.travel, Math.hypot(e.clientX - ptr.sx, e.clientY - ptr.sy))
            ptr.px = e.clientX
            ptr.py = e.clientY
            if (!ptr.dragging && Math.hypot(e.clientX - ptr.sx, e.clientY - ptr.sy) > 6) ptr.dragging = true
            if (ptr.dragging) {
                const sc = 1 / Math.max(120, rectW)
                yaw += dx * sc * 3.2
                pitch = clamp(pitch + dy * sc * 1.2, -0.35, 0.35)
                yawV = (dx * sc * 3.2) / FRAME_MS * 1000
                pitchV = 0
            }
        }
        wake()
    }
    const onDown = (e: PointerEvent) => {
        ptr.cx = e.clientX
        ptr.cy = e.clientY
        ptr.has = true
        ptr.moved = true
        ptr.down = true
        ptr.dragging = false
        ptr.sx = ptr.px = e.clientX
        ptr.sy = ptr.py = e.clientY
        ptr.t0 = performance.now()
        ptr.travel = 0
        rectN = 0
        wake()
    }
    const onUp = (e: PointerEvent) => {
        const wasDrag = ptr.dragging
        ptr.down = false
        ptr.dragging = false
        yawV = clamp(yawV, -6, 6)
        // A tap is a short press that stayed put; a drag (even with Drag off) is not one.
        if (!wasDrag && ptr.travel < 8 && performance.now() - ptr.t0 < 450 && get().morph.onTap === "next") tapMorph()
        if (e.pointerType !== "mouse") onLeave()
        wake()
    }
    const onLeave = () => {
        ptr.has = false
        ptr.down = false
        ptr.dragging = false
        wake()
    }
    const onScroll = () => {
        if (!ptr.has) return
        rectN = 0
        ptr.moved = true
        wake()
    }
    const onVis = () => wake()
    const onLost = (e: Event) => {
        e.preventDefault()
        lost = true
        if (raf) cancelAnimationFrame(raf)
        raf = 0
    }
    const onRestored = () => {
        lost = false
        if (init()) {
            buffers()
            wake()
        }
    }
    const onFonts = () => {
        dirty = true
        wake()
    }
    root.addEventListener("pointermove", onMove)
    root.addEventListener("pointerdown", onDown)
    root.addEventListener("pointerup", onUp)
    root.addEventListener("pointerleave", onLeave)
    root.addEventListener("pointercancel", onLeave)
    win.addEventListener("scroll", onScroll, { passive: true, capture: true })
    doc.addEventListener("visibilitychange", onVis)
    doc.fonts?.addEventListener?.("loadingdone", onFonts)
    canvas.addEventListener("webglcontextlost", onLost)
    canvas.addEventListener("webglcontextrestored", onRestored)

    const ro = new ResizeObserver((entries) => {
        const r = entries[0].contentRect
        lw = r.width
        lh = r.height
        const b = root.getBoundingClientRect()
        rectW = b.width || 1
        rectH = b.height || 1
        rectL = b.left
        rectT = b.top
        shown = lw > 0 && b.width > 0 ? b.width / lw : 1
        buffers()
        dirty = true
        wake()
    })
    const io = new IntersectionObserver((entries) => {
        onScreen = entries[entries.length - 1].isIntersecting
        if (onScreen) wake()
    })

    const s0 = get()
    delayLeft = s0.entrance.animate && !reduce ? Math.max(0, s0.entrance.delay) : 0
    entStarted = !(s0.entrance.animate && !reduce)
    shown0 = entStarted
    if (!init()) canvas.style.display = "none"
    let prevAnimate = s0.entrance.animate
    let prevFont = ""
    const loadFont = (s: Settings) => {
        const key = `${familyOf(s.font)}|${weightOf(s.font)}|${italicOf(s.font)}`
        if (key === prevFont) return
        prevFont = key
        const mine = ++fontsReady
        ensureFont(doc, s.font, () => {
            if (mine === fontsReady) onFonts()
        })
    }
    loadFont(s0)
    ro.observe(root)
    io.observe(root)

    return {
        update() {
            const s = get()
            // Turning Animate on replays the opening burn so it can be seen while editing.
            if (s.entrance.animate && !prevAnimate && !reduce) {
                entStarted = false
                shown0 = false
                burn.active = false
                delayLeft = Math.max(0, s.entrance.delay)
                tags.length = 0
            }
            if (!s.entrance.animate && !shown0) {
                entStarted = true
                shown0 = true
                burn.active = false
            }
            prevAnimate = s.entrance.animate
            const n = itemsOf(s).length
            if (cur >= n) cur = 0
            if (burn.active && (burn.to >= n || burn.from >= n)) burn.active = false
            nextAuto = Math.min(nextAuto, clk + Math.max(1, s.morph.every))
            loadFont(s)
            if (gl && lw > 0) {
                const gs = clamp(s.glyphSize, 3, 40)
                const nch = Math.max(4, Math.round(gs * k * D))
                const ncw = Math.max(3, Math.round(gs * clamp(s.advanced.glyphAspect, 0.4, 1.2) * k * D))
                if (nch !== ch || ncw !== cw) buffers()
                else {
                    const dpr = Math.min(s.advanced.maxDpr, win.devicePixelRatio || 1)
                    const want = Math.max(0.5, dpr * clamp(shown, 1, 2) * q)
                    if (Math.abs(want - D) > 0.01 && lw * lh * want * want <= 4.2e6) buffers()
                }
            }
            dirty = true
            wake()
        },
        dispose() {
            dead = true
            if (raf) cancelAnimationFrame(raf)
            raf = 0
            ro.disconnect()
            io.disconnect()
            root.removeEventListener("pointermove", onMove)
            root.removeEventListener("pointerdown", onDown)
            root.removeEventListener("pointerup", onUp)
            root.removeEventListener("pointerleave", onLeave)
            root.removeEventListener("pointercancel", onLeave)
            win.removeEventListener("scroll", onScroll, { capture: true })
            doc.removeEventListener("visibilitychange", onVis)
            doc.fonts?.removeEventListener?.("loadingdone", onFonts)
            canvas.removeEventListener("webglcontextlost", onLost)
            canvas.removeEventListener("webglcontextrestored", onRestored)
            gl?.getExtension("WEBGL_lose_context")?.loseContext()
            gl = null
        },
    }
}


// ---------------------------------------------------------------- component

export default function GlyphMorph({
    items = [{"color":"#e0406a","shape":"rose","accent":"#7a0e2a"},{"color":"#cfe4ff","shape":"snowflake","accent":"#ffffff"},{"color":"#d7dbe2","shape":"feather","accent":"#3fa7c9"},{"color":"#f7f3ea","shape":"daisy","accent":"#f2c43a"},{"color":"#f7c5d3","shape":"blossom","accent":"#e0607e"},{"color":"#5c9a24","shape":"leaf","accent":"#b9d94a"},{"color":"#e8b630","shape":"ginkgo","accent":"#9cba3a"},{"color":"#d4471c","shape":"maple","accent":"#f2c03a"}],
    background = "#000000",
    readouts,
    scale = 100,
    glyphSize = 4,
    look,
    fire,
    placement,
    entrance,
    pointer,
    morph,
    motion,
    advanced,
    style,
}: GlyphMorphProps) {
    const settings: Settings = {
        items: Array.isArray(items) ? items : DEFAULT_ITEMS,
        background,
        font: { ...DEFAULT_FONT, ...readouts?.font },
        textColor: readouts?.textColor ?? "#d9dde6",
        readouts: { ...DEFAULT_READOUTS, ...readouts },
        scale,
        glyphSize,
        look: { ...DEFAULT_LOOK, ...look },
        fire: { ...DEFAULT_FIRE, ...fire },
        placement: { ...DEFAULT_PLACEMENT, ...placement },
        entrance: { ...DEFAULT_ENTRANCE, ...entrance },
        pointer: { ...DEFAULT_POINTER, ...pointer },
        morph: { ...DEFAULT_MORPH, ...morph },
        motion: { ...DEFAULT_MOTION, ...motion },
        advanced: { ...DEFAULT_ADVANCED, ...advanced },
    }
    const sRef = useRef(settings)
    sRef.current = settings
    const key = JSON.stringify(settings)

    const rootRef = useRef<HTMLDivElement>(null)
    const canvasRef = useRef<HTMLCanvasElement>(null)
    const hudRef = useRef<HTMLCanvasElement>(null)
    const engine = useRef<Engine | null>(null)

    useEffect(() => {
        const root = rootRef.current, canvas = canvasRef.current, hud = hudRef.current
        if (!root || !canvas || !hud) return
        const e = createEngine({ root, canvas, hud }, () => sRef.current)
        engine.current = e
        return () => {
            e.dispose()
            engine.current = null
        }
    }, [])

    useEffect(() => {
        engine.current?.update()
    }, [key])

    const layer: CSSProperties = { position: "absolute", inset: 0, width: "100%", height: "100%", display: "block", pointerEvents: "none" }
    return (
        <div
            ref={rootRef}
            style={{
                position: "relative",
                width: "100%",
                height: "100%",
                aspectRatio: `${REF_W} / ${REF_H}`,
                overflow: "hidden",
                background,
                touchAction: "pan-y",
                userSelect: "none",
                WebkitUserSelect: "none",
                cursor: settings.morph.onTap === "next" ? "pointer" : settings.pointer.drag ? "grab" : "default",
                ...style,
            }}
        >
            <canvas ref={canvasRef} style={layer} />
            <canvas ref={hudRef} style={layer} />
        </div>
    )
}

// ---------------------------------------------------------------- controls

// Control order arranged in the builder.
