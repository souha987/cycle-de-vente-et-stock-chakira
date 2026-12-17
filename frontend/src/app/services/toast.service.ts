import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export interface ToastMessage {
  text: string;
  type: 'success' | 'error' | 'info';
}

@Injectable({ providedIn: 'root' })
export class ToastService {
  private subject = new BehaviorSubject<ToastMessage | null>(null);
  toast$ = this.subject.asObservable();
  private timer: any;

  show(text: string, type: 'success' | 'error' | 'info' = 'success') {
    if (this.timer) clearTimeout(this.timer);
    this.subject.next({ text, type });
    this.timer = setTimeout(() => this.subject.next(null), 3200);
  }
}
