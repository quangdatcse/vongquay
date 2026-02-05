import { Component, signal, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { WheelComponent } from './components/wheel.component';
import { ManagePrizesComponent } from './components/manage-prizes.component';
import { ConfettiService } from './services/confetti.service';
import { SoundService } from './services/sound.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, WheelComponent, ManagePrizesComponent],
  templateUrl: './app.component.html',
  styles: [`
    @keyframes fadeIn {
      from { opacity: 0; }
      to { opacity: 1; }
    }
    .animate-fade-in {
      animation: fadeIn 0.3s ease-out forwards;
    }
    @keyframes bounceIn {
      0% { transform: scale(0.8); opacity: 0; }
      60% { transform: scale(1.1); opacity: 1; }
      100% { transform: scale(1); }
    }
    .animate-bounce-in {
      animation: bounceIn 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards;
    }
    /* Winner Text Animation */
    @keyframes textPop {
      0% { opacity: 0; transform: scale(0.3) translateY(20px); filter: blur(10px); }
      50% { opacity: 1; transform: scale(1.1); filter: blur(0); }
      70% { transform: scale(0.95); }
      100% { opacity: 1; transform: scale(1) translateY(0); }
    }
    .animate-text-pop {
      animation: textPop 0.8s cubic-bezier(0.34, 1.56, 0.64, 1) both;
      animation-delay: 0.2s;
    }
  `]
})
export class AppComponent implements OnInit {
  private confetti = inject(ConfettiService);
  private soundService = inject(SoundService);

  readonly STORAGE_KEY = 'thanh-truc-prizes-2026';
  readonly defaultPrizes = [
    "Bao lì xì 50k",
    "Lồng đèn đặc biệt", 
    "Bao lì xì 100k",
    "Tràng pháo tay",
    "Bao lì xì 20k",
    "Hộp bánh Tết",
    "Chúc may mắn",
    "Voucher 200k"
  ];

  // Khởi tạo prizes từ LocalStorage hoặc dùng default
  prizes = signal<string[]>(this.loadPrizesFromStorage());

  isSpinning = signal(false);
  spinCount = signal(0); 
  hasSpun = signal(false);
  winner = signal<string | null>(null);

  constructor() {
    // Không dùng effect để lưu nữa, chuyển sang lưu chủ động trong từng hàm
  }

  ngOnInit() {
    const spun = localStorage.getItem('thanh-truc-spun-2026');
    if (spun === 'true') {
      this.hasSpun.set(true);
    }
  }

  // Helper: Lưu dữ liệu (Chạy ngay lập tức khi gọi)
  private saveData() {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.prizes()));
      console.log('Đã lưu danh sách giải thưởng:', this.prizes());
    } catch (e) {
      console.error('Không thể lưu vào LocalStorage:', e);
      alert('Cảnh báo: Không thể lưu thay đổi vào trình duyệt (Bộ nhớ đầy hoặc bị chặn).');
    }
  }

  // Helper: Đọc dữ liệu
  private loadPrizesFromStorage(): string[] {
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch (e) {
      console.error('Lỗi đọc danh sách giải thưởng cũ', e);
    }
    return [...this.defaultPrizes];
  }

  addPrize(name: string) {
    this.prizes.update(current => [...current, name]);
    this.saveData(); // Lưu ngay
  }

  removePrize(index: number) {
    this.prizes.update(current => current.filter((_, i) => i !== index));
    this.saveData(); // Lưu ngay
  }

  importPrizes(newPrizes: string[]) {
    // Logic confirm đã chuyển vào trong manage-prizes component
    this.prizes.set(newPrizes);
    this.saveData(); // Lưu ngay
  }

  // Khôi phục danh sách gốc
  resetPrizesToDefault() {
    if (confirm('Bạn có chắc muốn xoá hết danh sách hiện tại và quay về danh sách giải thưởng mặc định ban đầu không?')) {
      this.prizes.set([...this.defaultPrizes]);
      this.saveData(); // Lưu ngay
    }
  }

  triggerSpin() {
    if (this.isSpinning() || this.hasSpun() || this.prizes().length < 2) return;
    
    this.soundService.playSpin(5000);

    this.isSpinning.set(true);
    this.spinCount.update(v => v + 1);
  }

  handleSpinResult(result: string) {
    this.soundService.stopSpin();
    this.soundService.playWin();

    this.isSpinning.set(false);
    this.hasSpun.set(true);
    this.winner.set(result);
    localStorage.setItem('thanh-truc-spun-2026', 'true');
    
    this.confetti.launchConfetti();
  }

  closeModal() {
    this.winner.set(null);
    this.hasSpun.set(false);
    localStorage.removeItem('thanh-truc-spun-2026');
  }

  resetSpin() {
    if(confirm('Reset lượt quay của bạn? (Chỉ dùng cho demo)')) {
      this.hasSpun.set(false);
      localStorage.removeItem('thanh-truc-spun-2026');
    }
  }
}