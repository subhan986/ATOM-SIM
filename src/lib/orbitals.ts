'use client';

import * as THREE from 'three';

const a0 = 1; // Bohr Radius, used for scaling
const orbitalScale = 3.0; // Visual scaling factor

// --- Caching for Cumulative Distribution Functions (CDFs) ---
const radialCDFCache: { [key: string]: { cdf: number[], rMax: number } } = {};
const thetaCDFCache: { [key: string]: number[] } = {};

// --- Helper Functions ---

function factorial(n: number): number {
    if (n < 0) return NaN;
    if (n === 0) return 1;
    let res = 1;
    for (let i = 2; i <= n; i++) {
        res *= i;
    }
    return res;
}

function lower_bound(arr: number[], value: number): number {
    let low = 0;
    let high = arr.length;
    while (low < high) {
        const mid = Math.floor((low + high) / 2);
        if (arr[mid] < value) {
            low = mid + 1;
        } else {
            high = mid;
        }
    }
    return low;
}


// --- Wavefunction Calculation ---

/**
 * Calculates the value of an associated Laguerre polynomial L_{p}^{q}(x).
 */
function associatedLaguerre(p: number, q: number, x: number): number {
    if (p === 0) return 1;
    if (p === 1) return 1 + q - x;
    
    let L_prev = 1;
    let L_curr = 1 + q - x;

    for (let i = 2; i <= p; i++) {
        const L_next = ((2 * i - 1 + q - x) * L_curr - (i - 1 + q) * L_prev) / i;
        L_prev = L_curr;
        L_curr = L_next;
    }
    return L_curr;
}


/**
 * Calculates the value of an associated Legendre polynomial P_l^m(x).
 */
function associatedLegendre(l: number, m: number, x: number): number {
    m = Math.abs(m);
    let Pmm = 1.0;
    if (m > 0) {
        const s = Math.sqrt((1.0 - x) * (1.0 + x));
        let f = 1.0;
        for (let j = 1; j <= m; j++) {
            Pmm *= -f * s;
            f += 2.0;
        }
    }

    if (l === m) return Pmm;
    
    let Pm1m = x * (2 * m + 1) * Pmm;
    if (l === m + 1) return Pm1m;
    
    let Pll = 0;
    for (let ll = m + 2; ll <= l; ll++) {
        Pll = ((2 * ll - 1) * x * Pm1m - (ll + m - 1) * Pmm) / (ll - m);
        Pmm = Pm1m;
        Pm1m = Pll;
    }
    return Pll;
}


/**
 * Calculates the full wavefunction probability density |Ψ_nlm|^2 at a given point.
 * This is the product of the radial and angular probability densities.
 * @param n Principal quantum number
 * @param l Azimuthal quantum number
 * @param m Magnetic quantum number
 * @param p The point in space (Vector3), assumed to be in atomic units (no orbitalScale).
 * @returns The total probability density at that point.
 */
function getWavefunctionProbability(n: number, l: number, m: number, p: THREE.Vector3): number {
    const r = p.length();
    if (n <= l || r < 1e-9) return 0; // Invalid state or at nucleus

    // --- Radial Part ---
    const rho = 2.0 * r / (n * a0);
    const laguerre = associatedLaguerre(n - l - 1, 2 * l + 1, rho);
    const R_coeff = Math.sqrt(Math.pow(2.0 / (n * a0), 3) * (factorial(n - l - 1) / (2.0 * n * factorial(n + l))));
    const R_nl = R_coeff * Math.exp(-rho / 2.0) * Math.pow(rho, l) * laguerre;

    // --- Angular Part ---
    const cos_theta = p.z / r;
    // Normalization constant for Spherical Harmonics Y_lm
    const Y_coeff = Math.sqrt(((2 * l + 1) / (4 * Math.PI)) * (factorial(l - Math.abs(m)) / factorial(l + Math.abs(m))));
    const legendre = associatedLegendre(l, m, cos_theta);
    // Note: The full Y_lm includes a complex exponential e^(i*m*phi), but |e^(i*m*phi)|^2 = 1, so we can omit it for probability.
    const Y_lm = Y_coeff * legendre;
    
    // Total probability density |Ψ|^2 = R_nl^2 * |Y_lm|^2
    return R_nl * R_nl * Y_lm * Y_lm;
}


// --- Core Sampling Functions ---

function sampleR(n: number, l: number): number {
    const key = `${n},${l}`;
    const N = 2048;

    if (!radialCDFCache[key]) {
        const cdf = new Array(N).fill(0);
        const rMax = 10 * n * n * a0;
        const dr = rMax / (N - 1);
        let sum = 0;

        for (let i = 0; i < N; i++) {
            const r = i * dr;
            const rho = 2.0 * r / (n * a0);
            const laguerre = associatedLaguerre(n - l - 1, 2 * l + 1, rho);
            const R_coeff = Math.sqrt(Math.pow(2.0 / (n * a0), 3) * (factorial(n - l - 1) / (2.0 * n * factorial(n + l))));
            const R = R_coeff * Math.exp(-rho / 2.0) * Math.pow(rho, l) * laguerre;
            const prob = r * r * R * R;
            sum += prob;
            cdf[i] = sum;
        }

        for (let i = 0; i < N; i++) cdf[i] /= sum;
        radialCDFCache[key] = { cdf, rMax };
    }

    const { cdf, rMax } = radialCDFCache[key];
    const u = Math.random();
    const idx = lower_bound(cdf, u);
    return idx * (rMax / (N - 1));
}


function sampleTheta(l: number, m: number): number {
    m = Math.abs(m);
    const key = `${l},${m}`;
    const N = 1024;

    if (!thetaCDFCache[key]) {
        const cdf = new Array(N).fill(0);
        const d_theta = Math.PI / (N - 1);
        let sum = 0;

        for (let i = 0; i < N; i++) {
            const th = i * d_theta;
            const x = Math.cos(th);
            const Plm = associatedLegendre(l, m, x);
            const prob = Math.sin(th) * Plm * Plm;
            sum += prob;
            cdf[i] = sum;
        }

        for (let i = 0; i < N; i++) cdf[i] /= sum;
        thetaCDFCache[key] = cdf;
    }

    const cdf = thetaCDFCache[key];
    const u = Math.random();
    const idx = lower_bound(cdf, u);
    return idx * (Math.PI / (N - 1));
}

// --- Main Exported Functions for Visualization ---

export const getOrbitalPoints = (n: number, l: number, m: number, count: number): { point: THREE.Vector3; value: number }[] => {
    const results: { point: THREE.Vector3; value: number }[] = [];

    if (n <= l) {
        console.warn(`Invalid quantum numbers: n=${n}, l=${l}. 'n' must be greater than 'l'.`);
        return [];
    }

    for (let i = 0; i < count; i++) {
        const r_au = sampleR(n, l); // radius in atomic units
        const theta = sampleTheta(l, m);
        const phi = Math.random() * 2 * Math.PI;

        const p_au = new THREE.Vector3(
            r_au * Math.sin(theta) * Math.cos(phi),
            r_au * Math.sin(theta) * Math.sin(phi),
            r_au * Math.cos(theta)
        );
        
        const point = p_au.clone().multiplyScalar(orbitalScale);
        const value = getWavefunctionProbability(n, l, m, p_au);
        
        results.push({ point, value });
    }
    
    return results;
};

export const getBohrOrbit = (n: number): THREE.Vector3[] => {
  if (n <= 0) return [];
  const radius = n * n * a0 * orbitalScale;
  const curve = new THREE.EllipseCurve(0, 0, radius, radius, 0, 2 * Math.PI, false, 0);
  return curve.getPoints(128);
};
