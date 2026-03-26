// Этот файл был создан Claude Opus 4.6
import { test, expect } from '@playwright/test';
import { setupGameAndStart, setPlayerBalances } from './helpers';

/** Инжектирует аукцион-вопрос в localStorage и диспатчит событие. */
async function injectAuction(page: import('@playwright/test').Page) {
	await page.evaluate(() => {
		const aq = {
			themeIndex: 0,
			questionIndex: 0,
			status: 'waiting',
			activePlayer: null,
			failedPlayers: [],
			timeStarted: Date.now(),
			questionType: 'auction',
			timeDuration: 30,
			show: true,
			pausedAt: null,
		};
		localStorage.setItem('Active-question', JSON.stringify(aq));
		window.dispatchEvent(new CustomEvent('question-change'));
	});
	await page.waitForTimeout(300);
}

test.describe('Аукцион', () => {
	test.beforeEach(async ({ page }) => {
		await setupGameAndStart(page);
	});

	test('баланс 0 у всех — экран «Никто не может перебить», кнопка «Начать вопрос»', async ({
		page,
	}) => {
		await injectAuction(page);

		await expect(page.getByText('Аукцион!')).toBeVisible();
		await expect(page.getByText('Никто не может перебить ставку.')).toBeVisible();

		const startBtn = page.getByRole('button', { name: 'Начать вопрос' });
		await expect(startBtn).toBeVisible();
	});

	test('«Начать вопрос» → открывается вопрос с формой ответа', async ({ page }) => {
		await injectAuction(page);

		await page.getByRole('button', { name: 'Начать вопрос' }).click();
		await page.waitForTimeout(300);

		const answerInput = page.locator('input[name="answer"]');
		await expect(answerInput).toBeVisible();
		await expect(page.getByText('Тема:').first()).toBeVisible();
	});

	test('игроки с балансом — экран ставок с input и кнопками', async ({ page }) => {
		await setPlayerBalances(page, [500, 400, 300]);
		await injectAuction(page);

		await expect(page.getByText('Аукцион!')).toBeVisible();

		// Панель ставок видна (не экран «Никто не может перебить»)
		await expect(page.getByRole('button', { name: 'Начать вопрос' })).not.toBeVisible();
		await expect(page.getByText('Ход:')).toBeVisible();

		// Кнопки «Ставка», «Ва-банк!», «Пас»
		await expect(page.getByRole('button', { name: 'Ставка' })).toBeVisible();
		await expect(page.getByRole('button', { name: 'Ва-банк!' })).toBeVisible();
		await expect(page.getByRole('button', { name: 'Пас' })).toBeVisible();
	});

	test('пас всех игроков → movePlayer побеждает за номинал → вопрос открывается', async ({
		page,
	}) => {
		await setPlayerBalances(page, [500, 400, 300]);
		await injectAuction(page);

		// Все кроме movePlayer пасуют
		await page.getByRole('button', { name: 'Пас' }).click();
		await page.waitForTimeout(200);
		await page.getByRole('button', { name: 'Пас' }).click();
		await page.waitForTimeout(300);

		// Должна появиться форма ответа
		const answerInput = page.locator('input[name="answer"]');
		await expect(answerInput).toBeVisible();
	});

	test('ставка повышается → ход переходит к следующему', async ({ page }) => {
		// move=0 (Саша 500), Ваня 400, Алиса 300
		await setPlayerBalances(page, [500, 400, 300]);
		await injectAuction(page);

		// Ход у игрока 1 (Ваня) — он следующий после movePlayer
		await expect(page.getByText('Ход:').locator('..').getByText('Ваня')).toBeVisible();

		// Ваня ставит 200
		const input = page.locator('input[type="number"]');
		await input.fill('200');
		await page.getByRole('button', { name: 'Ставка' }).click();
		await page.waitForTimeout(200);

		// Теперь ход у Алисы
		await expect(page.getByText('Ход:').locator('..').getByText('Алиса')).toBeVisible();

		// Текущая ставка обновилась
		await expect(page.getByText('Ставка: 200')).toBeVisible();
	});

	test('ва-банк перебивается только ва-банком', async ({ page }) => {
		await setPlayerBalances(page, [500, 400, 300]);
		await injectAuction(page);

		// Ваня идёт ва-банк (400)
		await page.getByRole('button', { name: 'Ва-банк!' }).click();
		await page.waitForTimeout(200);

		// Текущая ставка = 400, метка «Ва-банк!»
		await expect(page.getByText('Ставка: 400')).toBeVisible();
		await expect(page.getByText('(Ва-банк!)')).toBeVisible();

		// Ход у Алисы — обычная ставка скрыта (нет input), только ва-банк и пас
		const numberInput = page.locator('input[type="number"]');
		await expect(numberInput).not.toBeVisible();
	});
});
