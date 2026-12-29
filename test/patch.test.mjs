import test from 'node:test';
import assert from 'node:assert/strict';
import { AuthManager } from '../node_modules/notebooklm-mcp/dist/auth/auth-manager.js';
import { waitForStableAnswer, sanitizeAnswer } from '../node_modules/notebooklm-mcp/dist/notebooklm/chat.js';
import { NotebookLibrary } from '../node_modules/notebooklm-mcp/dist/library/notebook-library.js';

// Страница, которая по очереди показывает тексты, последний остается.
const page = (texts) => {
  let i = 0;
  const locator = { last: () => locator, innerText: async () => texts[Math.min(i++, texts.length - 1)] };
  return { locator: () => locator, waitForTimeout: async () => {}, evaluate: async () => 1, isClosed: () => false, url: () => '' };
};
const ask = (texts) => waitForStableAnswer(page(texts), { timeoutMs: 5000, pollIntervalMs: 10 });

test('русская надпись загрузки не принимается за ответ', async () => {
  for (const s of ['Открытие заметок…', 'Изучение материала…', 'Thoughts\nИзучение материала…'])
    assert.equal(await ask([s, s, s, s, s, 'Готовый ответ.']), 'Готовый ответ.');
});
test('длинный ответ со словом loading возвращается', async () => {
  const s = 'Модуль data loading читает файл по частям, затем проверяет каждую строку и пишет результат в базу.';
  assert.equal(await ask([s]), s);
});
test('заголовок рассуждений убирается', () => assert.equal(sanitizeAnswer('Thoughts\nexpand_more\nОтвет'), 'Ответ'));
test('вход засчитывается на новом и старом адресе, но не на чужом', async () => {
  const at = (url) => AuthManager.prototype.waitForNotebook.call({}, { url: () => url, waitForTimeout: (ms) => new Promise((r) => setTimeout(r, ms)) }, 50);
  assert.equal(await at('https://notebook.google.com/'), true);
  assert.equal(await at('https://notebooklm.google.com/'), true);
  assert.equal(await at('https://notebook.google.com.example.org/'), false);
  assert.equal(await at('https://accounts.google.com/?continue=https://notebook.google.com/'), false);
});
test('русское название получает непустой id', () => {
  const id = (name, notebooks = []) => NotebookLibrary.prototype.generateId.call({ library: { notebooks } }, name);
  assert.equal(id('Аналитика затрат'), 'notebook');
  assert.equal(id('Учет', [{ id: 'notebook' }]), 'notebook-1');
});
