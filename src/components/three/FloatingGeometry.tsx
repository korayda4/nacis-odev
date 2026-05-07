'use client'

import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

function FloatingShape({
  position,
  geometry,
  rotationSpeed,
  color,
  scale,
}: {
  position: [number, number, number]
  geometry: THREE.BufferGeometry
  rotationSpeed: [number, number, number]
  color: string
  scale: number
}) {
  const meshRef = useRef<THREE.Mesh>(null)
  const timeOffset = useMemo(() => Math.random() * Math.PI * 2, [])

  useFrame((_, delta) => {
    if (!meshRef.current) return
    meshRef.current.rotation.x += rotationSpeed[0] * delta
    meshRef.current.rotation.y += rotationSpeed[1] * delta
    meshRef.current.rotation.z += rotationSpeed[2] * delta
    // Gentle floating
    meshRef.current.position.y = position[1] + Math.sin(Date.now() * 0.0008 + timeOffset) * 1.5
  })

  return (
    <mesh ref={meshRef} position={position} scale={scale}>
      <primitive object={geometry} />
      <meshBasicMaterial
        color={color}
        wireframe
        transparent
        opacity={0.08}
      />
    </mesh>
  )
}

export default function FloatingGeometry() {
  const shapes = useMemo(() => {
    return [
      {
        geometry: new THREE.IcosahedronGeometry(4, 1),
        position: [-18, 5, -15] as [number, number, number],
        rotationSpeed: [0.003, 0.005, 0.002] as [number, number, number],
        color: '#7c3aed',
        scale: 1,
      },
      {
        geometry: new THREE.TorusKnotGeometry(3, 0.8, 64, 8),
        position: [20, -8, -20] as [number, number, number],
        rotationSpeed: [0.004, 0.003, 0.006] as [number, number, number],
        color: '#00d4ff',
        scale: 1,
      },
      {
        geometry: new THREE.OctahedronGeometry(3),
        position: [0, 12, -25] as [number, number, number],
        rotationSpeed: [0.006, 0.004, 0.003] as [number, number, number],
        color: '#ec4899',
        scale: 1,
      },
      {
        geometry: new THREE.TetrahedronGeometry(2.5),
        position: [-25, -10, -18] as [number, number, number],
        rotationSpeed: [0.005, 0.007, 0.004] as [number, number, number],
        color: '#10b981',
        scale: 1,
      },
      {
        geometry: new THREE.DodecahedronGeometry(2.5),
        position: [15, 10, -22] as [number, number, number],
        rotationSpeed: [0.002, 0.006, 0.003] as [number, number, number],
        color: '#f59e0b',
        scale: 1,
      },
    ]
  }, [])

  return (
    <group>
      {shapes.map((s, i) => (
        <FloatingShape key={i} {...s} />
      ))}
    </group>
  )
}
