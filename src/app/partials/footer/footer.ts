import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideClock, LucideMail, LucideMapPin, LucidePhone } from '@lucide/angular';

@Component({
  imports: [RouterLink, LucideMapPin, LucideMail, LucidePhone, LucideClock],
  selector: 'app-footer',
  styleUrl: './footer.css',
  templateUrl: './footer.html',
})
export class Footer {}
