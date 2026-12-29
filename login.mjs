// Вход в Google. Нужен экран: на сервере запускайте в терминале удаленного рабочего стола.
process.env.NOTEBOOKLM_BROWSER_CHANNEL ||= 'chromium';
if (process.platform === 'linux' && !process.env.DISPLAY && !process.env.WAYLAND_DISPLAY) {
  console.error('Нет экрана. Запустите команду в терминале рабочего стола.');
  process.exit(2);
}
const { AuthManager } = await import('./node_modules/notebooklm-mcp/dist/auth/auth-manager.js');
const { ensureDirectories } = await import('./node_modules/notebooklm-mcp/dist/config.js');
ensureDirectories();
console.log('Сейчас откроется окно браузера. Войдите в Google, окно закроется само. На вход есть 10 минут.');
const ok = await new AuthManager().performSetup(undefined, true);
console.log(ok ? 'Готово: вход сохранен.' : 'Вход не выполнен.');
process.exit(ok ? 0 : 1);
