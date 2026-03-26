// Этот файл был создан Claude Opus 4.6
import { test, expect } from '@playwright/test';

test.describe('Настройка числа игроков', () => {
	test.beforeEach(async ({ page }) => {
		await page.goto('/');
		await page.evaluate(() => localStorage.clear());
		await page.reload();
		await page.waitForSelector('text=Игрок 1');
	});

	test('по умолчанию 3 игрока', async ({ page }) => {
		await expect(page.getByText('Игроков: 3')).toBeVisible();
		await expect(page.getByText('Игрок 1')).toBeVisible();
		await expect(page.getByText('Игрок 2')).toBeVisible();
		await expect(page.getByText('Игрок 3')).toBeVisible();
	});

	test('кнопка «+» добавляет 4-го игрока', async ({ page }) => {
		await page.getByRole('button', { name: 'Добавить игрока' }).click();
		await expect(page.getByText('Игроков: 4')).toBeVisible();
		await expect(page.getByText('Игрок 4')).toBeVisible();
	});

	test('кнопка «−» убирает последнего игрока', async ({ page }) => {
		await page.getByRole('button', { name: 'Убрать игрока' }).click();
		await expect(page.getByText('Игроков: 2')).toBeVisible();
		await expect(page.getByText('Игрок 3')).not.toBeVisible();
	});

	test('нельзя убрать ниже 2 игроков', async ({ page }) => {
		const removeBtn = page.getByRole('button', { name: 'Убрать игрока' });
		await removeBtn.click(); // 3 → 2
		await expect(page.getByText('Игроков: 2')).toBeVisible();
		await expect(removeBtn).toBeDisabled();
	});

	test('нельзя добавить больше 5 игроков', async ({ page }) => {
		const addBtn = page.getByRole('button', { name: 'Добавить игрока' });
		await addBtn.click(); // 3 → 4
		await addBtn.click(); // 4 → 5
		await expect(page.getByText('Игроков: 5')).toBeVisible();
		await expect(addBtn).toBeDisabled();
	});

	test('кнопки отключены если есть подтверждённый игрок', async ({ page }) => {
		const nameInput = page.getByPlaceholder('Введи имя...').first();
		await nameInput.fill('Тест');
		await page.getByRole('button', { name: /ПОДТВЕРДИТЬ/ }).first().click();

		await expect(page.getByRole('button', { name: 'Добавить игрока' })).toBeDisabled();
		await expect(page.getByRole('button', { name: 'Убрать игрока' })).toBeDisabled();
	});
});
