import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Button, Dialog, DialogActions, DialogContent, DialogTitle, Stack, TextField } from '@mui/material';
import { createProjectSchema, type CreateProjectInput } from '../../../shared/contracts/index.js';
import { T } from '../constants/texts';
import ErrorAlert from './ErrorAlert';

interface Props {
  open: boolean;
  onClose: () => void;
  onSubmit: (input: CreateProjectInput) => Promise<void>;
}

export default function ProjectForm({ open, onClose, onSubmit }: Props) {
  const [submitError, setSubmitError] = useState<{ message: string } | null>(null);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CreateProjectInput>({
    resolver: zodResolver(createProjectSchema),
    defaultValues: { name: '', description: '' },
  });

  const submit = handleSubmit(async (values) => {
    setSubmitError(null);
    try {
      await onSubmit(values);
      reset();
      onClose();
    } catch (err) {
      setSubmitError(err as { message: string });
    }
  });

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>{T.projects.createTitle}</DialogTitle>
      <DialogContent>
        <ErrorAlert error={submitError} />
        <Stack spacing={2} sx={{ mt: 1 }} component="form" onSubmit={submit} id="project-form">
          <TextField
            label={T.projects.name}
            {...register('name')}
            error={!!errors.name}
            helperText={errors.name?.message}
            autoFocus
          />
          <TextField
            label={T.projects.description}
            {...register('description')}
            error={!!errors.description}
            helperText={errors.description?.message}
            multiline
            minRows={2}
          />
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={isSubmitting}>
          {T.common.cancel}
        </Button>
        <Button type="submit" form="project-form" variant="contained" disabled={isSubmitting}>
          {T.common.save}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
