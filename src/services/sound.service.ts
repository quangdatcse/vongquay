import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class SoundService {
  private spinSound: HTMLAudioElement;
  private winSound: HTMLAudioElement;
  private intervalId: any;

  constructor() {
    // 1. Hiệu ứng quay
    this.spinSound = new Audio('https://denlongthanhtruc.com/assets/Am_thanh_vong_quay_chiec_non_ky_dieu-www_tiengdong_com.mp3');
    this.spinSound.loop = true;
    this.spinSound.volume = 0.5;
    this.spinSound.preload = 'auto';

    // 2. Hiệu ứng thắng
    this.winSound = new Audio('https://assets.mixkit.co/active_storage/sfx/2019/2019-preview.mp3');
    this.winSound.loop = false;
    this.winSound.volume = 1.0;
    this.winSound.preload = 'auto';
  }

  // --- SFX (Sound Effects) ---

  playSpin(durationMs: number = 15000) {
    // Dừng tiếng thắng nếu đang chạy
    this.winSound.pause();
    this.winSound.currentTime = 0;

    this.stopSpinLogic(); 

    this.spinSound.currentTime = 0;
    this.spinSound.playbackRate = 1.0;
    this.spinSound.volume = 0.5;
    
    // Phát tiếng quay
    this.spinSound.play().catch(e => console.warn('Lỗi phát âm thanh spin:', e));

    const startTime = Date.now();
    
    // Tạo hiệu ứng chậm dần cho âm thanh
    this.intervalId = setInterval(() => {
      const elapsed = Date.now() - startTime;
      let progress = elapsed / durationMs;
      
      if (progress > 1) progress = 1;

      // Giảm tốc độ playback (pitch)
      const rate = 1.0 - (0.9 * progress); 
      this.spinSound.playbackRate = Math.max(0.1, rate);

      // Giảm âm lượng ở đoạn cuối
      if (progress > 0.9) {
        const vol = 0.5 * (1 - (progress - 0.9) * 10);
        this.spinSound.volume = Math.max(0, vol);
      }

      if (progress >= 1) {
        this.stopSpinLogic();
      }
    }, 100);
  }

  stopSpin() {
    this.stopSpinLogic();
  }

  private stopSpinLogic() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
    this.spinSound.volume = 0; 
    this.spinSound.pause();
    this.spinSound.currentTime = 0;
    this.spinSound.playbackRate = 1.0;
  }

  playWin() {
    this.stopSpinLogic();
    
    this.winSound.pause();
    this.winSound.currentTime = 0;
    this.winSound.volume = 1.0;
    
    this.winSound.play().catch(e => console.warn('Lỗi phát âm thanh win:', e));
  }
}