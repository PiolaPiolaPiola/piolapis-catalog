import { Button } from '@mui/material';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import { T } from '../constants/texts';

interface Props {
  onFileLoaded: (content: string) => void;
}

export default function OpenApiUploadField({ onFileLoaded }: Props) {
  return (
    <Button component="label" variant="outlined" startIcon={<UploadFileIcon />}>
      {T.apis.uploadFile}
      <input
        hidden
        type="file"
        accept=".json,.yaml,.yml,application/json,application/x-yaml,text/yaml"
        onChange={async (event) => {
          const file = event.target.files?.[0];
          if (file) onFileLoaded(await file.text());
          event.target.value = '';
        }}
      />
    </Button>
  );
}
