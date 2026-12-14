import { Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper } from '@mui/material';
import type { EndpointSummary } from '../../../shared/contracts/index.js';
import { T } from '../constants/texts';
import MethodChip from './MethodChip';

interface Props {
  endpoints: EndpointSummary[];
  onSelect: (id: string) => void;
}

export default function EndpointTable({ endpoints, onSelect }: Props) {
  return (
    <TableContainer component={Paper} variant="outlined">
      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell>{T.endpoints.method}</TableCell>
            <TableCell>{T.endpoints.path}</TableCell>
            <TableCell>{T.endpoints.summary}</TableCell>
            <TableCell align="right">{T.endpoints.parameters}</TableCell>
            <TableCell>{T.endpoints.requestBody}</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {endpoints.map((endpoint) => (
            <TableRow key={endpoint.id} hover sx={{ cursor: 'pointer' }} onClick={() => onSelect(endpoint.id)}>
              <TableCell>
                <MethodChip method={endpoint.method} />
              </TableCell>
              <TableCell sx={{ fontFamily: 'monospace' }}>{endpoint.path}</TableCell>
              <TableCell>{endpoint.summary ?? '—'}</TableCell>
              <TableCell align="right">{endpoint.parameterCount}</TableCell>
              <TableCell>{endpoint.hasRequestBody ? T.endpoints.yes : T.endpoints.no}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
