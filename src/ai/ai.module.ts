import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Ollama } from 'ollama';
import { AiService } from './ai.service.js';
import { OLLAMA_CLIENT, type OllamaChatClient } from './ai.service.js';
import { AiController } from './ai.controller.js';

@Module({
  controllers: [AiController],
  providers: [
    AiService,
    {
      provide: OLLAMA_CLIENT,
      inject: [ConfigService],
      useFactory: (configService: ConfigService): OllamaChatClient =>
        new Ollama({
          host: configService.get<string>(
            'OLLAMA_HOST',
            'http://127.0.0.1:11434',
          ),
        }),
    },
  ],
})
export class AiModule {}
