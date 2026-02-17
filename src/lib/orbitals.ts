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

const orbitalScale = 1.5;

const generateS = (n: number, count: number): THREE.Vector3[] => {
  const points: THREE.Vector3[] = [];
  const radius = n * orbitalScale;
  for (let i = 0; i < count; i++) {
    points.push(getRandomPointInSphere(radius));
  }
  return points;
};

const generateP = (m: number, count: number): THREE.Vector3[] => {
  const points: THREE.Vector3[] = [];
  const radius = 2.5 * orbitalScale;
  for (let i = 0; i < count; i++) {
    const p = getRandomPointInSphere(radius);
    let targetAxis: 'x' | 'y' | 'z';
    if (m === 0) targetAxis = 'z';
    else if (Math.abs(m) === 1 && Math.random() > 0.5) targetAxis = 'x';
    else targetAxis = 'y';

    const dist = Math.abs(p[targetAxis]);
    if (Math.random() < dist / radius) {
        points.push(p);
    }
  }
  return points;
};

const generateD = (m: number, count: number): THREE.Vector3[] => {
  const points: THREE.Vector3[] = [];
  const radius = 3.5 * orbitalScale;
  for (let i = 0; i < count; i++) {
    const p = getRandomPointInSphere(radius);
    const { x, y, z } = p;
    let prob = 0;

    switch (Math.abs(m)) {
      case 0: // dz^2
        prob = Math.abs(2 * z * z - x * x - y * y);
        break;
      case 1: // dxz, dyz
        prob = Math.abs(x * z) + Math.abs(y * z);
        break;
      case 2: // dxy, dx^2-y^2
        prob = Math.abs(x * y) + Math.abs(x * x - y * y);
        break;
    }
    
    if (Math.random() < prob / (radius * radius)) {
      points.push(p);
    }
  }
  return points;
};

const generateF = (m: number, count: number): THREE.Vector3[] => {
    const points: THREE.Vector3[] = [];
    const radius = 4.5 * orbitalScale;
    for (let i = 0; i < count; i++) {
        const p = getRandomPointInSphere(radius);
        const { x, y, z } = p;
        let prob = 0;

        switch (Math.abs(m)) {
            case 0: // fz^3
                prob = Math.abs(z * (5 * z * z - 3 * radius * radius));
                break;
            case 1: // f(x/y)(5z^2-r^2)
                prob = Math.abs(x * (5 * z * z - radius * radius)) + Math.abs(y * (5 * z * z - radius * radius));
                break;
            case 2: // fxyz, fz(x^2-y^2)
                prob = Math.abs(x * y * z) + Math.abs(z * (x * x - y * y));
                break;
            case 3: // fx(x^2-3y^2), fy(3x^2-y^2)
                prob = Math.abs(x * (x * x - 3 * y * y)) + Math.abs(y * (3 * x * x - y * y));
                break;
        }

        if (Math.random() < prob / (radius * radius * radius * 0.1)) {
            points.push(p);
        }
    }
    return points;
};

export const getOrbitalPoints = (n: number, l: number, m: number, count: number): THREE.Vector3[] => {
  switch (l) {
    case 0: // s
      return generateS(n, count);
    case 1: // p
      return generateP(m, count);
    case 2: // d
      return generateD(m, count);
    case 3: // f
      return generateF(m, count);
    default:
      return [];
  }
};

export const getBohrOrbit = (n: number): THREE.Vector3[] => {
  if (n <= 0) return [];
  const radius = n * n * 0.5; // Bohr radius scaling
  const curve = new THREE.EllipseCurve(0, 0, radius, radius, 0, 2 * Math.PI, false, 0);
  return curve.getPoints(128);
};
