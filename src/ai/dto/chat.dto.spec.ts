import { validate } from 'class-validator';
import { ChatDto } from './chat.dto.js';

describe('ChatDto', () => {
  it('accepts a non-empty message up to 4000 characters', async () => {
    const dto = Object.assign(new ChatDto(), { message: 'a'.repeat(4000) });

    await expect(validate(dto)).resolves.toHaveLength(0);
  });

  it('rejects missing, non-string, empty, and oversized messages', async () => {
    const invalidMessages: unknown[] = [
      undefined,
      '',
      '   ',
      42,
      'a'.repeat(4001),
    ];

    for (const message of invalidMessages) {
      const dto = Object.assign(new ChatDto(), { message });
      await expect(validate(dto)).resolves.not.toHaveLength(0);
    }
  });
});
