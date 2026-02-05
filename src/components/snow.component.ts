import { Component, ElementRef, NgZone, ViewChild, afterNextRender, inject, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-snow',
  standalone: true,
  imports: [CommonModule],
  template: `
    <canvas #snowCanvas class="fixed inset-0 pointer-events-none z-[1] w-full h-full"></canvas>
  `
})
export class SnowComponent implements OnDestroy {
  @ViewChild('snowCanvas') canvasRef!: ElementRef<HTMLCanvasElement>;
  
  private ngZone = inject(NgZone);
  private animationId: number | null = null;
  private flakes: any[] = [];
  private readonly FLAKE_COUNT = 150; // Số lượng bông tuyết

  constructor() {
    afterNextRender(() => {
      this.initSnow();
    });
  }

  ngOnDestroy() {
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
    }
    window.removeEventListener('resize', this.handleResize);
  }

  private handleResize = () => {
    if (this.canvasRef) {
      const canvas = this.canvasRef.nativeElement;
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
  }

  private initSnow() {
    const canvas = this.canvasRef.nativeElement;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set size ban đầu
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    // Lắng nghe resize
    window.addEventListener('resize', this.handleResize);

    // Tạo các bông tuyết
    for (let i = 0; i < this.FLAKE_COUNT; i++) {
      this.flakes.push(this.createFlake(canvas.width, canvas.height));
    }

    // Chạy loop ngoài Zone của Angular để không trigger change detection liên tục
    this.ngZone.runOutsideAngular(() => {
      this.loop(ctx, canvas);
    });
  }

  private createFlake(w: number, h: number) {
    return {
      x: Math.random() * w,
      y: Math.random() * h,
      radius: Math.random() * 3 + 1, // Kích thước 1-4px
      density: Math.random() * this.FLAKE_COUNT,
      speed: Math.random() * 1 + 0.5, // Tốc độ rơi
      opacity: Math.random() * 0.5 + 0.3 // Độ mờ
    };
  }

  private loop(ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const w = canvas.width;
    const h = canvas.height;
    
    // Màu trắng hơi trong suốt
    ctx.fillStyle = "rgba(255, 255, 255, 0.8)";
    ctx.beginPath();

    for (let i = 0; i < this.FLAKE_COUNT; i++) {
      const p = this.flakes[i];
      
      // Di chuyển
      p.y += Math.cos(p.density) + 1 + p.radius / 2;
      p.x += Math.sin(p.density) * 1;
      
      // Vẽ
      ctx.moveTo(p.x, p.y);
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2, true);

      // Reset nếu rơi khỏi màn hình
      if (p.x > w + 5 || p.x < -5 || p.y > h) {
        if (i % 3 > 0) { // 66% tuyết rơi lại từ trên xuống
            this.flakes[i] = { ...this.createFlake(w, h), x: Math.random() * w, y: -10 };
        } else {
            // 33% tuyết xuất hiện lại từ bên cạnh (giả lập gió)
            if (Math.sin(p.density) > 0) {
                this.flakes[i] = { ...this.createFlake(w, h), x: -5, y: Math.random() * h };
            } else {
                this.flakes[i] = { ...this.createFlake(w, h), x: w + 5, y: Math.random() * h };
            }
        }
      }
    }
    
    ctx.fill();
    this.animationId = requestAnimationFrame(() => this.loop(ctx, canvas));
  }
}