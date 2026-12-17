// Colours: a copy of the design tokens in the website's public/css/site.css (:root and the dark theme).
// `npm run parity` fails when a value here no longer matches the website. Change the website first.

export type Palette = { bg: string; bg2: string; panel: string; line: string; fg: string; fg2: string; mute: string; accent: string; accentFill: string; onaccent: string; accentSoft: string; alert: string };

export const light: Palette = {
  bg: '#F6F5F1', bg2: '#EFEDE7', panel: '#FFFFFF', line: '#E8E5DD', fg: '#16181D', fg2: '#3A4250', mute: '#5C6573',
  accent: '#0F766E', accentFill: '#14B8A6', onaccent: '#FFFFFF', accentSoft: '#D9F6F0', alert: '#E11D48',
};

export const dark: Palette = {
  bg: '#0F1521', bg2: '#131B29', panel: '#172031', line: '#263247', fg: '#EEF2F7', fg2: '#C9D3DF', mute: '#A3AEBF',
  accent: '#5EEAD4', accentFill: '#2DD4BF', onaccent: '#04201C', accentSoft: '#123A3A', alert: '#E11D48',
};

// The CSS custom property each key mirrors, for the parity check.
export const CSS_VARS: Record<keyof Palette, string> = {
  bg: '--bg', bg2: '--bg2', panel: '--panel', line: '--line', fg: '--fg', fg2: '--fg2', mute: '--mute',
  accent: '--accent', accentFill: '--accent-fill', onaccent: '--onaccent', accentSoft: '--accent-soft', alert: '--alert',
};
