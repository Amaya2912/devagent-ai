import { BadGatewayException, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import { AiService, OLLAMA_CLIENT, type OllamaChatClient } from './ai.service.js';

describe('AiService', () => {
  let service: AiService;
  const configService = { get: vi.fn() };
  const ollama: OllamaChatClient = { chat: vi.fn() };

  beforeEach(async () => {
    vi.resetAllMocks();
    configService.get.mockReturnValue('qwen3:4b');

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AiService,
        { provide: ConfigService, useValue: configService },
        { provide: OLLAMA_CLIENT, useValue: ollama },
      ],
    }).compile();

    service = module.get<AiService>(AiService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('sends the user message to Qwen3 4B and returns a consistent response', async () => {
    vi.mocked(ollama.chat).mockResolvedValue({
      model: 'qwen3:4b',
      created_at: new Date(),
      message: { role: 'assistant', content: 'Hola' },
      done: true,
      done_reason: 'stop',
      total_duration: 0,
      load_duration: 0,
      prompt_eval_count: 0,
      prompt_eval_duration: 0,
      eval_count: 0,
      eval_duration: 0,
    });

    await expect(service.chat('Hola, Ollama')).resolves.toEqual({
      message: 'Hola, Ollama',
      response: 'Hola',
    });
    expect(configService.get).toHaveBeenCalledWith('OLLAMA_MODEL', 'qwen3:4b');
    expect(ollama.chat).toHaveBeenCalledWith({
      model: 'qwen3:4b',
      messages: [{ role: 'user', content: 'Hola, Ollama' }],
      stream: false,
    });
  });

  it('maps a missing model to HTTP 503 without exposing upstream details', async () => {
    vi.mocked(ollama.chat).mockRejectedValue(
      Object.assign(new Error('internal model path'), { status_code: 404 }),
    );

    await expect(service.chat('Hola')).rejects.toBeInstanceOf(
      ServiceUnavailableException,
    );
    await expect(service.chat('Hola')).rejects.toThrow(
      'The configured Ollama model is unavailable.',
    );
  });

  it('maps connection failures to HTTP 502 without exposing upstream details', async () => {
    vi.mocked(ollama.chat).mockRejectedValue(new Error('secret host details'));

    await expect(service.chat('Hola')).rejects.toBeInstanceOf(
      BadGatewayException,
    );
    await expect(service.chat('Hola')).rejects.toThrow(
      'Unable to communicate with Ollama.',
    );
  });
});
