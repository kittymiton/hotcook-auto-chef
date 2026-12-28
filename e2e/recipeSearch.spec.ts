import { RecipeSummaryList } from '@/lib/schema/recipeSchema';
import { expect, test } from '@playwright/test';
import { RecipeSearchPage } from './pages/RecipeSearchPage';

test.describe('RecipeList', () => {
  let searchPage: RecipeSearchPage;
  const recipes = [
    {
      id: 4,
      title: '豆乳とチンゲンサイのささみクリーム煮',
      point:
        '豆乳のまろやかさがチンゲンサイとささみとよく合い、優しい味わいの一品に。',
      talkRoomId: 1,
      tags: ['豆乳', 'チンゲンサイ', 'ささみ'],
    },
    {
      id: 3,
      title: 'チンゲンサイときのこのガーリック炒め',
      point:
        'ガーリックの風味がきのことチンゲンサイに絡まり、食欲をそそります。',
      talkRoomId: 1,
      tags: ['きのこ', 'チンゲンサイ', '中華料理'],
    },
    {
      id: 2,
      title: '焼き豆腐のすき焼き風',
      point: '牛肉の旨味が野菜と豆腐に染み込み、贅沢な味わいになります。',
      talkRoomId: 1,
      tags: ['牛肉', '豆腐', 'すき焼き'],
    },
    {
      id: 1,
      title: 'こんにゃくとピーマンのピリ辛炒め',
      point: '豆板醤のピリ辛がこんにゃくに絡んでおいしいです。',
      talkRoomId: 1,
      tags: ['ピリ辛', 'こんにゃく', 'ピーマン'],
    },
  ] satisfies RecipeSummaryList;

  test.beforeEach(async ({ page }) => {
    const email = process.env.E2E_EMAIL;
    const password = process.env.E2E_PASSWORD;

    if (!email || !password) {
      throw new Error('E2Eのログイン情報が設定されていません');
    }

    await page.goto('/login');
    await page.getByLabel('メールアドレス').fill(email);
    await page.getByLabel('パスワード').fill(password);
    await page.getByRole('button', { name: 'ログイン', exact: true }).click();

    await expect(page).toHaveURL(/\/talkRoom\/\d+$/, { timeout: 30000 });
    // TODO: ログイン回数が増えるため、E2Eの本数が増えてきたタイミングでstorageStateに切り替え
  });

  test.beforeEach(async ({ page }) => {
    // レシピAPIのモック
    await page.route('**/api/recipes', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(recipes),
      });
    });
    searchPage = new RecipeSearchPage(page);
  });

  test('自由入力検索およびタグとの複合検索ができる', async ({ page }) => {
    await searchPage.goto();

    await searchPage.searchByKeyword('牛肉');
    await expect(page).toHaveURL('/recipes?q=牛肉');

    await expect(searchPage.resultCount(1)).toBeVisible();
    await expect(searchPage.recipeCards).toHaveCount(1);
    await expect(searchPage.recipeTitle('焼き豆腐のすき焼き風')).toBeVisible();

    await searchPage.searchByTag('きのこ');
    await expect(page).toHaveURL('/recipes?q=牛肉&tag=きのこ');

    await expect(searchPage.tagChip('きのこ')).toBeVisible();
    await expect(searchPage.keywordChip('牛肉')).toBeVisible();
    await expect(searchPage.resultCount(0)).toBeVisible();
    // 0件時はカード数で検証し、個別のレシピ名の非表示確認は省略
    await expect(searchPage.recipeCards).toHaveCount(0);
    await expect(searchPage.noResultsMessage).toBeVisible();
  });

  test('検索条件の上書きとURLから検索バーへの同期ができる', async ({
    page,
  }) => {
    // URLに直接アクセス
    await searchPage.goto('/recipes?q=豆');
    await expect(searchPage.searchInput).toHaveValue('豆');
    await expect(searchPage.keywordChip('豆')).toBeVisible();
    await expect(searchPage.resultCount(3)).toBeVisible();
    await expect(searchPage.recipeCards).toHaveCount(3);

    // 検索バーから検索条件を上書き
    await searchPage.searchByKeyword('牛肉');
    await expect(page).toHaveURL('/recipes?q=牛肉');
    await expect(searchPage.searchInput).toHaveValue('牛肉');
    await expect(searchPage.keywordChip('豆')).not.toBeVisible();
    await expect(searchPage.keywordChip('牛肉')).toBeVisible();
    await expect(searchPage.resultCount(1)).toBeVisible();
    await expect(searchPage.recipeCards).toHaveCount(1);
    await expect(searchPage.recipeTitle('焼き豆腐のすき焼き風')).toBeVisible();

    // ブラウザ操作で以前の検索条件を復元
    await page.goBack();
    await expect(page).toHaveURL('/recipes?q=豆');
    await expect(searchPage.searchInput).toHaveValue('豆');
    await expect(searchPage.keywordChip('牛肉')).not.toBeVisible();
    await expect(searchPage.keywordChip('豆')).toBeVisible();
    await expect(searchPage.resultCount(3)).toBeVisible();
    await expect(searchPage.recipeCards).toHaveCount(3);
  });

  test('検索語を個別削除すると検索条件と検索結果および入力欄が更新される', async ({
    page,
  }) => {
    await searchPage.goto('/recipes?tag=チンゲンサイ');

    // 削除時の入力欄の更新も検証するため、入力操作での初期状態を準備
    await searchPage.searchByKeyword('ガーリック');
    await expect(page).toHaveURL('/recipes?tag=チンゲンサイ&q=ガーリック');
    await expect(searchPage.searchInput).toHaveValue('ガーリック');

    await searchPage.removeKeyword('ガーリック');
    await expect(page).toHaveURL('/recipes?tag=チンゲンサイ');

    await expect(searchPage.keywordChip('ガーリック')).not.toBeVisible();
    await expect(searchPage.tagChip('チンゲンサイ')).toBeVisible();
    await expect(searchPage.searchInput).toHaveValue('');
    await expect(searchPage.resultCount(2)).toBeVisible();
    await expect(searchPage.recipeCards).toHaveCount(2);
    // 代表レシピの表示
    await expect(
      searchPage.recipeTitle('豆乳とチンゲンサイのささみクリーム煮')
    ).toBeVisible();
  });

  test('タグを個別削除すると検索条件と検索結果が更新される', async ({
    page,
  }) => {
    // タグが2件指定された状態でアクセス
    await searchPage.goto('/recipes?tag=チンゲンサイ&tag=きのこ');

    await expect(searchPage.tagChip('チンゲンサイ')).toBeVisible();
    await expect(searchPage.tagChip('きのこ')).toBeVisible();
    await expect(searchPage.resultCount(1)).toBeVisible();
    await expect(searchPage.recipeCards).toHaveCount(1);

    await searchPage.removeTag('きのこ');
    await expect(page).toHaveURL('/recipes?tag=チンゲンサイ');

    await expect(searchPage.tagChip('きのこ')).not.toBeVisible();
    await expect(searchPage.tagChip('チンゲンサイ')).toBeVisible();
    await expect(searchPage.resultCount(2)).toBeVisible();
    await expect(searchPage.recipeCards).toHaveCount(2);
    await expect(
      searchPage.recipeTitle('豆乳とチンゲンサイのささみクリーム煮')
    ).toBeVisible();
  });

  test('検索条件を全解除すると初期状態に戻る', async ({ page }) => {
    await searchPage.goto('/recipes?tag=チンゲンサイ');

    // 全解除時の入力欄の初期化も検証するため、入力操作での初期状態を準備
    await searchPage.searchByKeyword('ガーリック');
    await expect(page).toHaveURL('/recipes?tag=チンゲンサイ&q=ガーリック');
    await expect(searchPage.searchInput).toHaveValue('ガーリック');

    await expect(searchPage.tagChip('チンゲンサイ')).toBeVisible();
    await expect(searchPage.keywordChip('ガーリック')).toBeVisible();
    await expect(searchPage.resultCount(1)).toBeVisible();
    await expect(searchPage.recipeCards).toHaveCount(1);

    await searchPage.clearAll();
    await expect(page).toHaveURL('/recipes');

    await expect(searchPage.tagChip('チンゲンサイ')).not.toBeVisible();
    await expect(searchPage.keywordChip('ガーリック')).not.toBeVisible();
    await expect(searchPage.searchInput).toHaveValue('');
    await expect(searchPage.main.getByText(/^検索結果：/)).not.toBeVisible();
    await expect(searchPage.recipeCards).toHaveCount(4);
    await expect(
      searchPage.recipeTitle('豆乳とチンゲンサイのささみクリーム煮')
    ).toBeVisible();
  });
});
