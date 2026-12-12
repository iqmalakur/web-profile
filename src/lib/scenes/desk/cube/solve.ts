export function reverseMoves(history: readonly Turn[]): Turn[] {
  return [...history].reverse().map((turn) => ({
    ...turn,
    direction: turn.direction === 1 ? -1 : 1,
  }));
}

export function scramble(history: readonly Turn[]) {
  // Keep seven turns and replace the rest of the scramble.
  const kept = Math.min(history.length, 7);
  const next = history.slice(0, kept);
  const moves = reverseMoves(history.slice(kept));

  while (next.length < 14) {
    const last = next.at(-1);
    const choices = faces.filter(([axis, layer]) => (
      axis !== last?.axis || layer !== last.layer
    ));
    const pick = Math.floor(Math.random() * choices.length);
    const [axis, layer] = choices[pick];
    const direction = Math.random() < 0.5 ? -1 : 1;
    const turn: Turn = { axis, layer, direction };

    next.push(turn);
    moves.push(turn);
  }

  return { moves, history: next };
}

export type Axis = 0 | 1 | 2;
type Sign = -1 | 1;
type Face = [axis: Axis, layer: Sign];

export type Turn = {
  axis: Axis;
  layer: Sign | 0;
  direction: Sign;
};

const faces: Face[] = [
  [0, -1], [0, 1],
  [1, -1], [1, 1],
  [2, -1], [2, 1],
];
