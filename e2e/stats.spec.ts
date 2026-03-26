// Этот файл был создан Claude Opus 4.6
import { test, expect } from '@playwright/test';

const sampleStats = {
	rounds: 3,
	winners: [
		{ player: 'Саша', point: 1200 },
		{ player: 'Ваня', point: 800 },
		{ player: 'Алиса', point: 950 },
	],
	maxPoints: 1200,
	minPoints: -300,
};

function seedStats(page: import('@playwright/test').Page) {
	return page.evaluate((stats) => {
		localStorage.setItem('game-stats', JSON.stringify(stats));
	}, sampleStats);
}

test.describe('Страница статистики', () => {
	test.beforeEach(async ({ page }) => {
		await page.goto('/');
		await page.evaluate(() => localStorage.clear());
	});

	test('пустое состояние — «Ещё не сыграно ни одной игры»', async ({ page }) => {
		await page.goto('/static');
		await expect(page.getByRole('heading', { name: 'Статистика' })).toBeVisible();
		await expect(page.getByText('Ещё не сыграно ни одной игры')).toBeVisible();
	});

	test('ссылка «Вернуться в меню» ведёт на главную', async ({ page }) => {
		await page.goto('/static');
		await page.getByRole('link', { name: 'Вернуться в меню' }).click();
		await expect(page).toHaveURL('/');
	});

	test('с данными — отображаются карточки статистики', async ({ page }) => {
		await seedStats(page);
		await page.goto('/static');

		// «Всего игр» — число в карточке
		const gamesCard = page.locator('text=Всего игр').locator('..');
		await expect(gamesCard.getByText('3', { exact: true })).toBeVisible();

		// «Рекорд»
		const recordCard = page.locator('text=Рекорд').locator('..');
		await expect(recordCard.getByText('1200')).toBeVisible();

		// «Антирекорд»
		const antiCard = page.locator('text=Антирекорд').locator('..');
		await expect(antiCard.getByText('-300')).toBeVisible();
	});

	test('с данными — таблица победителей показывает всех игроков', async ({ page }) => {
		await seedStats(page);
		await page.goto('/static');

		await expect(page.getByRole('heading', { name: 'Победители' })).toBeVisible();

		// Заголовки таблицы
		await expect(page.getByRole('columnheader', { name: 'Игра' })).toBeVisible();
		await expect(page.getByRole('columnheader', { name: 'Игрок' })).toBeVisible();
		await expect(page.getByRole('columnheader', { name: 'Очки' })).toBeVisible();

		// Данные
		await expect(page.getByRole('cell', { name: 'Саша' })).toBeVisible();
		await expect(page.getByRole('cell', { name: 'Ваня' })).toBeVisible();
		await expect(page.getByRole('cell', { name: 'Алиса' })).toBeVisible();
	});

	test('кнопка «Очистить историю» сбрасывает данные', async ({ page }) => {
		await seedStats(page);
		await page.goto('/static');

		await expect(page.getByRole('heading', { name: 'Победители' })).toBeVisible();

		await page.getByRole('button', { name: 'Очистить историю' }).click();
		await page.waitForTimeout(300);

		await expect(page.getByText('Ещё не сыграно ни одной игры')).toBeVisible();
		await expect(page.getByRole('heading', { name: 'Победители' })).not.toBeVisible();

		const stored = await page.evaluate(() => localStorage.getItem('game-stats'));
		expect(stored).toBeNull();
	});

	test('ссылка «Статистика» в хедере на главной', async ({ page }) => {
		await page.goto('/');
		await page.evaluate(() => localStorage.clear());
		await page.reload();

		const statsLink = page.getByRole('link', { name: 'Статистика' });
		await expect(statsLink).toBeVisible();
		await statsLink.click();
		await expect(page).toHaveURL('/static');
		await expect(page.getByRole('heading', { name: 'Статистика' })).toBeVisible();
	});
});
