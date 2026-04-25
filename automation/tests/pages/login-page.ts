import { BasePage } from './base-page';

export class LoginPage extends BasePage {
  private emailInput = 'input[name="email"]';
  private passwordInput = 'input[name="password"]';
  private submitButton = 'button[type="submit"]';
  private errorMessage = '[data-testid="error-message"]';
  private forgotPasswordLink = 'text=Forgot Password';

  async navigate(): Promise<void> {
    await super.navigate('/login');
  }

  async login(email: string, password: string): Promise<void> {
    await this.page.fill(this.emailInput, email);
    await this.page.fill(this.passwordInput, password);
    await this.page.click(this.submitButton);
  }

  async loginWithEnter(email: string, password: string): Promise<void> {
    await this.page.fill(this.emailInput, email);
    await this.page.fill(this.passwordInput, password);
    await this.passwordInput.press('Enter');
  }

  async getErrorMessage(): Promise<string> {
    return this.getText(this.errorMessage);
  }

  async isErrorVisible(): Promise<boolean> {
    return this.isVisible(this.errorMessage);
  }

  async clickForgotPassword(): Promise<void> {
    await this.click(this.forgotPasswordLink);
  }

  async isSubmitEnabled(): Promise<boolean> {
    const button = this.page.locator(this.submitButton);
    return button.isEnabled();
  }

  async clearForm(): Promise<void> {
    await this.page.fill(this.emailInput, '');
    await this.page.fill(this.passwordInput, '');
  }
}