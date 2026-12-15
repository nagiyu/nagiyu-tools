import {
  convertDateTimeToUnixTimestamp,
  convertUnixMillisecondsToDateTime,
  convertUnixSecondsToDateTime,
  ERROR_MESSAGES,
  TIMEZONE_OPTIONS,
} from '@/lib/timestamp';

describe('timestamp', () => {
  describe('convertUnixSecondsToDateTime', () => {
    it('Unix秒を指定タイムゾーンの日時に変換できる', () => {
      const result = convertUnixSecondsToDateTime('0', 'Asia/Tokyo');

      expect(result.unixSeconds).toBe(0);
      expect(result.unixMilliseconds).toBe(0);
      expect(result.dateTimeInTimeZone).toBe('1970-01-01 09:00:00');
      expect(result.isoUtc).toBe('1970-01-01T00:00:00.000Z');
    });

    it('不正なUnix秒を入力した場合はエラーになる', () => {
      expect(() => convertUnixSecondsToDateTime('abc', 'Asia/Tokyo')).toThrow(
        ERROR_MESSAGES.INVALID_UNIX_TIMESTAMP
      );
    });
  });

  describe('convertUnixMillisecondsToDateTime', () => {
    it('Unixミリ秒を指定タイムゾーンの日時に変換できる', () => {
      const result = convertUnixMillisecondsToDateTime(1700000000000, 'Asia/Tokyo');

      expect(result.unixSeconds).toBe(1700000000);
      expect(result.unixMilliseconds).toBe(1700000000000);
      expect(result.dateTimeInTimeZone).toBe('2023-11-15 07:13:20');
      expect(result.isoUtc).toBe('2023-11-14T22:13:20.000Z');
    });
  });

  describe('convertDateTimeToUnixTimestamp', () => {
    it('日時文字列をUnixタイムスタンプに変換できる', () => {
      const result = convertDateTimeToUnixTimestamp('1970-01-01T09:00:00', 'Asia/Tokyo');

      expect(result.unixSeconds).toBe(0);
      expect(result.unixMilliseconds).toBe(0);
      expect(result.isoUtc).toBe('1970-01-01T00:00:00.000Z');
    });

    it('America/New_Yorkの日時を変換できる', () => {
      const result = convertDateTimeToUnixTimestamp('2024-01-15T09:30:00', 'America/New_York');

      expect(result.unixMilliseconds).toBe(1705329000000);
      expect(result.unixSeconds).toBe(1705329000);
      expect(result.isoUtc).toBe('2024-01-15T14:30:00.000Z');
    });

    it('不正な日時形式を入力した場合はエラーになる', () => {
      expect(() => convertDateTimeToUnixTimestamp('2024/01/15 09:30:00', 'Asia/Tokyo')).toThrow(
        ERROR_MESSAGES.INVALID_DATETIME
      );
    });

    it('不正なタイムゾーンを入力した場合はエラーになる', () => {
      expect(() => convertDateTimeToUnixTimestamp('2024-01-15T09:30:00', 'Asia/Invalid')).toThrow(
        ERROR_MESSAGES.INVALID_TIMEZONE
      );
    });
  });

  describe('夏時間の切り替え', () => {
    it.each([
      ['America/New_York', '2024-03-10T02:30'],
      ['Europe/London', '2024-03-31T01:30'],
      ['Australia/Sydney', '2024-10-06T02:30'],
    ])('%s で、夏時間で飛ぶ時刻 (%s) はエラーになる', (timeZone, dateTime) => {
      expect(() => convertDateTimeToUnixTimestamp(dateTime, timeZone)).toThrow(
        ERROR_MESSAGES.INVALID_DATETIME
      );
    });

    it('飛ぶ時刻の直前と直後は、1 秒差の Unix 時刻に変換できる', () => {
      const before = convertDateTimeToUnixTimestamp('2024-03-10T01:59:59', 'America/New_York');
      const after = convertDateTimeToUnixTimestamp('2024-03-10T03:00:00', 'America/New_York');

      expect(before.isoUtc).toBe('2024-03-10T06:59:59.000Z');
      expect(after.isoUtc).toBe('2024-03-10T07:00:00.000Z');
      expect(after.unixSeconds - before.unixSeconds).toBe(1);
    });

    // 重なる時刻は 2 つの時点のどちらかになる。どちらを選ぶかは決まりが無いので、ここでは確かめない
    it.each([
      [
        'America/New_York',
        '2024-11-03T01:30',
        '2024-11-03T05:30:00.000Z',
        '2024-11-03T06:30:00.000Z',
      ],
      ['Europe/London', '2024-10-27T01:30', '2024-10-27T00:30:00.000Z', '2024-10-27T01:30:00.000Z'],
      [
        'Australia/Sydney',
        '2024-04-07T02:30',
        '2024-04-06T15:30:00.000Z',
        '2024-04-06T16:30:00.000Z',
      ],
    ])(
      '%s で、夏時間の終わりに重なる時刻 (%s) は、重なる 2 つの時点のどちらかに変換し、同じ日時を表示する',
      (timeZone, dateTime, earlier, later) => {
        const result = convertDateTimeToUnixTimestamp(dateTime, timeZone);

        expect([earlier, later]).toContain(result.isoUtc);
        expect(result.dateTimeInTimeZone).toBe(`${dateTime.replace('T', ' ')}:00`);
      }
    );
  });

  describe('日時として表せる範囲の端', () => {
    it('ミリ秒は 8.64e15 まで変換できる', () => {
      const result = convertUnixMillisecondsToDateTime('8640000000000000', 'Asia/Tokyo');

      expect(result.isoUtc).toBe('+275760-09-13T00:00:00.000Z');
      expect(result.unixSeconds).toBe(8640000000000);
      expect(result.dateTimeInTimeZone).toBe('275760-09-13 09:00:00');
    });

    it('ミリ秒は -8.64e15 まで変換できる', () => {
      const result = convertUnixMillisecondsToDateTime('-8640000000000000', 'Asia/Tokyo');

      expect(result.isoUtc).toBe('-271821-04-20T00:00:00.000Z');
      expect(result.unixSeconds).toBe(-8640000000000);
    });

    it.each(['8640000000000001', '-8640000000000001'])(
      'ミリ秒 %s は日時として表せないのでエラーになる',
      (value) => {
        expect(() => convertUnixMillisecondsToDateTime(value, 'Asia/Tokyo')).toThrow(
          ERROR_MESSAGES.INVALID_UNIX_TIMESTAMP
        );
      }
    );

    it('秒は 8.64e12 まで変換できる', () => {
      const result = convertUnixSecondsToDateTime('8640000000000', 'Asia/Tokyo');

      expect(result.isoUtc).toBe('+275760-09-13T00:00:00.000Z');
      expect(result.unixMilliseconds).toBe(8640000000000000);
    });

    it.each(['8640000000001', '-8640000000001'])(
      '秒 %s は日時として表せないのでエラーになる',
      (value) => {
        expect(() => convertUnixSecondsToDateTime(value, 'Asia/Tokyo')).toThrow(
          ERROR_MESSAGES.INVALID_UNIX_TIMESTAMP
        );
      }
    );

    it('JavaScript で正確に扱えない整数はエラーになる', () => {
      expect(() => convertUnixMillisecondsToDateTime('9007199254740993', 'Asia/Tokyo')).toThrow(
        ERROR_MESSAGES.INVALID_UNIX_TIMESTAMP
      );
    });
  });

  describe('紀元前と 1970 年より前', () => {
    it('負の Unix 秒を、1970 年より前の日時に変換できる', () => {
      const result = convertUnixSecondsToDateTime('-1', 'Asia/Tokyo');

      expect(result.isoUtc).toBe('1969-12-31T23:59:59.000Z');
      expect(result.dateTimeInTimeZone).toBe('1970-01-01 08:59:59');
      expect(result.unixMilliseconds).toBe(-1000);
    });

    // 日時の欄の表示 (符号と 0 埋め) は #43 で扱うので、ここでは UTC と Unix の値だけを確かめる
    it('紀元前の時点の秒を、UTC と Unix の値に変換できる', () => {
      const result = convertUnixSecondsToDateTime('-62198755200', 'Asia/Tokyo');

      expect(result.isoUtc).toBe('-000001-01-01T00:00:00.000Z');
      expect(result.unixSeconds).toBe(-62198755200);
      expect(result.unixMilliseconds).toBe(-62198755200000);
    });

    it('紀元前の時点のミリ秒の端数は、Unix 秒では負の無限大の向きに切り捨てる', () => {
      const result = convertUnixMillisecondsToDateTime('-62198755199500', 'Asia/Tokyo');

      expect(result.isoUtc).toBe('-000001-01-01T00:00:00.500Z');
      expect(result.unixSeconds).toBe(-62198755200);
    });
  });

  it('主要な取引所のタイムゾーン選択肢を保持している', () => {
    expect(TIMEZONE_OPTIONS).toContainEqual({
      value: 'America/New_York',
      label: 'America/New_York (NYSE, NASDAQ)',
    });
    expect(TIMEZONE_OPTIONS).toContainEqual({
      value: 'Asia/Tokyo',
      label: 'Asia/Tokyo (TSE)',
    });
  });

  describe('TIMEZONE_OPTIONS', () => {
    it.each(TIMEZONE_OPTIONS.map((option) => option.value))(
      '%s は変換で受け付けられる有効なタイムゾーンである',
      (timeZone) => {
        expect(() => convertUnixSecondsToDateTime('0', timeZone)).not.toThrow();
      }
    );

    it('Europe/Berlin を選んで正しく変換できる', () => {
      const result = convertUnixSecondsToDateTime('1700000000', 'Europe/Berlin');

      expect(result.dateTimeInTimeZone).toBe('2023-11-14 23:13:20');
      expect(result.isoUtc).toBe('2023-11-14T22:13:20.000Z');
    });
  });
});
