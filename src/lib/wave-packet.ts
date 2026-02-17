import * as THREE from 'three';

// Generates points for a 2D wave packet visualization
export const getWavePacketGrid = (
  width: number,
  height: number,
  widthSegments: number,
  heightSegments: number
): THREE.BufferGeometry => {
  const geometry = new THREE.PlaneGeometry(width, height, widthSegments, heightSegments);
  return geometry;
};


// Function to update the wave packet animation
// k is related to wavelength (k = 2 * PI / wavelength)
// omega is related to frequency/speed
export const updateWavePacket = (
    positions: THREE.BufferAttribute,
    time: number,
    wavelength: number
) => {
    const k = (2 * Math.PI) / (wavelength * 0.1); // wave number, scaled for visibility
    const omega = k * 0.1; // angular frequency, determines speed
    const packetWidth = 10; // width of the Gaussian envelope

    for (let i = 0; i < positions.count; i++) {
        const x = positions.getX(i);
        const z = positions.getZ(i);

        // Position of the center of the packet over time
        const packetCenterX = -30 + (time * 0.1) % 60;
        
        // Gaussian envelope to create the "packet" shape
        const envelope = Math.exp(-Math.pow(x - packetCenterX, 2) / (2 * packetWidth * packetWidth));
        
        // Sine wave
        const wave = Math.sin(k * (x - packetCenterX));

        // Combine them to get the y position
        const y = envelope * wave * 2.0; // scale the amplitude
        
        positions.setY(i, y);
    }
    positions.needsUpdate = true;
};
