import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SearchBar } from './search-bar';

describe('SearchBar', () => {
  let component: SearchBar;
  let fixture: ComponentFixture<SearchBar>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SearchBar],
    }).compileComponents();

    fixture = TestBed.createComponent(SearchBar);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit the trimmed term when clicking the button', async () => {
    const emitted: string[] = [];
    component.searchOnChange.subscribe((term) => emitted.push(term));

    const input: HTMLInputElement = fixture.nativeElement.querySelector('input');
    input.value = '  pomme ';
    input.dispatchEvent(new Event('input'));
    fixture.nativeElement.querySelector('button').click();

    expect(emitted).toEqual(['pomme']);
  });

  it('should use a primary button by default and accept a secondary one', async () => {
    const button = () => fixture.nativeElement.querySelector('button') as HTMLButtonElement;
    expect(button().classList).toContain('btn-primary');

    fixture.componentRef.setInput('variant', 'secondary');
    await fixture.whenStable();
    expect(button().classList).toContain('btn-secondary');
  });
});
