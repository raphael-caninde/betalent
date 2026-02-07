import { format, parseISO } from 'date-fns';

export function formatDateToDDMMYYYY(dateString: string) {
  const date = parseISO(dateString);
  return format(date, 'dd/MM/yyyy');
}
