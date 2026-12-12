import type { RecipeSummaryList } from '@/lib/schema/recipeSchema';

// 自由検索入力語に一致するレシピを絞り込む
export const filterRecipesByQuery = (
  recipes: RecipeSummaryList,
  query: string[]
) =>
  query.length > 0
    ? recipes.filter((recipe) => {
        // レシピ１件毎の検索対象を1配列にまとめ、検索語全てに使い回す
        const searchFields = [recipe.title, recipe.point, ...recipe.tags];
        // 中間 every：検索語全てが対象に含まれているか（AND）
        return query.every((searchWord) =>
          // 内側 some：各検索語が対象のいずれかに一致（OR）、検索語内部分一致
          searchFields.some((recipeText) => recipeText.includes(searchWord))
        );
      })
    : recipes;
