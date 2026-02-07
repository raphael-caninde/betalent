import { TermsOfUse } from '@/app/identity/ui/terms-of-use';
import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/_unauth/terms-of-use')({
	component: TermsOfUse,
});
