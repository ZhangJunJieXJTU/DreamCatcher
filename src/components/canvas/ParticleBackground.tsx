import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useDreamStore } from '../../store/useDreamStore';
import { useAudioAnalyzer } from '../../hooks/useAudioAnalyzer';

const ParticleField = () => {
  const pointsRef = useRef<THREE.Points>(null);
  const count = 4000; // Increased count
  const { isRecording, step } = useDreamStore((state) => ({ 
    isRecording: state.isRecording,
    step: state.step
  }));
  const { getAverageFrequency } = useAudioAnalyzer(isRecording);

  // Generate random positions
  const positions = useMemo(() => {
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 15; // x
      positions[i * 3 + 1] = (Math.random() - 0.5) * 15; // y
      positions[i * 3 + 2] = (Math.random() - 0.5) * 15; // z
    }
    return positions;
  }, []);

  // Store original positions
  const originalPositions = useMemo(() => positions.slice(), [positions]);

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    const freq = isRecording ? getAverageFrequency() : 0;
    const intensity = THREE.MathUtils.lerp(0, 1, freq / 255); // Normalized 0-1
    
    if (pointsRef.current) {
      // Rotation logic
      let rotSpeedY = 0.05;
      let rotSpeedX = 0.02;
      
      if (step === 'processing') {
        rotSpeedY = 2.0; // Fast spin
        rotSpeedX = 0.5;
      } else if (step === 'result') {
        rotSpeedY = 0.02; // Very slow
        rotSpeedX = 0.01;
      }

      pointsRef.current.rotation.y += rotSpeedY * 0.01; // useFrame is 60fps approx, but let's accumulate
      // Better to use time-based rotation if constant, but we are changing speed.
      // So manual accumulation is better:
      pointsRef.current.rotation.y += rotSpeedY * 0.016;
      pointsRef.current.rotation.x += rotSpeedX * 0.016;

      const positionsAttribute = pointsRef.current.geometry.attributes.position;
      
      for (let i = 0; i < count; i++) {
        const i3 = i * 3;
        const ox = originalPositions[i3];
        const oy = originalPositions[i3 + 1];
        const oz = originalPositions[i3 + 2];

        // Base movement
        let x = ox;
        let y = oy;
        let z = oz;

        // "Breathing" / Floating
        const moveX = Math.sin(time * 0.5 + oy) * 0.1;
        const moveY = Math.cos(time * 0.3 + ox) * 0.1;
        const moveZ = Math.sin(time * 0.4 + oz) * 0.1;

        x += moveX;
        y += moveY;
        z += moveZ;

        // Audio Reactivity
        if (isRecording) {
           const dist = Math.sqrt(x*x + y*y + z*z);
           const dirX = x / dist;
           const dirY = y / dist;
           const dirZ = z / dist;
           
           // Ripple/Explosion
           const expansion = intensity * 3.0 * (Math.sin(dist * 5.0 - time * 10.0) + 0.5); 
           x += dirX * expansion;
           y += dirY * expansion;
           z += dirZ * expansion;
        }

        // Processing State: Converge to center
        if (step === 'processing') {
           // Lerp current position towards 0
           // But since we are setting position every frame from original, we need to modify the target.
           // Let's multiply by a factor < 1 to shrink sphere
           x *= 0.2; // Shrink to core
           y *= 0.2;
           z *= 0.2;
           
           // Add jitter
           x += (Math.random() - 0.5) * 0.2;
           y += (Math.random() - 0.5) * 0.2;
           z += (Math.random() - 0.5) * 0.2;
        }

        positionsAttribute.setXYZ(i, x, y, z);
      }
      positionsAttribute.needsUpdate = true;
      
      // Material update
      const material = pointsRef.current.material as THREE.PointsMaterial;
      
      if (step === 'processing') {
         material.color.set('#00f0ff'); // Cyan for processing
         material.size = 0.08;
      } else {
         const baseColor = new THREE.Color('#4c1d95');
         const targetColor = new THREE.Color('#d4af37');
         material.color.lerpColors(baseColor, targetColor, intensity);
         material.size = 0.05 + intensity * 0.1;
      }
    }
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={positions.length / 3}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.05}
        color="#4c1d95"
        transparent
        opacity={0.8}
        sizeAttenuation
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
};

const ParticleBackground = () => {
  return (
    <div className="absolute inset-0 -z-10 bg-dream-base transition-colors duration-1000">
      <Canvas camera={{ position: [0, 0, 5], fov: 60 }}>
        <ParticleField />
        <ambientLight intensity={0.5} />
      </Canvas>
    </div>
  );
};

export default ParticleBackground;
