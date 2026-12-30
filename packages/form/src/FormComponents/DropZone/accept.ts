/** Applies a file input's `accept` rules, which browsers don't enforce for dropped files.
 *
 *  Browsers take `file.type` from the operating system, so it can be empty or
 *  wrong: with Excel installed, Windows reports a CSV as `application/vnd.ms-excel`.
 *  A MIME rule therefore also accepts a file with no type, or one whose
 *  extension is the rule's subtype (`.csv` for `text/csv`). */
export const isAccepted = (file: File, accept: string | undefined): boolean => {
  const rules = (accept ?? '')
    .split(',')
    .map(rule => rule.trim().toLowerCase())
    .filter(Boolean);
  if (rules.length === 0) return true;

  const name = file.name.toLowerCase();
  const type = file.type.toLowerCase();

  return rules.some(rule => {
    if (rule === '*/*' || rule === '*') return true;
    if (rule.startsWith('.')) return name.endsWith(rule);
    if (!type) return true;
    if (rule.endsWith('/*')) return type.startsWith(rule.slice(0, -1));
    return type === rule || name.endsWith(`.${rule.split('/')[1]}`);
  });
};
