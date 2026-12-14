// Palettes copied from docs/mockup (light and dark). Keep them in sync with the mockup.
export type Mode = 'light' | 'dark';

export interface MethodColors {
  c: string;
  bg: string;
}

export interface Palette {
  bg: string;
  bg2: string;
  surface: string;
  soft: string;
  line: string;
  brand: string;
  brandSoft: string;
  lime: string;
  limeHover: string;
  onLime: string;
  text: string;
  muted: string;
  vault: string;
  codeText: string;
  pass: string;
  passSoft: string;
  warn: string;
  warnSoft: string;
  warnBar: string;
  error: string;
  errorSoft: string;
  errorBar: string;
  ai: string;
  aiSoft: string;
  aiBar: string;
  shadow: string;
  methods: Record<'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH', MethodColors>;
}

export const palettes: Record<Mode, Palette> = {
  light: {
    bg: '#F6FCEC', bg2: '#ECF8D9', surface: '#FFFFFF', soft: '#DDF9B9', line: '#C5E79A',
    brand: '#3D6200', brandSoft: '#DDF9B9', lime: '#ABFE18', limeHover: '#D2FFB4', onLime: '#10261F',
    text: '#182806', muted: '#4B5E36', vault: '#1A3204', codeText: '#E4FDB6',
    pass: '#2F6B00', passSoft: '#DDF9B9', warn: '#6B4B00', warnSoft: '#FFF0A8', warnBar: '#FED715',
    error: '#B0102E', errorSoft: '#FFE3E9', errorBar: '#FA4060', ai: '#8A1140', aiSoft: '#FFE0EC', aiBar: '#FE91B1',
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
    bg: '#0A1601', bg2: '#0E1E02', surface: '#122502', soft: '#1B3805', line: '#2C5207',
    brand: '#ABFE18', brandSoft: '#1B3805', lime: '#ABFE18', limeHover: '#D2FFB4', onLime: '#10261F',
    text: '#ECF8DA', muted: '#A8C189', vault: '#060E01', codeText: '#D7FB9C',
    pass: '#ABFE18', passSoft: '#1B3805', warn: '#FED715', warnSoft: '#3A3205', warnBar: '#FED715',
    error: '#FF6B86', errorSoft: '#3D0F1A', errorBar: '#FA4060', ai: '#FE91B1', aiSoft: '#3D1828', aiBar: '#FE91B1',
    shadow: 'rgba(0, 0, 0, 0.45)',
    methods: {
      GET: { c: '#ABFE18', bg: '#1B3805' },
      POST: { c: '#FFB27A', bg: '#3D2000' },
      PUT: { c: '#FED715', bg: '#3A3205' },
      DELETE: { c: '#FF6B86', bg: '#3D0F1A' },
      PATCH: { c: '#C9A6FF', bg: '#2A1A44' },
    },
  },
};
