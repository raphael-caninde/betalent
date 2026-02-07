import { queryClient } from '@/core/infra/query-client';
import { useNavigate } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { chatGateway } from '../infra/chat-gateway';
import { chatService } from '../infra/chat-service';
import {
  AnswerChatMessage,
  type ChatMessage,
  QuestionChatMessage,
} from './chat-message';

export function useAiChat(chatId?: string) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const navigate = useNavigate();

  async function sendMessage(message: string) {
    setMessages((prevMessages) => {
      const question = QuestionChatMessage.fromMessage(message);
      const answer = AnswerChatMessage.awaiting();
      return [...prevMessages, question, answer];
    });

    queueMicrotask(() => window.scrollTo(0, document.body.scrollHeight + 48));
    try {
      const newMessage = await chatGateway.sendMessage({
        chatId,
        message,
      });
      if (!chatId) {
        await queryClient.invalidateQueries({ queryKey: ['historic'] });
        navigate({ to: `/ai-chat/${newMessage.chatId}`, replace: true });
        return;
      }
      setMessages((prevMessages) => {
        const copy = [...prevMessages];
        const lastQuestionIndex = copy.length - 2;
        const lastAnswerIndex = copy.length - 1;
        copy[lastQuestionIndex].id = newMessage.questionId;
        copy[lastAnswerIndex].id = newMessage.answer.id;
        copy[lastAnswerIndex].message = newMessage.answer.message;
        copy[lastAnswerIndex].isLoading = false;
        return copy;
      });
    } catch {
      setMessages((prevMessages) => {
        const copy = [...prevMessages];
        const lastAnswerIndex = copy.length - 1;
        copy[lastAnswerIndex].error = true;
        copy[lastAnswerIndex].isLoading = false;
        return copy;
      });
    }
  }

  function resetChatIa() {
    setMessages([]);
    navigate({ to: '/ai-chat', replace: true });
    queryClient.invalidateQueries({ queryKey: ['historic'] });
  }

  useEffect(() => {
    if (chatId) {
      chatService
        .listMessages(chatId)
        .then((messages) => {
          setMessages(messages);
          window.scrollTo(0, document.body.scrollHeight + 48);
        })
        .catch(() => setMessages([]));
    }
  }, [chatId]);

  return { sendMessage, messages, resetChatIa };
}
