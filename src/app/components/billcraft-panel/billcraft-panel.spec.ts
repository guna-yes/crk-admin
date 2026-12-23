import { TestBed } from '@angular/core/testing';
import { environment } from '../../../environments/environment';
import { BillcraftPanel } from './billcraft-panel';

describe('BillcraftPanel Share Link', () => {
  const share = vi.fn().mockResolvedValue(undefined);

  beforeEach(() => {
    share.mockClear();
    Object.defineProperty(navigator, 'share', { value: share, configurable: true });
    TestBed.configureTestingModule({ imports: [BillcraftPanel] });
  });

  afterEach(() => {
    Reflect.deleteProperty(navigator, 'share');
  });

  async function shareWith(detail: object): Promise<string> {
    const panel = TestBed.createComponent(BillcraftPanel).componentInstance;
    await panel.onShare(new CustomEvent('billcraft-share', { detail }));
    return share.mock.calls[0][0].url;
  }

  it('shares the customer page link from Billcraft', async () => {
    const url = 'https://bills.crkhomes.in/q/abc';
    expect(await shareWith({ kind: 'quote', shareToken: 'abc', url })).toBe(url);
  });

  it('builds the link itself when Billcraft does not send one', async () => {
    expect(await shareWith({ kind: 'bill', shareToken: 'abc' })).toBe(
      `${environment.billcraftPublicUrl}/public/bills/abc`,
    );
  });
});
