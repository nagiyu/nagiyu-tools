import { normalizeLineEndings } from '@/lib/clipboard';

describe('normalizeLineEndings', () => {
  it('CRLF を LF にそろえる', () => {
    expect(normalizeLineEndings('a\r\nb\r\nc')).toBe('a\nb\nc');
  });

  it('CR だけの改行を LF にそろえる', () => {
    expect(normalizeLineEndings('a\rb')).toBe('a\nb');
  });

  it('LF はそのまま残す', () => {
    expect(normalizeLineEndings('a\nb\n')).toBe('a\nb\n');
  });

  it('CR と LF が混ざっていても、改行 1 つにつき LF 1 つにする', () => {
    expect(normalizeLineEndings('a\r\n\nb\r\rc')).toBe('a\n\nb\n\nc');
  });

  it('改行の無い文字列はそのまま返す', () => {
    expect(normalizeLineEndings('')).toBe('');
    expect(normalizeLineEndings('abc')).toBe('abc');
  });
});
