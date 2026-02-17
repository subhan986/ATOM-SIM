'use client';

import * as THREE from 'three';

// Utility for random point in a sphere using spherical coordinates for a uniform distribution
const getRandomPointInSphere = (radius: number): THREE.Vector3 => {
  const u = Math.random();
  const v = Math.random();
  const theta = 2 * Math.PI * u;
  const phi = Math.acos(2 * v - 1);
  // Use cube root of random to ensure uniform volume distribution
  const r = Math.cbrt(Math.random()) * radius;

  const x = r * Math.sin(phi) * Math.cos(theta);
  const y = r * Math.sin(phi) * Math.sin(theta);
  const z = r * Math.cos(phi);

  return new THREE.Vector3(x, y, z);
};

const orbitalScale = 3.0; // Adjusted for better visualization scale

// --- Accurate Wavefunction Calculations for Hydrogen-like Atoms ---

/**
 * Calculates the radial probability distribution: r^2 * [R_nl(r)]^2
 * This function determines the probability of finding an electron at a specific distance from the nucleus.
 * @param n Principal quantum number
 * @param l Azimuthal quantum number
 * @param r Radius from the nucleus
 * @returns The radial probability value.
 */
function getRadialProbability(n: number, l: number, r: number): number {
    const Z = 1; // Atomic number for Hydrogen
    let R_nl_sq = 0;

    // Using the analytical solutions for the radial part of the Hydrogen wavefunction, R_nl.
    // The probability is the square of this function.
    switch (`${n},${l}`) {
        case '1,0':
            R_nl_sq = Math.pow(2 * Math.pow(Z, 1.5) * Math.exp(-Z * r), 2);
            break;
        case '2,0':
            R_nl_sq = Math.pow((1 / (2 * Math.sqrt(2))) * Math.pow(Z, 1.5) * (2 - Z * r) * Math.exp(-Z * r / 2), 2);
            break;
        case '2,1':
            R_nl_sq = Math.pow((1 / (2 * Math.sqrt(6))) * Math.pow(Z, 1.5) * (Z * r) * Math.exp(-Z * r / 2), 2);
            break;
        case '3,0':
            R_nl_sq = Math.pow((1 / (9 * Math.sqrt(3))) * Math.pow(Z, 1.5) * (6 - 6 * Z * r + Math.pow(Z * r, 2)) * Math.exp(-Z * r / 3), 2);
            break;
        case '3,1':
            R_nl_sq = Math.pow((1 / (9 * Math.sqrt(6))) * Math.pow(Z, 1.5) * (Z * r) * (4 - (2 * Z * r) / 3) * Math.exp(-Z * r / 3), 2);
            break;
        case '3,2':
            R_nl_sq = Math.pow((1 / (9 * Math.sqrt(30))) * Math.pow(Z, 1.5) * Math.pow(Z * r, 2) * Math.exp(-Z * r / 3), 2);
            break;
        default:
            // Fallback for higher n values with a simplified (less accurate) form
            if (n > l) {
                const term = Math.pow((2 * Z * r) / n, l);
                const exp = Math.exp((-2 * Z * r) / n);
                R_nl_sq = Math.pow(term * exp, 2);
            } else {
                return 0; // Invalid quantum numbers
            }
    }
    // The probability of finding the electron in a spherical shell of thickness dr at radius r
    // is proportional to r^2 * R_nl(r)^2. This is the radial distribution function.
    return r * r * R_nl_sq;
}


/**
 * Calculates the angular probability density: |Y_lm(θ, φ)|^2
 * This function determines the shape and orientation of the orbital.
 * @param l Azimuthal quantum number
 * @param m Magnetic quantum number
 * @param x, y, z Cartesian coordinates of the point
 * @returns The angular probability value.
 */
function getAngularProbability(l: number, m: number, x: number, y: number, z: number): number {
    const r2 = x * x + y * y + z * z;
    if (r2 < 1e-9) return l === 0 ? 1 : 0; // s-orbital is non-zero at the nucleus

    const r = Math.sqrt(r2);
    let Y_lm;

    // These are the real spherical harmonics, which define the shape. We square them for probability.
    switch (l) {
        case 0: // s
            Y_lm = 1;
            break;
        case 1: // p
            if (m === 0) Y_lm = z / r; // pz
            else if (m === 1) Y_lm = x / r; // px
            else Y_lm = y / r; // py (m=-1)
            break;
        case 2: // d
            if (m === 0) Y_lm = (3 * z * z - r2) / (2 * r2); // dz^2
            else if (m === 1) Y_lm = (Math.sqrt(3) * x * z) / r2; // dxz
            else if (m === -1) Y_lm = (Math.sqrt(3) * y * z) / r2; // dyz
            else if (m === 2) Y_lm = (Math.sqrt(3) * (x * x - y * y)) / (2 * r2); // dx^2-y^2
            else Y_lm = (Math.sqrt(3) * x * y) / r2; // dxy (m=-2)
            break;
        case 3: // f
            const x2=x*x, y2=y*y, z2=z*z;
            if (m === 0) Y_lm = z * (2.5*z2 - 1.5*r2) / r2;
            else if (m === 1) Y_lm = x * (5*z2 - r2) / r2;
            else if (m === -1) Y_lm = y * (5*z2 - r2) / r2;
            else if (m === 2) Y_lm = z * (x2 - y2) / r2;
            else if (m === -2) Y_lm = x * y * z / r2;
            else if (m === 3) Y_lm = x * (x2 - 3*y2) / r2;
            else Y_lm = y * (3*x2 - y2) / r2; // m = -3
            break;
        default:
            Y_lm = 1; // Fallback to s-orbital shape
    }
    return Y_lm * Y_lm;
}

/**
 * Calculates the full wavefunction probability density |Ψ_nlm|^2
 * This is the product of the radial and angular probability densities.
 * @param n Principal quantum number
 * @param l Azimuthal quantum number
 * @param m Magnetic quantum number
 * @param p The point in space (Vector3)
 * @returns The total probability density at that point.
 */
function getWavefunctionProbability(n: number, l: number, m: number, p: THREE.Vector3): number {
    const r = p.length();
    if (n <= l) return 0; // Invalid state

    // The radial distribution function (getRadialProbability) is P(r) = r^2 * R(r)^2.
    // Probability density per unit volume is |Ψ|^2 = R(r)^2 * Y(θ,φ)^2.
    // So, we divide P(r) by r^2 to get R(r)^2 back.
    const radialDensity = (r > 1e-9) ? getRadialProbability(n, l, r) / (r * r) : 0;
    
    const angularDensity = getAngularProbability(l, m, p.x, p.y, p.z);
    
    return radialDensity * angularDensity;
}


export const getOrbitalPoints = (n: number, l: number, m: number, count: number): { point: THREE.Vector3; value: number }[] => {
    const results: { point: THREE.Vector3; value: number }[] = [];
    // The "radius" of an orbital is not sharply defined. n*n is a reasonable scaling for a bounding sphere.
    const boundingRadius = n * n * orbitalScale;
    let maxProb = 0.001; // Start with a small non-zero value for the Monte Carlo algorithm
    let attempts = 0;
    const maxAttempts = count * 300; // Increase attempts for more complex/diffuse shapes

    while (results.length < count && attempts < maxAttempts) {
        attempts++;
        const p = getRandomPointInSphere(boundingRadius);
        
        // Using the more accurate wavefunction probability
        const prob = getWavefunctionProbability(n, l, m, p);
        
        if (prob > maxProb) {
            maxProb = prob;
        }

        // Monte Carlo rejection sampling: accept the point with a probability proportional to its probability density
        if (prob > Math.random() * maxProb) {
            results.push({ point: p, value: prob });
        }
    }
    return results;
};

export const getBohrOrbit = (n: number): THREE.Vector3[] => {
  if (n <= 0) return [];
  // The Bohr radius for level n is a_0 * n^2. Using 0.8 as a visual scaling factor for a_0.
  const radius = n * n * 0.8;
  const curve = new THREE.EllipseCurve(0, 0, radius, radius, 0, 2 * Math.PI, false, 0);
  return curve.getPoints(128);
};
