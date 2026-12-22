import { Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import '@guna-yes/billcraft-ui';

@Component({
  selector: 'app-billcraft-panel',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <billcraft-app
      [attr.api-url]="apiUrl"
      [attr.api-key]="apiKey"
      (billcraft-share)="onShare($event)"
    ></billcraft-app>
  `,
})
export class BillcraftPanel {
  readonly apiUrl = 'http://localhost:8787';
  readonly apiKey = '';

  async onShare(event: Event): Promise<void> {
    const detail = (
      event as CustomEvent<{ kind: 'quote' | 'bill'; shareToken: string }>
    ).detail;
    if (!detail) return;

    const shareUrl = `${this.apiUrl}/public/${detail.kind}s/${detail.shareToken}`;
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
