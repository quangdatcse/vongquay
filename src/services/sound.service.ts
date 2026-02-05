import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class SoundService {
  private spinSound: HTMLAudioElement;
  private winSound: HTMLAudioElement;
  private intervalId: any;

  constructor() {
    this.spinSound = new Audio('https://denlongthanhtruc.com/assets/Am_thanh_vong_quay_chiec_non_ky_dieu-www_tiengdong_com.mp3');
    this.winSound = new Audio('https://assets.mixkit.co/active_storage/sfx/2019/2019-preview.mp3');
    
    // Cấu hình ban đầu
    this.spinSound.loop = true;
    this.spinSound.volume = 0.5;
    this.spinSound.preload = 'auto';

    this.winSound.loop = false;
    this.winSound.volume = 1.0;
    this.winSound.preload = 'auto';
  }

  playSpin(durationMs: number = 18000) {
    // 1. Dừng tất cả âm thanh đang phát để tránh bị đè (overlap)
    this.stopAll();

    // 2. Reset trạng thái âm thanh quay
    this.spinSound.currentTime = 0;
    this.spinSound.playbackRate = 1.0;
    this.spinSound.volume = 0.5;

    // 3. Phát
    this.spinSound.play().catch(err => console.warn('Spin play error:', err));

    const startTime = Date.now();
    
    // 4. Logic giảm tốc độ theo thời gian
    this.intervalId = setInterval(() => {
      const elapsed = Date.now() - startTime;
      let progress = elapsed / durationMs;
      
      if (progress > 1) progress = 1;

      // Giảm playbackRate từ 1.0 xuống 0.1
      // Đường cong này giúp âm thanh trầm xuống rõ rệt ở cuối
      const rate = 1.0 - (0.9 * progress); 
      this.spinSound.playbackRate = Math.max(0.1, rate);

      // Fade out volume ở 10% thời gian cuối để kết thúc êm
      if (progress > 0.9) {
        const vol = 0.5 * (1 - (progress - 0.9) * 10);
        this.spinSound.volume = Math.max(0, vol);
      }

      // Dừng hẳn khi hết thời gian
      if (progress >= 1) {
        this.stopSpin();
      }
    }, 100);
  }

  stopSpin() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
    // Mute volume trước khi pause để cắt đuôi âm thanh sạch sẽ
    this.spinSound.volume = 0; 
    this.spinSound.pause();
    this.spinSound.currentTime = 0;
    
    // Reset lại settings mặc định cho lần sau
    this.spinSound.playbackRate = 1.0;
  }

  playWin() {
    // Đảm bảo tiếng quay đã tắt hẳn trước khi phát tiếng thắng
    this.stopSpin();
    
    // Reset tiếng thắng (trong trường hợp spam click)
    this.winSound.pause();
    this.winSound.currentTime = 0;
    this.winSound.volume = 1.0;
    
    this.winSound.play().catch(err => console.warn('Win play error:', err));
  }

  stopAll() {
    this.stopSpin();
    this.winSound.pause();
    this.winSound.currentTime = 0;
  }
}