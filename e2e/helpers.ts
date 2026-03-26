// Этот файл был создан Claude Opus 4.6
import { type Page } from '@playwright/test';
import gameData from '../src/shared/config/data.json';

export { gameData };

/**
 * Подготавливает localStorage с 3 подтверждёнными игроками и запускает раунд 1.
 * Возвращает страницу с открытым игровым табло.
 */
export async function setupGameAndStart(page: Page) {
	await page.goto('/');
	await page.evaluate(() => localStorage.clear());
	await page.reload();
	await page.waitForSelector('text=Игрок 1');

	const inputs = page.getByPlaceholder('Введи имя...');
	const names = ['Саша', 'Ваня', 'Алиса'];

	for (let i = 0; i < 3; i++) {
		await inputs.nth(i).fill(names[i]);
		const btn = page.getByRole('button', { name: /ПОДТВЕРДИТЬ/ }).first();
		await btn.click();
	}

	const startBtn = page.getByText('ВСЕ ИГРОКИ ГОТОВЫ');
	await startBtn.click();
	await page.waitForSelector('text=Раунд 1');
}

/**
 * Кликает на первую доступную (не отвеченную) ячейку с указанной стоимостью.
 * Возвращает true если нашёл и кликнул.
 */
export async function clickCellByValue(page: Page, value: number): Promise<boolean> {
	const cell = page
		.locator('td')
		.filter({ hasText: String(value) })
		.first();
	if (await cell.isVisible()) {
		await cell.click();
		return true;
	}
	return false;
}

/**
 * Находит первую обычную ячейку (не кот, не аукцион) и кликает на неё.
 * Для этого проверяет что после клика открылся вопрос, а не спец-экран.
 */
/** Задаёт баланс игрокам (обновляет localStorage). */
export async function setPlayerBalances(page: Page, balances: number[]) {
	await page.evaluate((b) => {
		const raw = localStorage.getItem('player-setup');
		if (!raw) return;
		const players = JSON.parse(raw);
		for (let i = 0; i < b.length; i++) {
			players[i].balance = b[i];
		}
		localStorage.setItem('player-setup', JSON.stringify(players));
	}, balances);
}

export async function clickFirstRegularCell(page: Page) {
	const cells = page.locator('td.text-primary.cursor-pointer');
	const count = await cells.count();

	for (let i = 0; i < count; i++) {
		const cell = cells.nth(i);
		await cell.click();

		// Ждём модалку
		await page.waitForTimeout(300);

		// Если появился экран "Кот в мешке!" или "Аукцион!" — закрываем и пробуем следующую
		const catVisible = await page
			.getByText('Кот в мешке!')
			.isVisible()
			.catch(() => false);
		const auctionVisible = await page
			.getByText('Аукцион!')
			.isVisible()
			.catch(() => false);

		if (!catVisible && !auctionVisible) {
			// Обычный вопрос — модалка с темой и вопросом
			return;
		}

		// Закрыть спец-вопрос: выбрать первого игрока
		if (catVisible) {
			// Кот: выбрать игрока → выбрать ставку → ответить неправильно → закроется
			const playerBtn = page.locator('.bg-card button').first();
			await playerBtn.click();
			await page.waitForTimeout(200);
			// Ставка
			const betBtn = page.locator('.bg-card button').first();
			await betBtn.click();
			await page.waitForTimeout(200);
			// Ввести неправильный ответ
			const input = page.locator('input[name="answer"]');
			if (await input.isVisible().catch(() => false)) {
				await input.fill('__wrong__');
				await input.press('Enter');
			}
			await page.waitForTimeout(500);
		} else if (auctionVisible) {
			// Аукцион: нажать «Начать вопрос» (никто не может перебить при 0 балансе)
			// или спасовать всем, если ставки активны
			const startBtn = page.getByRole('button', { name: 'Начать вопрос' });
			if (await startBtn.isVisible().catch(() => false)) {
				await startBtn.click();
			} else {
				// Все пасуют
				for (let p = 0; p < 2; p++) {
					const passBtn = page.getByRole('button', { name: 'Пас' });
					if (await passBtn.isVisible().catch(() => false)) {
						await passBtn.click();
						await page.waitForTimeout(200);
					}
				}
			}
			await page.waitForTimeout(200);
			const input = page.locator('input[name="answer"]');
			if (await input.isVisible().catch(() => false)) {
				await input.fill('__wrong__');
				await input.press('Enter');
			}
			await page.waitForTimeout(500);
		}
	}
}
