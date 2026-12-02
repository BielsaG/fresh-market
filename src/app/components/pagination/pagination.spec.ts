import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Pagination } from './pagination';

describe('Pagination', () => {
  let component: Pagination;
  let fixture: ComponentFixture<Pagination>;

  const setPages = async (currentPage: number, totalPages: number) => {
    fixture.componentRef.setInput('currentPage', currentPage);
    fixture.componentRef.setInput('totalPages', totalPages);
    await fixture.whenStable();
  };

  const arrows = (): HTMLButtonElement[] =>
    Array.from(fixture.nativeElement.querySelectorAll('.page-arrow'));

  const pageButtons = (): HTMLButtonElement[] =>
    Array.from(fixture.nativeElement.querySelectorAll('li .page-btn'));

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Pagination],
    }).compileComponents();

    fixture = TestBed.createComponent(Pagination);
    component = fixture.componentInstance;
    await setPages(1, 3);
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should be an accessible navigation', () => {
    const nav: HTMLElement = fixture.nativeElement.querySelector('nav');
    expect(nav.getAttribute('aria-label')).toBe('Pagination');
  });

  it('should have previous and next buttons', () => {
    expect(arrows().map((arrow) => arrow.getAttribute('aria-label'))).toEqual([
      'Page précédente',
      'Page suivante',
    ]);
  });

  it('should render one button per page', () => {
    expect(pageButtons().map((button) => button.textContent?.trim())).toEqual(['1', '2', '3']);
  });

  it('should mark exactly the current page', async () => {
    await setPages(2, 3);
    const current: HTMLButtonElement[] = Array.from(
      fixture.nativeElement.querySelectorAll('[aria-current="page"]'),
    );
    expect(current.length).toBe(1);
    expect(current[0].textContent?.trim()).toBe('2');
    expect(current[0].classList).toContain('active');
  });

  it('should disable "previous" on the first page', () => {
    const [previous, next] = arrows();
    expect(previous.disabled).toBe(true);
    expect(next.disabled).toBe(false);
  });

  it('should disable "next" on the last page', async () => {
    await setPages(3, 3);
    const [previous, next] = arrows();
    expect(previous.disabled).toBe(false);
    expect(next.disabled).toBe(true);
  });

  it('should emit the clicked page', () => {
    const emitted: number[] = [];
    component.pageChange.subscribe((page) => emitted.push(page));

    pageButtons()[2].click();
    arrows()[1].click();

    expect(emitted).toEqual([3, 2]);
  });

  it('should not emit when clicking the current page', () => {
    const emitted: number[] = [];
    component.pageChange.subscribe((page) => emitted.push(page));

    pageButtons()[0].click();

    expect(emitted).toEqual([]);
  });
});
