import { expect, Locator, Page } from '@playwright/test';

export class ContactSection {
  readonly root: Locator;
  readonly formToggle: Locator;
  readonly disclosure: Locator;
  readonly emailInput: Locator;
  readonly messageInput: Locator;
  readonly submitButton: Locator;
  readonly successFeedback: Locator;
  readonly sendAnotherButton: Locator;

  constructor(page: Page) {
    this.root = page.getByTestId('home-contact');
    this.formToggle = page.getByTestId('contact-form-toggle');
    this.disclosure = page.getByTestId('contact-form-disclosure');
    this.emailInput = page.getByTestId('contact-email-input');
    this.messageInput = page.getByTestId('contact-message-input');
    this.submitButton = page.getByTestId('contact-submit');
    this.successFeedback = page.getByTestId('contact-feedback-success');
    this.sendAnotherButton = page.getByTestId('contact-send-another');
  }

  async openForm(): Promise<void> {
    await this.formToggle.click();
    await expect(this.disclosure).toHaveAttribute('aria-hidden', 'false');
    await expect(this.emailInput).toBeVisible();
  }

  async submitMessage(email: string, message: string): Promise<void> {
    await this.emailInput.fill(email);
    await this.messageInput.fill(message);
    await this.submitButton.click();
  }

  async expectSuccess(): Promise<void> {
    await expect(this.successFeedback).toBeVisible();
  }

  async resetForm(): Promise<void> {
    await this.sendAnotherButton.click();
    await expect(this.emailInput).toBeVisible();
    await expect(this.emailInput).toHaveValue('');
  }
}
