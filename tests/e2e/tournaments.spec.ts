// Prueba de extremo a extremo (E2E) de Torneos Win con Playwright.
import { expect, test } from '@playwright/test';

test('una persona crea un torneo, cambia su estado, usa Ctrl+Z y Ctrl+Y, y lo elimina', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('TORNEOS');

  const name = `Copa E2E ${Date.now()}`;
  await page.getByLabel('Nombre del torneo').fill(name);
  await page.getByLabel('Disciplina').fill('Fútbol Sala');
  await page.getByRole('button', { name: 'Crear torneo' }).click();

  const cardHeading = page.getByRole('heading', { level: 3, name });
  await expect(cardHeading).toBeVisible();

  const card = page.locator('li.tournament-card', { hasText: name });
  await card.getByRole('button', { name: /Pasar a/ }).click();
  await expect(card.locator('.badge')).toHaveText('Inscripciones');

  // H3.2: Deshacer con Ctrl+Z y rehacer con Ctrl+Y
  await page.keyboard.press('Control+z');
  await expect(card.locator('.badge')).toHaveText('Borrador');

  await page.keyboard.press('Control+y');
  await expect(card.locator('.badge')).toHaveText('Inscripciones');

  await card.getByRole('button', { name: `Eliminar ${name}` }).click();
  await expect(cardHeading).toHaveCount(0);
});

test('muestra un error de validación si el nombre está vacío', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Disciplina').fill('Baloncesto');
  await page.getByRole('button', { name: 'Crear torneo' }).click();
  await expect(page.getByRole('alert')).toHaveText('El nombre del torneo es obligatorio');
});
