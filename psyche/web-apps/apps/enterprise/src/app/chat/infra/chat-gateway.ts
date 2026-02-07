import { restClient } from '@/core/infra/rest-client';
import type { ChatHistoric } from '../model/chat-historic';
import type { ChatMessage } from '../model/chat-message';

export const chatGateway = {
	async listHistoric({ page = 1, perPage = 10 }) {
		const response = await restClient.get<WithPagination<ChatHistoric>>(
			'/enterprise/ai/chat',
			{
				params: { page, perPage },
			},
		);
		return response.data;
	},
	async sendMessage(input: { message: string; chatId?: string }) {
		const response = await restClient.post<{
			data: {
				questionId: string;
				answer: { id: string; message: string; createdAt: string };
				chatId: string;
			};
		}>('/enterprise/ai/chat', input);
		return response.data.data;
	},
	async listMessages(chatId: string) {
		const response = await restClient.get<
			(ChatMessage & { order: number; role: 'user' | 'assistant' })[]
		>(`/enterprise/ai/chat/${chatId}/messages`);
		return response.data;
	},
};
