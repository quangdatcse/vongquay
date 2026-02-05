import { Component, computed, input, output, signal, effect, untracked, NgZone, inject, ElementRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-wheel',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="relative w-full h-full aspect-square mx-auto">
      <!-- Pointer -->
      <div class="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-2 md:-translate-y-4 z-20 w-6 h-9 md:w-8 md:h-12 pointer-events-none filter drop-shadow-lg">
        <div class="w-0 h-0 border-l-[12px] md:border-l-[16px] border-l-transparent border-r-[12px] md:border-r-[16px] border-r-transparent border-t-[24px] md:border-t-[32px] border-t-red-600"></div>
      </div>

      <!-- Wheel Container -->
      <!-- QUAN TRỌNG: Bỏ binding [style.transform] để JS can thiệp trực tiếp -->
      <div 
        #wheelContainer
        class="w-full h-full rounded-full border-[4px] md:border-[8px] border-yellow-500 shadow-[0_0_20px_rgba(0,0,0,0.3)] bg-yellow-100 overflow-hidden"
        style="transform: rotate(0deg); will-change: transform;"
      >
        <svg viewBox="0 0 100 100" class="w-full h-full transform rotate-[-90deg]">
          @for (slice of slices(); track $index) {
            <path 
              [attr.d]="slice.path" 
              [attr.fill]="slice.color" 
              stroke="#FFF" 
              stroke-width="0.5"
            />
            <!-- Text Rendering -->
            <text 
              [attr.x]="slice.textX" 
              [attr.y]="slice.textY" 
              [attr.transform]="'rotate(' + slice.rotation + ' ' + slice.textX + ' ' + slice.textY + ')'"
              text-anchor="end" 
              dominant-baseline="middle" 
              fill="#fff" 
              class="uppercase select-none"
              [style.font-size.px]="slice.fontSize"
              style="font-family: 'Be Vietnam Pro', sans-serif; font-weight: 800; filter: drop-shadow(1px 1px 0px rgba(0,0,0,0.6));"
            >
              {{ slice.displayText }}
            </text>
          }
        </svg>
      </div>

      <!-- Center Hub -->
      <div class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 md:w-16 md:h-16 bg-gradient-to-br from-yellow-300 to-yellow-600 rounded-full shadow-[inset_0_2px_4px_rgba(0,0,0,0.3)] z-10 flex items-center justify-center border-2 md:border-4 border-red-700 pointer-events-none">
        <div class="text-red-900 font-bold text-[10px] md:text-xs text-center leading-none drop-shadow-sm font-display">
          2026<br/>Tết
        </div>
      </div>
    </div>
  `
})
export class WheelComponent {
  items = input.required<string[]>();
  isSpinning = input.required<boolean>();
  spinTrigger = input<number>(0);
  onSpinComplete = output<string>();

  // Dùng ViewChild để truy cập DOM thật
  @ViewChild('wheelContainer') wheelContainer!: ElementRef<HTMLDivElement>;
  
  private ngZone = inject(NgZone);
  private currentAngle = 0; // Biến JS thuần, không dùng Signal để tránh re-render

  slices = computed(() => {
    const itemsList = this.items();
    const count = itemsList.length;
    if (count === 0) return [];

    const anglePerSlice = 360 / count;
    const radius = 50;
    const center = 50;
    const colors = ['#D90429', '#E85D04', '#A4161A', '#F48C06', '#9D0208', '#DC2F02'];

    return itemsList.map((item, index) => {
      const startAngle = index * anglePerSlice;
      const endAngle = (index + 1) * anglePerSlice;
      
      const startRad = (Math.PI / 180) * startAngle;
      const endRad = (Math.PI / 180) * endAngle;

      const x1 = center + radius * Math.cos(startRad);
      const y1 = center + radius * Math.sin(startRad);
      const x2 = center + radius * Math.cos(endRad);
      const y2 = center + radius * Math.sin(endRad);

      const largeArcFlag = anglePerSlice > 180 ? 1 : 0;
      const path = `M ${center} ${center} L ${x1} ${y1} A ${radius} ${radius} 0 ${largeArcFlag} 1 ${x2} ${y2} Z`;

      const midAngle = startAngle + anglePerSlice / 2;
      const midRad = (Math.PI / 180) * midAngle;
      
      const textRadius = 42; 
      const textX = center + textRadius * Math.cos(midRad);
      const textY = center + textRadius * Math.sin(midRad);

      let fontSize = 3.5; 
      if (count >= 16) fontSize = 2.0;
      else if (count >= 12) fontSize = 2.4;
      else if (count >= 8) fontSize = 2.8;
      else if (count >= 6) fontSize = 3.2;

      const len = item.length;
      let limit = 18; 
      if (count >= 12) limit = 12;
      else if (count >= 8) limit = 15;

      if (len > 12) fontSize *= 0.9; 
      if (len > 15) fontSize *= 0.9;

      const displayText = len > limit ? item.substring(0, limit) + '...' : item;

      return {
        path,
        color: colors[index % colors.length],
        text: item,
        displayText,
        rotation: midAngle,
        textX,
        textY,
        fontSize
      };
    });
  });

  constructor() {
    effect(() => {
      const trigger = this.spinTrigger();
      if (trigger > 0) {
        untracked(() => {
          if (this.items().length > 0) {
            this.spin();
          }
        });
      }
    });
  }

  // Hàm Easing giống JS mẫu: easeOutCubic
  easeOutCubic(t: number): number {
    return 1 - Math.pow(1 - t, 3);
  }

  spin() {
    const items = this.items();
    const count = items.length;
    if (count === 0) return;

    // Logic giống hệt JS mẫu:
    const startAngle = this.currentAngle;
    
    // THAY ĐỔI: Tăng thời gian quay lên 15000ms (15 giây)
    const spinTime = 15000; 
    
    // JS Mẫu: targetAngle = angle + Math.random() * 360 + 360 * 5;
    const randomAngle = Math.random() * 360;
    // Tăng số vòng quay phụ lên (ví dụ 15 vòng) để phù hợp với 15s, tránh bị quay chậm rì rì
    const extraSpins = 360 * 15; 
    const targetAngle = startAngle + extraSpins + randomAngle;

    const startTime = performance.now();

    // CHẠY NGOÀI ANGULAR (Quan trọng nhất để mượt)
    this.ngZone.runOutsideAngular(() => {
      const animate = (now: number) => {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / spinTime, 1);
        
        // Easing
        const eased = this.easeOutCubic(progress);

        // Tính góc
        const currentAngle = startAngle + (targetAngle - startAngle) * eased;
        this.currentAngle = currentAngle; // Cập nhật biến cục bộ

        // THAO TÁC DOM TRỰC TIẾP (Zero Angular Overhead)
        if (this.wheelContainer) {
          this.wheelContainer.nativeElement.style.transform = `rotate(${currentAngle}deg)`;
        }

        if (progress < 1) {
          requestAnimationFrame(animate);
        } else {
          // Kết thúc -> Quay lại Zone của Angular để update UI kết quả
          this.ngZone.run(() => {
            this.calculateWinner(currentAngle);
          });
        }
      };
      
      requestAnimationFrame(animate);
    });
  }

  calculateWinner(finalAngle: number) {
    const items = this.items();
    const total = items.length;
    
    const deg = finalAngle % 360;
    const sliceArc = 360 / total;
    
    // SVG slice 0 ở -90 độ (đỉnh).
    // Kim chỉ cũng ở đỉnh.
    // Góc quay clockwise.
    // NormalizedDeg là góc lệch so với kim chỉ.
    const normalizedDeg = (360 - deg) % 360;
    
    const index = Math.floor(normalizedDeg / sliceArc);
    const winnerIndex = index >= 0 && index < total ? index : 0;
    
    this.onSpinComplete.emit(items[winnerIndex]);
  }
}