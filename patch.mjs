// Правки notebooklm-mcp 2.0.0: сервис переехал на notebook.google.com, а id из русских названий получались пустыми.
// Запускается сам после npm install. Повторный запуск безопасен.
import fs from 'node:fs';
const root = new URL('./node_modules/notebooklm-mcp/dist/', import.meta.url);
const edit = (file, pairs) => {
  const p = new URL(file, root); let s = fs.readFileSync(p, 'utf8');
  for (const [from, to, count] of pairs) {
    if (s.includes(to)) { console.log('уже исправлено:', file); continue; }
    const n = s.split(from).length - 1;
    if (n !== count) throw Error(`${file}: ожидалось ${count} мест, найдено ${n}`);
    s = s.replaceAll(from, to); console.log('исправлено:', file, n);
  }
  fs.writeFileSync(p, s);
};
edit('auth/auth-manager.js', [
  ['currentUrl.startsWith("https://notebooklm.google.com/")', '/^https:\\/\\/notebook(lm)?\\.google\\.com\\//.test(currentUrl)', 4],
  ['currentUrl.includes("notebooklm.google.com")', '/^https:\\/\\/notebook(lm)?\\.google\\.com/.test(currentUrl)', 1],
]);
edit('library/notebook-library.js', [
  ['            .substring(0, 30);\n        // Ensure uniqueness', '            .substring(0, 30) || "notebook";\n        // Ensure uniqueness', 1],
]);
// Надписи загрузки: русские и любые другие короткие строки с многоточием; длинный ответ загрузкой не считается.
edit('notebooklm/chat.js', [
  ['    const lower = text.toLowerCase();\n    if (PLACEHOLDER_SNIPPETS.some((s) => lower.includes(s)))\n        return true;',
   '    if (text.trim().length > 80)\n        return false;\n    const lower = text.toLowerCase();\n    if (PLACEHOLDER_SNIPPETS.some((s) => lower.includes(s)))\n        return true;', 1],
  ['if (text.length < 50 && text.trim().endsWith("..."))', 'if (/(\\.\\.\\.|…)$/.test(text.trim()))', 1],
  ['    return kept\n        .join("\\n")', '    if (kept[0] === "Thoughts")\n        kept.shift(); // заголовок свернутых рассуждений\n    return kept\n        .join("\\n")', 1],
]);
