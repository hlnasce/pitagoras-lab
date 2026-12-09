export type TrailChallenge = {
  id: string;
  title: string;
  scene: "ladder" | "ramp" | "panel" | "kite" | "court" | "mast";
  context: string;
  question: string;
  a: number;
  b: number;
  c: number;
  answerSide: "a" | "b" | "c";
  unit: string;
  hint: string;
};

/** Exemplos clássicos, com medidas escolhidas para resultados exatos. */
export const trailChallenges: TrailChallenge[] = [
  {
    id: "escada",
    title: "A escada junto à parede",
    scene: "ladder",
    context: "Uma escada de 13 m está apoiada em uma parede. O pé da escada fica a 5 m da parede.",
    question: "A que altura da parede a escada chega?",
    a: 5, b: 12, c: 13, answerSide: "b", unit: "m",
    hint: "A escada é a hipotenusa; o chão e a parede formam o ângulo reto.",
  },
  {
    id: "rampa",
    title: "O comprimento da rampa",
    scene: "ramp",
    context: "Uma rampa sobe 5 m enquanto avança 12 m na horizontal.",
    question: "Qual é o comprimento da superfície inclinada da rampa?",
    a: 12, b: 5, c: 13, answerSide: "c", unit: "m",
    hint: "A superfície inclinada fica oposta ao ângulo reto: ela é a hipotenusa.",
  },
  {
    id: "painel",
    title: "A altura de um painel",
    scene: "panel",
    context: "Um painel retangular tem diagonal de 2,9 m e largura de 2 m.",
    question: "Qual é a altura do painel?",
    a: 2, b: 2.1, c: 2.9, answerSide: "b", unit: "m",
    hint: "A diagonal é a hipotenusa. Para encontrar a altura, subtraia a largura ao quadrado da diagonal ao quadrado e tire a raiz.",
  },
  {
    id: "pipa",
    title: "A linha da pipa",
    scene: "kite",
    context: "Uma pipa está a 8 m de altura. A distância horizontal entre a pessoa e o ponto diretamente abaixo da pipa é 6 m.",
    question: "Qual é o comprimento em linha reta da linha esticada até a pipa?",
    a: 6, b: 8, c: 10, answerSide: "c", unit: "m",
    hint: "A altura e a distância no chão são os catetos; a linha esticada é a hipotenusa.",
  },
  {
    id: "quadra",
    title: "A diagonal da quadra",
    scene: "court",
    context: "Uma quadra retangular mede 9 m por 12 m.",
    question: "Qual é a distância em diagonal entre dois cantos opostos?",
    a: 9, b: 12, c: 15, answerSide: "c", unit: "m",
    hint: "Os lados da quadra são os catetos; a diagonal é a hipotenusa.",
  },
  {
    id: "cabo",
    title: "O cabo de sustentação",
    scene: "mast",
    context: "Um cabo de 17 m liga o topo de um mastro, a 15 m do chão, a uma âncora no solo.",
    question: "A que distância da base do mastro está a âncora?",
    a: 8, b: 15, c: 17, answerSide: "a", unit: "m",
    hint: "O cabo é a hipotenusa. A distância no chão é o cateto que falta.",
  },
];

export function expectedAnswer(challenge: TrailChallenge): number {
  return challenge[challenge.answerSide];
}

export function parseAnswer(input: string): number | null {
  const normalized = input.trim().replace(",", ".");
  if (normalized === "") return null;
  const value = Number(normalized);
  return Number.isFinite(value) ? value : null;
}

export function isCorrectAnswer(challenge: TrailChallenge, input: string): boolean {
  const value = parseAnswer(input);
  return value !== null && Math.abs(value - expectedAnswer(challenge)) <= 0.01;
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 2 }).format(value);
}
