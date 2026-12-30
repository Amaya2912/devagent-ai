import {
  BadGatewayException,
  Inject,
  Injectable,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { ChatResponse, Ollama } from 'ollama';

export const OLLAMA_CLIENT = Symbol('OLLAMA_CLIENT');

export type OllamaChatClient = Pick<Ollama, 'chat'>;

export interface AiChatResponse {
  message: string;
  response: string;
}

@Injectable()
export class AiService {
  constructor(
    private readonly configService: ConfigService,
    @Inject(OLLAMA_CLIENT) private readonly ollama: OllamaChatClient,
  ) {}

  async chat(message: string): Promise<AiChatResponse> {
    const model = this.configService.get<string>('OLLAMA_MODEL', 'qwen3:4b');

    try {
      const result: ChatResponse = await this.ollama.chat({
        model,
        messages: [{ role: 'user', content: message }],
        stream: false,
      });

      return {
        message,
        response: result.message.content,
      };
    } catch (error: unknown) {
      if (this.isModelUnavailable(error)) {
        throw new ServiceUnavailableException(
          'The configured Ollama model is unavailable.',
        );
      }

      throw new BadGatewayException('Unable to communicate with Ollama.');
    }
  }

  private isModelUnavailable(error: unknown): boolean {
    return (
      typeof error === 'object' &&
      error !== null &&
      'status_code' in error &&
      error.status_code === 404
    );
  }
}
