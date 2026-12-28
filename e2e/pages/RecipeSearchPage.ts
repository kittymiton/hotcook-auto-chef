import type { Page } from '@playwright/test';

export class RecipeSearchPage {
  constructor(private readonly page: Page) {}

  // メインエリア
  get main() {
    return this.page.getByRole('main');
  }

  // サイドバー
  get navigation() {
    return this.page.getByRole('navigation');
  }

  // 検索入力欄
  get searchInput() {
    return this.main.getByRole('textbox');
  }

  // レシピ一覧へ移動（検索条件付きURLにも対応）
  async goto(url = '/recipes') {
    await this.page.goto(url);
  }

  // タグ検索
  async searchByTag(tag: string) {
    await this.navigation
      .getByRole('link', { name: `タグ ${tag}で検索`, exact: true })
      .click();
  }

  // 自由入力検索
  async searchByKeyword(keyword: string) {
    await this.searchInput.fill(keyword);
    await this.main.getByRole('button', { name: '検索', exact: true }).click();
  }

  // タグチップを取得
  tagChip(tag: string) {
    return this.main.getByRole('button', {
      name: `タグ ${tag}を削除`,
      exact: true,
    });
  }

  // 検索語チップを取得
  keywordChip(keyword: string) {
    return this.main.getByRole('button', {
      name: `検索語 ${keyword}を削除`,
      exact: true,
    });
  }

  // レシピタイトルを取得
  recipeTitle(title: string) {
    return this.main.getByText(title, { exact: true });
  }

  // 検索結果件数を取得
  resultCount(count: number) {
    return this.main.getByText(`検索結果：${count}件`, { exact: true });
  }

  // 0件メッセージを取得
  get noResultsMessage() {
    return this.main.getByText('該当のレシピがありません', { exact: true });
  }

  // タグの個別削除
  async removeTag(tag: string) {
    await this.tagChip(tag).click();
  }

  // 検索語の個別削除
  async removeKeyword(keyword: string) {
    await this.keywordChip(keyword).click();
  }

  // レシピカード一覧
  get recipeCards() {
    return this.main.getByTestId('recipe-card');
  }

  // 検索条件の全解除
  async clearAll() {
    await this.main
      .getByRole('button', { name: 'クリア', exact: true })
      .click();
  }
}
