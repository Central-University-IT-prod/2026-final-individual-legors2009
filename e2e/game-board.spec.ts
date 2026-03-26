// Этот файл был создан Claude Opus 4.6
import { test, expect } from '@playwright/test';
import { setupGameAndStart, gameData } from './helpers';

test.describe('Игровое табло', () => {
	test.beforeEach(async ({ page }) => {
		await setupGameAndStart(page);
	});

	test('табло содержит 6 тем и 30 ячеек с вопросами', async ({ page }) => {
		// 6 тем из data.json
		const themes = gameData.rounds[0].themes.map((t) => t.name);
		for (const theme of themes) {
			await expect(page.getByText(theme)).toBeVisible();
		}

		// 30 кликабельных ячеек (6 тем × 5 вопросов)
		const cells = page.locator('td.cursor-pointer');
		await expect(cells).toHaveCount(30);
	});

	test('после ответа на вопрос ячейка становится неактивной', async ({ page }) => {
		// Инжектируем ответ на вопрос themeIndex=0, questionIndex=0
		await page.evaluate(() => {
			const appData = JSON.parse(localStorage.getItem('app-data') || '{}');
			appData.answeredQuestions = [{ themeIndex: 0, questionIndex: 0 }];
			localStorage.setItem('app-data', JSON.stringify(appData));
			window.dispatchEvent(new CustomEvent('question-change'));
		});
		await page.waitForTimeout(300);

		// Теперь 29 кликабельных ячеек вместо 30
		const cells = page.locator('td.cursor-pointer');
		await expect(cells).toHaveCount(29);
	});

	test('состояние табло сохраняется после перезагрузки', async ({ page }) => {
		// Добавляем отвеченный вопрос
		await page.evaluate(() => {
			const appData = JSON.parse(localStorage.getItem('app-data') || '{}');
			appData.answeredQuestions = [
				{ themeIndex: 0, questionIndex: 0 },
				{ themeIndex: 1, questionIndex: 0 },
			];
			localStorage.setItem('app-data', JSON.stringify(appData));
		});

		await page.reload();
		await page.waitForSelector('text=Раунд 1');
		await page.waitForTimeout(300);

		// 28 кликабельных ячеек
		const cells = page.locator('td.cursor-pointer');
		await expect(cells).toHaveCount(28);
	});
});
