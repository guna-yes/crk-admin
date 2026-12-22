import { Component, inject, signal } from '@angular/core';
import { BillcraftPanel } from './components/billcraft-panel/billcraft-panel';
import { GalleryManager } from './components/gallery-manager/gallery-manager';
import { Login } from './components/login/login';
import { AuthService } from './services/auth.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [BillcraftPanel, GalleryManager, Login],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  private readonly auth = inject(AuthService);

  readonly isAuthenticated = this.auth.isAuthenticated;
  readonly activeTab = signal<'gallery' | 'billing'>('gallery');

  setTab(tab: 'gallery' | 'billing'): void {
    this.activeTab.set(tab);
  }

  logout(): void {
    this.auth.logout();
  }
}
