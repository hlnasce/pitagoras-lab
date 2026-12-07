import { useState } from "react";
import type { CSSProperties, ReactNode } from "react";

const A = 3;
const B = 4;
const SIDE = A + B;

const SCALE = 48;
const PADDING = 62;
const BOARD_SIZE = SIDE * SCALE;
const SVG_SIZE = BOARD_SIZE + PADDING * 2;
const FINAL_STEP = 8;

const styles: Record<string, CSSProperties> = {
  section: {
    maxWidth: 1120,
    margin: "0 auto",
  },
  pageTitle: {
    maxWidth: 850,
    margin: "0 auto",
    padding: "0 12px",
    textAlign: "center",
    lineHeight: 1.2,
    overflowWrap: "break-word",
    textWrap: "balance",
  },
  equation: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexWrap: "wrap",
    gap: 14,
    padding: "18px 12px",
    margin: "24px 0",
    border: "1px solid rgba(255,255,255,.1)",
    borderRadius: 16,
    background: "rgba(255,255,255,.035)",
    fontSize: "clamp(1.2rem, 3vw, 1.8rem)",
    fontWeight: 700,
  },
  panel: {
    padding: "clamp(14px, 3vw, 26px)",
    border: "1px solid rgba(255,255,255,.1)",
    borderRadius: 18,
    background: "rgba(255,255,255,.035)",
  },
  stepLabel: {
    margin: "0 0 8px",
    color: "#54d6bd",
    textAlign: "center",
    fontSize: ".9rem",
    fontWeight: 700,
    letterSpacing: ".08em",
    textTransform: "uppercase",
  },
  title: {
    margin: "0 0 8px",
    color: "#f3f0ff",
    textAlign: "center",
    fontSize: "clamp(1.1rem, 3vw, 1.4rem)",
    lineHeight: 1.3,
  },
  description: {
    maxWidth: 720,
    minHeight: 54,
    margin: "0 auto 16px",
    color: "#aab5c5",
    textAlign: "center",
    lineHeight: 1.65,
  },
  diagram: {
    display: "block",
    width: "min(100%, 500px)",
    height: "auto",
    margin: "0 auto",
    overflow: "visible",
  },
  controls: {
    display: "flex",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 10,
    marginTop: 18,
  },
  progress: {
    display: "flex",
    justifyContent: "center",
    flexWrap: "wrap",
    gap: 9,
    marginTop: 20,
  },
  progressDot: {
    width: 10,
    height: 10,
    padding: 0,
    border: 0,
    borderRadius: "50%",
    cursor: "pointer",
    transition: "transform .25s ease, background-color .25s ease",
  },
  formula: {
    display: "flex",
    justifyContent: "center",
    flexWrap: "wrap",
    gap: 12,
    margin: "14px 0 4px",
    color: "#f3f0ff",
    fontSize: "clamp(1.1rem, 3vw, 1.5rem)",
    fontWeight: 750,
    textAlign: "center",
  },
  note: {
    maxWidth: 760,
    margin: "20px auto 0",
    padding: 16,
    border: "1px solid rgba(84,214,189,.3)",
    borderRadius: 14,
    background: "rgba(84,214,189,.07)",
    color: "#d9fff7",
    lineHeight: 1.65,
    textAlign: "center",
  },
  generalPanel: {
    marginTop: 22,
    padding: "clamp(14px, 3vw, 26px)",
    border: "1px solid rgba(255,255,255,.1)",
    borderRadius: 18,
    background: "rgba(255,255,255,.035)",
  },
  generalTitle: {
    margin: "0 0 8px",
    color: "#f3f0ff",
    textAlign: "center",
    fontSize: "clamp(1.1rem, 3vw, 1.4rem)",
  },
  generalDescription: {
    maxWidth: 720,
    margin: "0 auto 10px",
    color: "#aab5c5",
    textAlign: "center",
    lineHeight: 1.65,
  },
};

const steps = [
  {
    title: "1. Começamos com um quadrado de lado 7",
    description:
      "Neste exemplo, cada lado do quadrado maior mede 7 unidades. Sua área total é 7 × 7 = 49 unidades quadradas.",
  },
  {
    title: "2. Dividimos cada lado em segmentos de 3 e 4",
    description:
      "Como 3 + 4 = 7, marcamos os dois segmentos em todos os lados. Os pequenos traços indicam onde termina um segmento e começa o outro.",
  },
  {
    title: "3. Traçamos quatro triângulos retângulos iguais",
    description:
      "Cada triângulo tem catetos de comprimentos 3 e 4. A quadrícula e as medidas nos lados ajudam a acompanhar a construção.",
  },
  {
    title: "4. Calculamos a área de um triângulo",
    description:
      "A área de um triângulo retângulo é base × altura ÷ 2. Neste caso: 3 × 4 ÷ 2 = 6 unidades quadradas.",
  },
  {
    title: "5. Calculamos a área dos quatro triângulos",
    description:
      "Como são quatro triângulos de área 6, juntos ocupam 4 × 6 = 24 unidades quadradas.",
  },
  {
    title: "6. Encontramos a área que sobra no centro",
    description:
      "O quadrado maior tem área 49. Retirando os 24 ocupados pelos triângulos, sobram 49 − 24 = 25.",
  },
  {
    title: "7. Encontramos o lado do quadrado central",
    description:
      "A região central é um quadrado de área 25. Seu lado mede √25 = 5, pois 5 × 5 = 25.",
  },
  {
    title: "8. O lado do quadrado central é a hipotenusa",
    description:
      "Cada lado do quadrado central coincide com a hipotenusa de um triângulo. Portanto, a hipotenusa deste exemplo mede 5.",
  },
];

function coords(x: number, y: number) {
  return `${PADDING + x * SCALE},${PADDING + y * SCALE}`;
}

function SvgText({
  x,
  y,
  children,
  color = "#f3f0ff",
  opacity = 1,
  size = 15,
}: {
  x: number;
  y: number;
  children: ReactNode;
  color?: string;
  opacity?: number;
  size?: number;
}) {
  return (
    <text
      x={PADDING + x * SCALE}
      y={PADDING + y * SCALE}
      fill={color}
      textAnchor="middle"
      dominantBaseline="middle"
      fontSize={size}
      fontWeight="750"
      fontFamily="system-ui, sans-serif"
      paintOrder="stroke"
      stroke="#101827"
      strokeWidth="4"
      strokeLinejoin="round"
      opacity={opacity}
      style={{ transition: "opacity .65s ease" }}
    >
      {children}
    </text>
  );
}

function Triangle({ points }: { points: [number, number][] }) {
  return (
    <polygon
      points={points.map(([x, y]) => coords(x, y)).join(" ")}
      fill="rgba(161,140,255,.78)"
      stroke="#d0c5ff"
      strokeWidth="2"
      strokeLinejoin="round"
      className="rearrangement-shape"
    />
  );
}

function DivisionTick({
  side,
  position,
}: {
  side: "top" | "right" | "bottom" | "left";
  position: number;
}) {
  const length = 0.16;
  let x1 = position;
  let y1 = position;
  let x2 = position;
  let y2 = position;

  if (side === "top") {
    y1 = 0;
    y2 = length;
  } else if (side === "bottom") {
    y1 = SIDE;
    y2 = SIDE - length;
  } else if (side === "left") {
    x1 = 0;
    x2 = length;
  } else {
    x1 = SIDE;
    x2 = SIDE - length;
  }

  return (
    <line
      x1={PADDING + x1 * SCALE}
      y1={PADDING + y1 * SCALE}
      x2={PADDING + x2 * SCALE}
      y2={PADDING + y2 * SCALE}
      stroke="#ffffff"
      strokeWidth="2.5"
      strokeLinecap="round"
    />
  );
}

function ExampleDiagram({ step }: { step: number }) {
  const showDivisions = step >= 1;
  const showTriangles = step >= 2;
  const showCenter = step >= 5;
  const showSide = step >= 6;
  const showHypotenuse = step >= 7;

  return (
    <svg
      style={styles.diagram}
      viewBox={`0 0 ${SVG_SIZE} ${SVG_SIZE}`}
      role="img"
      aria-label={`Demonstração geométrica do triângulo 3, 4 e 5. Etapa ${step + 1}.`}
    >
      <rect
        x={PADDING}
        y={PADDING}
        width={BOARD_SIZE}
        height={BOARD_SIZE}
        rx="4"
        fill="#111b2a"
        stroke="rgba(255,255,255,.65)"
        strokeWidth="2"
      />

      {Array.from({ length: SIDE - 1 }, (_, index) => index + 1).map((line) => (
        <g key={line} opacity=".27">
          <line
            x1={PADDING + line * SCALE}
            y1={PADDING}
            x2={PADDING + line * SCALE}
            y2={PADDING + BOARD_SIZE}
            stroke="#9aabc0"
            strokeWidth="1"
          />
          <line
            x1={PADDING}
            y1={PADDING + line * SCALE}
            x2={PADDING + BOARD_SIZE}
            y2={PADDING + line * SCALE}
            stroke="#9aabc0"
            strokeWidth="1"
          />
        </g>
      ))}

      {showCenter && (
        <polygon
          points={[[A, 0], [SIDE, A], [B, SIDE], [0, B]]
            .map(([x, y]) => coords(x, y))
            .join(" ")}
          fill="rgba(255,128,158,.36)"
          stroke="#ff809e"
          strokeWidth="3"
          strokeLinejoin="round"
          className="rearrangement-shape"
        />
      )}

      {showTriangles && (
        <>
          <Triangle points={[[0, 0], [A, 0], [0, B]]} />
          <Triangle points={[[SIDE, 0], [SIDE, A], [A, 0]]} />
          <Triangle points={[[SIDE, SIDE], [B, SIDE], [SIDE, A]]} />
          <Triangle points={[[0, SIDE], [0, B], [B, SIDE]]} />
        </>
      )}

      {showDivisions && (
        <>
          <DivisionTick side="top" position={A} />
          <DivisionTick side="right" position={A} />
          <DivisionTick side="bottom" position={B} />
          <DivisionTick side="left" position={B} />

          <SvgText x={A / 2} y={-0.58} color="#54d6bd" size={14}>
            3
          </SvgText>
          <SvgText x={A + B / 2} y={-0.58} color="#ffbd69" size={14}>
            4
          </SvgText>

          <SvgText x={B / 2} y={SIDE + 0.58} color="#ffbd69" size={14}>
            4
          </SvgText>
          <SvgText x={B + A / 2} y={SIDE + 0.58} color="#54d6bd" size={14}>
            3
          </SvgText>

          <SvgText x={-0.58} y={B / 2} color="#ffbd69" size={14}>
            4
          </SvgText>
          <SvgText x={-0.58} y={B + A / 2} color="#54d6bd" size={14}>
            3
          </SvgText>

          <SvgText x={SIDE + 0.58} y={A / 2} color="#54d6bd" size={14}>
            3
          </SvgText>
          <SvgText x={SIDE + 0.58} y={A + B / 2} color="#ffbd69" size={14}>
            4
          </SvgText>

          <SvgText x={SIDE / 2} y={-1.12} color="#f3f0ff" size={13}>
            lado = 7
          </SvgText>
        </>
      )}

      {showTriangles && step < 3 && (
        <>
          <SvgText x={1.1} y={0.8} color="#e4dcff" size={12}>
            catetos 3 e 4
          </SvgText>
          <SvgText x={5.9} y={0.8} color="#e4dcff" size={12}>
            catetos 3 e 4
          </SvgText>
          <SvgText x={1.1} y={6.2} color="#e4dcff" size={12}>
            catetos 3 e 4
          </SvgText>
          <SvgText x={5.9} y={6.2} color="#e4dcff" size={12}>
            catetos 3 e 4
          </SvgText>
        </>
      )}

      {step === 3 && (
        <SvgText x={SIDE / 2} y={SIDE / 2} color="#ffffff" size={14}>
          (3 × 4) ÷ 2 = 6
        </SvgText>
      )}

      {step === 4 && (
        <SvgText x={SIDE / 2} y={SIDE / 2} color="#ffffff" size={16}>
          4 × 6 = 24
        </SvgText>
      )}

      {showCenter && (
        <>
          <SvgText x={SIDE / 2} y={SIDE / 2 - 0.48} color="#ffd4df" size={15}>
            área = 25
          </SvgText>

          {showSide && (
            <SvgText x={SIDE / 2} y={SIDE / 2 + 0.12} color="#ffd4df" size={14}>
              lado = √25 = 5
            </SvgText>
          )}

          {showHypotenuse && (
            <SvgText x={SIDE / 2} y={SIDE / 2 + 0.72} color="#ffffff" size={13}>
              hipotenusa c = 5
            </SvgText>
          )}
        </>
      )}

      <text
        x={PADDING}
        y={PADDING + BOARD_SIZE + 38}
        fill="#aab5c5"
        fontSize="12"
        fontFamily="system-ui, sans-serif"
      >
        Área do quadrado maior: 7 × 7 = 49
      </text>
    </svg>
  );
}

function GeneralizationDiagram() {
  const size = 300;
  const padding = 42;
  const unit = size / 7;
  const point = (x: number, y: number) =>
    `${padding + x * unit},${padding + y * unit}`;

  const triangles: [number, number][][] = [
    [[0, 0], [3, 0], [0, 4]],
    [[7, 0], [7, 3], [3, 0]],
    [[7, 7], [4, 7], [7, 3]],
    [[0, 7], [0, 4], [4, 7]],
  ];

  const tick = (x1: number, y1: number, x2: number, y2: number) => (
    <line
      x1={padding + x1 * unit}
      y1={padding + y1 * unit}
      x2={padding + x2 * unit}
      y2={padding + y2 * unit}
      stroke="#ffffff"
      strokeWidth="2.5"
      strokeLinecap="round"
    />
  );

  return (
    <svg
      style={styles.diagram}
      viewBox={`0 0 ${size + padding * 2} ${size + padding * 2}`}
      role="img"
      aria-label="Quadrado geral com os lados divididos em a e b, quatro triângulos retângulos e quadrado central de lado c."
    >
      <rect
        x={padding}
        y={padding}
        width={size}
        height={size}
        rx="4"
        fill="#111b2a"
        stroke="rgba(255,255,255,.65)"
        strokeWidth="2"
      />

      {Array.from({ length: 6 }, (_, index) => index + 1).map((line) => (
        <g key={line} opacity=".25">
          <line
            x1={padding + line * unit}
            y1={padding}
            x2={padding + line * unit}
            y2={padding + size}
            stroke="#9aabc0"
          />
          <line
            x1={padding}
            y1={padding + line * unit}
            x2={padding + size}
            y2={padding + line * unit}
            stroke="#9aabc0"
          />
        </g>
      ))}

      <polygon
        points={[[3, 0], [7, 3], [4, 7], [0, 4]]
          .map(([x, y]) => point(x, y))
          .join(" ")}
        fill="rgba(255,128,158,.3)"
        stroke="#ff809e"
        strokeWidth="3"
        strokeLinejoin="round"
      />

      {triangles.map((triangle, index) => (
        <polygon
          key={index}
          points={triangle.map(([x, y]) => point(x, y)).join(" ")}
          fill="rgba(161,140,255,.78)"
          stroke="#d0c5ff"
          strokeWidth="2"
          strokeLinejoin="round"
        />
      ))}

      <text
        x={padding + 3.5 * unit}
        y={padding + 3.5 * unit}
        fill="#ffd4df"
        textAnchor="middle"
        dominantBaseline="middle"
        fontSize="17"
        fontWeight="750"
        fontFamily="system-ui, sans-serif"
        paintOrder="stroke"
        stroke="#101827"
        strokeWidth="4"
      >
        c²
      </text>

      {/* Medidas a e b na parte superior */}
      <text x={padding + 1.5 * unit} y={padding - 17} fill="#54d6bd" textAnchor="middle" fontSize="14" fontWeight="700">
        a
      </text>
      <text x={padding + 5 * unit} y={padding - 17} fill="#ffbd69" textAnchor="middle" fontSize="14" fontWeight="700">
        b
      </text>
      {tick(3, 0, 3, 0.18)}

      {/* Medidas a e b na parte inferior, na ordem visual dos segmentos */}
      <text x={padding + 2 * unit} y={padding + size + 22} fill="#ffbd69" textAnchor="middle" fontSize="14" fontWeight="700">
        b
      </text>
      <text x={padding + 5.5 * unit} y={padding + size + 22} fill="#54d6bd" textAnchor="middle" fontSize="14" fontWeight="700">
        a
      </text>
      {tick(4, 7, 4, 6.82)}

      {/* Medidas a e b na lateral esquerda */}
      <text x={padding - 18} y={padding + 2 * unit} fill="#ffbd69" textAnchor="middle" dominantBaseline="middle" fontSize="14" fontWeight="700">
        b
      </text>
      <text x={padding - 18} y={padding + 5.5 * unit} fill="#54d6bd" textAnchor="middle" dominantBaseline="middle" fontSize="14" fontWeight="700">
        a
      </text>
      {tick(0, 4, 0.18, 4)}

      {/* Medidas a e b na lateral direita */}
      <text x={padding + size + 18} y={padding + 1.5 * unit} fill="#54d6bd" textAnchor="middle" dominantBaseline="middle" fontSize="14" fontWeight="700">
        a
      </text>
      <text x={padding + size + 18} y={padding + 5 * unit} fill="#ffbd69" textAnchor="middle" dominantBaseline="middle" fontSize="14" fontWeight="700">
        b
      </text>
      {tick(7, 3, 6.82, 3)}
    </svg>
  );
}

export default function Rearrangement() {
  const [step, setStep] = useState(0);
  const isGeneralization = step === FINAL_STEP;
  const currentStep = steps[Math.min(step, steps.length - 1)];

  function goToStep(nextStep: number) {
    setStep(Math.max(0, Math.min(FINAL_STEP, nextStep)));
  }

  return (
    <section className="workspace" style={styles.section}>
      <style>
        {`
          @keyframes rearrangementFadeIn {
            from {
              opacity: 0;
              transform: translateY(8px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }

          .rearrangement-step {
            animation: rearrangementFadeIn .55s ease both;
          }

          .rearrangement-shape {
            transition: opacity .7s ease, fill .7s ease;
          }

          @media (prefers-reduced-motion: reduce) {
            .rearrangement-step {
              animation: none;
            }

            .rearrangement-shape {
              transition: none;
            }
          }
        `}
      </style>

      <div className="eyebrow">LABORATÓRIO 02 / DEMONSTRAÇÃO GEOMÉTRICA</div>
      <h1 style={styles.pageTitle}>
        Da construção à relação de Pitágoras
      </h1>
      <p className="lead">
        Acompanhe o exemplo 3–4–5 passo a passo e, ao final, veja como a mesma
        ideia pode ser escrita para quaisquer catetos.
      </p>

      <div
        style={styles.equation}
        aria-label="3 ao quadrado mais 4 ao quadrado é igual a 5 ao quadrado"
      >
        <span style={{ color: "#54d6bd" }}>3² = 9</span>
        <span>+</span>
        <span style={{ color: "#ffbd69" }}>4² = 16</span>
        <span>=</span>
        <span style={{ color: "#ff809e" }}>5² = 25</span>
      </div>

      <div className="panel" style={styles.panel}>
        <p style={styles.stepLabel} aria-live="polite">
          {isGeneralization
            ? "Generalização"
            : `Etapa ${step + 1} de ${steps.length}`}
        </p>

        <h2
          className="rearrangement-step"
          key={`title-${step}`}
          style={styles.title}
        >
          {isGeneralization
            ? "Agora, trocamos os números por letras"
            : currentStep.title}
        </h2>

        <p
          className="rearrangement-step"
          key={`description-${step}`}
          style={styles.description}
          aria-live="polite"
        >
          {isGeneralization
            ? "Chamamos os catetos de a e b, e a hipotenusa de c. A área do quadrado externo é (a + b)²."
            : currentStep.description}
        </p>

        <div className="rearrangement-step" key={`diagram-${step}`}>
          {isGeneralization ? (
            <>
              <GeneralizationDiagram />
              <div
                style={styles.formula}
                aria-label="a ao quadrado mais b ao quadrado é igual a c ao quadrado"
              >
                <span style={{ color: "#54d6bd" }}>a²</span>
                <span>+</span>
                <span style={{ color: "#ffbd69" }}>b²</span>
                <span>=</span>
                <span style={{ color: "#ff809e" }}>c²</span>
              </div>
              <p style={styles.description}>
                O quadrado maior tem área (a + b)². Subtraindo os quatro
                triângulos, cuja área total é 2ab, sobra c². A mesma área
                restante também é a² + b². Portanto, a² + b² = c².
              </p>
            </>
          ) : (
            <ExampleDiagram step={step} />
          )}
        </div>

        <div style={styles.controls}>
          <button
            className="secondary"
            type="button"
            onClick={() => goToStep(step - 1)}
            disabled={step === 0}
          >
            Voltar
          </button>
          <button
            className="secondary"
            type="button"
            onClick={() => goToStep(0)}
          >
            Recomeçar
          </button>
          <button
            className="primary"
            type="button"
            onClick={() => goToStep(step + 1)}
            disabled={step === FINAL_STEP}
          >
            {step === FINAL_STEP ? "Demonstração concluída" : "Avançar"}
          </button>
        </div>

        <div style={styles.progress} aria-label="Progresso da demonstração">
          {Array.from({ length: FINAL_STEP + 1 }, (_, index) => (
            <button
              key={index}
              type="button"
              aria-label={
                index === FINAL_STEP
                  ? "Ir para a generalização"
                  : `Ir para a etapa ${index + 1}`
              }
              aria-current={step === index ? "step" : undefined}
              onClick={() => goToStep(index)}
              style={{
                ...styles.progressDot,
                background:
                  step === index ? "#54d6bd" : "rgba(255,255,255,.25)",
                transform: step === index ? "scale(1.3)" : "scale(1)",
              }}
            />
          ))}
        </div>
      </div>

      {isGeneralization && (
        <div className="rearrangement-step" style={styles.generalPanel}>
          <h2 style={styles.generalTitle}>O que cada letra representa</h2>
          <p style={styles.generalDescription}>
            <span style={{ color: "#54d6bd" }}>a</span> e{" "}
            <span style={{ color: "#ffbd69" }}>b</span> são os comprimentos dos
            catetos. <span style={{ color: "#ff809e" }}>c</span> é o comprimento
            da hipotenusa, oposta ao ângulo reto.
          </p>
          <div style={styles.note}>
            A demonstração numérica mostrou que 3² + 4² = 5². A versão geral
            expressa essa relação para qualquer triângulo retângulo:
            {" "}
            <strong>a² + b² = c²</strong>.
          </div>
        </div>
      )}
    </section>
  );
}