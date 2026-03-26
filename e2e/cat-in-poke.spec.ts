// [path]: e2e/cat-in-poke.spec.ts

// Этот файл был создан Claude Opus 4.6
import { test, expect } from '@playwright/test';
import { setupGameAndStart, gameData } from './helpers';

const cat0 = gameData.catsInPoke[0];

test.describe('Кот в мешке', () => {
	test.beforeEach(async ({ page }) => {
		await setupGameAndStart(page);
	});

	test('клик на ячейку "кот в мешке" — экран выбора игрока (фаза select)', async ({ page }) => {
		// Инжектируем catinpoke-вопрос напрямую
		await page.evaluate(() => {
			const aq = {
				themeIndex: 0,
				questionIndex: 0,
				status: 'waiting',
				activePlayer: null,
				failedPlayers: [],
				timeStarted: Date.now(),
				questionType: 'catinpoke',
				timeDuration: 10,
				show: true,
				pausedAt: null,
				catInPokeIndex: 0,
			};
			localStorage.setItem('Active-question', JSON.stringify(aq));
			window.dispatchEvent(new CustomEvent('question-change'));
		});
		await page.waitForTimeout(300);

		// Должен появиться экран "Кот в мешке!"
		await expect(page.getByText('Кот в мешке!')).toBeVisible();

		// Должна быть надпись "Выберите игрока"
		await expect(page.getByText('Выберите игрока, которому передать вопрос:')).toBeVisible();

		// Ходит игрок 0 (Саша) — его НЕ должно быть среди кнопок
		// Должны быть видны только Ваня и Алиса
		const buttons = page.locator('.bg-card button');
		await expect(buttons).toHaveCount(2);
	});

	test('полный флоу: выбор игрока → ставка → вопрос → ответ', async ({ page }) => {
		// Инжектируем catinpoke-вопрос
		await page.evaluate(() => {
			const aq = {
				themeIndex: 0,
				questionIndex: 0,
				status: 'waiting',
				activePlayer: null,
				failedPlayers: [],
				timeStarted: Date.now(),
				questionType: 'catinpoke',
				timeDuration: 30,
				show: true,
				pausedAt: null,
				catInPokeIndex: 0,
			};
			localStorage.setItem('Active-question', JSON.stringify(aq));
			window.dispatchEvent(new CustomEvent('question-change'));
		});
		await page.waitForTimeout(300);

		// Фаза 1: Выбор игрока — кликаем первую кнопку (Ваня или Алиса)
		const playerBtn = page.locator('.bg-card button').first();
		await playerBtn.click();
		await page.waitForTimeout(300);

		// Фаза 2: Ставка — должна быть видна тема из банка
		await expect(page.getByText(cat0.theme)).toBeVisible();
		await expect(page.getByText('Выберите ставку:')).toBeVisible();

		// Выбираем ставку 100
		await page.getByRole('button', { name: '100' }).click();
		await page.waitForTimeout(300);

		// Фаза 3: Вопрос — должен быть виден вопрос из банка
		await expect(page.getByText(cat0.question)).toBeVisible();

		// Форма ответа должна быть видна сразу (activePlayer уже назначен)
		const answerInput = page.locator('input[name="answer"]');
		await expect(answerInput).toBeVisible();

		// Отвечаем правильно
		await answerInput.fill(cat0.answer);
		await answerInput.press('Enter');
		await page.waitForTimeout(500);

		// Модалка закрылась
		await expect(answerInput).not.toBeVisible();
	});

	test('неправильный ответ на кота — сразу закрывается, нет второго шанса', async ({ page }) => {
		await page.evaluate(() => {
			const aq = {
				themeIndex: 0,
				questionIndex: 0,
				status: 'waiting',
				activePlayer: 1,
				failedPlayers: [],
				timeStarted: Date.now(),
				questionType: 'catinpoke',
				timeDuration: 30,
				show: true,
				pausedAt: null,
				catInPokeIndex: 0,
				bet: 100,
			};
			localStorage.setItem('Active-question', JSON.stringify(aq));
			window.dispatchEvent(new CustomEvent('question-change'));
		});
		await page.waitForTimeout(300);

		const answerInput = page.locator('input[name="answer"]');
		await answerInput.fill('неправильный ответ');
		await answerInput.press('Enter');
		await page.waitForTimeout(500);

		// Модалка должна закрыться сразу (без передачи другим игрокам)
		await expect(answerInput).not.toBeVisible();
	});
});
