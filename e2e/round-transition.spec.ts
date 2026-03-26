// Этот файл был создан Claude Opus 4.6
import { test, expect } from '@playwright/test';
import { setupGameAndStart, gameData } from './helpers';

const round2Themes = gameData.rounds[1].themes;

test.describe('Переход между раундами', () => {
	test.beforeEach(async ({ page }) => {
		await setupGameAndStart(page);
	});

	test('когда все вопросы отвечены — показываются итоги раунда', async ({ page }) => {
		// Инжектируем все 30 отвеченных вопросов
		await page.evaluate(() => {
			const appData = JSON.parse(localStorage.getItem('app-data') || '{}');
			const answered = [];
			for (let t = 0; t < 6; t++) {
				for (let q = 0; q < 5; q++) {
					answered.push({ themeIndex: t, questionIndex: q });
				}
			}
			appData.answeredQuestions = answered;
			localStorage.setItem('app-data', JSON.stringify(appData));
			window.dispatchEvent(new CustomEvent('question-change'));
		});
		await page.waitForTimeout(500);

		// Должен появиться экран итогов
		await expect(page.getByText('Итоги раунда 1')).toBeVisible();

		// Все 3 игрока в таблице
		await expect(page.getByText('Саша')).toBeVisible();
		await expect(page.getByText('Ваня')).toBeVisible();
		await expect(page.getByText('Алиса')).toBeVisible();

		// Кнопка перехода ко 2-му раунду
		await expect(page.getByRole('button', { name: 'Второй раунд' })).toBeVisible();
	});

	test('кнопка "Второй раунд" переключает на раунд 2', async ({ page }) => {
		// Инжектируем все 30 отвеченных вопросов
		await page.evaluate(() => {
			const appData = JSON.parse(localStorage.getItem('app-data') || '{}');
			const answered = [];
			for (let t = 0; t < 6; t++) {
				for (let q = 0; q < 5; q++) {
					answered.push({ themeIndex: t, questionIndex: q });
				}
			}
			appData.answeredQuestions = answered;
			localStorage.setItem('app-data', JSON.stringify(appData));
			window.dispatchEvent(new CustomEvent('question-change'));
		});
		await page.waitForTimeout(500);

		await page.getByRole('button', { name: 'Второй раунд' }).click();

		// Страница перезагрузится — ждём раунд 2
		const firstR2Theme = round2Themes[0].name;
		await page.waitForSelector(`text=${firstR2Theme}`, { timeout: 10000 });

		// Темы раунда 2
		await expect(page.getByText(firstR2Theme)).toBeVisible();
		await expect(page.getByText(round2Themes[1].name)).toBeVisible();

		// Стоимости удвоены
		await expect(page.getByText('200').first()).toBeVisible();
		await expect(page.getByText('1000').first()).toBeVisible();
	});
});
