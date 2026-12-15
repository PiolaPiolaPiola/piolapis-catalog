import { Box, Stack, Typography, TextField, MenuItem, FormControlLabel, Checkbox } from '@mui/material';

/* ------------------------------------------------------------------ *
 * Constructor de endpoints con campos reutilizables del diccionario
 * ------------------------------------------------------------------ */
export function FieldPicker({ label, entities, entityName, onEntity, names, onNames }) {
  const entity = entities.find((en) => en.name === entityName);
  return (
    <Stack spacing={1}>
      <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>{label}</Typography>
      <TextField select label="Entidad" value={entityName} onChange={(e) => onEntity(e.target.value)}>
        <MenuItem value="">Ninguna</MenuItem>
        {entities.map((en) => <MenuItem key={en.id} value={en.name}>{en.name} · {en.table}</MenuItem>)}
      </TextField>
      {entity && (
        <Box sx={{ display: 'flex', flexWrap: 'wrap' }}>
          {entity.fields.map((f) => (
            <FormControlLabel key={f.name} sx={{ mr: 1.5 }}
              label={<Typography variant="body2" sx={{ fontFamily: 'JetBrains Mono, monospace', fontWeight: 700 }}>
                {f.name} <Typography component="span" variant="caption" sx={{ color: 'text.secondary' }}>{f.type}</Typography>
              </Typography>}
              control={<Checkbox size="small" checked={names.includes(f.name)}
                onChange={(e) => onNames(e.target.checked ? [...names, f.name] : names.filter((n) => n !== f.name))} />} />
          ))}
        </Box>
      )}
    </Stack>
  );
}
