import { expect, test } from '@playwright/test'

const EDITION_LABEL = 'SPEEDFORCE Flash Edition — R$ 1.799'

test.describe('Lista de Espera — Reserva Prioritária', () => {
  test.beforeEach(async ({ page }) => {
    // Intercepta a chamada HTTP do EmailJS (/api/v1.0/email/send) e retorna 200 OK
    // para evitar envios reais de e-mail e falhas de rede durante os testes.
    await page.route('**/api/v1.0/email/send', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'text/plain',
        body: 'OK',
      })
    })

    await page.goto('/')
    await page.evaluate(() => window.localStorage.clear())

    const skipButton = page.getByRole('button', { name: /pular intro/i })
    if (await skipButton.isVisible()) {
      await skipButton.click()
    }
  })

  test('1. exibe todas as mensagens de erro obrigatórias ao enviar o formulário vazio', async ({
    page,
  }) => {
    await page.getByRole('button', { name: /ativar minha speed force/i }).click()

    const dialog = page.getByRole('dialog')
    await expect(dialog).toBeVisible()

    await dialog.getByRole('button', { name: /reservar meu lugar/i }).click()

    await expect(
      dialog.getByText('Informe seu nome completo (mínimo 3 caracteres).'),
    ).toBeVisible()
    await expect(dialog.getByText('Por favor, digite o seu e-mail.')).toBeVisible()
    await expect(dialog.getByText('Escolha uma edição de interesse.')).toBeVisible()
    await expect(
      dialog.getByText(
        'Você precisa aceitar o recebimento de avisos para entrar na lista.',
      ),
    ).toBeVisible()

    await expect(dialog.getByLabel('Nome completo')).toHaveAttribute(
      'aria-invalid',
      'true',
    )
    await expect(dialog.getByLabel('E-mail')).toHaveAttribute('aria-invalid', 'true')
    await expect(dialog.getByLabel('Edição de interesse')).toHaveAttribute(
      'aria-invalid',
      'true',
    )
    await expect(
      dialog.getByLabel('Aceito receber novidades e avisos do lançamento'),
    ).toHaveAttribute('aria-invalid', 'true')
  })

  test('2. valida nome com menos de 3 caracteres e e-mail em formato inválido', async ({
    page,
  }) => {
    await page.getByRole('button', { name: /ativar minha speed force/i }).click()

    const dialog = page.getByRole('dialog')
    await dialog.getByLabel('Nome completo').fill('AB')
    await dialog.getByLabel('E-mail').fill('email-invalido')
    await dialog.getByRole('button', { name: /reservar meu lugar/i }).click()

    await expect(
      dialog.getByText('Informe seu nome completo (mínimo 3 caracteres).'),
    ).toBeVisible()
    await expect(
      dialog.getByText('Informe um e-mail válido (ex: voce@dominio.com).'),
    ).toBeVisible()
  })

  test('3. realiza cadastro completo com sucesso exibindo nome, e-mail, edição e posição #1', async ({
    page,
  }) => {
    await page.getByRole('button', { name: /ativar minha speed force/i }).click()

    const dialog = page.getByRole('dialog')
    await dialog.getByLabel('Nome completo').fill('Maria Silva')
    await dialog.getByLabel('E-mail').fill('maria@speedforce.com')
    await dialog
      .getByLabel('Edição de interesse')
      .selectOption({ label: EDITION_LABEL })
    await dialog
      .getByLabel('Aceito receber novidades e avisos do lançamento')
      .check()

    await dialog.getByRole('button', { name: /reservar meu lugar/i }).click()

    await expect(
      dialog.getByRole('heading', { name: /reserva confirmada!/i }),
    ).toBeVisible()
    await expect(dialog.getByText(/Posição na fila:\s*#1/i)).toBeVisible()
    await expect(dialog.getByText('Maria Silva')).toBeVisible()
    await expect(dialog.getByText('maria@speedforce.com')).toBeVisible()
    await expect(dialog.getByText(EDITION_LABEL)).toBeVisible()
  })

  test('4. bloqueia cadastro duplicado ao tentar enviar o mesmo e-mail novamente', async ({
    page,
  }) => {
    await page.getByRole('button', { name: /ativar minha speed force/i }).click()

    const dialog = page.getByRole('dialog')

    // Primeiro cadastro válido
    await dialog.getByLabel('Nome completo').fill('Maria Silva')
    await dialog.getByLabel('E-mail').fill('maria@speedforce.com')
    await dialog
      .getByLabel('Edição de interesse')
      .selectOption({ label: EDITION_LABEL })
    await dialog
      .getByLabel('Aceito receber novidades e avisos do lançamento')
      .check()
    await dialog.getByRole('button', { name: /reservar meu lugar/i }).click()

    await expect(
      dialog.getByRole('heading', { name: /reserva confirmada!/i }),
    ).toBeVisible()

    // Fecha e reabre o modal para tentar cadastrar o mesmo e-mail
    await dialog.getByRole('button', { name: 'Fechar' }).first().click()
    await page.getByRole('button', { name: /ativar minha speed force/i }).click()

    await dialog.getByLabel('Nome completo').fill('Maria Silva')
    await dialog.getByLabel('E-mail').fill('MARIA@speedforce.com')
    await dialog
      .getByLabel('Edição de interesse')
      .selectOption({ label: EDITION_LABEL })
    await dialog
      .getByLabel('Aceito receber novidades e avisos do lançamento')
      .check()
    await dialog.getByRole('button', { name: /reservar meu lugar/i }).click()

    await expect(
      dialog.getByText('Este e-mail já está cadastrado na lista de espera.'),
    ).toBeVisible()
    await expect(dialog.getByLabel('E-mail')).toHaveAttribute('aria-invalid', 'true')
    await expect(
      dialog.getByRole('heading', { name: /reserva confirmada!/i }),
    ).toHaveCount(0)
  })

  test('5. limpa todos os campos e erros ao fechar e reabrir o modal', async ({
    page,
  }) => {
    await page.getByRole('button', { name: /ativar minha speed force/i }).click()

    const dialog = page.getByRole('dialog')

    await dialog.getByLabel('Nome completo').fill('AB')
    await dialog.getByLabel('E-mail').fill('email-invalido')
    await dialog.getByRole('button', { name: /reservar meu lugar/i }).click()

    await expect(
      dialog.getByText('Informe seu nome completo (mínimo 3 caracteres).'),
    ).toBeVisible()

    await dialog.getByRole('button', { name: 'Fechar' }).click()
    await expect(dialog).toHaveCount(0)

    await page.getByRole('button', { name: /ativar minha speed force/i }).click()
    await expect(dialog).toBeVisible()

    await expect(dialog.getByLabel('Nome completo')).toHaveValue('')
    await expect(dialog.getByLabel('E-mail')).toHaveValue('')
    await expect(dialog.getByLabel('Edição de interesse')).toHaveValue('')
    await expect(
      dialog.getByLabel('Aceito receber novidades e avisos do lançamento'),
    ).not.toBeChecked()
    await expect(
      dialog.getByText('Informe seu nome completo (mínimo 3 caracteres).'),
    ).toHaveCount(0)
    await expect(
      dialog.getByText('Informe um e-mail válido (ex: voce@dominio.com).'),
    ).toHaveCount(0)
  })
})
