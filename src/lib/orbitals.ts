import * as THREE from 'three';

const getRandomPointInSphere = (radius: number): THREE.Vector3 => {
  let x, y, z, d2;
  do {
    x = Math.random() * 2 - 1;
    y = Math.random() * 2 - 1;
    z = Math.random() * 2 - 1;
    d2 = x * x + y * y + z * z;
  } while (d2 > 1);
  return new THREE.Vector3(x, y, z).multiplyScalar(radius);
};

const orbitalScale = 2.0;

// Approximates the probability density |Ψ|^2 = |R_nl(r)|^2 * |Y_lm(θ, φ)|^2
function getProbability(p: THREE.Vector3, n: number, l: number, m: number): number {
    const { x, y, z } = p;
    const r = p.length();
    if (r === 0) return 0;

    const r2 = r * r;
    
    let angularProb = 0;
    // Using real spherical harmonics (unnormalized Cartesian forms)
    switch (l) {
        case 0: // s
            angularProb = 1.0;
            break;
        case 1: // p
            switch (m) {
                case 0: angularProb = z*z / r2; break; // pz
                case 1: angularProb = x*x / r2; break; // px
                case -1: angularProb = y*y / r2; break; // py
            }
            break;
        case 2: // d
            switch (m) {
                case 0: angularProb = Math.pow((2 * z*z - x*x - y*y) / r2, 2); break; // dz^2
                case 1: angularProb = 12 * Math.pow(x*z / r2, 2); break; // dxz
                case -1: angularProb = 12 * Math.pow(y*z / r2, 2); break; // dyz
                case 2: angularProb = 3 * Math.pow((x*x - y*y) / r2, 2); break; // dx^2-y^2
                case -2: angularProb = 12 * Math.pow(x*y / r2, 2); break; // dxy
            }
            break;
        case 3: // f
             const x2 = x*x, y2 = y*y, z2 = z*z;
             switch (m) {
                case 0: angularProb = Math.pow(z * (2.5*z2 - 1.5*r2), 2) / Math.pow(r, 6); break;
                case 1: angularProb = 3 * Math.pow(x * (5*z2 - r2), 2) / Math.pow(r, 6); break;
                case -1: angularProb = 3 * Math.pow(y * (5*z2 - r2), 2) / Math.pow(r, 6); break;
                case 2: angularProb = 15 * Math.pow(z * (x2 - y2), 2) / Math.pow(r, 6); break;
                case -2: angularProb = 60 * Math.pow(x*y*z, 2) / Math.pow(r, 6); break;
                case 3: angularProb = 5 * Math.pow(x * (x2 - 3*y2), 2) / Math.pow(r, 6); break;
                case -3: angularProb = 5 * Math.pow(y * (3*x2 - y2), 2) / Math.pow(r, 6); break;
            }
            break;
    }

    // Radial probability distribution (approximated)
    const effectiveR = r / orbitalScale;
    const radialProb = Math.pow(effectiveR, 2 * l) * Math.exp(-effectiveR / (n / 1.5));
    
    return angularProb * radialProb;
}

export const getOrbitalPoints = (n: number, l: number, m: number, count: number): { point: THREE.Vector3; value: number }[] => {
    const results: { point: THREE.Vector3; value: number }[] = [];
    const boundingRadius = n * n * orbitalScale;
    let maxProb = 0.01;
    let attempts = 0;
    const maxAttempts = count * 250;

    while (results.length < count && attempts < maxAttempts) {
        attempts++;
        const p = getRandomPointInSphere(boundingRadius);
        const prob = getProbability(p, n, l, m);
        
        if (prob > maxProb) {
            maxProb = prob;
        }

        if (prob > Math.random() * maxProb) {
            results.push({ point: p, value: prob });
        }
    }
    return results;
};

export const getBohrOrbit = (n: number): THREE.Vector3[] => {
  if (n <= 0) return [];
  const radius = n * n * 0.8;
  const curve = new THREE.EllipseCurve(0, 0, radius, radius, 0, 2 * Math.PI, false, 0);
  return curve.getPoints(128);
};
