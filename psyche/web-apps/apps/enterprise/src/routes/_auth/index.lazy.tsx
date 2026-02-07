import { ChatTemplate } from '@/app/chat/ui/chat-template';
import { createLazyFileRoute } from '@tanstack/react-router';

export const Route = createLazyFileRoute('/_auth/')({
	component: RouteComponent,
});

function RouteComponent() {
	return <ChatTemplate />;
}
