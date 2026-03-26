// Этот файл был создан Claude Opus 4.6
import { test, expect } from '@playwright/test';
import path from 'path';

// Пути к тестовым fixture-файлам
const VALID_PACK = path.resolve('e2e/fixtures/valid-alt-pack.json');
const INVALID_EMPTY = path.resolve('e2e/fixtures/invalid-empty-questions.json');
const INVALID_BROKEN = path.resolve('e2e/fixtures/invalid-broken-fields.json');

test.describe('Редактор пакета вопросов', () => {
	test.beforeEach(async ({ page }) => {
		// Чистим localStorage, заходим на главную чтобы загрузить стандартный пакет
		await page.goto('/');
		await page.evaluate(() => localStorage.clear());
		await page.reload();
		// Ждём пока Home загрузит gameData в localStorage
		await page.waitForTimeout(500);
		await page.goto('/editor');
	});

	// --- Базовая доступность ---

	test('страница открывается с заголовком и кнопками', async ({ page }) => {
		await expect(page.getByRole('heading', { name: 'Редактор пакета' })).toBeVisible();
		await expect(page.getByRole('button', { name: 'Экспорт' })).toBeVisible();
		await expect(page.getByRole('button', { name: 'Импорт' })).toBeVisible();
		await expect(page.getByRole('button', { name: 'Сброс' })).toBeVisible();
		await expect(page.getByRole('button', { name: 'Сохранить пакет' })).toBeVisible();
	});

	test('ссылка «Вернуться в меню» ведёт на главную', async ({ page }) => {
		await page.getByRole('link', { name: 'Вернуться в меню' }).click();
		await expect(page).toHaveURL('/');
	});

	// --- Превью ---

	test('превью показывает счётчики раундов, вопросов, котов', async ({ page }) => {
		await expect(page.getByText('Превью пакета')).toBeVisible();
		await expect(page.getByText('Раундов')).toBeVisible();
		await expect(page.getByText('Вопросов', { exact: true })).toBeVisible();
		await expect(page.getByText('Котов в мешке')).toBeVisible();
	});

	// --- Спойлер-блюр ---

	test('вопросы скрыты за блюром, кнопка снимает и возвращает', async ({ page }) => {
		// Блюр включён по умолчанию
		await expect(page.locator('.blur-md').first()).toBeVisible();

		// Показать — блюр исчезает
		await page.getByRole('button', { name: 'Показать вопросы' }).click();
		await expect(page.locator('.blur-md')).toHaveCount(0);

		// Скрыть — блюр возвращается
		await page.getByRole('button', { name: 'Скрыть вопросы' }).click();
		await expect(page.locator('.blur-md').first()).toBeVisible();
	});

	// --- Импорт ---

	test('импорт валидного JSON обновляет превью', async ({ page }) => {
		await page.locator('input[type="file"]').setInputFiles(VALID_PACK);
		await page.waitForTimeout(500);

		// Сообщение об успехе
		await expect(page.getByText('Пакет импортирован')).toBeVisible();

		// Превью обновилось — тема из alt-pack
		await page.getByRole('button', { name: 'Показать вопросы' }).click();
		await expect(page.getByText('Марвел')).toBeVisible();
	});

	test('импорт невалидного JSON (пустые вопросы) показывает ошибку', async ({ page }) => {
		await page.locator('input[type="file"]').setInputFiles(INVALID_EMPTY);
		await page.waitForTimeout(500);
		await expect(page.getByText('Ошибка валидации')).toBeVisible();
	});

	test('импорт невалидного JSON (битые поля) показывает ошибку', async ({ page }) => {
		await page.locator('input[type="file"]').setInputFiles(INVALID_BROKEN);
		await page.waitForTimeout(500);
		await expect(page.getByText('Ошибка валидации')).toBeVisible();
	});

	// --- Сброс ---

	test('сброс возвращает стандартный пакет', async ({ page }) => {
		// Импортируем альтернативный пакет
		await page.locator('input[type="file"]').setInputFiles(VALID_PACK);
		await page.waitForTimeout(500);

		// Сброс
		await page.getByRole('button', { name: 'Сброс' }).click();
		await expect(page.getByText('Пакет сброшен до стандартного')).toBeVisible();

		// Проверяем что вернулся стандартный пакет (тема из data.json)
		await page.getByRole('button', { name: 'Показать вопросы' }).click();
		await expect(page.getByText('Алгоритмы и структуры данных')).toBeVisible();
	});

	// --- Сохранённые пакеты ---

	test('сохранение пакета добавляет его в список', async ({ page }) => {
		// Пустой список
		await expect(page.getByText('Нет сохранённых пакетов')).toBeVisible();

		// Перехватываем dialog (prompt) и отвечаем названием
		page.on('dialog', (dialog) => dialog.accept('Тестовый пакет'));

		await page.getByRole('button', { name: 'Сохранить пакет' }).click();
		await expect(page.getByText('Пакет «Тестовый пакет» сохранён')).toBeVisible();

		// Пакет в списке
		await expect(page.getByText('Тестовый пакет', { exact: true })).toBeVisible();
		await expect(page.getByRole('button', { name: 'Загрузить' })).toBeVisible();
		await expect(page.getByRole('button', { name: 'Удалить' })).toBeVisible();
	});

	test('удаление пакета убирает его из списка', async ({ page }) => {
		// Сохраняем
		page.on('dialog', (dialog) => dialog.accept('Удаляемый'));
		await page.getByRole('button', { name: 'Сохранить пакет' }).click();
		await page.waitForTimeout(300);

		// Удаляем
		await page.getByRole('button', { name: 'Удалить' }).click();
		await expect(page.getByText('Нет сохранённых пакетов')).toBeVisible();

		// localStorage пуст
		const stored = await page.evaluate(() => localStorage.getItem('saved-packs'));
		expect(JSON.parse(stored!)).toHaveLength(0);
	});

	// --- Хедер ---

	test('ссылка «Редактор» видна в хедере на главной', async ({ page }) => {
		await page.goto('/');
		const link = page.getByRole('link', { name: 'Редактор' });
		await expect(link).toBeVisible();
		await link.click();
		await expect(page).toHaveURL('/editor');
	});

	// --- Guard ---

	test('редиректит на главную если игра уже идёт', async ({ page }) => {
		// Ставим round = 'round-1'
		await page.evaluate(() => {
			localStorage.setItem(
				'app-data',
				JSON.stringify({
					round: 'round-1',
					catinpoke: [],
					auction: [],
					move: 0,
					answeredQuestions: [],
					usedCatsInPoke: [],
					static: null,
				}),
			);
		});

		await page.goto('/editor');
		await page.waitForTimeout(1000);
		await expect(page).toHaveURL('/');
	});
});
