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

    await expect(page).toHaveURL(/\/talkRoom\/\d+$/, { timeout: 15000 });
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

  test('タグ検索および自由入力との複合検索ができる', async ({ page }) => {
    await searchPage.goto();

    await test.step('パターン1：単一タグ検索', async () => {
      await searchPage.searchByTag('チンゲンサイ');

      await expect(page).toHaveURL('/recipes?tag=チンゲンサイ');
      await expect(searchPage.tagChip('チンゲンサイ')).toBeVisible();
      await expect(searchPage.resultCount(2)).toBeVisible();
      await expect(searchPage.recipeCards).toHaveCount(2);
    });

    await test.step('パターン2：複数タグ検索', async () => {
      await searchPage.searchByTag('きのこ');

      await expect(page).toHaveURL('/recipes?tag=チンゲンサイ&tag=きのこ');

      for (const tag of ['チンゲンサイ', 'きのこ']) {
        await expect(searchPage.tagChip(tag)).toBeVisible();
      }

      await expect(searchPage.resultCount(1)).toBeVisible();
      await expect(searchPage.recipeCards).toHaveCount(1);
    });

    await test.step('パターン3：検索語を追加して複合検索', async () => {
      await searchPage.searchByKeyword('ガーリック');

      await expect(page).toHaveURL(
        '/recipes?tag=チンゲンサイ&tag=きのこ&q=ガーリック'
      );

      for (const tag of ['チンゲンサイ', 'きのこ']) {
        await expect(searchPage.tagChip(tag)).toBeVisible();
      }

      await expect(searchPage.keywordChip('ガーリック')).toBeVisible();
      await expect(searchPage.resultCount(1)).toBeVisible();
      await expect(searchPage.recipeCards).toHaveCount(1);
      await expect(
        searchPage.recipeTitle('チンゲンサイときのこのガーリック炒め')
      ).toBeVisible();
    });
  });

  test('自由入力検索およびタグとの複合検索ができる', async ({ page }) => {
    await searchPage.goto();

    await test.step('パターン1：単一検索語で検索', async () => {
      await searchPage.searchByKeyword('豆');

      await expect(page).toHaveURL('/recipes?q=豆');
      await expect(searchPage.keywordChip('豆')).toBeVisible();
      await expect(searchPage.resultCount(3)).toBeVisible();
      await expect(searchPage.recipeCards).toHaveCount(3);
    });

    await test.step('パターン2：複数検索語で検索', async () => {
      await searchPage.searchByKeyword('牛肉');

      await expect(page).toHaveURL('/recipes?q=豆+牛肉');

      for (const keyword of ['豆', '牛肉']) {
        await expect(searchPage.keywordChip(keyword)).toBeVisible();
      }

      await expect(searchPage.resultCount(1)).toBeVisible();
      await expect(searchPage.recipeCards).toHaveCount(1);
      await expect(
        searchPage.recipeTitle('焼き豆腐のすき焼き風')
      ).toBeVisible();
    });

    await test.step('パターン3：タグを追加して複合検索（0件）', async () => {
      await searchPage.searchByTag('きのこ');

      await expect(page).toHaveURL('/recipes?q=豆+牛肉&tag=きのこ');

      for (const keyword of ['豆', '牛肉']) {
        await expect(searchPage.keywordChip(keyword)).toBeVisible();
      }

      await expect(searchPage.tagChip('きのこ')).toBeVisible();
      await expect(searchPage.resultCount(0)).toBeVisible();
      await expect(searchPage.recipeCards).toHaveCount(0);
      await expect(searchPage.noResultsMessage).toBeVisible();
      await expect(
        searchPage.recipeTitle('焼き豆腐のすき焼き風')
      ).not.toBeVisible();
    });
  });

  test('タグを個別削除すると検索条件と検索結果が更新される', async ({
    page,
  }) => {
    // 削除前の検索条件を準備
    await searchPage.goto('/recipes?tag=チンゲンサイ&tag=豆乳&q=豆');
    await expect(searchPage.resultCount(1)).toBeVisible();
    await expect(searchPage.recipeCards).toHaveCount(1);

    await test.step('パターン1：複数タグから1個削除', async () => {
      await searchPage.removeTag('豆乳');

      // パラメータの並び順に依存せず確認
      await expect(page).toHaveURL(
        (url) =>
          url.searchParams.getAll('tag').length === 1 &&
          url.searchParams.get('tag') === 'チンゲンサイ' &&
          url.searchParams.get('q') === '豆'
      );

      await expect(searchPage.tagChip('豆乳')).not.toBeVisible();
      await expect(searchPage.tagChip('チンゲンサイ')).toBeVisible();
      await expect(searchPage.keywordChip('豆')).toBeVisible();
      await expect(searchPage.resultCount(1)).toBeVisible();
      await expect(searchPage.recipeCards).toHaveCount(1);
    });

    await test.step('パターン2：最後のタグを削除', async () => {
      await searchPage.removeTag('チンゲンサイ');

      await expect(page).toHaveURL('/recipes?q=豆');

      await expect(searchPage.tagChip('チンゲンサイ')).not.toBeVisible();
      await expect(searchPage.keywordChip('豆')).toBeVisible();
      await expect(searchPage.resultCount(3)).toBeVisible();
      await expect(searchPage.recipeCards).toHaveCount(3);
      await expect(
        searchPage.recipeTitle('焼き豆腐のすき焼き風')
      ).toBeVisible();
    });
  });

  test('検索語を個別削除すると検索条件と検索結果および入力欄が更新される', async ({
    page,
  }) => {
    // 削除前の検索条件を準備
    await searchPage.goto('/recipes?tag=チンゲンサイ&q=ガーリック+食欲');
    await expect(searchPage.resultCount(1)).toBeVisible();
    await expect(searchPage.recipeCards).toHaveCount(1);

    await test.step('パターン1：複数検索語から1個削除', async () => {
      await searchPage.removeKeyword('食欲');

      await expect(page).toHaveURL('/recipes?tag=チンゲンサイ&q=ガーリック');

      await expect(searchPage.keywordChip('食欲')).not.toBeVisible();
      await expect(searchPage.keywordChip('ガーリック')).toBeVisible();
      await expect(searchPage.tagChip('チンゲンサイ')).toBeVisible();
      await expect(searchPage.searchInput).toHaveValue('ガーリック');
      await expect(searchPage.resultCount(1)).toBeVisible();
      await expect(searchPage.recipeCards).toHaveCount(1);
    });

    await test.step('パターン2：最後の検索語を削除', async () => {
      await searchPage.removeKeyword('ガーリック');

      await expect(page).toHaveURL('/recipes?tag=チンゲンサイ');

      await expect(searchPage.keywordChip('ガーリック')).not.toBeVisible();
      await expect(searchPage.tagChip('チンゲンサイ')).toBeVisible();
      await expect(searchPage.searchInput).toHaveValue('');
      await expect(searchPage.resultCount(2)).toBeVisible();
      await expect(searchPage.recipeCards).toHaveCount(2);
      await expect(
        searchPage.recipeTitle('豆乳とチンゲンサイのささみクリーム煮')
      ).toBeVisible();
    });
  });

  test('検索条件を全解除すると初期状態に戻る', async ({ page }) => {
    // 複合検索状態を準備
    await searchPage.goto(
      '/recipes?tag=チンゲンサイ&tag=きのこ&q=ガーリック+食欲'
    );

    await expect(searchPage.resultCount(1)).toBeVisible();
    await expect(searchPage.recipeCards).toHaveCount(1);

    // 検索条件の全解除
    await searchPage.clearAll();

    // URLの確認
    await expect(page).toHaveURL('/recipes');

    // タグチップの消滅
    for (const tag of ['チンゲンサイ', 'きのこ']) {
      await expect(searchPage.tagChip(tag)).not.toBeVisible();
    }

    // 検索語チップの消滅
    for (const keyword of ['ガーリック', '食欲']) {
      await expect(searchPage.keywordChip(keyword)).not.toBeVisible();
    }

    // 入力欄の初期化
    await expect(searchPage.searchInput).toHaveValue('');

    // 検索結果の初期化（件数表示の消滅・全4件の表示）
    await expect(searchPage.main.getByText(/^検索結果：/)).not.toBeVisible();
    await expect(searchPage.recipeCards).toHaveCount(4);

    // 全レシピが表示されることを確認
    await expect(searchPage.recipeCards).toHaveCount(4);
  });
});
