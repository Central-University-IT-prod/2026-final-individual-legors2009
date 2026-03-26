// Этот файл был создан Claude Opus 4.6
import { test, expect } from '@playwright/test';

function setupFinalRoundState() {
	return {
		players: [
			{ id: 0, name: 'Саша', config: { characterId: 0, skinColor: '#FFDCB5', shirtColor: '#E74C3C', hat: 'none', accessory: 'none' }, balance: 500, locked: true, key: 'p0' },
			{ id: 1, name: 'Ваня', config: { characterId: 1, skinColor: '#FFDCB5', shirtColor: '#3498DB', hat: 'none', accessory: 'none' }, balance: 300, locked: true, key: 'p1' },
			{ id: 2, name: 'Алиса', config: { characterId: 2, skinColor: '#FFDCB5', shirtColor: '#2ECC71', hat: 'none', accessory: 'none' }, balance: -100, locked: true, key: 'p2' },
		],
		appData: {
			round: 'final',
			catinpoke: [],
			auction: [],
			move: 0,
			state: 'noGame',
			answeredQuestions: [],
			usedCatsInPoke: [],
			static: null,
		},
	};
}

test.describe('Финальный раунд', () => {
	test.beforeEach(async ({ page }) => {
		await page.goto('/');
		await page.evaluate(() => localStorage.clear());

		const state = setupFinalRoundState();
		await page.evaluate(
			({ players, appData }) => {
				localStorage.setItem('player-setup', JSON.stringify(players));
				localStorage.setItem('app-data', JSON.stringify(appData));
			},
			state,
		);
		await page.reload();
	});

	test('eligibility — показывает участников с положительным балансом', async ({ page }) => {
		await expect(page.getByRole('heading', { name: 'Финальный раунд' })).toBeVisible();
		await expect(page.getByText('Саша')).toBeVisible();
		await expect(page.getByText('Ваня')).toBeVisible();
		await expect(page.getByText('Алиса')).toBeVisible();
		await expect(page.getByText('Не прошёл')).toBeVisible();
	});

	test('eligibility — кнопка "Начать финал" переходит к теме', async ({ page }) => {
		await page.getByRole('button', { name: 'Начать финал' }).click();
		await expect(page.getByText('Тема финального вопроса')).toBeVisible();
		await expect(page.getByText('История Интернета')).toBeVisible();
	});

	test('тема — кнопка "Сделать ставки" переходит к ставкам', async ({ page }) => {
		await page.getByRole('button', { name: 'Начать финал' }).click();
		await page.getByRole('button', { name: 'Сделать ставки' }).click();
		await expect(page.getByText('Секретная ставка')).toBeVisible();
	});

	test('ставка — валидация не даёт подтвердить пустую ставку', async ({ page }) => {
		await page.getByRole('button', { name: 'Начать финал' }).click();
		await page.getByRole('button', { name: 'Сделать ставки' }).click();

		const submitBtn = page.getByRole('button', { name: 'Подтвердить ставку' });
		await expect(submitBtn).toBeDisabled();
	});

	test('ставка — ввод ставки и подтверждение → handover', async ({ page }) => {
		await page.getByRole('button', { name: 'Начать финал' }).click();
		await page.getByRole('button', { name: 'Сделать ставки' }).click();

		await page.getByPlaceholder('Введите ставку').fill('100');
		await page.getByRole('button', { name: 'Подтвердить ставку' }).click();

		await expect(page.getByText('Ставка принята!')).toBeVisible();
	});

	test('0 игроков с положительным балансом — кнопка "Завершить игру"', async ({ page }) => {
		await page.evaluate(() => {
			const players = JSON.parse(localStorage.getItem('player-setup') || '[]');
			players.forEach((p: { balance: number }) => (p.balance = -100));
			localStorage.setItem('player-setup', JSON.stringify(players));
			localStorage.removeItem('final-round-data');
		});
		await page.reload();

		await expect(page.getByText('Нет игроков с положительным балансом')).toBeVisible();
		await expect(page.getByRole('button', { name: 'Завершить игру' })).toBeVisible();
	});
});
