import { useEffect, useState } from 'react';
import { Box, Button, Stack, Switch, FormControlLabel, TextField, Typography, Alert } from '@mui/material';
import { Save } from '@mui/icons-material';
import type { Standards } from '../../../shared/contracts/index.js';
import { TA } from '../constants/texts-audit';
import { useStandards } from '../hooks/useStandards';
import * as standardsApi from '../services/standards-api';
import { ApiRequestError } from '../services/api-client';
import ErrorAlert from '../components/ErrorAlert';
import LoadingSpinner from '../components/LoadingSpinner';
import { Panel } from '../components/ui';

const METHODS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'] as const;

const splitList = (value: string): string[] =>
  value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);

interface FormState {
  routePrefix: string;
  requiredHeaders: string;
  envelopeKeys: string;
  statusCodes: Record<(typeof METHODS)[number], string>;
  requireErrorDocs: boolean;
}

function toForm(standards: Standards): FormState {
  return {
    routePrefix: standards.routePrefix,
    requiredHeaders: standards.requiredHeaders.join(', '),
    envelopeKeys: standards.envelopeKeys.join(', '),
    statusCodes: Object.fromEntries(METHODS.map((m) => [m, String(standards.statusCodes[m])])) as FormState['statusCodes'],
    requireErrorDocs: standards.requireErrorDocs,
  };
}

export default function StandardsPage() {
  const { standards, setStandards, loading, error, setError } = useStandards();
  const [form, setForm] = useState<FormState | null>(null);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (standards) setForm(toForm(standards));
  }, [standards]);

  if (loading) return <LoadingSpinner />;
  if (!form) return <ErrorAlert error={error} />;

  const update = <K extends keyof FormState>(key: K, value: FormState[K]) => setForm({ ...form, [key]: value });

  const save = async () => {
    setSaving(true);
    setNotice(null);
    setError(null);
    try {
      const payload: Standards = {
        routePrefix: form.routePrefix.trim(),
        requiredHeaders: splitList(form.requiredHeaders),
        envelopeKeys: splitList(form.envelopeKeys),
        statusCodes: Object.fromEntries(METHODS.map((m) => [m, Number(form.statusCodes[m])])) as Standards['statusCodes'],
        requireErrorDocs: form.requireErrorDocs,
      };
      const saved = await standardsApi.saveStandards(payload);
      setStandards(saved);
      setNotice(TA.standards.saved);
    } catch (err) {
      setError(err as ApiRequestError);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Stack spacing={2.5}>
      <ErrorAlert error={error} />
      {notice && <Alert severity="success">{notice}</Alert>}
      <Panel>
        <Stack spacing={0.5} sx={{ mb: 2.5 }}>
          <Typography variant="h6">{TA.standards.title}</Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>{TA.standards.hint}</Typography>
        </Stack>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))' }, gap: 2.5 }}>
          <TextField
            label={TA.standards.routePrefix} helperText={TA.standards.routePrefixHelp} value={form.routePrefix}
            onChange={(e) => update('routePrefix', e.target.value)}
          />
          <TextField
            label={TA.standards.requiredHeaders} helperText={TA.standards.requiredHeadersHelp} value={form.requiredHeaders}
            onChange={(e) => update('requiredHeaders', e.target.value)}
          />
          <TextField
            label={TA.standards.envelopeKeys} helperText={TA.standards.envelopeKeysHelp} value={form.envelopeKeys}
            onChange={(e) => update('envelopeKeys', e.target.value)}
          />
        </Box>
      </Panel>

      <Panel>
        <Typography variant="h6" sx={{ mb: 2 }}>{TA.standards.statusCodes}</Typography>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2, 1fr)', md: 'repeat(5, 1fr)' }, gap: 2 }}>
          {METHODS.map((m) => (
            <TextField
              key={m}
              label={m}
              type="number"
              value={form.statusCodes[m]}
              onChange={(e) => setForm({ ...form, statusCodes: { ...form.statusCodes, [m]: e.target.value } })}
              inputProps={{ min: 100, max: 599 }}
            />
          ))}
        </Box>
        <FormControlLabel
          sx={{ mt: 2 }}
          control={<Switch checked={form.requireErrorDocs} onChange={(e) => update('requireErrorDocs', e.target.checked)} />}
          label={TA.standards.requireErrorDocs}
        />
      </Panel>

      <Box>
        <Button variant="contained" startIcon={<Save />} onClick={save} disabled={saving} sx={{ fontWeight: 800 }}>
          {TA.standards.save}
        </Button>
      </Box>
    </Stack>
  );
}
