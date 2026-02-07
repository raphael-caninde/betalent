import { createFileRoute } from '@tanstack/react-router';
import { PrivacyPolicy } from '../../app/identity/ui/privacy-policy';

export const Route = createFileRoute('/_unauth/privacy-policy')({
	component: PrivacyPolicy,
});
