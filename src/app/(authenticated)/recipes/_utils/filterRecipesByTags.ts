import type { RecipeSummaryList } from '@/lib/schema/recipeSchema';

// タグと一致するレシピを絞り込む
export const filterRecipesByTags = (
  recipes: RecipeSummaryList,
  tags: string[]
) =>
  tags.length > 0
    ? recipes.filter((recipe) => tags.every((tag) => recipe.tags.includes(tag)))
    : recipes;
