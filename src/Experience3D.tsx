import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { useMemo, useState } from "react";
import * as THREE from "three";

const MAX_CATETO = 20;

function Square({
  points,
  color,
  opacity = 0.45,
}: {
  points: [number, number, number][];
  color: string;
  opacity?: number;
}) {
  const geometry = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(points[0][0], points[0][1]);

    for (let i = 1; i < points.length; i += 1) {
      shape.lineTo(points[i][0], points[i][1]);
    }

    shape.closePath();
    return new THREE.ShapeGeometry(shape);
  }, [points]);

  return (
    <mesh geometry={geometry} position={[0, 0, 0.025]}>
      <meshBasicMaterial
        color={color}
        transparent
        opacity={opacity}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}

function TriangleScene({ a, b }: { a: number; b: number }) {
  const c = Math.sqrt(a * a + b * b);

  // O triângulo está no plano XY, com o ângulo reto na origem.
  const p: [number, number, number] = [-a / 2, -b / 2, 0];
  const q: [number, number, number] = [a / 2, -b / 2, 0];
  const r: [number, number, number] = [a / 2, b / 2, 0];

  // Quadrado externo ao longo do cateto a.
  const squareA: [number, number, number][] = [
    p,
    q,
    [q[0], q[1] - a, 0],
    [p[0], p[1] - a, 0],
  ];

  // Quadrado externo ao longo do cateto b.
  const squareB: [number, number, number][] = [
    q,
    r,
    [r[0] + b, r[1], 0],
    [q[0] + b, q[1], 0],
  ];

  // Quadrado externo à hipotenusa. O deslocamento é perpendicular
  // ao lado inclinado e tem o mesmo comprimento da hipotenusa.
  const dx = r[0] - p[0];
  const dy = r[1] - p[1];
  const squareC: [number, number, number][] = [
    p,
    r,
    [r[0] + dy, r[1] - dx, 0],
    [p[0] + dy, p[1] - dx, 0],
  ];

  const triangleGeometry = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(p[0], p[1]);
    shape.lineTo(q[0], q[1]);
    shape.lineTo(r[0], r[1]);
    shape.closePath();
    return new THREE.ShapeGeometry(shape);
  }, [a, b]);

  const boxSize = Math.max(a, b, c) * 2.35;

  return (
    <>
      <color attach="background" args={["#101827"]} />
      <ambientLight intensity={1.8} />
      <directionalLight position={[4, 6, 8]} intensity={1.5} />

      <mesh geometry={triangleGeometry} position={[0, 0, 0.04]}>
        <meshBasicMaterial
          color="#a18cff"
          side={THREE.DoubleSide}
        />
      </mesh>

      <Square points={squareA} color="#54d6bd" />
      <Square points={squareB} color="#ffbd69" />
      <Square points={squareC} color="#ff809e" />

      <line>
        <bufferGeometry
          attach="geometry"
          onUpdate={(geometry) => {
            geometry.setFromPoints([
              new THREE.Vector3(p[0], p[1], 0.08),
              new THREE.Vector3(q[0], q[1], 0.08),
              new THREE.Vector3(r[0], r[1], 0.08),
              new THREE.Vector3(p[0], p[1], 0.08),
            ]);
          }}
        />
        <lineBasicMaterial color="#f3f0ff" />
      </line>

      <gridHelper
        args={[boxSize, 12, "#53647d", "#29374a"]}
        position={[0, 0, -0.15]}
      />

      <mesh>
        <boxGeometry args={[boxSize, boxSize, boxSize * 0.55]} />
        <meshBasicMaterial
          color="#71839b"
          wireframe
          transparent
          opacity={0.24}
        />
      </mesh>

      <OrbitControls
        makeDefault
        enableDamping
        enablePan={false}
        minDistance={8}
        maxDistance={boxSize * 3}
      />

      <axesHelper args={[Math.max(2, boxSize / 3)]} />
    </>
  );
}

export default function Experience3D() {
  const [a, setA] = useState(3);
  const [b, setB] = useState(4);

  const c = Math.sqrt(a * a + b * b);

  return (
    <section className="workspace">
      <div className="eyebrow">
        LABORATÓRIO 02 / EXPLORAÇÃO ESPACIAL
      </div>

      <h1>Explore a figura dentro da caixa</h1>

      <p className="lead">
        Arraste para girar a cena. Use a roda do mouse ou a pinça dos dedos
        para aproximar e afastar.
      </p>

      <div className="canvas-panel experience-canvas">
        <Canvas
          camera={{
            position: [0, 0, Math.max(24, c * 2.2)],
            fov: 42,
          }}
          dpr={[1, 2]}
          aria-label="Triângulo retângulo e quadrados construídos sobre seus lados"
        >
          <TriangleScene a={a} b={b} />
        </Canvas>
      </div>

      <div className="compact-controls">
        <label>
          Cateto a: <output>{a}</output>
          <input
            type="range"
            min="1"
            max={MAX_CATETO}
            value={a}
            onChange={(event) => setA(Number(event.target.value))}
          />
        </label>

        <label>
          Cateto b: <output>{b}</output>
          <input
            type="range"
            min="1"
            max={MAX_CATETO}
            value={b}
            onChange={(event) => setB(Number(event.target.value))}
          />
        </label>
      </div>

      <div className="experience-area-grid" aria-live="polite">
        <div className="experience-area-card">
          <span>QUADRADO DO CATETO a</span>
          <strong>a² = {a * a}</strong>
        </div>

        <div className="experience-area-card">
          <span>QUADRADO DO CATETO b</span>
          <strong>b² = {b * b}</strong>
        </div>

        <div className="experience-area-card">
          <span>QUADRADO DA HIPOTENUSA</span>
          <strong>c² = {(c * c).toFixed(2)}</strong>
        </div>
      </div>

      <div className="result-box">
        <span>RELAÇÃO ENTRE AS ÁREAS</span>
        <strong>
          {a * a} + {b * b} = {(c * c).toFixed(2)}
        </strong>
        <p>
          A hipotenusa é calculada a partir dos catetos: c = {c.toFixed(2)}.
          Os quadrados coloridos representam as áreas construídas sobre cada
          lado.
        </p>
      </div>

      <p className="muted">
        A caixa serve como referência para explorar a orientação da figura.
        O triângulo e os quadrados permanecem no mesmo plano.
      </p>
    </section>
  );
}