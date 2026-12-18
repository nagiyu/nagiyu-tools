import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import VapidGeneratorPage from '@/app/vapid-generator/page';
import { generateVapidKeys } from '@/lib/vapid';

jest.mock('@/lib/vapid', () => ({
  generateVapidKeys: jest.fn(),
}));

const mockedGenerateVapidKeys = jest.mocked(generateVapidKeys);

describe('VAPID キー生成ツールの鍵の欄', () => {
  beforeEach(() => {
    mockedGenerateVapidKeys.mockReset();
  });

  it('生成の前から、欄に「公開鍵」「秘密鍵」の名前がある', () => {
    render(<VapidGeneratorPage />);

    expect(screen.getByRole('textbox', { name: '公開鍵' })).toHaveValue('');
    expect(screen.getByRole('textbox', { name: '秘密鍵' })).toHaveValue('');
  });

  it('鍵が入って placeholder が消えたあとも、欄の名前が残る', async () => {
    mockedGenerateVapidKeys.mockResolvedValue({
      publicKey: 'public-key-value',
      privateKey: 'private-key-value',
    });
    const user = userEvent.setup();
    render(<VapidGeneratorPage />);

    await user.click(screen.getByRole('button', { name: 'VAPIDキーを生成する' }));

    expect(await screen.findByRole('textbox', { name: '公開鍵' })).toHaveValue('public-key-value');
    expect(screen.getByRole('textbox', { name: '秘密鍵' })).toHaveValue('private-key-value');
  });
});
