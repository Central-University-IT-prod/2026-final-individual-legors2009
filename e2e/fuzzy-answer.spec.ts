// Этот файл был создан Claude Opus 4.6
import { test, expect } from '@playwright/test';
import { setupGameAndStart } from './helpers';

/** Инжектирует вопрос themes[1][0] (answer: "python|питон", value: 100). */
async function injectQuestion(page: import('@playwright/test').Page) {
	await page.evaluate(() => {
		const aq = {
			themeIndex: 1,
			questionIndex: 0,
			status: 'waiting',
			activePlayer: 0,
			failedPlayers: [],
			timeStarted: Date.now(),
			questionType: 'question',
			timeDuration: 30,
			show: true,
			pausedAt: Date.now(),
		};
		localStorage.setItem('Active-question', JSON.stringify(aq));
		window.dispatchEvent(new CustomEvent('question-change'));
	});
	await page.waitForTimeout(300);
}

function getBalance(page: import('@playwright/test').Page) {
	return page.evaluate(() => {
		const raw = localStorage.getItem('player-setup');
		return raw ? JSON.parse(raw)[0].balance : null;
	});
}

test.describe('Нечёткая проверка ответов', () => {
	test.beforeEach(async ({ page }) => {
		await setupGameAndStart(page);
	});

	test('точный ответ принимается', async ({ page }) => {
		await injectQuestion(page);
		await page.locator('input[name="answer"]').fill('python');
		await page.locator('input[name="answer"]').press('Enter');
		await page.waitForTimeout(500);
		expect(await getBalance(page)).toBe(100);
	});

	test('ответ с опечаткой (Левенштейн ≤ 2) принимается', async ({ page }) => {
		await injectQuestion(page);
		// "pyton" — пропущена h, расстояние 1 от "python"
		await page.locator('input[name="answer"]').fill('pyton');
		await page.locator('input[name="answer"]').press('Enter');
		await page.waitForTimeout(500);
		expect(await getBalance(page)).toBe(100);
	});

	test('ответ в неправильной раскладке (EN→RU) принимается', async ({ page }) => {
		await injectQuestion(page);
		// "gbnjy" на EN-клавиатуре → enToRu → "питон"
		await page.locator('input[name="answer"]').fill('gbnjy');
		await page.locator('input[name="answer"]').press('Enter');
		await page.waitForTimeout(500);
		expect(await getBalance(page)).toBe(100);
	});

	test('совершенно неправильный ответ отклоняется', async ({ page }) => {
		await injectQuestion(page);
		await page.locator('input[name="answer"]').fill('javascript');
		await page.locator('input[name="answer"]').press('Enter');
		await page.waitForTimeout(500);
		expect(await getBalance(page)).toBe(-100);
	});
});
