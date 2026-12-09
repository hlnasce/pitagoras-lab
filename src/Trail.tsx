import { useState } from "react";
import type { CSSProperties } from "react";
import Rearrangement from "./Rearrangement";
import {
  formatNumber,
  isCorrectAnswer,
  parseAnswer,
  trailChallenges,
  type TrailChallenge,
} from "./trailData";

const STORAGE_KEY = "pitagoras-lab-trilha-concluidas-v2";

function readCompleted(): string[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
    return Array.isArray(saved)
      ? saved.filter((item): item is string => typeof item === "string")
      : [];
  } catch {
    return [];
  }
}

function ScenarioDiagram({ challenge }: { challenge: TrailChallenge }) {
  const unitScale = 220 / Math.max(challenge.a, challenge.b);
  const width = challenge.a * unitScale;
  const height = challenge.b * unitScale;
  const x = (760 - width - 72) / 2;
  const y = 250;
  const p = { x, y };
  const q = { x: x + width, y };
  const r = { x: x + width, y: y - height };
  const unknown = challenge.answerSide;
  const valueFor = (side: "a" | "b" | "c") =>
    unknown === side ? `${side} = ?` : `${side} = ${formatNumber(challenge[side])} ${challenge.unit}`;

  return (
    <div className="scenario-visual" key={challenge.id}>
      <svg viewBox="0 0 760 310" role="img" aria-label={`${challenge.title}: diagrama animado com triângulo retângulo`}>
        <defs>
          <linearGradient id={`triangle-fill-${challenge.id}`} x1="0" x2="1" y1="0" y2="1">
            <stop offset="0%" stopColor="#9d8bff" stopOpacity=".35" />
            <stop offset="100%" stopColor="#55d6be" stopOpacity=".12" />
          </linearGradient>
        </defs>
        <g className="scene-context" aria-hidden="true">
          {(challenge.scene === "ladder" || challenge.scene === "mast") && (
            <>
              <line x1="90" y1={y + 2} x2="675" y2={y + 2} className="scene-ground" />
              <rect x={q.x - 8} y={r.y - 12} width="16" height={height + 14} rx="3" className="scene-structure" />
              {challenge.scene === "ladder" && Array.from({ length: 7 }, (_, i) => {
                const t = (i + 1) / 8;
                return <line key={i} x1={p.x + (r.x - p.x) * t - 5} y1={p.y + (r.y - p.y) * t - 4} x2={p.x + (r.x - p.x) * t + 5} y2={p.y + (r.y - p.y) * t + 4} className="scene-rung" />;
              })}
              {challenge.scene === "mast" && <circle cx={p.x} cy={y} r="8" className="scene-anchor" />}
            </>
          )}
          {challenge.scene === "ramp" && (
            <>
              <line x1="90" y1={y + 2} x2="670" y2={y + 2} className="scene-ground" />
              <path d={`M ${r.x} ${r.y} L ${r.x + 38} ${r.y} L ${r.x + 38} ${y + 2}`} className="scene-structure-line" />
              <line x1={p.x} y1={p.y} x2={r.x} y2={r.y} className="scene-ramp" />
            </>
          )}
          {(challenge.scene === "panel" || challenge.scene === "court") && (
            <>
              <rect x={p.x} y={r.y} width={width} height={height} rx="8" className="scene-panel" />
              {challenge.scene === "panel" && <line x1={p.x + 12} y1={r.y + 12} x2={q.x - 12} y2={y - 12} className="scene-grid-line" />}
              {challenge.scene === "court" && <line x1={p.x + width / 2} y1={r.y} x2={p.x + width / 2} y2={y} className="scene-grid-line" />}
            </>
          )}
          {challenge.scene === "kite" && (
            <>
              <line x1="90" y1={y + 2} x2="675" y2={y + 2} className="scene-ground" />
              <line x1={p.x - 42} y1={y - 4} x2={p.x} y2={y - 4} className="scene-person" />
              <path d={`M ${r.x} ${r.y} l 19 -22 l 19 22 l -19 22 z`} className="scene-kite" />
            </>
          )}
        </g>
        <polygon points={`${p.x},${p.y} ${q.x},${q.y} ${r.x},${r.y}`} className="scenario-triangle" style={{ fill: `url(#triangle-fill-${challenge.id})` }} />
        <line x1={p.x} y1={p.y} x2={q.x} y2={q.y} className="scenario-side side-a" />
        <line x1={q.x} y1={q.y} x2={r.x} y2={r.y} className="scenario-side side-b" />
        <line x1={p.x} y1={p.y} x2={r.x} y2={r.y} className="scenario-side side-c" />
        <path d={`M ${q.x - 17} ${q.y} L ${q.x - 17} ${q.y - 17} L ${q.x} ${q.y - 17}`} className="right-angle-mark" />
        <g className="scenario-dimension">
          <text x={(p.x + q.x) / 2} y={y + 29} textAnchor="middle">{valueFor("a")}</text>
          <text x={q.x + 18} y={(q.y + r.y) / 2} textAnchor="start">{valueFor("b")}</text>
          <text x={(p.x + r.x) / 2 - 8} y={(p.y + r.y) / 2 - 15} textAnchor="middle">{valueFor("c")}</text>
        </g>
        <text x="28" y="35" className="diagram-caption">{challenge.title}</text>
      </svg>
      <p className="visual-caption">A cena destaca a situação e transforma as medidas em um triângulo retângulo.</p>
    </div>
  );
}

function AreaSquares({ challenge }: { challenge: TrailChallenge }) {
  const maxSide = challenge.c;
  const items = [
    { side: "a" as const, color: "mint", name: "Quadrado do cateto a" },
    { side: "b" as const, color: "amber", name: "Quadrado do cateto b" },
    { side: "c" as const, color: "rose", name: "Quadrado da hipotenusa c" },
  ];
  return (
    <div className="area-proof" aria-label="Animação das áreas dos quadrados dos três lados">
      <div className="area-square-grid">
        {items.map(({ side, color, name }) => {
          const squareSize = Math.max(42, (challenge[side] / maxSide) * 96);
          return (
            <div className={`area-square-card ${color}`} key={side}>
              <div className="area-square-stage">
                <span className="area-square" style={{ "--square-size": `${squareSize}px` } as CSSProperties} aria-hidden="true" />
              </div>
              <strong>{name}</strong>
              <span className="area-square-value">{side}² = {formatNumber(challenge[side] ** 2)} {challenge.unit}²</span>
            </div>
          );
        })}
      </div>
      <div className="area-equation" aria-live="polite">
        <span>{formatNumber(challenge.a ** 2)} + {formatNumber(challenge.b ** 2)}</span>
        <span aria-hidden="true">=</span>
        <span>{formatNumber(challenge.c ** 2)}</span>
        <small>a² + b² = c²</small>
      </div>
    </div>
  );
}

function Solution({ challenge }: { challenge: TrailChallenge }) {
  const answer = challenge[challenge.answerSide];
  const radical = challenge.answerSide === "c"
    ? `${formatNumber(challenge.a ** 2)} + ${formatNumber(challenge.b ** 2)}`
    : challenge.answerSide === "a"
      ? `${formatNumber(challenge.c ** 2)} − ${formatNumber(challenge.b ** 2)}`
      : `${formatNumber(challenge.c ** 2)} − ${formatNumber(challenge.a ** 2)}`;
  const knownSides = (["a", "b", "c"] as const)
    .filter((side) => side !== challenge.answerSide)
    .map((side) => `${side} = ${formatNumber(challenge[side])} ${challenge.unit}`)
    .join("; ");

  return (
    <section className="worked-solution" aria-labelledby="worked-solution-title">
      <div className="eyebrow">RESOLUÇÃO VISUAL</div>
      <h3 id="worked-solution-title">Vamos resolver: {challenge.title}</h3>
      <ScenarioDiagram challenge={challenge} />
      <p className="solution-hint">{challenge.hint}</p>
      <ol className="solution-steps">
        <li><span>1</span><div>Separe os dados conhecidos: <strong>{knownSides}</strong>. O lado pedido é <strong>{challenge.answerSide} = ?</strong>.</div></li>
        <li><span>2</span><div>Use Pitágoras: <strong>{challenge.answerSide === "c" ? "c² = a² + b²" : `${challenge.answerSide}² = c² − ${challenge.answerSide === "a" ? "b²" : "a²"}`}</strong>.</div></li>
        <li><span>3</span><div>{challenge.answerSide} = √({radical}) = <strong>{formatNumber(answer)} {challenge.unit}</strong>.</div></li>
      </ol>
      <AreaSquares challenge={challenge} />
    </section>
  );
}

export default function Trail({ onOpenLab }: { onOpenLab: () => void }) {
  const [selectedId, setSelectedId] = useState(trailChallenges[0].id);
  const [answer, setAnswer] = useState("");
  const [checked, setChecked] = useState(false);
  const [correct, setCorrect] = useState(false);
  const [inputError, setInputError] = useState(false);
  const [completed, setCompleted] = useState<string[]>(readCompleted);
  const challenge = trailChallenges.find((item) => item.id === selectedId) ?? trailChallenges[0];

  function chooseChallenge(id: string) {
    setSelectedId(id);
    setAnswer("");
    setChecked(false);
    setCorrect(false);
  }

  function check() {
    const parsed = parseAnswer(answer);
    if (parsed === null) {
      setChecked(false);
      setInputError(true);
      return;
    }
    setInputError(false);
    const isCorrect = isCorrectAnswer(challenge, answer);
    setCorrect(isCorrect);
    setChecked(true);
    if (isCorrect) {
      const next = Array.from(new Set([...completed, challenge.id]));
      setCompleted(next);
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch { /* O desafio ainda pode ser usado sem armazenamento local. */ }
    }
  }

  const progressWidth = `${(completed.length / trailChallenges.length) * 100}%`;

  return (
    <section className="workspace trail-workspace">
      <div className="eyebrow">TRILHA 01 / SITUAÇÕES-PROBLEMA</div>
      <h1>O Teorema de Pitágoras no mundo real</h1>
      <p className="lead">Escolha um desafio. Alguns pedem a hipotenusa; outros, um cateto. Depois da sua tentativa, acompanhe a cena resolvida e a demonstração das áreas.</p>

      <div className="trail-progress-card">
        <div><strong>{completed.length} de {trailChallenges.length}</strong><span> situações resolvidas corretamente neste dispositivo</span></div>
        <div className="trail-progress-track" role="progressbar" aria-label="Progresso da trilha" aria-valuenow={completed.length} aria-valuemin={0} aria-valuemax={trailChallenges.length}><span style={{ width: progressWidth }} /></div>
      </div>

      <div className="challenge-picker" aria-label="Escolha uma situação-problema">
        {trailChallenges.map((item, index) => (
          <button type="button" key={item.id} className={`challenge-choice ${selectedId === item.id ? "selected" : ""}`} onClick={() => chooseChallenge(item.id)} aria-pressed={selectedId === item.id}>
            <span className="challenge-index">{String(index + 1).padStart(2, "0")}{completed.includes(item.id) ? " · ✓" : ""}</span>
            <strong>{item.title}</strong>
            <small>Pede {item.answerSide === "c" ? "a hipotenusa" : "um cateto"}</small>
          </button>
        ))}
      </div>

      <article className="lesson-card trail-challenge-card">
        <span className="step-tag">DESAFIO {String(trailChallenges.findIndex((item) => item.id === challenge.id) + 1).padStart(2, "0")} / 06</span>
        <h2>{challenge.title}</h2>
        <p>{challenge.context}</p>
        <p className="challenge-question">{challenge.question}</p>
        <div className="trail-given-facts" aria-label="Medidas conhecidas">
          {(["a", "b", "c"] as const).filter((side) => side !== challenge.answerSide).map((side) => (
            <span key={side}><strong>{side}</strong> = {formatNumber(challenge[side])} {challenge.unit}</span>
          ))}
          <span className="unknown-fact"><strong>{challenge.answerSide}</strong> = ?</span>
        </div>
        <form className="answer-row trail-answer-row" onSubmit={(event) => { event.preventDefault(); check(); }}>
          <label className="sr-only" htmlFor="trail-answer">Sua resposta em {challenge.unit}</label>
          <input id="trail-answer" type="text" inputMode="decimal" value={answer} onChange={(event) => { setAnswer(event.target.value); setChecked(false); setInputError(false); }} placeholder={`Resposta em ${challenge.unit}`} aria-describedby="trail-answer-help" />
          <button className="primary" type="submit">Conferir resposta</button>
        </form>
        <small id="trail-answer-help" className="trail-input-help">Você pode usar vírgula ou ponto decimal. A resolução aparece depois da tentativa.</small>
        {((answer.trim() !== "" && parseAnswer(answer) === null) || inputError) && <p className="feedback" role="alert">Digite uma medida numérica válida.</p>}
        {checked && <p className={correct ? "success trail-feedback" : "feedback trail-feedback"} role="status" aria-live="polite">{correct ? `Isso! ${challenge.answerSide} = ${formatNumber(challenge[challenge.answerSide])} ${challenge.unit}. Agora veja por que a relação funciona.` : `Ainda não. A resposta é ${formatNumber(challenge[challenge.answerSide])} ${challenge.unit}. Acompanhe cada etapa da resolução e tente outro desafio.`}</p>}
        {!checked && <button type="button" className="text-button" onClick={onOpenLab}>Quero experimentar as medidas no laboratório →</button>}
      </article>

      {checked && (
        <>
          <Solution challenge={challenge} />
          <details className="area-demo-embed" open>
            <summary>Demonstração das áreas — acompanhe a prova geométrica completa</summary>
            <p className="area-demo-intro">A situação acima mostra onde o teorema é usado. Agora, a demonstração original do desafio de áreas revela por que a relação vale para qualquer triângulo retângulo.</p>
            <Rearrangement />
          </details>
          <div className="trail-next-actions">
            <button type="button" className="secondary" onClick={() => chooseChallenge(trailChallenges[(trailChallenges.findIndex((item) => item.id === challenge.id) + 1) % trailChallenges.length].id)}>Escolher próximo desafio</button>
            <button type="button" className="primary" onClick={onOpenLab}>Voltar ao laboratório</button>
          </div>
        </>
      )}
    </section>
  );
}
