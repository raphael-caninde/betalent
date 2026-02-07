import { ChatTemplate } from '@/app/chat/ui/chat-template';
import { createLazyFileRoute } from '@tanstack/react-router';

export const Route = createLazyFileRoute('/_auth/$id')({
	component: RouteComponent,
});

function RouteComponent() {
	const { id } = Route.useParams();
	return <ChatTemplate id={id} />;
}
