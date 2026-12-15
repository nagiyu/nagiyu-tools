/**
 * @jest-environment node
 */
import * as crypto from 'crypto';
import { POST } from '@/app/api/vapid/route';

jest.mock('crypto', () => {
  const actual = jest.requireActual<typeof import('crypto')>('crypto');
  return {
    ...actual,
    generateKeyPairSync: jest.fn(actual.generateKeyPairSync),
  };
});

const actualCrypto = jest.requireActual<typeof import('crypto')>('crypto');
const mockedGenerateKeyPairSync = crypto.generateKeyPairSync as unknown as jest.Mock;

const GENERATE_FAILED_MESSAGE = 'VAPIDキーの生成に失敗しました。';

describe('POST /api/vapid', () => {
  let consoleErrorSpy: jest.SpyInstance;

  beforeEach(() => {
    consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    consoleErrorSpy.mockRestore();
    mockedGenerateKeyPairSync.mockReset();
    mockedGenerateKeyPairSync.mockImplementation(actualCrypto.generateKeyPairSync);
  });

  it('200 で、P-256 の公開鍵 (0x04 + x + y の 65 バイト) と秘密鍵 (32 バイト) を base64url で返す', async () => {
    const response = await POST();
    const body = (await response.json()) as { publicKey: string; privateKey: string };

    expect(response.status).toBe(200);
    expect(body.publicKey).toMatch(/^[A-Za-z0-9_-]+$/);
    expect(body.privateKey).toMatch(/^[A-Za-z0-9_-]+$/);

    const publicKeyBytes = Buffer.from(body.publicKey, 'base64url');
    expect(publicKeyBytes).toHaveLength(65);
    expect(publicKeyBytes[0]).toBe(0x04);
    expect(Buffer.from(body.privateKey, 'base64url')).toHaveLength(32);
  });

  it('返した秘密鍵と公開鍵は、同じ鍵ペアの組である', async () => {
    const response = await POST();
    const { publicKey, privateKey } = (await response.json()) as {
      publicKey: string;
      privateKey: string;
    };

    const ecdh = actualCrypto.createECDH('prime256v1');
    ecdh.setPrivateKey(Buffer.from(privateKey, 'base64url'));

    expect(ecdh.getPublicKey().toString('base64url')).toBe(publicKey);
  });

  it('呼ぶたびに新しい鍵を作る', async () => {
    const first = (await (await POST()).json()) as { privateKey: string };
    const second = (await (await POST()).json()) as { privateKey: string };

    expect(first.privateKey).not.toBe(second.privateKey);
  });

  it('鍵の生成で例外になったら、500 で決まった文言を返し、原因はログにだけ残す', async () => {
    const cause = new Error('鍵の生成に失敗した');
    mockedGenerateKeyPairSync.mockImplementation(() => {
      throw cause;
    });

    const response = await POST();
    const body = await response.json();

    expect(response.status).toBe(500);
    expect(body).toEqual({ error: GENERATE_FAILED_MESSAGE });
    expect(JSON.stringify(body)).not.toContain(cause.message);
    expect(consoleErrorSpy).toHaveBeenCalledWith('VAPID key generation failed:', cause);
  });

  it.each([
    ['公開鍵の x が無い', { y: 'y' }, { d: 'd' }],
    ['公開鍵の y が無い', { x: 'x' }, { d: 'd' }],
    ['秘密鍵の d が無い', { x: 'x', y: 'y' }, {}],
  ])('%s ときは、500 で決まった文言を返す', async (_label, publicJwk, privateJwk) => {
    mockedGenerateKeyPairSync.mockReturnValue({
      publicKey: { export: () => publicJwk },
      privateKey: { export: () => privateJwk },
    });

    const response = await POST();

    expect(response.status).toBe(500);
    expect(await response.json()).toEqual({ error: GENERATE_FAILED_MESSAGE });
    expect(consoleErrorSpy).toHaveBeenCalledWith(
      'VAPID key generation failed:',
      new Error('生成された鍵の形式が不正です。')
    );
  });
});
