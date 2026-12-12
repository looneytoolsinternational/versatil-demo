import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const routes = ['/', '/nosotros', '/consultoria', '/comercializacion',
  '/comercializacion/motorreductores', '/comercializacion/productos-industriales',
  '/renta', '/contacto', '/cotizar', '/aviso-de-privacidad'];

for (const route of routes) {
  test(`${route}: renders, has no overflow and passes automated accessibility checks`, async ({ page }) => {
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    const response = await page.goto(route);
    expect(response.status()).toBe(200);
    await expect(page.locator('h1')).toHaveCount(1);
    await page.waitForFunction(() => document.getAnimations().length === 0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    expect(await page.evaluate(() => [...document.images].every(image => image.complete && image.naturalWidth > 0))).toBe(true);
    const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
    expect(result.violations.map(item => ({ id: item.id, impact: item.impact, targets: item.nodes.map(node => node.target) }))).toEqual([]);
    expect(errors).toEqual([]);
  });
}

test('contact only offers the three official email addresses', async ({ page }) => {
  const emails = ['nom@versatilconsulting.com.mx', 'administracion@versatilconsulting.com.mx', 'maquinaria@versatilconsulting.com.mx'];
  for (const path of ['/contacto', '/cotizar']) {
    await page.goto(path);
    await expect(page.locator('form,input,textarea')).toHaveCount(0);
    for (const email of emails) await expect(page.locator(`main a[href="mailto:${email}"]`).first()).toBeVisible();
    expect(await page.locator('a[href^="tel:"],a[href*="wa.me"]').count()).toBe(0);
  }
  await page.goto('/cotizar?departamento=renta');
  await expect(page.locator('[data-department="renta"]')).toHaveClass(/is-selected/);
  await page.goto('/cotizar?departamento=%3Cscript%3E');
  await expect(page.locator('.is-selected')).toHaveCount(0);
});

test('mobile menu supports keyboard and correct expanded state', async ({ page }) => {
  await page.goto('/');
  const button = page.locator('.menu-toggle');
  if (await button.isVisible()) {
    await expect(page.getByRole('navigation')).toBeHidden();
    await button.focus();
    await page.keyboard.press('Enter');
    await expect(button).toHaveAttribute('aria-expanded', 'true');
    await expect(page.getByRole('navigation')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(button).toHaveAttribute('aria-expanded', 'false');
    await expect(button).toBeFocused();
    await expect(page.getByRole('navigation')).toBeHidden();
  } else await expect(page.getByRole('navigation')).toBeVisible();
});

test('content and navigation are accessible without JavaScript', async ({ browser, baseURL }, testInfo) => {
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: testInfo.project.use.viewport });
  const page = await context.newPage();
  try {
    await page.goto(`${baseURL}/cotizar`);
    await expect(page.getByRole('navigation')).toBeVisible();
    await expect(page.locator('main a[href^="mailto:"]').first()).toBeVisible();
    await expect(page.locator('form,input,textarea')).toHaveCount(0);
  } finally { await context.close(); }
});

test('reduced motion cancels entrance and menu animations', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const button = page.locator('.menu-toggle');
  if (await button.isVisible()) await button.click();
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
  await expect(page.locator('h1')).toHaveCSS('opacity', '1');
});

test('motor details and comparison are operable by keyboard', async ({ page }) => {
  await page.goto('/');
  const inside = page.getByRole('button', { name: 'Interior', exact: true });
  await inside.press('Enter');
  await expect(inside).toHaveAttribute('aria-pressed', 'true');
  const pin = page.getByRole('button', { name: 'Motor eléctrico' });
  await pin.press('Enter');
  await expect(page.locator('#info-motor')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('#info-motor')).toBeHidden();

  const expand = page.getByRole('button', { name: 'Ampliar motorreductor' });
  await expand.press('Enter');
  const slider = page.getByRole('slider');
  await expect(slider).toBeFocused();
  await slider.press('Home');
  await expect(slider).toHaveValue('0');
  await slider.press('End');
  await expect(slider).toHaveValue('100');
  await page.keyboard.press('Escape');
  await expect(expand).toBeFocused();
});

test('rental and import drafts follow the selected service', async ({ page }) => {
  await page.goto('/renta');
  await page.getByRole('link', { name: 'Consultar disponibilidad' }).first().click();
  const draft = page.getByRole('link', { name: 'Abrir borrador' });
  const rental = new URL(await draft.getAttribute('href'));
  expect(rental.pathname).toBe('maquinaria@versatilconsulting.com.mx');
  expect(rental.searchParams.get('body')).toContain('Ubicación de la obra');
  await page.getByRole('link', { name: 'Consultoría NOM para importación' }).click();
  const consulting = new URL(await draft.getAttribute('href'));
  expect(consulting.pathname).toBe('nom@versatilconsulting.com.mx');
  expect(consulting.searchParams.get('body')).toContain('País de origen');
  expect(consulting.searchParams.get('body')).not.toContain('Ubicación de la obra');
});
