import { Component, CUSTOM_ELEMENTS_SCHEMA, inject } from '@angular/core';
import { Capacitor } from '@capacitor/core';
import { Directory, Filesystem } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';
import '@guna-yes/billcraft-ui';
import { BillcraftClient } from '@guna-yes/billcraft-ui/client';
import { API_ORIGIN } from '../../services/api.service';
import { AuthService } from '../../services/auth.service';
import { environment } from '../../../environments/environment';

interface BillcraftShareDetail {
  kind: 'quote' | 'bill';
  shareToken: string;
  /** Customer page address. Missing when Billcraft is older than the customer page. */
  url?: string;
}

interface BillcraftPdfDetail {
  kind: 'quote' | 'bill';
  filename: string;
  blob: Blob;
  title?: string;
}

@Component({
  selector: 'app-billcraft-panel',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <billcraft-app
      [client]="client"
      (billcraft-share)="onShare($event)"
      (billcraft-pdf)="onPdf($event)"
    ></billcraft-app>
  `,
})
export class BillcraftPanel {
  private readonly auth = inject(AuthService);
  private readonly publicApiUrl = environment.billcraftPublicUrl;

  readonly client = new BillcraftClient({
    baseUrl: `${API_ORIGIN}/api/billcraft`,
    getToken: () => this.auth.getToken(),
  });

  async onShare(event: Event): Promise<void> {
    const detail = (event as CustomEvent<BillcraftShareDetail>).detail;
    if (!detail) return;

    const shareUrl =
      detail.url ?? `${this.publicApiUrl}/public/${detail.kind}s/${detail.shareToken}`;
    const title = `CRK Homes ${detail.kind.toUpperCase()}`;

    if (Capacitor.isNativePlatform()) {
      try {
        await Share.share({
          title,
          text: title,
          url: shareUrl,
          dialogTitle: 'Share Link',
        });
        return;
      } catch (err) {
        if (this.isShareCancelled(err)) return;
      }
    }

    if (navigator.share) {
      try {
        await navigator.share({ title, url: shareUrl });
        return;
      } catch (err) {
        if (this.isShareCancelled(err)) return;
      }
    }

    await navigator.clipboard?.writeText(shareUrl);
  }

  async onPdf(event: Event): Promise<void> {
    if (!Capacitor.isNativePlatform()) return;

    const detail = (event as CustomEvent<BillcraftPdfDetail>).detail;
    if (!detail?.blob) return;

    event.preventDefault();

    const safeName = (detail.filename || 'document.pdf').replace(/[^a-zA-Z0-9._-]/g, '_');
    const base64 = await this.blobToBase64(detail.blob);
    const { uri } = await Filesystem.writeFile({
      path: safeName,
      data: base64,
      directory: Directory.Cache,
    });

    try {
      await Share.share({
        title: detail.title ?? safeName,
        files: [uri],
        dialogTitle: 'Share or Open PDF',
      });
    } catch (err) {
      if (!this.isShareCancelled(err)) throw err;
    }
  }

  private isShareCancelled(err: unknown): boolean {
    if (!(err instanceof Error)) return false;
    return err.name === 'AbortError' || /cancel/i.test(err.message);
  }

  private blobToBase64(blob: Blob): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result;
        if (typeof result !== 'string') {
          reject(new Error('Failed to read PDF blob'));
          return;
        }
        const commaIndex = result.indexOf(',');
        resolve(commaIndex >= 0 ? result.slice(commaIndex + 1) : result);
      };
      reader.onerror = () => reject(reader.error ?? new Error('FileReader error'));
      reader.readAsDataURL(blob);
    });
  }
}
