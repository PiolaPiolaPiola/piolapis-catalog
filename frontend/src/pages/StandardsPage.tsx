import { useState } from 'react';
import { Alert, Box, Button, FormControlLabel, Grid, Paper, Stack, Switch, TextField, Typography } from '@mui/material';
import { DEFAULT_STANDARDS, type Standards } from '../../../shared/contracts/index.js';
import { T } from '../constants/texts';
import { TA } from '../constants/texts-audit';
import { useStandards } from '../hooks/useStandards';
import * as standardsApi from '../services/standards-api';
import { ApiRequestError } from '../services/api-client';
import ErrorAlert from '../components/ErrorAlert';
import LoadingSpinner from '../components/LoadingSpinner';

const METHODS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'] as const;

const splitList = (value: string): string[] =>
  value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);

export default function StandardsPage() {
  const { standards, setStandards, loading, error: loadError } = useStandards();
  const [draft, setDraft] = useState<Standards | null>(null);
  const [headersText, setHeadersText] = useState<string>('');
  const [envelopeText, setEnvelopeText] = useState<string>('');
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<ApiRequestError | null>(null);
  const [saved, setSaved] = useState(false);

  // Initialize the form once the saved standards arrive.
  if (standards && !draft) {
    setDraft(standards);
    setHeadersText(standards.requiredHeaders.join(', '));
    setEnvelopeText(standards.envelopeKeys.join(', '));
  }

  if (loading) return <LoadingSpinner />;
  const current = draft ?? DEFAULT_STANDARDS;

  const update = (patch: Partial<Standards>) => {
    setSaved(false);
    setDraft({ ...current, ...patch });
  };

  const save = async () => {
    setSaving(true);
    setSaveError(null);
    setSaved(false);
    try {
      const payload: Standards = {
        ...current,
        requiredHeaders: splitList(headersText),
        envelopeKeys: splitList(envelopeText),
      };
      const result = await standardsApi.saveStandards(payload);
      setStandards(result);
      setDraft(result);
      setSaved(true);
    } catch (err) {
      setSaveError(err as ApiRequestError);
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <Typography variant="h4" sx={{ mb: 1 }}>
        {TA.standards.title}
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 3 }}>
        {TA.standards.hint}
      </Typography>

      <ErrorAlert error={loadError ?? saveError} />
      {saved && <Alert severity="success" sx={{ mb: 2 }}>{TA.standards.saved}</Alert>}

      <Paper variant="outlined" sx={{ p: 3 }}>
        <Stack spacing={2.5}>
          <TextField
            label={TA.standards.routePrefix}
            value={current.routePrefix}
            onChange={(e) => update({ routePrefix: e.target.value })}
            helperText="Ejemplo: /v1"
            fullWidth
          />
          <TextField
            label={TA.standards.requiredHeaders}
            value={headersText}
            onChange={(e) => {
              setSaved(false);
              setHeadersText(e.target.value);
            }}
            fullWidth
          />
          <TextField
            label={TA.standards.envelopeKeys}
            value={envelopeText}
            onChange={(e) => {
              setSaved(false);
              setEnvelopeText(e.target.value);
            }}
            helperText="Ejemplo: data, meta"
            fullWidth
          />

          <Box>
            <Typography variant="subtitle1" sx={{ fontWeight: 800, mb: 1 }}>
              {TA.standards.statusCodes}
            </Typography>
            <Grid container spacing={2}>
              {METHODS.map((method) => (
                <Grid item xs={6} sm={2.4} key={method}>
                  <TextField
                    label={method}
                    type="number"
                    value={current.statusCodes[method]}
                    onChange={(e) =>
                      update({ statusCodes: { ...current.statusCodes, [method]: Number(e.target.value) } })
                    }
                    fullWidth
                  />
                </Grid>
              ))}
            </Grid>
          </Box>

          <FormControlLabel
            control={
              <Switch
                checked={current.requireErrorDocs}
                onChange={(e) => update({ requireErrorDocs: e.target.checked })}
              />
            }
            label={TA.standards.requireErrorDocs}
          />

          <Box>
            <Button variant="contained" onClick={save} disabled={saving}>
              {T.common.save}
            </Button>
          </Box>
        </Stack>
      </Paper>
    </>
  );
}
