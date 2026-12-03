import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Header } from './components/header/header';
import { Footer } from './components/footer/footer';
import { Toasts } from './components/toasts/toasts';

@Component({
  imports: [RouterOutlet, Header, Footer, Toasts],
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {}
