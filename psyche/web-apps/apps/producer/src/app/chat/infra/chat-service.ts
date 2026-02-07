import type { ChatHistory } from 'shared/models/chat.ts';
import { getDateCategory } from 'shared/utils/date.js';
import { AnswerChatMessage, QuestionChatMessage } from '../model/chat-message';
import { chatGateway } from './chat-gateway';

export const chatService = {
	async getGroupedHistory({ page, perPage } = { page: 1, perPage: 10 }) {
		const history = await chatGateway.listHistory({ page, perPage });
		return {
			pagination: history.pagination,
			data: history.data.reduce<Record<string, ChatHistory[]>>(
				(acc: Record<string, ChatHistory[]>, item: ChatHistory) => {
					const date = new Date(item.createdAt);
					const title = getDateCategory(date);
					if (!acc[title]) {
						acc[title] = [];
					}
					acc[title].push(item);
					return acc;
				},
				{},
			),
		};
	},
	async listMessages(chatId: string) {
		const rawMessages = await chatGateway.listMessages(chatId);
		const sortedMessages = rawMessages.sort((a, b) => a.order - b.order);
		return sortedMessages.map((message) => {
			if (message.role === 'assistant') {
				return new AnswerChatMessage(
					message.id,
					message.message,
					message.createdAt,
				);
			}
			return new QuestionChatMessage(
				message.id,
				message.message,
				message.createdAt,
			);
		});
	},
};
