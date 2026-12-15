/* ------------------------------------------------------------------ *
 * Paleta: derivada de la web del proyecto (verdes, crema, lima).
 * ------------------------------------------------------------------ */
export const palettes = {
  light: {
    bg: '#F6FCEC', bg2: '#ECF8D9', surface: '#FFFFFF', soft: '#DDF9B9', line: '#C5E79A',
    chrome: '#F6FCEC', inputBg: '#ECF8D9', inputLine: '#C5E79A',
    brand: '#3D6200', brandSoft: '#DDF9B9', lime: '#ABFE18', limeHover: '#D2FFB4', onLime: '#10261F',
    text: '#182806', muted: '#4B5E36', vault: '#1A3204', codeText: '#E4FDB6',
    pass: '#2F6B00', passSoft: '#DDF9B9',
    warn: '#6B4B00', warnSoft: '#FFF0A8', warnBar: '#FED715',
    error: '#B0102E', errorSoft: '#FFE3E9', errorBar: '#FA4060',
    ai: '#8A1140', aiSoft: '#FFE0EC', aiBar: '#FE91B1',
    shadow: 'rgba(40, 70, 0, 0.16)',
    methods: {
      GET: { c: '#2F6B00', bg: '#DDF9B9' },
      POST: { c: '#7A2E00', bg: '#FFE2CC' },
      PUT: { c: '#6B4B00', bg: '#FFF0A8' },
      DELETE: { c: '#B0102E', bg: '#FFE3E9' },
      PATCH: { c: '#5B3A9E', bg: '#EDE3FF' },
    },
  },
  dark: {
    bg: '#0B0F0C', bg2: '#080B09', surface: '#121814', chrome: '#121814', soft: '#172915', line: '#222E25',
    inputBg: '#080B09', inputLine: '#263329', placeholder: '#68756B', focus: '#84CC16',
    brand: '#A3E635', brandSoft: '#172915', lime: '#84CC16', limeHover: '#A3E635', onLime: '#091107',
    text: '#F2F5F3', muted: '#9CA89E', vault: '#090D0A', codeText: '#E6ECE8',
    pass: '#A3E635', passSoft: '#172915',
    warn: '#FACC15', warnSoft: '#292111', warnBar: '#FACC15',
    error: '#F87171', errorSoft: '#2B1414', errorBar: '#F87171',
    ai: '#FE91B1', aiSoft: '#3D1828', aiBar: '#FE91B1',
    shadow: 'rgba(0, 0, 0, 0.45)',
    methods: {
      GET: { c: '#A3E635', bg: '#172915' },
      POST: { c: '#FFB27A', bg: '#3D2000' },
      PUT: { c: '#FACC15', bg: '#292111' },
      DELETE: { c: '#F87171', bg: '#2B1414' },
      PATCH: { c: '#C9A6FF', bg: '#2A1A44' },
    },
  },
};
