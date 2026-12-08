import { ChangeDetectorRef, Component, ElementRef, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ChatService } from '../chat';


interface Message {
  role: 'user' | 'bot';
  text: string;
}

@Component({
  selector: 'app-chat',
  imports: [FormsModule],
  templateUrl: './chat.html',
  styleUrl: './chat.css'
})
export class ChatComponent {
  @ViewChild('scrollBox') scrollBox!: ElementRef<HTMLDivElement>;

  private greeting: Message = {
    role: 'bot',
    text: "Yo-ho-ho! Ahoy, new crew member! 🏴‍☠️ I'm Captain Jarvis, ruler of these seas. What treasure are ye after today?"
  };

  messages: Message[] = [this.greeting];
  userInput = '';
  loading = false;

  chips = [
    '🏴‍☠️ Tell me a pirate joke',
    '🔮 Where is the treasure?',
    '🍖 What should I eat today?',
    '⚓ Motivate me, Captain!'
  ];

  constructor(
    private chatService: ChatService,
    private cdr: ChangeDetectorRef
  ) {}

  sendChip(text: string) {
    this.userInput = text;
    this.send();
  }

  clearChat() {
    this.messages = [this.greeting];
    this.cdr.detectChanges();
  }

  send() {
    const text = this.userInput.trim();
    if (!text || this.loading) return;

    this.messages.push({ role: 'user', text });
    let botMessage: Message | null = null;
    this.userInput = '';
    this.loading = true;
    this.scrollToBottom();

    this.chatService.sendMessage(text).subscribe({
      next: (chunk) => {
        if (!botMessage) {
          botMessage = { role: 'bot', text: '' };
          this.messages.push(botMessage);
        }
        botMessage.text += chunk;
        this.cdr.detectChanges();
        this.scrollToBottom();
      },
      error: (err) => {
        console.error(err);
        this.messages.push({
          role: 'bot',
          text: 'Arrr! A sea storm hit our connection. Try again, matey! 🌊'
        });
        this.loading = false;
        this.cdr.detectChanges();
        this.scrollToBottom();
      },
      complete: () => {
        this.loading = false;
        this.cdr.detectChanges();
        this.scrollToBottom();
      }
    });
  }

  private scrollToBottom() {
    setTimeout(() => {
      const el = this.scrollBox?.nativeElement;
      if (el) el.scrollTop = el.scrollHeight;
    });
  }
}