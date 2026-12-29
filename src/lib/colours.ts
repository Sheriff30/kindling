/** The six colours a habit can have, as the classes that use them. */
export const COLOURS = [
  { text: 'text-chart-1', fill: 'bg-chart-1' },
  { text: 'text-chart-2', fill: 'bg-chart-2' },
  { text: 'text-chart-3', fill: 'bg-chart-3' },
  { text: 'text-chart-4', fill: 'bg-chart-4' },
  { text: 'text-chart-5', fill: 'bg-chart-5' },
  { text: 'text-chart-6', fill: 'bg-chart-6' },
] as const;

export const colourOf = (colour: number) => COLOURS[colour - 1] ?? COLOURS[0];
