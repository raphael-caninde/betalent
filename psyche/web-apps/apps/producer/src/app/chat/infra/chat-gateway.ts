import { restClient } from '@/core/infra/rest-client';
import type { ChatHistory } from 'shared/models/chat.ts';
import type { ChatMessage } from '../model/chat-message';

export const chatGateway = {
	async listHistory({ page = 1, perPage = 10 }) {
		const response = await restClient.get<WithPagination<ChatHistory>>(
			'/ai/chat',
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
		}>('/ai/chat', input);
		return response.data.data;
	},
	async listMessages(chatId: string) {
		const response = await restClient.get<
			(ChatMessage & { order: number; role: 'user' | 'assistant' })[]
		>(`/ai/chat/${chatId}/messages`);
		return response.data;
	},
};
