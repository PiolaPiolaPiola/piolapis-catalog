import { useState } from 'react';
import { Box, Stack, Typography, Paper, Button, Chip, ToggleButton, ToggleButtonGroup, Pagination } from '@mui/material';
import { Sparkles, WandSparkles } from 'lucide-react';
import { EmptyState } from '../../components/common/EmptyState.jsx';
import { T } from '../../theme/texts.js';
import { PixelMeter } from '../../components/common/PixelMeter.jsx';
import { Panel } from '../../components/common/Panel.jsx';
import { PiolaBadgesPanel } from '../../components/pixel/PiolaBadgesPanel.jsx';

/* ------------------------------------------------------------------ *
 * Vista 3: Auditoría híbrida
 * ------------------------------------------------------------------ */
export function AuditView({ api, audit, palette, focusFinding, setFocusFinding, onApply, onIgnore, ignored }) {
  // Sin ADR cargado, el backend guarda un marcador: se muestra el pollito en vez del texto.
  const adrEmpty = !api.adr?.length || (api.adr.length === 1 && api.adr[0] === '(sin ADR.md cargado)');
  const [filter, setFilter] = useState('all');
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 1;
  const scoreColor = audit.score >= 70 ? palette.pass : audit.score >= 40 ? palette.warn : palette.error;
  const barColor = (v) => (v >= 70 ? palette.pass : palette.errorBar);

  const visible = audit.findings.filter((f) => {
    if (ignored.includes(f.id)) return false;
    if (filter === 'all') return true;
    return f.severity === filter;
  });
  const hiddenCount = audit.findings.filter((f) => ignored.includes(f.id)).length;
  const pageCount = Math.max(1, Math.ceil(visible.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const pageItems = visible.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
  const highlightLines = new Set(audit.findings.filter((f) => focusFinding === f.id && f.adrLine).map((f) => f.adrLine));

  return (
    <Stack spacing={2.5}>
      <PiolaBadgesPanel audit={audit} palette={palette} />

      <Panel>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'auto minmax(0, 1fr) minmax(0, 1fr)' }, gap: { xs: 2.5, md: 4 }, alignItems: 'center' }}>
          <Stack direction="row" alignItems="baseline" spacing={1.25}>
            <Typography sx={{ fontFamily: 'Fredoka, Nunito, sans-serif', fontWeight: 700, fontSize: 64, lineHeight: 1, color: scoreColor, transition: 'color .3s ease' }}>{audit.score}</Typography>
            <Box>
              <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 800 }}>/ 100 · {T.maturity}</Typography>
              <Typography variant="body2" sx={{ fontWeight: 800 }}>{T.levels[audit.level]}</Typography>
            </Box>
          </Stack>
          <Box>
            <Stack direction="row" justifyContent="space-between" sx={{ mb: 0.75 }}>
              <Typography variant="body2" sx={{ fontWeight: 800 }}>{T.scoreStandards}</Typography>
              <Typography variant="body2" sx={{ fontWeight: 800 }}>{audit.standardsScore}</Typography>
            </Stack>
            <PixelMeter value={audit.standardsScore} tone={barColor(audit.standardsScore)} />
          </Box>
          <Box>
            <Stack direction="row" justifyContent="space-between" sx={{ mb: 0.75 }}>
              <Typography variant="body2" sx={{ fontWeight: 800 }}>{T.scoreAdr}</Typography>
              <Typography variant="body2" sx={{ fontWeight: 800 }}>{audit.adrScore}</Typography>
            </Stack>
            <PixelMeter value={audit.adrScore} tone={barColor(audit.adrScore)} />
          </Box>
        </Box>
      </Panel>

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', xl: 'minmax(0, 1fr) minmax(0, 1fr)' }, gap: 2.5, alignItems: 'start' }}>
        <Panel sx={{ p: 0, overflow: 'hidden' }}>
          <Stack direction="row" alignItems="center" spacing={1} sx={{ px: 2.5, minHeight: 64, borderBottom: '1px solid', borderColor: 'divider' }}>
            <Typography variant="h6" sx={{ fontSize: 17 }} noWrap>ADR.md · {api.name}</Typography>
          </Stack>
          {adrEmpty ? (
          <EmptyState title="Sin ADR.md cargado" hint="Agrega decisiones de arquitectura para medir la alineación de esta API." size={64} />
        ) : (
        <Box component="pre" aria-label={T.adrDoc} sx={{ m: 0, py: 1.5, overflow: 'auto', maxHeight: 560, fontFamily: 'JetBrains Mono, monospace', fontSize: 13, lineHeight: 1.75 }}>
            {api.adr.map((text, i) => {
              const n = i + 1;
              const hit = highlightLines.has(n);
              return (
                <Box key={n} component="span" sx={{
                  display: 'grid', gridTemplateColumns: '44px 1fr', px: 2,
                  bgcolor: hit ? palette.soft : 'transparent',
                  borderLeft: `4px solid ${hit ? palette.lime : 'transparent'}`,
                  transition: 'background-color .2s ease',
                }}>
                  <Box component="span" sx={{ color: 'text.secondary', userSelect: 'none' }}>{String(n).padStart(2, ' ')}</Box>
                  <Box component="span" sx={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>{text || ' '}</Box>
                </Box>
              );
            })}
          </Box>
        )}
        </Panel>

        <Stack spacing={1.5}>
          <Panel sx={{ p: 0, overflow: 'hidden' }}>
          <Stack direction="row" alignItems="center" justifyContent="space-between" flexWrap="wrap" useFlexGap spacing={1}
            sx={{ px: 2.5, minHeight: 64, borderBottom: '1px solid', borderColor: 'divider' }}>
            <Typography variant="h6" sx={{ fontSize: 17 }}>{T.findings} · {visible.length}{hiddenCount ? ` (${T.ignoredCount}: ${hiddenCount})` : ''}</Typography>
            <ToggleButtonGroup exclusive size="small" value={filter} onChange={(_, v) => { if (v) { setFilter(v); setPage(1); } }} aria-label={T.findings}>
              {Object.entries(T.filters).map(([k, label]) => (
                <ToggleButton key={k} value={k} sx={{ fontWeight: 800, textTransform: 'none', px: 1.5 }}>{label}</ToggleButton>
              ))}
            </ToggleButtonGroup>
          </Stack>
          </Panel>

          {visible.length === 0 && (
            <Panel sx={{ textAlign: 'center', py: 4 }}>
              <EmptyState title={T.noFindings} hint={T.noFindingsHint} size={64} />
            </Panel>
          )}

          {pageItems.map((f) => {
            const sevTone = f.severity === 'error' ? palette.error : palette.warn;
            const sevBg = f.severity === 'error' ? palette.errorSoft : palette.warnSoft;
            const focused = focusFinding === f.id;
            return (
              <Paper key={f.id} variant="outlined" onClick={() => setFocusFinding(f.id)}
                sx={{
                  p: 2, borderRadius: '14px', cursor: 'pointer', bgcolor: 'background.paper',
                  borderColor: focused ? palette.lime : 'divider', borderWidth: focused ? 2 : 1,
                  transition: 'transform .15s ease, box-shadow .15s ease',
                  '&:hover': { transform: 'translateY(-1px)', boxShadow: `3px 3px 0 0 ${palette.line}` },
                }}>
                <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
                  <Chip size="small" label={T.severity[f.severity]} sx={{ fontWeight: 800, color: sevTone, bgcolor: sevBg }} />
                  <Typography variant="caption" sx={{ fontFamily: 'JetBrains Mono, monospace', fontWeight: 700, color: 'text.secondary' }}>{f.rule}</Typography>
                </Stack>
                <Typography variant="subtitle1" sx={{ fontWeight: 800, mt: 1, lineHeight: 1.35 }}>{f.title}</Typography>
                <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>{f.detail}</Typography>
                <Typography variant="caption" sx={{ display: 'block', mt: 1, fontFamily: 'JetBrains Mono, monospace', color: 'text.secondary' }}>
                  {T.location}: {f.location} · {f.adrRef}
                </Typography>

                <Box sx={{ mt: 1.75, p: 1.75, borderRadius: '12px', bgcolor: palette.aiSoft, border: `1px dashed ${palette.aiBar}` }}>
                  <Stack direction="row" alignItems="center" spacing={1}>
                    <Sparkles size={16} color={palette.ai} aria-hidden="true" />
                    <Typography variant="body2" sx={{ fontWeight: 800, color: palette.ai }}>{T.aiFix}</Typography>
                  </Stack>
                  <Typography variant="body2" sx={{ fontWeight: 700, mt: 0.5 }}>{f.fixLabel}</Typography>
                  <Box component="pre" sx={{ m: '8px 0 0', p: 1.25, borderRadius: '8px', bgcolor: palette.vault, color: palette.codeText, fontFamily: 'JetBrains Mono, monospace', fontSize: 12, whiteSpace: 'pre', overflowX: 'auto' }}>{f.fixCode}</Box>
                  <Stack direction="row" spacing={1} sx={{ mt: 1.25 }}>
                    <Button size="small" variant="contained" color="primary" startIcon={<WandSparkles size={15} />}
                      onClick={(e) => { e.stopPropagation(); onApply(f); }} sx={{ fontWeight: 800 }}>{T.apply}</Button>
                    <Button size="small" variant="text" onClick={(e) => { e.stopPropagation(); onIgnore(f.id); }}
                      sx={{ fontWeight: 800, color: 'text.secondary' }}>{T.ignore}</Button>
                  </Stack>
                </Box>
              </Paper>
            );
          })}

          {pageCount > 1 && (
            <Stack direction="row" alignItems="center" justifyContent="space-between" flexWrap="wrap" useFlexGap spacing={1}>
              <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 700 }}>
                Hallazgo {currentPage} de {visible.length}
              </Typography>
              <Pagination count={pageCount} page={currentPage} onChange={(_, p) => setPage(p)} color="primary" size="small"
                showFirstButton showLastButton aria-label="Paginación de hallazgos" />
            </Stack>
          )}
        </Stack>
      </Box>
    </Stack>
  );
}
