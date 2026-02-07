import { createLazyFileRoute } from '@tanstack/react-router';
import { RouteComponent } from './_layout';

export const Route = createLazyFileRoute('/_auth/_global-layout/ai-chat/$id')({
  component: RouteComponent,
});
