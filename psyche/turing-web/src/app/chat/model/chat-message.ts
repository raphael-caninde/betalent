import { v4 } from 'uuid';

export class ChatMessage {
  constructor(
    public id: string,
    public message: string,
    public createdAt: string,
    public error?: boolean,
    public isLoading = false,
  ) {}
}

export class QuestionChatMessage extends ChatMessage {
  static fromMessage(message: string) {
    return new QuestionChatMessage(v4(), message, new Date().toISOString());
  }
}

export class AnswerChatMessage extends ChatMessage {
  static awaiting() {
    return new AnswerChatMessage(
      v4(),
      '',
      new Date().toISOString(),
      false,
      true,
    );
  }
}
