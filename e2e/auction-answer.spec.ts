// Этот файл был создан Claude Opus 4.6
import { test, expect } from '@playwright/test';
import { setupGameAndStart, setPlayerBalances } from './helpers';

/** Инжектирует аукцион с уже выбранным игроком и ставкой. */
async function injectAuctionWithBet(
	page: import('@playwright/test').Page,
	activePlayer: number,
	bet: number,
) {
	await page.evaluate(
		({ activePlayer, bet }) => {
			const aq = {
				themeIndex: 0,
				questionIndex: 0,
				status: 'waiting',
				activePlayer,
				failedPlayers: [],
				timeStarted: Date.now(),
				questionType: 'auction',
				timeDuration: 30,
				show: true,
				pausedAt: null,
				bet,
			};
			localStorage.setItem('Active-question', JSON.stringify(aq));
			window.dispatchEvent(new CustomEvent('question-change'));
		},
		{ activePlayer, bet },
	);
	await page.waitForTimeout(300);
}

test.describe('Аукцион — ответы', () => {
	test.beforeEach(async ({ page }) => {
		await setupGameAndStart(page);
	});

	test('правильный ответ на аукцион → баланс += bet', async ({ page }) => {
		await setPlayerBalances(page, [500, 400, 300]);
		await injectAuctionWithBet(page, 1, 200);

		// Вводим правильный ответ (первый вопрос первой темы)
		const answerInput = page.locator('input[name="answer"]');
		const appData = await page.evaluate(() => {
			const raw = localStorage.getItem('game-data');
			return raw ? JSON.parse(raw) : null;
		});
		const correctAnswer = appData.rounds[0].themes[0].questions[0].answer.split('|')[0];
		await answerInput.fill(correctAnswer);
		await answerInput.press('Enter');
		await page.waitForTimeout(500);

		// Баланс игрока 1 вырос: 400 + 200 = 600
		const players = await page.evaluate(() => {
			const raw = localStorage.getItem('player-setup');
			return raw ? JSON.parse(raw) : null;
		});
		expect(players[1].balance).toBe(600);
	});

	test('неправильный ответ на аукцион → баланс -= bet, модалка закрывается', async ({ page }) => {
		await setPlayerBalances(page, [500, 400, 300]);
		await injectAuctionWithBet(page, 1, 200);

		const answerInput = page.locator('input[name="answer"]');
		await answerInput.fill('заведомо неправильный ответ');
		await answerInput.press('Enter');
		await page.waitForTimeout(500);

		// Модалка закрылась сразу (как кот)
		await expect(answerInput).not.toBeVisible();

		// Баланс игрока 1 уменьшился: 400 - 200 = 200
		const players = await page.evaluate(() => {
			const raw = localStorage.getItem('player-setup');
			return raw ? JSON.parse(raw) : null;
		});
		expect(players[1].balance).toBe(200);
	});

	test('после аукциона право хода остаётся у отвечавшего', async ({ page }) => {
		await setPlayerBalances(page, [500, 400, 300]);
		await injectAuctionWithBet(page, 2, 150);

		// Неправильный ответ
		const answerInput = page.locator('input[name="answer"]');
		await answerInput.fill('неправильно');
		await answerInput.press('Enter');
		await page.waitForTimeout(500);

		// Право хода у игрока 2 (Алиса)
		const move = await page.evaluate(() => {
			const raw = localStorage.getItem('app-data');
			return raw ? JSON.parse(raw).move : null;
		});
		expect(move).toBe(2);
	});
});
