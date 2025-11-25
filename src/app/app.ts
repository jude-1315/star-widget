import { Component, signal,   computed,
  ChangeDetectionStrategy,
  HostBinding,
  HostListener,   Input,
  forwardRef } from '@angular/core';
  import { CommonModule } from '@angular/common';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

@Component({
  selector: 'app-root',
  imports: [CommonModule],
  templateUrl: './app.html',
  styleUrl: './app.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => App),
      multi: true,
    },
  ],
})
// export class App {
//   protected readonly title = signal('star-widget');
// }



// import {
//   Component,
//   Input,
//   forwardRef,
//   signal,
//   computed,
//   ChangeDetectionStrategy,
//   HostBinding,
//   HostListener,
// } from '@angular/core';
// import { CommonModule } from '@angular/common';
// import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

// @Component({
//   selector: 'app-star-rating',
//   standalone: true,
//   imports: [CommonModule],
//   templateUrl: './star-rating.component.html',
//   styleUrl: './star-rating.component.scss',
//   changeDetection: ChangeDetectionStrategy.OnPush,
//   providers: [
//     {
//       provide: NG_VALUE_ACCESSOR,
//       useExisting: forwardRef(() => StarRatingComponent),
//       multi: true,
//     },
//   ],
// })
export class App implements ControlValueAccessor {
  @Input() maxStars = 5;
  @Input() readonly = false;

  // --- Signals ---
  readonly starValue = signal<number>(0);
  readonly currentHover = signal<number | null>(null);
  readonly disabled = signal<boolean>(false);

  // Derived state for the UI
  readonly stars = computed(() => {
    const total = this.maxStars;
    const value = this.currentHover() ?? this.starValue();

    return Array.from({ length: total }, (_, i) => {
      if (value >= i + 1) return 'full';
      if (value > i && value < i + 1) return 'half';
      return 'empty';
    });
  });

  // --- CVA Callbacks ---
  onChange: (value: number) => void = () => {};
  onTouch: () => void = () => {};

  // --- Accessibility Host Bindings ---
  @HostBinding('attr.role') role = 'slider';
  @HostBinding('attr.tabindex') tabIndex = 0;
  @HostBinding('attr.aria-valuemin') get min() { return 0; }
  @HostBinding('attr.aria-valuemax') get max() { return this.maxStars; }
  @HostBinding('attr.aria-valuenow') get val() { return this.starValue(); }
  @HostBinding('attr.aria-disabled') get ariaDisabled() { return this.disabled() ? true : null; }

  // --- Event Handlers ---

  @HostListener('keydown.arrowright', ['$event'])
  onArrowRight(event: KeyboardEvent) {
    this.handleKeyboardEvent(event, 0.5);
  }

  @HostListener('keydown.arrowleft', ['$event'])
  onArrowLeft(event: KeyboardEvent) {
    this.handleKeyboardEvent(event, -0.5);
  }

  @HostListener('blur')
  onBlur() {
    this.onTouch();
  }

  onMouseMove(event: MouseEvent, index: number) {
    if (this.disabled() || this.readonly) return;

    const target = event.target as HTMLElement;
    const rect = target.getBoundingClientRect();
    const width = rect.width;
    const x = event.clientX - rect.left;

    // Detect if mouse is on the left half (0.5) or right half (1.0)
    const isHalf = x < width / 2;
    const hoverValue = isHalf ? index + 0.5 : index + 1;

    this.currentHover.set(hoverValue);
  }

  onMouseLeave() {
    if (this.disabled() || this.readonly) return;
    this.currentHover.set(null);
  }

  selectRating(value: number) {
    if (this.disabled() || this.readonly) return;
    this.starValue.set(value);
    this.onChange(value);
    this.onTouch();
  }

  private handleKeyboardEvent(event: KeyboardEvent, change: number) {
    if (this.disabled() || this.readonly) return;
    event.preventDefault();
    const newValue = Math.min(Math.max(this.starValue() + change, 0), this.maxStars);
    this.selectRating(newValue);
  }

  // --- CVA Implementation ---
  writeValue(value: number): void {
    if (value !== undefined && value !== null) {
      this.starValue.set(value);
    }
  }
  registerOnChange(fn: any): void { this.onChange = fn; }
  registerOnTouched(fn: any): void { this.onTouch = fn; }
  setDisabledState(isDisabled: boolean): void { this.disabled.set(isDisabled); }
}