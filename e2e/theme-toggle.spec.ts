// Этот файл был создан Claude Opus 4.6
import { test, expect } from '@playwright/test';

test.describe('Переключение темы', () => {
	test.beforeEach(async ({ page }) => {
		await page.goto('/');
		await page.evaluate(() => localStorage.clear());
		await page.reload();
	});

	test('кнопка переключения темы видна и кликабельна', async ({ page }) => {
		const toggleBtn = page.getByRole('button', { name: 'Toggle theme' });
		await expect(toggleBtn).toBeVisible();
	});

	test('можно переключить тему кликом', async ({ page }) => {
		const toggleBtn = page.getByRole('button', { name: 'Toggle theme' });

		// Запоминаем начальную тему
		const initialClass = await page.locator('html').getAttribute('class');

		await toggleBtn.click();
		await page.waitForTimeout(300);

		// Тема должна измениться после клика
		const newClass = await page.locator('html').getAttribute('class');
		expect(newClass).not.toBe(initialClass);
	});

	test('двойной клик возвращает исходную тему', async ({ page }) => {
		const toggleBtn = page.getByRole('button', { name: 'Toggle theme' });

		const initialClass = await page.locator('html').getAttribute('class');

		await toggleBtn.click();
		await page.waitForTimeout(300);
		await toggleBtn.click();
		await page.waitForTimeout(300);

		const finalClass = await page.locator('html').getAttribute('class');
		expect(finalClass).toBe(initialClass);
	});
});
