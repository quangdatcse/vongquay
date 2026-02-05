import { Component, input, output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-manage-prizes',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="bg-black/20 backdrop-blur-md rounded-xl p-4 border border-yellow-500/30 shadow-xl">
      <div class="flex items-center justify-between mb-4">
        <h2 class="text-lg md:text-xl font-bold text-yellow-400 flex items-center gap-2 uppercase tracking-wider">
          <span>⚙️</span> Cài đặt giải
        </h2>
        
        <div class="flex gap-2">
           <!-- Nút Mở Form Nhập Nhanh -->
           <button 
            (click)="togglePasteMode()"
            class="px-3 py-1.5 bg-yellow-600/20 hover:bg-yellow-600/40 border border-yellow-500/30 rounded-lg text-xs text-yellow-200 font-semibold transition-all flex items-center gap-1"
            title="Nhập danh sách bằng cách Copy/Paste"
          >
            <span>📝</span> Nhập nhiều
          </button>

          <!-- Upload Button -->
          <label class="cursor-pointer group flex items-center gap-1 px-3 py-1.5 bg-yellow-600/20 hover:bg-yellow-600/40 border border-yellow-500/30 rounded-lg transition-all active:scale-95 select-none">
            <input type="file" accept=".txt" class="hidden" (change)="handleFileUpload($event)" #fileInput>
            <span>📂</span>
            <span class="text-xs text-yellow-200 font-semibold hidden md:inline">File .txt</span>
          </label>
        </div>
      </div>

      <!-- Feedback Alert -->
      @if (feedbackMessage()) {
        <div class="mb-4 p-3 bg-green-900/80 border border-green-500/50 rounded-lg text-green-200 text-sm flex items-center gap-2 animate-fade-in shadow-lg">
          <svg class="w-5 h-5 text-green-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg>
          <span class="font-medium">{{ feedbackMessage() }}</span>
        </div>
      }

      <!-- FORM NHẬP NHANH (Copy/Paste) -->
      @if (showPasteMode()) {
        <div class="mb-4 bg-red-950/90 border border-yellow-500/50 rounded-lg p-3 animate-fade-in">
          <label class="block text-xs text-yellow-200 mb-1">Dán danh sách giải thưởng vào đây (mỗi giải 1 dòng):</label>
          <div class="text-[10px] text-yellow-500/60 mb-1 italic">*Lưu ý: Hành động này sẽ thay thế toàn bộ danh sách cũ.</div>
          <textarea 
            [ngModel]="pasteContent()"
            (ngModelChange)="pasteContent.set($event)"
            rows="5" 
            class="w-full bg-black/40 border border-red-800 rounded p-2 text-yellow-100 text-sm focus:outline-none focus:border-yellow-500 mb-2"
            placeholder="Ví dụ:&#10;Bao Lì Xì 100k&#10;Một tràng pháo tay&#10;..."
          ></textarea>
          <div class="flex justify-end gap-2">
            <button (click)="togglePasteMode()" class="px-3 py-1 text-xs text-red-300 hover:text-white">Huỷ</button>
            <button (click)="processPaste()" class="px-3 py-1 bg-yellow-500 text-red-900 font-bold rounded text-xs hover:bg-yellow-400">
              Thay Thế Ngay
            </button>
          </div>
        </div>
      }

      <!-- Input Thêm Lẻ -->
      <div class="flex gap-2 mb-4">
        <input 
          type="text" 
          [ngModel]="newPrize()"
          (ngModelChange)="newPrize.set($event)"
          (keydown.enter)="add()"
          placeholder="Nhập tên quà (1 món)..."
          class="flex-1 px-4 py-3 rounded-lg bg-red-950/80 border-2 border-yellow-600/50 text-yellow-100 placeholder-yellow-100/30 focus:outline-none focus:border-yellow-400 focus:bg-red-900 transition-all text-base"
        />
        <button 
          (click)="add()"
          class="px-6 py-3 bg-gradient-to-b from-yellow-400 to-yellow-600 text-red-900 font-black rounded-lg shadow-lg active:scale-95 transition-transform uppercase"
          [disabled]="!newPrize().trim()"
        >
          Thêm
        </button>
      </div>

      <!-- Danh sách -->
      <div class="space-y-2 max-h-[300px] overflow-y-auto custom-scrollbar pr-1">
        @if (prizes().length === 0) {
          <div class="text-center p-6 border-2 border-dashed border-yellow-500/20 rounded-lg">
            <p class="text-yellow-100/50 italic">Danh sách đang trống</p>
          </div>
        }

        @for (prize of prizes(); track $index) {
          <div class="flex items-center justify-between p-3 rounded-lg bg-red-900/40 border border-red-800 hover:border-yellow-500/50 transition-colors group animate-fade-in">
            <div class="flex items-center gap-3 overflow-hidden">
              <span class="flex-shrink-0 w-6 h-6 rounded-full bg-yellow-600/20 text-yellow-500 flex items-center justify-center text-xs font-bold border border-yellow-600/30">
                {{ $index + 1 }}
              </span>
              <span class="text-yellow-50 font-semibold text-base truncate">{{ prize }}</span>
            </div>
            
            <button 
              (click)="remove($index)"
              class="flex-shrink-0 ml-2 bg-red-600 hover:bg-red-500 text-white p-2.5 rounded-lg shadow-md transition-all active:scale-90 flex items-center justify-center min-w-[44px] min-h-[44px]"
              title="Xoá phần thưởng này"
            >
              <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path fill-rule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clip-rule="evenodd" />
              </svg>
            </button>
          </div>
        }
      </div>
      
      <div class="mt-3 flex items-center justify-between text-xs text-yellow-100/40">
        <button 
          (click)="resetDefault()"
          class="text-red-300 hover:text-white underline decoration-dashed"
          title="Xoá hết và quay lại danh sách mẫu"
        >
          Khôi phục mặc định
        </button>
        <span>Tổng: {{ prizes().length }}</span>
      </div>
    </div>
  `,
  styles: [`
    .custom-scrollbar::-webkit-scrollbar {
      width: 6px;
    }
    .custom-scrollbar::-webkit-scrollbar-track {
      background: rgba(0,0,0,0.1);
      border-radius: 3px;
    }
    .custom-scrollbar::-webkit-scrollbar-thumb {
      background: rgba(234, 179, 8, 0.4);
      border-radius: 3px;
    }
    .custom-scrollbar::-webkit-scrollbar-thumb:hover {
      background: rgba(234, 179, 8, 0.6);
    }
    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(5px); }
      to { opacity: 1; transform: translateY(0); }
    }
    .animate-fade-in {
      animation: fadeIn 0.2s ease-out forwards;
    }
  `]
})
export class ManagePrizesComponent {
  prizes = input.required<string[]>();
  onAdd = output<string>();
  onRemove = output<number>();
  onImport = output<string[]>(); 
  onReset = output<void>(); 

  newPrize = signal('');
  showPasteMode = signal(false);
  pasteContent = signal('');
  
  // Feedback state
  feedbackMessage = signal('');
  private timeoutId: any;

  private showFeedback(msg: string) {
    this.feedbackMessage.set(msg);
    if (this.timeoutId) clearTimeout(this.timeoutId);
    this.timeoutId = setTimeout(() => this.feedbackMessage.set(''), 3000);
  }

  add() {
    const val = this.newPrize().trim();
    if (val) {
      this.onAdd.emit(val);
      this.newPrize.set('');
      this.showFeedback(`Đã thêm: "${val}"`);
    }
  }

  remove(index: number) {
    this.onRemove.emit(index);
  }

  resetDefault() {
    this.onReset.emit();
    this.showFeedback('Đã khôi phục danh sách mặc định.');
  }

  togglePasteMode() {
    this.showPasteMode.update(v => !v);
    this.pasteContent.set('');
  }

  processPaste() {
    const content = this.pasteContent();
    if (!content.trim()) return;

    const lines = this.parseContent(content);
    if (lines.length > 0) {
      // THAY ĐỔI: Không hỏi confirm nữa, thay thế luôn
      this.onImport.emit(lines);
      this.showPasteMode.set(false);
      this.showFeedback(`Đã thay thế toàn bộ bằng ${lines.length} giải thưởng mới.`);
    } else {
      alert('Danh sách trống!');
    }
  }

  async handleFileUpload(event: Event) {
    const input = event.target as HTMLInputElement;
    if (!input.files || input.files.length === 0) return;

    const file = input.files[0];
    
    if (file.size > 2 * 1024 * 1024) { 
      alert('File quá lớn! Vui lòng chọn file .txt nhỏ hơn 2MB');
      input.value = '';
      return;
    }

    try {
      const text = await file.text();
      
      if (!text || text.trim().length === 0) {
        alert('File rỗng!');
        return;
      }

      const lines = this.parseContent(text);
      if (lines.length > 0) {
        // THAY ĐỔI: Không hỏi confirm nữa, thay thế luôn
        this.onImport.emit(lines);
        this.showFeedback(`Đã nhập file và thay thế bằng ${lines.length} giải thưởng.`);
      } else {
        alert('Không tìm thấy nội dung hợp lệ trong file.');
      }
    } catch (err) {
      console.error('Lỗi đọc file:', err);
      alert('Có lỗi khi đọc file.');
    } finally {
      input.value = '';
    }
  }

  private parseContent(content: string): string[] {
    return content
      .split(/\r?\n/)          
      .map(line => line.trim()) 
      .filter(line => line.length > 0); 
  }
}