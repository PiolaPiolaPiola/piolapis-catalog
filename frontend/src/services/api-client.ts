import axios from 'axios';

export class ApiRequestError extends Error {
  constructor(
    public readonly code: string,
    message: string,
    public readonly status: number,
    public readonly requestId?: string,
    public readonly details?: Array<{ field: string; message: string }>
  ) {
    super(message);
    this.name = 'ApiRequestError';
  }
}

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3000',
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
});

// Maps the backend's standard error shape to ApiRequestError.
apiClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (axios.isAxiosError(error) && error.response) {
      const body = error.response.data as
        | { error?: { code?: string; message?: string; requestId?: string; details?: Array<{ field: string; message: string }> } }
        | undefined;
      const info = body?.error;
      throw new ApiRequestError(
        info?.code ?? 'UNKNOWN_ERROR',
        info?.message ?? 'Ocurrió un error inesperado. Intenta de nuevo.',
        error.response.status,
        info?.requestId,
        info?.details
      );
    }
    throw new ApiRequestError('NETWORK_ERROR', 'No se pudo conectar con el servidor.', 0);
  }
);
