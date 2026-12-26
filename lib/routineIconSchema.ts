export function isRoutineIconColumnMissing(error: { code?: string; message: string }) {
  return (error.code === 'PGRST204' || error.code === '42703')
    && error.message.toLowerCase().includes('icon');
}
