import { Component, signal, ViewEncapsulation } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Header } from './partials/header/header';
import { Footer } from './partials/footer/footer';
import { Toasts } from './components/toasts/toasts';

@Component({
  imports: [RouterOutlet, Header, Footer, Toasts],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
  // app.css contient la charte graphique : on la rend globale
  encapsulation: ViewEncapsulation.None,
})
export class App {
  protected readonly title = signal('fresh-market');
}
