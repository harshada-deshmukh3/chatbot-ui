import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ChatService {
  private apiUrl = 'http://localhost:8080/jarvis/chatbot'; // change to your endpoint

  sendMessage(message: string): Observable<string> {
    return new Observable<string>((subscriber) => {
      const controller = new AbortController();

      const readStream = async () => {
        try {
          const response = await fetch(this.apiUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ message }),
            signal: controller.signal
          });

          if (!response.ok) {
            throw new Error(`Chat request failed: ${response.status} ${response.statusText}`);
          }

          if (!response.body) {
            throw new Error('Chat response does not contain a readable stream.');
          }

          const reader = response.body.getReader();
          const decoder = new TextDecoder();

          while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            const chunk = decoder.decode(value, { stream: true });
            if (chunk) subscriber.next(chunk);
          }

          const finalChunk = decoder.decode();
          if (finalChunk) subscriber.next(finalChunk);
          subscriber.complete();
        } catch (error) {
          if (!controller.signal.aborted) subscriber.error(error);
        }
      };

      void readStream();

      return () => controller.abort();
    });
  }
}
