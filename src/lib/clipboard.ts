/**
 * 改行を LF にそろえる。
 *
 * textarea は値の改行 (CRLF・CR) を LF にそろえるが、React の state はそろわない。
 * クリップボードから読み取った文字列をそのまま state に入れると、入力欄に見えている値と、
 * 変換に使う値がずれるので、state に入れる前に textarea と同じくそろえる。
 */
export function normalizeLineEndings(text: string): string {
  return text.replace(/\r\n?/g, '\n');
}
