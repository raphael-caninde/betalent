import { PrivacyPolicy } from '@/app/identity/ui/privacy-policy';
import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/privacy-policy')({
  component: PrivacyPolicy,
});
