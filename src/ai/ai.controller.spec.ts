import { ServiceUnavailableException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { AiController } from './ai.controller.js';
import { AiService } from './ai.service.js';
import { ChatDto } from './dto/chat.dto.js';

describe('AiController', () => {
  let controller: AiController;
  const aiService = { chat: vi.fn() };

  beforeEach(async () => {
    vi.resetAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AiController],
      providers: [{ provide: AiService, useValue: aiService }],
    }).compile();

    controller = module.get<AiController>(AiController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('delegates chat messages and returns the service response', async () => {
    const chatDto: ChatDto = { message: 'Hola, Ollama' };
    const response = { message: chatDto.message, response: 'Hola' };
    aiService.chat.mockResolvedValue(response);

    await expect(controller.chat(chatDto)).resolves.toEqual(response);
    expect(aiService.chat).toHaveBeenCalledWith(chatDto.message);
  });

  it('propagates service errors for Nest to format as HTTP responses', async () => {
    const error = new ServiceUnavailableException(
      'The configured Ollama model is unavailable.',
    );
    aiService.chat.mockRejectedValue(error);

    await expect(controller.chat({ message: 'Hola' })).rejects.toBe(error);
  });
});
