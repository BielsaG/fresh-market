import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ConfirmDialog } from './confirm-dialog';
import { polyfillDialog } from '../../../testing/dialog-polyfill';

describe('ConfirmDialog', () => {
  let fixture: ComponentFixture<ConfirmDialog>;
  let component: ConfirmDialog;

  const dialog = (): HTMLDialogElement => fixture.nativeElement.querySelector('dialog');
  const buttons = (): HTMLButtonElement[] => Array.from(fixture.nativeElement.querySelectorAll('button'));

  beforeEach(async () => {
    polyfillDialog();
    await TestBed.configureTestingModule({
      imports: [ConfirmDialog],
    }).compileComponents();

    fixture = TestBed.createComponent(ConfirmDialog);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('title', 'Supprimer « Pomme » ?');
    fixture.componentRef.setInput('message', 'Cette action est définitive.');
    await fixture.whenStable();
  });

  it('should be closed by default', () => {
    expect(dialog().open).toBe(false);
  });

  it('should open and close with the [open] input', async () => {
    fixture.componentRef.setInput('open', true);
    await fixture.whenStable();
    expect(dialog().open).toBe(true);
    expect(dialog().textContent).toContain('Supprimer « Pomme » ?');

    fixture.componentRef.setInput('open', false);
    await fixture.whenStable();
    expect(dialog().open).toBe(false);
  });

  it('should emit confirmed or cancelled', () => {
    const events: string[] = [];
    component.confirmed.subscribe(() => events.push('confirmed'));
    component.cancelled.subscribe(() => events.push('cancelled'));

    const [cancel, confirm] = buttons();
    confirm.click();
    cancel.click();
    dialog().dispatchEvent(new Event('cancel', { cancelable: true })); // touche Échap

    expect(events).toEqual(['confirmed', 'cancelled', 'cancelled']);
  });

  it('should disable the buttons while busy', async () => {
    fixture.componentRef.setInput('busy', true);
    await fixture.whenStable();
    expect(buttons().every((button) => button.disabled)).toBe(true);
    expect(buttons()[1].textContent).toContain('Suppression…');
  });
});
