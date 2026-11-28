export const dark = {
  bg: '#121110',        // screen background
  card: '#1E1C1A',      // cards
  cardHigh: '#2A2724',  // things inside cards, inactive buttons
  line: '#2E2B28',      // thin lines
  text: '#FFFFFF',
  muted: '#A8A29E',     // secondary text
  accent: '#C2410C',    // main orange (buttons, main card)
  accentText: '#FB923C',// orange for text on dark background
  accentDeep: '#9A3412',// darker orange (buttons inside the orange card)
  profit: '#4ADE80',
  loss: '#F87171',
};

export const light: typeof dark = {
  bg: '#F4F3F0',
  card: '#FFFFFF',
  cardHigh: '#EFEDE8',
  line: '#E4E1DA',
  text: '#1C1B19',
  muted: '#5F5B54',
  accent: '#C2410C',
  accentText: '#C2410C',
  accentDeep: '#9A3412',
  profit: '#15803D',
  loss: '#B91C1C',
};

export type Colors = typeof dark;