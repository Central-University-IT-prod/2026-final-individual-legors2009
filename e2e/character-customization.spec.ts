// Этот файл был создан Claude Opus 4.6
import { test, expect } from '@playwright/test';

test.describe('Кастомизация персонажей', () => {
	test.beforeEach(async ({ page }) => {
		await page.goto('/');
		await page.evaluate(() => localStorage.clear());
		await page.reload();
		await page.waitForSelector('text=Игрок 1');
	});

	test('карусель персонажей — стрелки переключают аватар', async ({ page }) => {
		// Правая стрелка карусели (вторая кнопка SVG со стрелкой)
		const rightArrow = page.locator('button svg path[d="M9 18l6-6-6-6"]').first();
		await expect(rightArrow).toBeVisible();

		// Кликаем стрелку вправо
		await rightArrow.locator('..').locator('..').click();
		await page.waitForTimeout(200);

		// Индикатор: второй dot должен стать активным (шире)
		const dots = page.locator('.flex.gap-1.justify-center button').first();
		const allDots = page.locator('.flex.gap-1.justify-center button');
		const secondDot = allDots.nth(1);
		await expect(secondDot).toHaveClass(/w-4/);
	});

	test('клик по аватару открывает панель кастомизации', async ({ page }) => {
		// Кликаем по области аватара
		const avatar = page.locator('.bg-linear-to-br').first();
		await avatar.click();
		await page.waitForTimeout(200);

		// Должна появиться панель кастомизации с кнопкой "Назад"
		await expect(page.getByText('Назад').first()).toBeVisible();
	});

	test('точки-индикаторы: 8 точек для 8 персонажей', async ({ page }) => {
		const dots = page.locator('.flex.gap-1.justify-center button');
		// У первого игрока 8 точек
		await expect(dots).toHaveCount(24); // 8 × 3 игрока
	});
});
