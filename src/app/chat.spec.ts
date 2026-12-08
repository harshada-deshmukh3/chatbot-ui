import { ChatService } from './chat';

describe('ChatService', () => {
  afterEach(() => vi.restoreAllMocks());

  it('emits response text as stream chunks', async () => {
    const encoder = new TextEncoder();
    const body = new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(encoder.encode('Ahoy '));
        controller.enqueue(encoder.encode('matey!'));
        controller.close();
      }
    });
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(body));
    const service = new ChatService();
    const chunks: string[] = [];

    await new Promise<void>((resolve, reject) => {
      service.sendMessage('hello').subscribe({
        next: (chunk) => chunks.push(chunk),
        error: reject,
        complete: resolve
      });
    });

    expect(chunks).toEqual(['Ahoy ', 'matey!']);
  });
});
