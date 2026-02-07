import {
  format,
  isThisMonth,
  isThisWeek,
  isToday,
  isYesterday,
} from 'date-fns';
import type { ChatHistoric } from '../model/chat-historic';
import { AnswerChatMessage, QuestionChatMessage } from '../model/chat-message';
import { chatGateway } from './chat-gateway';

export const chatService = {
  async getGroupedHistoric({ page, perPage } = { page: 1, perPage: 10 }) {
    const historic = await chatGateway.listHistoric({ page, perPage });
    return {
      pagination: historic.pagination,
      data: historic.data.reduce<Record<string, ChatHistoric[]>>(
        (acc, item) => {
          let title: string;
          const date = new Date(item.createdAt);
          if (isToday(date)) {
            title = 'Today';
          } else if (isYesterday(date)) {
            title = 'Yesterday';
          } else if (isThisWeek(date)) {
            title = 'Last Week';
          } else if (isThisMonth(date)) {
            title = 'Last Month';
          } else {
            title = format(date, 'MMMM yyyy');
          }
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
