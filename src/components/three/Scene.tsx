'use client'

import { Suspense, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing'
import ParticleField from './ParticleField'
import FloatingGeometry from './FloatingGeometry'
import { useMouseParallax } from '@/hooks/useMouseParallax'

function CameraRig({ mouseX, mouseY }: { mouseX: number; mouseY: number }) {
  const { camera } = useThree()
  useFrame(() => {
    camera.position.x += (mouseX * 2 - camera.position.x) * 0.03
    camera.position.y += (mouseY * 2 - camera.position.y) * 0.03
    camera.lookAt(0, 0, 0)
  })
  return null
}

function SceneContent() {
  const mouse = useMouseParallax(1)

  return (
    <>
      <CameraRig mouseX={mouse.x} mouseY={mouse.y} />
      <ambientLight intensity={0.1} />
      <pointLight position={[10, 10, 10]} color="#00d4ff" intensity={0.5} />
      <pointLight position={[-10, -10, -10]} color="#7c3aed" intensity={0.3} />
      <Suspense fallback={null}>
        <ParticleField count={2500} mouseX={mouse.x} mouseY={mouse.y} />
        <FloatingGeometry />
      </Suspense>
      <EffectComposer>
        <Bloom
          intensity={1.2}
          luminanceThreshold={0.1}
          luminanceSmoothing={0.9}
          mipmapBlur
        />
        <Vignette offset={0.5} darkness={0.6} />
      </EffectComposer>
    </>
  )
}

export default function Scene() {
  return (
    <Canvas
      camera={{ position: [0, 0, 30], fov: 60, near: 0.1, far: 200 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      dpr={[1, 1.5]}
      style={{
        position: 'fixed',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 0,
      }}
    >
      <SceneContent />
    </Canvas>
  )
}
