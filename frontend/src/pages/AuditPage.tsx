import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Box, Button, Chip, Stack, Typography, Alert } from '@mui/material';
import { ArrowBack, AutoAwesome, Download } from '@mui/icons-material';
import type { AiAuditResult, AuditFinding } from '../../../shared/contracts/index.js';
import { TA } from '../constants/texts-audit';
import { useColorMode } from '../theme/ColorMode';
import { useAudit } from '../hooks/useAudit';
import { useApis } from '../hooks/useApis';
import * as auditApi from '../services/audit-api';
import { ApiRequestError } from '../services/api-client';
import ErrorAlert from '../components/ErrorAlert';
import LoadingSpinner from '../components/LoadingSpinner';
import { CodeBlock, MethodBadge, Panel, PixelMeter, scoreLevel } from '../components/ui';

type Filter = 'all' | 'error' | 'warning' | 'ai';

export default function AuditPage() {
  const { projectId, apiId } = useParams<{ projectId: string; apiId: string }>();
  const navigate = useNavigate();
  const { palette } = useColorMode();
  const { audit, loading, error } = useAudit(apiId);
  const { apis } = useApis(projectId, 1, 100);
  const [filter, setFilter] = useState<Filter>('all');
  const [ai, setAi] = useState<AiAuditResult | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<ApiRequestError | null>(null);

  const api = apis.find((a) => a.id === apiId);

  if (loading) return <LoadingSpinner />;
  if (!audit) return <ErrorAlert error={error} />;

  const scoreColor = audit.score >= 70 ? palette.pass : audit.score >= 40 ? palette.warn : palette.error;
  const barColor = audit.score >= 70 ? palette.pass : palette.errorBar;
  const visible: AuditFinding[] = audit.findings.filter((f) => {
    if (filter === 'all' || filter === 'ai') return true;
    return f.severity === filter;
  });
  const suggestionFor = (id: string) => ai?.suggestions.find((s) => s.findingId === id);

  const askAi = async () => {
    if (!apiId) return;
    setAiLoading(true);
    setAiError(null);
    try {
      setAi(await auditApi.requestAiSuggestions(apiId));
    } catch (err) {
      setAiError(err as ApiRequestError);
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <Stack spacing={2.5}>
      <Stack direction="row" alignItems="center" justifyContent="space-between" flexWrap="wrap" useFlexGap spacing={1.5}>
        <Button startIcon={<ArrowBack />} onClick={() => navigate(`/projects/${projectId}/apis`)} sx={{ fontWeight: 800, color: 'text.primary' }}>
          {TA.audit.back}
        </Button>
        <Stack direction="row" spacing={1}>
          <Button variant="outlined" startIcon={<Download />} href={auditApi.exportUrl(apiId ?? '', 'openapi')}
            sx={{ fontWeight: 800, borderColor: 'divider', color: 'text.primary' }}>
            OpenAPI
          </Button>
          <Button variant="outlined" startIcon={<Download />} href={auditApi.exportUrl(apiId ?? '', 'postman')}
            sx={{ fontWeight: 800, borderColor: 'divider', color: 'text.primary' }}>
            Postman
          </Button>
        </Stack>
      </Stack>

      <Panel>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'auto minmax(0, 1fr)' }, gap: { xs: 2.5, md: 4 }, alignItems: 'center' }}>
          <Stack direction="row" alignItems="baseline" spacing={1.25}>
            <Typography sx={{ fontFamily: 'Fredoka, Nunito, sans-serif', fontWeight: 700, fontSize: 64, lineHeight: 1, color: scoreColor }}>
              {audit.score}
            </Typography>
            <Box>
              <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 800 }}>/ 100 · {TA.maturity}</Typography>
              <Typography variant="body2" sx={{ fontWeight: 800 }}>{TA.levels[scoreLevel(audit.score)]}</Typography>
            </Box>
          </Stack>
          <Box>
            <Typography variant="body2" sx={{ fontWeight: 800, mb: 0.75 }}>
              {api?.name ?? ''} · {TA.audit.scoreHint}
            </Typography>
            <PixelMeter value={audit.score} tone={barColor} />
          </Box>
        </Box>
      </Panel>

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', xl: 'minmax(0, 1.4fr) minmax(0, 1fr)' }, gap: 2.5, alignItems: 'start' }}>
        <Panel sx={{ p: 0, overflow: 'hidden' }}>
          <Stack direction="row" alignItems="center" justifyContent="space-between" flexWrap="wrap" useFlexGap spacing={1}
            sx={{ px: 2.5, py: 2, borderBottom: '1px solid', borderColor: 'divider' }}>
            <Typography variant="h6">{TA.audit.findings} · {audit.findings.length}</Typography>
            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
              {(Object.keys(TA.audit.filters) as Filter[]).map((key) => (
                <Chip
                  key={key}
                  size="small"
                  clickable
                  onClick={() => setFilter(key)}
                  color={filter === key ? 'primary' : 'default'}
                  variant={filter === key ? 'filled' : 'outlined'}
                  label={TA.audit.filters[key]}
                />
              ))}
            </Stack>
          </Stack>
          {audit.findings.length === 0 ? (
            <Typography sx={{ p: 2.5, color: 'text.secondary' }}>{TA.audit.noFindings}</Typography>
          ) : visible.length === 0 ? (
            <Typography sx={{ p: 2.5, color: 'text.secondary' }}>{TA.audit.noFiltered}</Typography>
          ) : (
            <Box role="list" sx={{ p: 1 }}>
              {visible.map((f) => {
                const suggestion = suggestionFor(f.id);
                return (
                  <Box key={f.id} role="listitem" sx={{ px: 1.75, py: 1.5, borderRadius: '12px', '&:hover': { bgcolor: 'action.hover' } }}>
                    <Stack direction="row" alignItems="center" spacing={1.25} flexWrap="wrap" useFlexGap>
                      <Chip
                        size="small"
                        label={f.severity === 'error' ? TA.audit.error : TA.audit.warning}
                        sx={{
                          fontWeight: 800,
                          color: f.severity === 'error' ? palette.error : palette.warn,
                          bgcolor: f.severity === 'error' ? palette.errorSoft : palette.warnSoft,
                        }}
                      />
                      <Typography sx={{ fontFamily: 'var(--font-mono)', fontSize: 12.5, fontWeight: 700 }}>{f.rule}</Typography>
                      <MethodBadge method={f.method} />
                      <Typography sx={{ fontFamily: 'var(--font-mono)', fontSize: 13, fontWeight: 700 }}>{f.path}</Typography>
                    </Stack>
                    <Typography sx={{ mt: 0.75, fontWeight: 800 }}>{f.title}</Typography>
                    <Typography variant="body2" sx={{ color: 'text.secondary' }}>{f.detail}</Typography>
                    {suggestion && (
                      <Box sx={{ mt: 1.25, display: 'grid', gap: 1 }}>
                        <Typography variant="body2">{suggestion.explanation}</Typography>
                        <CodeBlock label={TA.audit.aiFix} code={suggestion.fix} maxHeight={200} />
                      </Box>
                    )}
                  </Box>
                );
              })}
            </Box>
          )}
        </Panel>

        <Panel>
          <Stack spacing={1.5}>
            <Typography variant="h6">{TA.audit.aiTitle}</Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>{TA.audit.aiHint}</Typography>
            <Button
              variant="contained" startIcon={<AutoAwesome />} onClick={askAi} disabled={aiLoading || audit.findings.length === 0}
              sx={{ alignSelf: 'flex-start', fontWeight: 800, bgcolor: palette.ai, color: '#fff', '&:hover': { bgcolor: palette.ai } }}
            >
              {aiLoading ? TA.audit.aiLoading : TA.audit.aiButton}
            </Button>
            {audit.findings.length === 0 && <Typography variant="body2">{TA.audit.aiEmpty}</Typography>}
            <ErrorAlert error={aiError} />
            {ai && (
              <Alert severity="info">
                {TA.audit.aiModel}: {ai.model} · {TA.audit.aiRemaining}: {ai.remainingToday}
              </Alert>
            )}
          </Stack>
        </Panel>
      </Box>
    </Stack>
  );
}
