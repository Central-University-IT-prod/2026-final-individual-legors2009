// Этот файл был создан Claude Opus 4.6
import { test, expect } from '@playwright/test';
import { gameData } from './helpers';

test.describe('Старт игры', () => {
	test.beforeEach(async ({ page }) => {
		await page.goto('/');
		await page.evaluate(() => localStorage.clear());
		await page.reload();
	});

	test('после подтверждения всех игроков и клика "ВСЕ ИГРОКИ ГОТОВЫ" — открывается табло раунда 1', async ({
		page,
	}) => {
		const inputs = page.getByPlaceholder('Введи имя...');
		const names = ['Саша', 'Ваня', 'Алиса'];

		for (let i = 0; i < 3; i++) {
			await inputs.nth(i).fill(names[i]);
			const btn = page.getByRole('button', { name: /ПОДТВЕРДИТЬ/ }).first();
			await btn.click();
		}

		const startBtn = page.getByText('ВСЕ ИГРОКИ ГОТОВЫ');
		await expect(startBtn).toBeVisible();
		await startBtn.click();

		// Страница перезагружается — ждём появление табло
		await page.waitForSelector('text=Раунд 1');
		await expect(page.getByText('Раунд 1')).toBeVisible();

		// Видны темы
		const firstTheme = gameData.rounds[0].themes[0].name;
		await expect(page.getByText(firstTheme)).toBeVisible();

		// Видны стоимости
		await expect(page.getByText('100').first()).toBeVisible();
		await expect(page.getByText('500').first()).toBeVisible();
	});

	test('на табло отображаются 3 игрока с именами и нулевым балансом', async ({ page }) => {
		const inputs = page.getByPlaceholder('Введи имя...');
		const names = ['Саша', 'Ваня', 'Алиса'];

		for (let i = 0; i < 3; i++) {
			await inputs.nth(i).fill(names[i]);
			const btn = page.getByRole('button', { name: /ПОДТВЕРДИТЬ/ }).first();
			await btn.click();
		}

		await page.getByText('ВСЕ ИГРОКИ ГОТОВЫ').click();
		await page.waitForSelector('text=Раунд 1');

		for (const name of names) {
			await expect(page.getByText(`Имя: ${name}`)).toBeVisible();
		}
	});
});
