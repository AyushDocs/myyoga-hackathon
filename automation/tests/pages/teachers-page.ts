import { BasePage } from './base-page';
import { expect } from '@playwright/test';

export class TeachersPage extends BasePage {
  private teacherCards = '[data-testid="teacher-card"]';
  private searchInput = 'input[name="search"]';
  private filterDropdown = 'select[name="filter"]';
  private loadingSpinner = '[data-testid="loading"]';
  private noResultsMessage = 'text=No teachers found';
  private teacherName = '[data-testid="teacher-name"]';
  private teacherRating = '[data-testid="teacher-rating"]';
  private teacherSpecialties = '[data-testid="teacher-specialties"]';

  async navigate(): Promise<void> {
    await super.navigate('/teachers');
    await this.waitForTeachersLoad();
  }

  async waitForTeachersLoad(): Promise<void> {
    await this.page.waitForSelector(this.teacherCards, { timeout: 10000 }).catch(() => {});
    await this.waitForNetworkIdle();
  }

  async getTeacherCount(): Promise<number> {
    return this.page.locator(this.teacherCards).count();
  }

  async getTeacherNames(): Promise<string[]> {
    return this.getAllTexts(this.teacherName);
  }

  async searchTeachers(query: string): Promise<void> {
    await this.page.fill(this.searchInput, query);
    await this.page.waitForTimeout(500);
  }

  async filterBySpecialty(specialty: string): Promise<void> {
    await this.page.selectOption(this.filterDropdown, specialty);
    await this.waitForTeachersLoad();
  }

  async clickTeacher(index: number = 0): Promise<void> {
    await this.page.locator(this.teacherCards).nth(index).click();
  }

  async isLoading(): Promise<boolean> {
    return this.isVisible(this.loadingSpinner);
  }

  async hasNoResults(): Promise<boolean> {
    return this.isVisible(this.noResultsMessage);
  }

  async getTeacherRating(index: number = 0): Promise<string> {
    return this.getText(`${this.teacherCards}:nth-of-type(${index + 1}) ${this.teacherRating}`);
  }

  async getTeacherSpecialties(index: number = 0): Promise<string[]> {
    const card = this.page.locator(this.teacherCards).nth(index);
    return card.locator(this.teacherSpecialties).allTextContents();
  }
}

export class TeacherDetailPage extends BasePage {
  private teacherName = 'h1[data-testid="teacher-name"]';
  private teacherBio = '[data-testid="teacher-bio"]';
  private teacherRating = '[data-testid="teacher-rating"]';
  private specialtiesList = '[data-testid="specialties"]';
  private languagesList = '[data-testid="languages"]';
  private bookSessionButton = 'button:has-text("Book Session")';
  private viewSlotsButton = 'button:has-text("View Available Slots")';
  private backToTeachersButton = 'button:has-text("Back to Teachers")';

  async navigate(teacherId: string): Promise<void> {
    await super.navigate(`/teachers/${teacherId}`);
  }

  async getTeacherName(): Promise<string> {
    return this.getText(this.teacherName);
  }

  async getTeacherBio(): Promise<string> {
    return this.getText(this.teacherBio);
  }

  async getTeacherRating(): Promise<string> {
    return this.getText(this.teacherRating);
  }

  async getSpecialties(): Promise<string[]> {
    return this.getAllTexts(`${this.specialtiesList} li`);
  }

  async getLanguages(): Promise<string[]> {
    return this.getAllTexts(`${this.languagesList} li`);
  }

  async clickBookSession(): Promise<void> {
    await this.click(this.bookSessionButton);
  }

  async clickViewSlots(): Promise<void> {
    await this.click(this.viewSlotsButton);
  }

  async clickBackToTeachers(): Promise<void> {
    await this.click(this.backToTeachersButton);
  }
}