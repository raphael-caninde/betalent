import {
	type Locale,
	format,
	isThisMonth,
	isThisWeek,
	isToday,
	isYesterday,
} from 'date-fns';
import { enUS, ptBR } from 'date-fns/locale';

const locales: Record<string, Locale> = {
	pt: ptBR,
	en: enUS,
};

export const formatDate = (
	date: Date | string,
	pattern: string,
	language: string,
) => {
	const locale = locales[language] || ptBR;
	return format(date, pattern, { locale });
};

export const getDateCategory = (date: Date): string => {
	if (isToday(date)) return 'Today';
	if (isYesterday(date)) return 'Yesterday';
	if (isThisWeek(date)) return 'This Week';
	if (isThisMonth(date)) return 'This Month';
	return String(date);
};
