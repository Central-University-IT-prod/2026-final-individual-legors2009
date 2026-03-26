// Этот файл был создан Claude Opus 4.6
import { test, expect } from '@playwright/test';
import { setupGameAndStart, gameData } from './helpers';

const firstAnswer = gameData.rounds[0].themes[0].questions[0].answer.split('|')[0];

test.describe('Система передачи хода', () => {
	test.beforeEach(async ({ page }) => {
		await setupGameAndStart(page);
	});

	test('в начале игры ход у первого игрока (id=0)', async ({ page }) => {
		// Первый игрок (Саша) должен иметь бордер
		const playerCards = page.locator('.bg-secondary.rounded-2xl');
		const firstPlayer = playerCards.first();
		await expect(firstPlayer).toHaveClass(/border-primary/);
	});

	test('после правильного ответа ход переходит к ответившему', async ({ page }) => {
		// Инжектируем вопрос: activePlayer=1 (Ваня)
		await page.evaluate(() => {
			const aq = {
				themeIndex: 0,
				questionIndex: 0,
				status: 'waiting',
				activePlayer: 1,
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

		const answerInput = page.locator('input[name="answer"]');
		await answerInput.fill(firstAnswer);
		await answerInput.press('Enter');
		await page.waitForTimeout(500);

		// После правильного ответа move = 1 (Ваня)
		// Второй игрок должен иметь бордер
		const playerCards = page.locator('.bg-secondary.rounded-2xl');
		const secondPlayer = playerCards.nth(1);
		await expect(secondPlayer).toHaveClass(/border-primary/);
	});

	test('после неправильного ответа ход НЕ меняется', async ({ page }) => {
		// Инжектируем вопрос: activePlayer=1, но ответит неправильно
		// Все три игрока провалились — вопрос закроется
		await page.evaluate(() => {
			const aq = {
				themeIndex: 0,
				questionIndex: 0,
				status: 'waiting',
				activePlayer: 1,
				failedPlayers: [0, 2],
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

		const answerInput = page.locator('input[name="answer"]');
		await answerInput.fill('wrong_answer');
		await answerInput.press('Enter');
		await page.waitForTimeout(500);

		// Move остался 0 (Саша) — ход не изменился
		const playerCards = page.locator('.bg-secondary.rounded-2xl');
		const firstPlayer = playerCards.first();
		await expect(firstPlayer).toHaveClass(/border-primary/);
	});
});
