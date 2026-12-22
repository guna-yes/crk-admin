import { Component, CUSTOM_ELEMENTS_SCHEMA, inject } from '@angular/core';
import '@guna-yes/billcraft-ui';
import { BillcraftClient } from '@guna-yes/billcraft-ui/client';
import { API_ORIGIN } from '../../services/api.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-billcraft-panel',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <billcraft-app
      [client]="client"
      (billcraft-share)="onShare($event)"
    ></billcraft-app>
  `,
})
export class BillcraftPanel {
  private readonly auth = inject(AuthService);
  private readonly publicApiUrl = 'https://billcraft-api-crk-homes.guna-45a.workers.dev';

  readonly client = new BillcraftClient({
    baseUrl: `${API_ORIGIN}/api/billcraft`,
    getToken: () => this.auth.getToken(),
  });

  async onShare(event: Event): Promise<void> {
    const detail = (
      event as CustomEvent<{ kind: 'quote' | 'bill'; shareToken: string }>
    ).detail;
    if (!detail) return;

    const shareUrl = `${this.publicApiUrl}/public/${detail.kind}s/${detail.shareToken}`;
    if (navigator.share) {
      await navigator.share({
        title: `CRK Homes ${detail.kind.toUpperCase()}`,
        url: shareUrl,
      });
      return;
    }
    await navigator.clipboard?.writeText(shareUrl);
  }
}
