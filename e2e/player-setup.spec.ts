// [path]: e2e/player-setup.spec.ts

import { test, expect } from '@playwright/test';

test.describe('Подготовка игры', () => {
	test.beforeEach(async ({ page }) => {
		await page.goto('/');
		await page.evaluate(() => localStorage.clear());
		await page.reload();
	});

	test('отображаются 3 карточки игроков', async ({ page }) => {
		const cards = page.getByText(/Игрок \d/);
		await expect(cards).toHaveCount(3);
	});

	test('кнопка подтверждения заблокирована без имени', async ({ page }) => {
		const confirmBtns = page.getByRole('button', { name: /ПОДТВЕРДИТЬ/ });
		await expect(confirmBtns.first()).toBeDisabled();
	});

	test('ввод имени разблокирует кнопку подтверждения', async ({ page }) => {
		const input = page.getByPlaceholder('Введи имя...').first();
		const confirmBtn = page.getByRole('button', { name: /ПОДТВЕРДИТЬ/ }).first();

		await input.fill('Саша');
		await expect(confirmBtn).toBeEnabled();
	});

	test('слишком короткое имя (1 символ) не даёт подтвердить', async ({ page }) => {
		const input = page.getByPlaceholder('Введи имя...').first();
		const confirmBtn = page.getByRole('button', { name: /ПОДТВЕРДИТЬ/ }).first();

		await input.fill('А');
		await expect(confirmBtn).toBeDisabled();
	});

	test('подтверждение игрока блокирует карточку', async ({ page }) => {
		const input = page.getByPlaceholder('Введи имя...').first();
		const confirmBtn = page.getByRole('button', { name: /ПОДТВЕРДИТЬ/ }).first();

		await input.fill('Саша');
		await confirmBtn.click();

		await expect(input).toBeDisabled();
		await expect(page.getByRole('button', { name: 'Изменить' }).first()).toBeVisible();
	});

	test('кнопка "Изменить" разблокирует карточку', async ({ page }) => {
		const input = page.getByPlaceholder('Введи имя...').first();
		const confirmBtn = page.getByRole('button', { name: /ПОДТВЕРДИТЬ/ }).first();

		await input.fill('Саша');
		await confirmBtn.click();

		const resetBtn = page.getByRole('button', { name: 'Изменить' }).first();
		await resetBtn.click();

		await expect(input).toBeEnabled();
	});

	test('все 3 игрока подтверждены — появляется "ВСЕ ИГРОКИ ГОТОВЫ"', async ({ page }) => {
		const inputs = page.getByPlaceholder('Введи имя...');
		const names = ['Саша', 'Ваня', 'Алиса'];

		for (let i = 0; i < 3; i++) {
			await inputs.nth(i).fill(names[i]);
			const btn = page.getByRole('button', { name: /ПОДТВЕРДИТЬ/ }).first();
			await btn.click();
		}

		await expect(page.getByText('ВСЕ ИГРОКИ ГОТОВЫ')).toBeVisible();
	});

	test('данные сохраняются в localStorage после перезагрузки', async ({ page }) => {
		const input = page.getByPlaceholder('Введи имя...').first();
		await input.fill('Саша');

		await page.waitForTimeout(500);
		await page.reload();

		await expect(page.getByPlaceholder('Введи имя...').first()).toHaveValue('Саша');
	});
});
