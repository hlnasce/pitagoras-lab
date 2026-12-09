import { useRef, useState } from "react";
import type { KeyboardEvent, PointerEvent } from "react";
import { classifyTriangle, hypotenuse } from "./math";
import Rearrangement from "./Rearrangement";
import Trail from "./Trail";
import "./style.css";
import "./phase1-additions.css";
import "./trail.css";

type Page = "inicio" | "laboratorio" | "trilha" | "rearranjo";
type LabMode = "calcular-hipotenusa" | "descobrir-cateto";

const MAX_CATETO = 20;
const MAX_HIPOTENUSA = 28;

type DragOrigin = {
  side: "a" | "b";
  x: number;
  y: number;
  value: number;
  scale: number;
};

function TriangleDiagram({
  a,
  b,
  c,
  onChangeA,
  onChangeB,
}: {
  a: number;
  b: number;
  c: number;
  onChangeA: (value: number) => void;
  onChangeB: (value: number) => void;
}) {
  const svgRef = useRef<SVGSVGElement>(null);
  const dragOrigin = useRef<DragOrigin | null>(null);
  const viewWidth = 720;
  const viewHeight = 520;
  const scale = Math.min(620 / (a + 2 * b), 400 / (2 * a + b));
  const boundsWidth = (a + 2 * b) * scale;
  const boundsHeight = (2 * a + b) * scale;
  const x = (viewWidth - boundsWidth) / 2 + b * scale;
  const y = (viewHeight - boundsHeight) / 2 + (a + b) * scale;

  function svgPoint(clientX: number, clientY: number) {
    const svg = svgRef.current;
    const matrix = svg?.getScreenCTM();
    if (!svg || !matrix) return null;
    const point = svg.createSVGPoint();
    point.x = clientX;
    point.y = clientY;
    const local = point.matrixTransform(matrix.inverse());
    return { x: local.x, y: local.y };
  }

  function startDrag(
    event: PointerEvent<SVGCircleElement>,
    side: "a" | "b",
    value: number,
  ) {
    const point = svgPoint(event.clientX, event.clientY);
    const svg = svgRef.current;
    if (!point || !svg) return;
    dragOrigin.current = { side, x: point.x, y: point.y, value, scale };
    svg.setPointerCapture(event.pointerId);
    event.preventDefault();
  }

  function moveHandle(event: PointerEvent<SVGSVGElement>) {
    const origin = dragOrigin.current;
    if (!origin) return;
    const point = svgPoint(event.clientX, event.clientY);
    if (!point) return;
    const delta = origin.side === "a"
      ? (point.x - origin.x) / origin.scale
      : (origin.y - point.y) / origin.scale;
    const next = Math.max(1, Math.min(MAX_CATETO, Math.round((origin.value + delta) * 4) / 4));
    if (origin.side === "a") onChangeA(next);
    else onChangeB(next);
  }

  function stopDrag(event: PointerEvent<SVGSVGElement>) {
    dragOrigin.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  }

  function handleKeyDown(
    event: KeyboardEvent<SVGCircleElement>,
    side: "a" | "b",
    value: number,
  ) {
    const step = event.shiftKey ? 1 : 0.25;
    const increase = event.key === "ArrowRight" || event.key === "ArrowUp";
    const decrease = event.key === "ArrowLeft" || event.key === "ArrowDown";
    if (!increase && !decrease) return;
    event.preventDefault();
    const next = Math.max(1, Math.min(MAX_CATETO, value + (increase ? step : -step)));
    if (side === "a") onChangeA(next);
    else onChangeB(next);
  }
  

  const px = x;
  const py = y;
  const qx = x + a * scale;
  const qy = y;
  const rx = qx;
  const ry = y - b * scale;

  const squareA = [
    `${px},${py}`,
    `${qx},${qy}`,
    `${qx},${qy + a * scale}`,
    `${px},${py + a * scale}`,
  ].join(" ");

  const squareB = [
    `${qx},${qy}`,
    `${rx},${ry}`,
    `${rx + b * scale},${ry}`,
    `${qx + b * scale},${qy}`,
  ].join(" ");

  const offsetX = -b * scale;
  const offsetY = -a * scale;

  const squareC = [
    `${px},${py}`,
    `${rx},${ry}`,
    `${rx + offsetX},${ry + offsetY}`,
    `${px + offsetX},${py + offsetY}`,
  ].join(" ");

  return (
    <svg
      ref={svgRef}
      className="triangle-svg"
      viewBox="0 0 720 520"
      onPointerMove={moveHandle}
      onPointerUp={stopDrag}
      onPointerCancel={stopDrag}
      onLostPointerCapture={() => { dragOrigin.current = null; }}
      role="group"
      aria-label={`Experimento: triângulo retângulo com catetos ${a.toFixed(2)} e ${b.toFixed(2)}, e hipotenusa ${c.toFixed(2)}. Os pontos destacados podem ser ajustados com mouse, toque ou teclado.`}
    >
      <polygon
        points={squareA}
        fill="#54d6bd"
        fillOpacity=".14"
        stroke="#54d6bd"
        strokeWidth="2"
      />

      <polygon
        points={squareB}
        fill="#ffbd69"
        fillOpacity=".14"
        stroke="#ffbd69"
        strokeWidth="2"
      />

      <polygon
        points={squareC}
        fill="#ff809e"
        fillOpacity=".14"
        stroke="#ff809e"
        strokeWidth="2"
      />

      <polygon
        points={`${px},${py} ${qx},${qy} ${rx},${ry}`}
        fill="#a18cff"
        fillOpacity=".23"
        stroke="#b8aaff"
        strokeWidth="3"
      />

      <path
        d={`M ${qx - 14} ${qy} L ${qx - 14} ${qy - 14} L ${qx} ${qy - 14}`}
        fill="none"
        stroke="white"
        strokeWidth="2"
      />

      <circle
        cx={qx}
        cy={qy}
        r="11"
        className="vertex-handle vertex-handle-a"
        role="slider"
        tabIndex={0}
        aria-label="Ajustar cateto a; use as setas do teclado"
        aria-valuemin={1}
        aria-valuemax={MAX_CATETO}
        aria-valuenow={a}
        aria-valuetext={`${a} unidades`}
        onPointerDown={(event) => startDrag(event, "a", a)}
        onKeyDown={(event) => handleKeyDown(event, "a", a)}
      />
      <circle
        cx={rx}
        cy={ry}
        r="11"
        className="vertex-handle vertex-handle-b"
        role="slider"
        tabIndex={0}
        aria-label="Ajustar cateto b; use as setas do teclado"
        aria-valuemin={1}
        aria-valuemax={MAX_CATETO}
        aria-valuenow={b}
        aria-valuetext={`${b} unidades`}
        onPointerDown={(event) => startDrag(event, "b", b)}
        onKeyDown={(event) => handleKeyDown(event, "b", b)}
      />

      <text
        x={(px + qx) / 2}
        y={py - 12}
        textAnchor="middle"
        className="diagram-label"
      >
        a = {a.toFixed(2)}
      </text>

      <text
        x={qx - 12}
        y={(qy + ry) / 2}
        textAnchor="end"
        className="diagram-label"
      >
        b = {b.toFixed(2)}
      </text>

      <text
        x={(px + rx) / 2 + 12}
        y={(py + ry) / 2 + 12}
        textAnchor="start"
        className="diagram-label"
      >
        c = {c.toFixed(2)}
      </text>
    </svg>
  );
}

export default function App() {
  const [page, setPage] = useState<Page>("inicio");
  const [labMode, setLabMode] =
    useState<LabMode>("calcular-hipotenusa");
  const [a, setA] = useState(3);
  const [b, setB] = useState(4);
  const [hypotenuseControl, setHypotenuseControl] = useState(5);
  const [verifySides, setVerifySides] = useState({ a: "3", b: "4", c: "5" });
  const [triangleFeedback, setTriangleFeedback] = useState("");

  const displayedB =
    labMode === "descobrir-cateto"
      ? Math.sqrt(Math.max(0, hypotenuseControl ** 2 - a ** 2))
      : b;

  const displayedC =
    labMode === "descobrir-cateto"
      ? hypotenuseControl
      : hypotenuse(a, b);

  function navigate(nextPage: Page) {
    setPage(nextPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function changeMode(nextMode: LabMode) {
    if (nextMode === "descobrir-cateto") {
      const currentHypotenuse = hypotenuse(a, b);
      const nextHypotenuse = Math.max(a + 1, Math.ceil(currentHypotenuse));
      setHypotenuseControl(Math.min(MAX_HIPOTENUSA, nextHypotenuse));
    } else {
      const calculatedB = Math.max(
        1,
        Math.round(
          Math.sqrt(Math.max(1, hypotenuseControl ** 2 - a ** 2)),
        ),
      );
      setB(Math.min(MAX_CATETO, calculatedB));
    }

    setLabMode(nextMode);
  }

  function changeKnownCathetus(value: number) {
    const maximumAllowed = Math.min(MAX_CATETO, hypotenuseControl - 0.25);
    setA(Math.max(1, Math.min(value, maximumAllowed)));
  }

  function changeHypotenuse(value: number) {
    const safeValue = Math.max(a + 0.25, value);
    setHypotenuseControl(Math.min(MAX_HIPOTENUSA, safeValue));
  }

  function changeMissingCathetus(value: number) {
    const maximumB = Math.sqrt(Math.max(0, MAX_HIPOTENUSA ** 2 - a ** 2));
    const safeB = Math.min(value, maximumB);
    setHypotenuseControl(Math.min(MAX_HIPOTENUSA, Math.hypot(a, safeB)));
  }

  function verifyTriangle() {
    const sideA = Number(verifySides.a.trim().replace(",", "."));
    const sideB = Number(verifySides.b.trim().replace(",", "."));
    const sideC = Number(verifySides.c.trim().replace(",", "."));
    const sideInputs = [verifySides.a, verifySides.b, verifySides.c];
    if (sideInputs.some((side) => side.trim() === "") || [sideA, sideB, sideC].some((side) => !Number.isFinite(side) || side <= 0)) {
      setTriangleFeedback("Informe três medidas positivas para analisar o triângulo.");
      return;
    }
    const kind = classifyTriangle(sideA, sideB, sideC);
    if (kind === "invalid") {
      setTriangleFeedback("Essas medidas não formam um triângulo. A soma dos dois lados menores precisa ser maior que o maior lado.");
    } else if (kind === "right") {
      setTriangleFeedback("É um triângulo retângulo: os quadrados dos dois lados menores somam o quadrado do maior lado.");
    } else {
      setTriangleFeedback(`As medidas formam um triângulo, mas ele não é retângulo (${kind === "acute" ? "acutângulo" : "obtusângulo"}).`);
    }
  }


  return (
    <div className="app-shell">
      <header className="topbar">
        <button className="brand" onClick={() => navigate("inicio")}>
          <span className="brand-mark">△</span> PITÁGORAS{" "}
          <span className="brand-light">LAB</span>
        </button>

        <nav aria-label="Navegação principal">
          <button onClick={() => navigate("laboratorio")}>Laboratório</button>
          <button onClick={() => navigate("rearranjo")}>
            Desafio de áreas
          </button>
          <button onClick={() => navigate("trilha")}>Trilha</button>
        </nav>
      </header>

      <main>
        {page === "inicio" && (
          <>
            <section className="hero">
              <div className="eyebrow">UM LABORATÓRIO PARA DESCOBRIR</div>
              <h1>
                Entre, experimente,
                <br />
                <span>descubra a matemática.</span>
              </h1>
              <p>
                Mude as medidas, observe as áreas e investigue a relação entre
                os lados do triângulo retângulo.
              </p>

              <div className="actions">
                <button
                  className="primary"
                  onClick={() => navigate("laboratorio")}
                >
                  Entrar no laboratório →
                </button>
                <button
                  className="secondary"
                  onClick={() => navigate("trilha")}
                >
                  Aprender do zero
                </button>
              </div>

              <div className="hero-equation" aria-hidden="true">
                a<sup>2</sup> + b<sup>2</sup> = c<sup>2</sup>
              </div>
            </section>

            <section className="feature-grid" aria-label="Experiências disponíveis">
              <button
                className="feature-card"
                onClick={() => navigate("laboratorio")}
              >
                <span>01 / INVESTIGAR</span>
                <h2>Mesa de experimentação</h2>
                <p>Altere as medidas e acompanhe os cálculos e as áreas.</p>
              </button>

              <button
                className="feature-card"
                onClick={() => navigate("rearranjo")}
              >
                <span>02 / REARRANJAR</span>
                <h2>Desafio de áreas</h2>
                <p>Encaixe as peças e investigue por que a² + b² = c².</p>
              </button>

              <button
                className="feature-card"
                onClick={() => navigate("trilha")}
              >
                <span>03 / PRATICAR</span>
                <h2>Trilha de aprendizagem</h2>
                <p>Aprenda passo a passo e pratique com feedback.</p>
              </button>
            </section>
          </>
        )}

        {page === "laboratorio" && (
          <section className="workspace">
            <div className="eyebrow">LABORATÓRIO 01 / DESCOBERTA</div>
            <h1>Monte. Observe. Descubra.</h1>
            <p className="lead">
              Escolha o que deseja descobrir e observe os quadrados construídos
              sobre os três lados.
            </p>

            <div className="actions">
              <button
                className={
                  labMode === "calcular-hipotenusa" ? "primary" : "secondary"
                }
                onClick={() => changeMode("calcular-hipotenusa")}
              >
                Calcular hipotenusa
              </button>
              <button
                className={
                  labMode === "descobrir-cateto" ? "primary" : "secondary"
                }
                onClick={() => changeMode("descobrir-cateto")}
              >
                Descobrir um cateto
              </button>
            </div>

            <div className="lab-grid">
              <div className="diagram-card">
                <TriangleDiagram
                  a={a}
                  b={displayedB}
                  c={displayedC}
                  onChangeA={labMode === "descobrir-cateto" ? changeKnownCathetus : setA}
                  onChangeB={labMode === "descobrir-cateto" ? changeMissingCathetus : setB}
                />
                <div className="area-legend" aria-label="Valores das áreas fora do desenho">
                  <div className="area-legend-item mint">a² = {(a * a).toFixed(2)} u²</div>
                  <div className="area-legend-item amber">b² = {(displayedB ** 2).toFixed(2)} u²</div>
                  <div className="area-legend-item rose">c² = {(displayedC ** 2).toFixed(2)} u²</div>
                </div>
                <p className="muted">
                  Os quadrados coloridos estão construídos sobre os catetos e a
                  hipotenusa. Arraste os pontos destacados: o cateto a varia na
                  horizontal e o cateto b na vertical, mantendo o ângulo reto.
                  Também é possível focar um ponto e usar as setas do teclado.
                </p>
              </div>

              <aside className="control-panel">
                <h2>Controles do experimento</h2>

                {labMode === "calcular-hipotenusa" ? (
                  <>
                    <label htmlFor="cateto-a">
                      Cateto a <output>{a}</output>
                    </label>
                    <input
                      id="cateto-a"
                      type="range"
                      min="1"
                      max={MAX_CATETO}
                      step="0.25"
                      value={a}
                      onChange={(event) => setA(Number(event.target.value))}
                    />

                    <label htmlFor="cateto-b">
                      Cateto b <output>{b}</output>
                    </label>
                    <input
                      id="cateto-b"
                      type="range"
                      min="1"
                      max={MAX_CATETO}
                      step="0.25"
                      value={b}
                      onChange={(event) => setB(Number(event.target.value))}
                    />
                  </>
                ) : (
                  <>
                    <label htmlFor="hypotenuse">
                      Hipotenusa c <output>{hypotenuseControl}</output>
                    </label>
                    <input
                      id="hypotenuse"
                      type="range"
                      min="2"
                      max={MAX_HIPOTENUSA}
                      step="0.25"
                      value={hypotenuseControl}
                      onChange={(event) =>
                        changeHypotenuse(Number(event.target.value))
                      }
                    />

                    <label htmlFor="known-cathetus">
                      Cateto conhecido a <output>{a}</output>
                    </label>
                    <input
                      id="known-cathetus"
                      type="range"
                      min="1"
                      max={Math.min(MAX_CATETO, hypotenuseControl - 0.25)}
                      step="0.25"
                      value={a}
                      onChange={(event) =>
                        changeKnownCathetus(Number(event.target.value))
                      }
                    />

                    <p className="muted">
                      O cateto b é calculado automaticamente.
                    </p>
                  </>
                )}

                <div className="result-box">
                  <span>RELAÇÃO ENTRE AS ÁREAS</span>
                  <strong>
                    {a ** 2} + {(displayedB ** 2).toFixed(2)} ={" "}
                    {(displayedC ** 2).toFixed(2)}
                  </strong>
                  <p>
                    A soma das áreas dos quadrados dos catetos é igual à área
                    do quadrado da hipotenusa.
                  </p>
                </div>

                <div className="formula-box">
                  <span>
                    {labMode === "calcular-hipotenusa"
                      ? "HIPOTENUSA"
                      : "CATETO DESCONHECIDO"}
                  </span>
                  <strong>
                    {labMode === "calcular-hipotenusa"
                      ? `c = √(${a}² + ${b}²) = ${displayedC.toFixed(2)}`
                      : `b = √(${hypotenuseControl}² − ${a}²) = ${displayedB.toFixed(2)}`}
                  </strong>
                </div>

                <section className="triangle-check" aria-labelledby="triangle-check-title">
                  <h3 id="triangle-check-title">Modo inverso: este triângulo é retângulo?</h3>
                  <p>Digite três lados. A ordem não importa; o laboratório confere a desigualdade triangular e a relação entre os quadrados.</p>
                  <div className="side-check-grid">
                    <label htmlFor="check-side-a">Lado 1<input id="check-side-a" type="number" min="0.01" step="any" inputMode="decimal" value={verifySides.a} onChange={(event) => setVerifySides({ ...verifySides, a: event.target.value })} /></label>
                    <label htmlFor="check-side-b">Lado 2<input id="check-side-b" type="number" min="0.01" step="any" inputMode="decimal" value={verifySides.b} onChange={(event) => setVerifySides({ ...verifySides, b: event.target.value })} /></label>
                    <label htmlFor="check-side-c">Lado 3<input id="check-side-c" type="number" min="0.01" step="any" inputMode="decimal" value={verifySides.c} onChange={(event) => setVerifySides({ ...verifySides, c: event.target.value })} /></label>
                  </div>
                  <button className="secondary" type="button" onClick={verifyTriangle}>Verificar medidas</button>
                  {triangleFeedback && <p className="feedback" role="status" aria-live="polite">{triangleFeedback}</p>}
                </section>
              </aside>
            </div>

            <div className="callout">
              <span aria-hidden="true">✳</span>
              <p>
                <strong>Investigue:</strong> compare as áreas dos quadrados dos
                catetos com a área do quadrado da hipotenusa.
              </p>
            </div>
          </section>
        )}

        {page === "rearranjo" && <Rearrangement />}

        {page === "trilha" && (
          <Trail onOpenLab={() => navigate("laboratorio")} />
        )}
      </main>

      <footer>
        <span>PITÁGORAS LAB</span>
        <span>Aprender matemática começa com uma boa pergunta.</span>
      </footer>
    </div>
  );
}