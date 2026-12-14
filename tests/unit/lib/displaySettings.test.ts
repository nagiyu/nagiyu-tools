import { restoreDisplaySettings } from '@/lib/displaySettings';
import { DEFAULT_DISPLAY_SETTINGS } from '@/types/tools';

describe('restoreDisplaySettings', () => {
  it('保存した真偽値を初期値に重ねる', () => {
    expect(restoreDisplaySettings({ showDate: false, showPlatform: true })).toEqual({
      ...DEFAULT_DISPLAY_SETTINGS,
      showDate: false,
      showPlatform: true,
    });
  });

  it('真偽値でない値は採らず、初期値のままにする', () => {
    expect(restoreDisplaySettings({ showDate: 'no', showRouteDetails: null })).toEqual(
      DEFAULT_DISPLAY_SETTINGS
    );
  });

  it('初期値に無いキーは採らない', () => {
    expect(restoreDisplaySettings({ unknownKey: true })).toEqual(DEFAULT_DISPLAY_SETTINGS);
  });

  it.each([['garbage'], [42], [true], [null], [undefined], [['showDate']]])(
    'オブジェクトでない値 (%p) は初期値を返す',
    (saved) => {
      expect(restoreDisplaySettings(saved)).toEqual(DEFAULT_DISPLAY_SETTINGS);
    }
  );

  it('初期値のオブジェクトを書き換えない', () => {
    const before = { ...DEFAULT_DISPLAY_SETTINGS };
    restoreDisplaySettings({ showDate: false });
    expect(DEFAULT_DISPLAY_SETTINGS).toEqual(before);
  });
});
