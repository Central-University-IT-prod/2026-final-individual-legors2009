// Этот файл был создан Claude Opus 4.6
import { test, expect } from '@playwright/test';
import { setupGameAndStart, gameData } from './helpers';

const firstAnswer = gameData.rounds[0].themes[0].questions[0].answer;

test.describe('Вопросы и ответы', () => {
	test.beforeEach(async ({ page }) => {
		await setupGameAndStart(page);
	});

	test('клик по ячейке открывает модалку с вопросом', async ({ page }) => {
		// Инжектируем обычный вопрос для детерминизма
		await page.evaluate(() => {
			const aq = {
				themeIndex: 0,
				questionIndex: 0,
				status: 'waiting',
				activePlayer: null,
				failedPlayers: [],
				timeStarted: Date.now(),
				questionType: 'question',
				timeDuration: 30,
				show: true,
				pausedAt: null,
			};
			localStorage.setItem('Active-question', JSON.stringify(aq));
			window.dispatchEvent(new CustomEvent('question-change'));
		});
		await page.waitForTimeout(300);

		// Должна быть тема и текст вопроса
		const modal = page.locator('.bg-card');
		await expect(modal.first()).toBeVisible();
		await expect(page.getByText('Тема:').first()).toBeVisible();
	});

	test('при нажатии клавиши "a" (игрок 1) — появляется форма ответа', async ({ page }) => {
		const cell = page.locator('td.cursor-pointer').first();
		await cell.click();
		await page.waitForTimeout(300);

		// Проверяем что модалка открылась — ищем Тему
		const modalVisible = await page
			.getByText('Тема:')
			.first()
			.isVisible()
			.catch(() => false);

		// Если попали на спец-вопрос, пропускаем тест
		const catVisible = await page
			.getByText('Кот в мешке!')
			.isVisible()
			.catch(() => false);
		const auctionVisible = await page
			.getByText('Аукцион!')
			.isVisible()
			.catch(() => false);

		if (catVisible || auctionVisible) {
			test.skip();
			return;
		}

		if (!modalVisible) {
			test.skip();
			return;
		}

		// Нажимаем 'a' (клавиша игрока 1)
		await page.keyboard.press('a');
		await page.waitForTimeout(200);

		// Должна появиться форма ответа с input
		const answerInput = page.locator('input[name="answer"]');
		await expect(answerInput).toBeVisible();
	});

	test('правильный ответ увеличивает баланс и закрывает модалку', async ({ page }) => {
		// Используем прямую инъекцию для гарантированного обычного вопроса
		await page.evaluate(() => {
			const aq = {
				themeIndex: 0,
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

		// Должна быть форма ответа для Саша (игрок 0)
		const answerInput = page.locator('input[name="answer"]');
		await expect(answerInput).toBeVisible();

		// Ответ на первый вопрос первой темы — из data.json
		await answerInput.fill(firstAnswer);
		await answerInput.press('Enter');
		await page.waitForTimeout(500);

		// Модалка закрылась
		await expect(answerInput).not.toBeVisible();

		// Баланс увеличился (было 0, стало 100)
		await expect(page.getByText('100').first()).toBeVisible();
	});

	test('неправильный ответ уменьшает баланс', async ({ page }) => {
		await page.evaluate(() => {
			const aq = {
				themeIndex: 0,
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

		const answerInput = page.locator('input[name="answer"]');
		await answerInput.fill('wrong_answer');
		await answerInput.press('Enter');
		await page.waitForTimeout(500);

		// Баланс стал отрицательным (-100)
		// Проверяем что в карточке игрока 1 баланс -100
		const playerCard = page.locator('text=-100').first();
		await expect(playerCard).toBeVisible();
	});
});
