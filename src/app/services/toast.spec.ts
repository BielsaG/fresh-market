import { TestBed } from '@angular/core/testing';
import { ToastService } from './toast';

describe('ToastService', () => {
  let service: ToastService;

  beforeEach(() => {
    vi.useFakeTimers();
    TestBed.configureTestingModule({});
    service = TestBed.inject(ToastService);
  });

  afterEach(() => vi.useRealTimers());

  it('should stack success and error messages', () => {
    service.success('Enregistré');
    service.error('Oups');
    expect(service.toasts().map((toast) => [toast.type, toast.message])).toEqual([
      ['success', 'Enregistré'],
      ['error', 'Oups'],
    ]);
  });

  it('should hide a message after a few seconds', () => {
    service.success('Enregistré');
    vi.advanceTimersByTime(4000);
    expect(service.toasts()).toEqual([]);
  });

  it('should hide a message on demand', () => {
    service.success('Enregistré');
    service.dismiss(service.toasts()[0].id);
    expect(service.toasts()).toEqual([]);
  });
});
