import { DisplaySettings, DEFAULT_DISPLAY_SETTINGS } from '@/types/tools';

/**
 * localStorage から読んだ表示設定を、初期値に重ねて使える形にする。
 *
 * localStorage の中身は、ほかの版や手での書き換えで、型が想定と違うことがある。
 * 初期値にあるキーのうち、真偽値のものだけを採り、それ以外は初期値のままにする。
 */
export function restoreDisplaySettings(saved: unknown): DisplaySettings {
  const restored: DisplaySettings = { ...DEFAULT_DISPLAY_SETTINGS };

  if (typeof saved !== 'object' || saved === null || Array.isArray(saved)) {
    return restored;
  }

  const record = saved as Record<string, unknown>;
  for (const key of Object.keys(DEFAULT_DISPLAY_SETTINGS) as (keyof DisplaySettings)[]) {
    const value = record[key];
    if (typeof value === 'boolean') {
      restored[key] = value;
    }
  }

  return restored;
}
