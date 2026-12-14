import { useState } from 'react';
import { useParams, Link as RouterLink } from 'react-router-dom';
import {
  Alert, Box, Button, Chip, LinearProgress, Link, Paper, Stack, Table, TableBody, TableCell, TableHead, TableRow, Typography,
} from '@mui/material';
import type { AiAuditResult, AuditFinding } from '../../../shared/contracts/index.js';
import { TA } from '../constants/texts-audit';
import { useAudit } from '../hooks/useAudit';
import * as auditApi from '../services/audit-api';
import { ApiRequestError } from '../services/api-client';
import ErrorAlert from '../components/ErrorAlert';
import LoadingSpinner from '../components/LoadingSpinner';
import MethodChip from '../components/MethodChip';

export default function AuditPage() {
  const { projectId, apiId } = useParams<{ projectId: string; apiId: string }>();
  const { audit, loading, error } = useAudit(apiId);
  const [ai, setAi] = useState<AiAuditResult | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<ApiRequestError | null>(null);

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

  if (loading) return <LoadingSpinner />;

  const findings: AuditFinding[] = audit?.findings ?? [];
  const suggestionFor = (id: string) => ai?.suggestions.find((s) => s.findingId === id);

  return (
    <>
      <Link component={RouterLink} to={`/projects/${projectId}/apis/${apiId}/endpoints`} underline="hover">
        {TA.audit.back}
      </Link>
      <Typography variant="h4" sx={{ my: 2 }}>
        {TA.audit.title}
      </Typography>

      <ErrorAlert error={error} />

      {audit && (
        <Paper variant="outlined" sx={{ p: 3, mb: 3 }}>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={3} alignItems={{ sm: 'center' }}>
            <Box sx={{ minWidth: 160 }}>
              <Typography variant="overline" color="text.secondary">{TA.audit.score}</Typography>
              <Typography variant="h2" sx={{ lineHeight: 1 }}>{audit.score}</Typography>
            </Box>
            <Box sx={{ flexGrow: 1 }}>
              <LinearProgress variant="determinate" value={audit.score} sx={{ height: 12, borderRadius: 6 }} />
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>{TA.audit.scoreHint}</Typography>
            </Box>
          </Stack>
        </Paper>
      )}

      <Typography variant="h5" sx={{ mb: 1 }}>{TA.audit.findings}</Typography>
      {findings.length === 0 ? (
        <Alert severity="success" sx={{ mb: 3 }}>{TA.audit.noFindings}</Alert>
      ) : (
        <Paper variant="outlined" sx={{ mb: 3, overflowX: 'auto' }}>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>{TA.audit.severity}</TableCell>
                <TableCell>{TA.audit.rule}</TableCell>
                <TableCell>{TA.audit.location}</TableCell>
                <TableCell>Hallazgo</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {findings.map((f) => {
                const suggestion = suggestionFor(f.id);
                return (
                  <TableRow key={f.id} sx={{ verticalAlign: 'top' }}>
                    <TableCell>
                      <Chip
                        size="small"
                        label={f.severity === 'error' ? TA.audit.error : TA.audit.warning}
                        color={f.severity === 'error' ? 'error' : 'warning'}
                      />
                    </TableCell>
                    <TableCell sx={{ fontFamily: 'var(--font-mono)' }}>{f.rule}</TableCell>
                    <TableCell>
                      <MethodChip method={f.method} />{' '}
                      <Typography component="span" sx={{ fontFamily: 'var(--font-mono)' }}>{f.path}</Typography>
                    </TableCell>
                    <TableCell>
                      <Typography sx={{ fontWeight: 700 }}>{f.title}</Typography>
                      <Typography variant="body2" color="text.secondary">{f.detail}</Typography>
                      {suggestion && (
                        <Box sx={{ mt: 1.5, p: 1.5, borderRadius: 2, bgcolor: 'background.default' }}>
                          <Typography variant="body2" sx={{ mb: 1 }}>{suggestion.explanation}</Typography>
                          <Box component="pre" sx={{ m: 0, fontFamily: 'var(--font-mono)', fontSize: 13, whiteSpace: 'pre-wrap' }}>
                            {suggestion.fix}
                          </Box>
                        </Box>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </Paper>
      )}

      <Paper variant="outlined" sx={{ p: 3, mb: 3 }}>
        <Typography variant="h5" sx={{ mb: 1 }}>{TA.audit.aiTitle}</Typography>
        <Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 2 }}>
          <Button variant="contained" onClick={askAi} disabled={aiLoading || findings.length === 0}>
            {TA.audit.aiButton}
          </Button>
          {ai && (
            <Typography variant="body2" color="text.secondary">
              {TA.audit.aiModel}: {ai.model} · {TA.audit.aiRemaining}: {ai.remainingToday}
            </Typography>
          )}
        </Stack>
        {aiLoading && <Typography color="text.secondary">{TA.audit.aiLoading}</Typography>}
        <ErrorAlert error={aiError} />
        {ai && ai.suggestions.length === 0 && <Typography color="text.secondary">{TA.audit.aiEmpty}</Typography>}
      </Paper>

      <Paper variant="outlined" sx={{ p: 3 }}>
        <Typography variant="h5" sx={{ mb: 2 }}>{TA.audit.exportTitle}</Typography>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
          <Button variant="outlined" href={auditApi.exportUrl(apiId ?? '', 'openapi')} download>
            {TA.audit.exportOpenApi}
          </Button>
          <Button variant="outlined" href={auditApi.exportUrl(apiId ?? '', 'postman')} download>
            {TA.audit.exportPostman}
          </Button>
        </Stack>
      </Paper>
    </>
  );
}
