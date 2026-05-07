'use client'

import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

interface Props {
  count?: number
  mouseX?: number
  mouseY?: number
}

export default function ParticleField({ count = 3000, mouseX = 0, mouseY = 0 }: Props) {
  const pointsRef = useRef<THREE.Points>(null)
  const timeRef = useRef(0)

  const { positions, velocities } = useMemo(() => {
    const positions = new Float32Array(count * 3)
    const velocities = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      const i3 = i * 3
      positions[i3] = (Math.random() - 0.5) * 80
      positions[i3 + 1] = (Math.random() - 0.5) * 80
      positions[i3 + 2] = (Math.random() - 0.5) * 40
      velocities[i3] = (Math.random() - 0.5) * 0.002
      velocities[i3 + 1] = (Math.random() - 0.5) * 0.002
      velocities[i3 + 2] = (Math.random() - 0.5) * 0.001
    }
    return { positions, velocities }
  }, [count])

  useFrame((_, delta) => {
    timeRef.current += delta
    if (!pointsRef.current) return

    const geo = pointsRef.current.geometry
    const pos = geo.attributes.position.array as Float32Array

    for (let i = 0; i < count; i++) {
      const i3 = i * 3
      pos[i3] += velocities[i3]
      pos[i3 + 1] += velocities[i3 + 1]
      pos[i3 + 2] += velocities[i3 + 2]

      // Wrap around bounds
      if (Math.abs(pos[i3]) > 40) velocities[i3] *= -1
      if (Math.abs(pos[i3 + 1]) > 40) velocities[i3 + 1] *= -1
      if (Math.abs(pos[i3 + 2]) > 20) velocities[i3 + 2] *= -1

      // Mouse attraction (subtle)
      pos[i3] += mouseX * 0.0005
      pos[i3 + 1] += mouseY * 0.0005
    }

    geo.attributes.position.needsUpdate = true

    // Slow rotation
    pointsRef.current.rotation.y = timeRef.current * 0.02
    pointsRef.current.rotation.x = Math.sin(timeRef.current * 0.01) * 0.1
  })

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.08}
        sizeAttenuation
        color="#00d4ff"
        transparent
        opacity={0.4}
        fog={false}
      />
    </points>
  )
}
