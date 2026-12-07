import { useState } from "react";
import { hypotenuse } from "./math";
import Rearrangement from "./Rearrangement";
import "./style.css";

type Page = "inicio" | "laboratorio" | "trilha" | "rearranjo";
type LabMode = "calcular-hipotenusa" | "descobrir-cateto";

const MAX_CATETO = 20;
const MAX_HIPOTENUSA = 28;

function TriangleDiagram({
  a,
  b,
  c,
}: {
  a: number;
  b: number;
  c: number;
}) {
  const scale = Math.min(6, 300 / (a + b));
  const x = 180;
  const y = 250;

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

  const midpointA = {
    x: px + (a * scale) / 2,
    y: py + (a * scale) / 2,
  };

  const midpointB = {
    x: qx + (b * scale) / 2,
    y: qy - (b * scale) / 2,
  };

  const midpointC = {
    x: px + (a * scale + offsetX) / 2,
    y: py + (-b * scale + offsetY) / 2,
  };

  return (
    <svg
      className="triangle-svg"
      viewBox="0 0 600 500"
      role="img"
      aria-label={`Triângulo retângulo com catetos ${a.toFixed(2)} e ${b.toFixed(2)}, e hipotenusa ${c.toFixed(2)}`}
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

      <text
        x={midpointA.x}
        y={midpointA.y}
        textAnchor="middle"
        className="area-label"
      >
        a² = {(a * a).toFixed(2)}
      </text>

      <text
        x={midpointB.x}
        y={midpointB.y}
        textAnchor="middle"
        className="area-label"
      >
        b² = {(b * b).toFixed(2)}
      </text>

      <text
        x={midpointC.x}
        y={midpointC.y}
        textAnchor="middle"
        className="area-label"
      >
        c² = {(c * c).toFixed(2)}
      </text>

      <text
        x={(px + qx) / 2}
        y={py - 12}
        textAnchor="middle"
        className="diagram-label"
      >
        a = {a.toFixed(2)}
      </text>

      <text
        x={qx + 10}
        y={(qy + ry) / 2}
        className="diagram-label"
      >
        b = {b.toFixed(2)}
      </text>

      <text
        x={(px + rx) / 2 - 12}
        y={(py + ry) / 2}
        textAnchor="end"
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
  const [answer, setAnswer] = useState("");
  const [feedback, setFeedback] = useState("");
  const [completed, setCompleted] = useState(
    () => localStorage.getItem("pitagoras-trilha-concluida") === "true",
  );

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
    const maximumAllowed = Math.min(MAX_CATETO, hypotenuseControl - 1);
    setA(Math.max(1, Math.min(value, maximumAllowed)));
  }

  function changeHypotenuse(value: number) {
    const safeValue = Math.max(a + 1, value);
    setHypotenuseControl(Math.min(MAX_HIPOTENUSA, safeValue));
  }

  function checkAnswer() {
    const value = Number(answer.replace(",", "."));

    if (!Number.isFinite(value) || answer.trim() === "") {
      setFeedback("Digite uma resposta numérica.");
      return;
    }

    if (Math.abs(value - 13) < 0.01) {
      setFeedback("Correto! 5² + 12² = 25 + 144 = 169, e √169 = 13.");
      setCompleted(true);
      localStorage.setItem("pitagoras-trilha-concluida", "true");
    } else {
      setFeedback(
        "Ainda não. Eleve os catetos ao quadrado, some e tire a raiz.",
      );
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
                <TriangleDiagram a={a} b={displayedB} c={displayedC} />
                <p className="muted">
                  Os quadrados coloridos estão construídos sobre os catetos e a
                  hipotenusa.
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
                      max={Math.min(MAX_CATETO, hypotenuseControl - 1)}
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
          <section className="workspace narrow">
            <div className="eyebrow">TRILHA 01 / FUNDAMENTOS</div>
            <h1>Do triângulo à descoberta</h1>
            <p className="lead">
              Explore o que torna um triângulo retângulo especial e pratique.
            </p>

            <article className="lesson-card">
              <span className="step-tag">ETAPA 1 · EXPLORAR</span>
              <h2>Conheça os lados</h2>
              <p>
                Um triângulo retângulo tem um ângulo de 90°. Os dois lados que
                formam esse ângulo são os catetos. O lado oposto ao ângulo reto
                é a hipotenusa e sempre é o maior lado.
              </p>
              <p>
                No laboratório, experimente diferentes medidas e observe como
                os quadrados construídos sobre os lados se relacionam.
              </p>
              <button
                className="secondary"
                onClick={() => navigate("laboratorio")}
              >
                Abrir laboratório
              </button>
            </article>

            <article className="lesson-card">
              <span className="step-tag">ETAPA 2 · PRATICAR</span>
              <h2>Encontre a hipotenusa</h2>
              <p>
                Um triângulo retângulo tem catetos de 5 cm e 12 cm. Quanto mede
                a hipotenusa?
              </p>

              <div className="answer-row">
                <label className="sr-only" htmlFor="answer">
                  Resposta em centímetros
                </label>
                <input
                  id="answer"
                  inputMode="decimal"
                  value={answer}
                  onChange={(event) => setAnswer(event.target.value)}
                  placeholder="Sua resposta em cm"
                />
                <button className="primary" onClick={checkAnswer}>
                  Verificar
                </button>
              </div>

              {feedback && (
                <p className="feedback" role="status">
                  {feedback}
                </p>
              )}

              {completed && (
                <p className="success">
                  Etapa concluída e salva neste dispositivo.
                </p>
              )}
            </article>
          </section>
        )}
      </main>

      <footer>
        <span>PITÁGORAS LAB</span>
        <span>Aprender matemática começa com uma boa pergunta.</span>
      </footer>
    </div>
  );
}