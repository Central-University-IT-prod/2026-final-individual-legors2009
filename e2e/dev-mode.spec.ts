// Этот файл был создан Claude Opus 4.6
import { test, expect } from '@playwright/test';
import { setupGameAndStart } from './helpers';

test.describe('Dev Mode', () => {
	test.beforeEach(async ({ page }) => {
		await setupGameAndStart(page);
	});

	test('F2 открывает панель DEV MODE', async ({ page }) => {
		await page.keyboard.press('F2');
		await expect(page.getByText('DEV MODE')).toBeVisible();
	});

	test('F2 повторно закрывает панель', async ({ page }) => {
		await page.keyboard.press('F2');
		await expect(page.getByText('DEV MODE')).toBeVisible();

		await page.keyboard.press('F2');
		await expect(page.getByText('DEV MODE')).not.toBeVisible();
	});

	test('кнопка ✕ закрывает панель', async ({ page }) => {
		await page.keyboard.press('F2');
		await page.getByRole('button', { name: 'Закрыть панель разработчика' }).click();
		await expect(page.getByText('DEV MODE')).not.toBeVisible();
	});

	test('панель показывает спецвопросы', async ({ page }) => {
		await page.keyboard.press('F2');
		await expect(page.getByText('Спец. вопросы')).toBeVisible();
		await expect(page.getByText(/Кот:/)).toBeVisible();
		await expect(page.getByText(/Аукцион:/)).toBeVisible();
	});

	test('панель показывает правильный ответ', async ({ page }) => {
		await page.keyboard.press('F2');
		await expect(page.getByText('Правильный ответ')).toBeVisible();
	});

	test('изменение баланса через панель', async ({ page }) => {
		await page.keyboard.press('F2');

		const balanceInput = page.getByRole('spinbutton', { name: 'Баланс Саша' });
		await balanceInput.clear();
		await balanceInput.fill('9999');
		await page.getByRole('button', { name: 'Применить баланс Саша' }).click();

		// Проверяем что баланс обновился на игровом экране
		await expect(page.getByText('9999')).toBeVisible();
	});
});
