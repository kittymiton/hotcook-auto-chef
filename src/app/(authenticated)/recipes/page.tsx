'use client';

import { recipeSummaryListSchema } from '@/lib/schema/recipeSchema';
import { getErrorCode } from '@/lib/utils/getErrorCode';
import { userRoomSchema } from '@auth/lib/validation/userRoomSchema';
import { UnauthorizedError } from '@authenticated/components/error/UnauthorizedError';
import { Loading } from '@authenticated/components/Loading';
import { SideArea } from '@authenticated/components/side/SideArea';
import { SideNav } from '@authenticated/components/side/SideNav';
import { TagList } from '@authenticated/components/side/TagList';
import { useAuthedSWR } from '@authenticated/hooks/useAuthedSWR';
import { useRecipes } from '@authenticated/hooks/useRecipes';
import { RecipeList } from '@authenticated/recipes/components/RecipeList';
import { RecipeListDataState } from '@authenticated/recipes/components/RecipeListDataState';
import { RecipeSearch } from '@authenticated/recipes/components/RecipeSearch';
import { filterRecipesByQuery } from '@authenticated/recipes/utils/filterRecipesByQuery';
import { filterRecipesByTags } from '@authenticated/recipes/utils/filterRecipesByTags';
import { getRecentRecipeTags } from '@authenticated/recipes/utils/getRecentRecipeTags';
import {
  addSearchTag,
  normalizeSearchQuery,
  normalizeSearchTags,
  removeSearchQuery,
  removeSearchTag,
  updateSearchQuery,
} from '@authenticated/recipes/utils/recipeSearchParams';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Button } from '../../../components/ui/Button';
import { Icon } from '../../../components/ui/Icon';
import { IconWrapper } from '../../../components/ui/IconWrapper';

export default function RecipesPage() {
  const [search, setSearch] = useState('');
  const router = useRouter();

  const {
    data: recipes,
    error: recipesError,
    isLoading: isRecipesLoading,
  } = useRecipes(`/api/recipes`, recipeSummaryListSchema);

  // レシピ0件時に会話へ戻る導線用補助データ
  const {
    data: userRoom,
    error: userRoomError,
    isLoading: isUserRoomLoading, // 取得中でも本線UIは止めない
  } = useAuthedSWR('/api/userRoom', userRoomSchema);

  // 現在のURLパラメータを取得（読み取り専用）
  const searchParams = useSearchParams();
  const currentParams = searchParams.toString();

  const rawQuery = searchParams.get('q') ?? '';

  useEffect(() => {
    setSearch(rawQuery);
  }, [rawQuery]);

  // 検索条件を取得・正規化
  const selectedTags = normalizeSearchTags(searchParams.getAll('tag'));
  const selectedQuery = normalizeSearchQuery(searchParams.get('q') ?? '');

  if (recipesError) {
    const code = recipesError;

    if (code === 'UNAUTHORIZED') {
      return <UnauthorizedError />;
    }
  }

  if (userRoomError) {
    // UI分岐用にerrorCodeへ変換
    const code = getErrorCode(userRoomError);

    if (code === 'UNAUTHORIZED') {
      return <UnauthorizedError />;
    }
  }
  // TODO: UNAUTHORIZED判定関数化

  // エラーメッセージの重複判定用
  const userRoomErrorCode = userRoomError ? getErrorCode(userRoomError) : null;

  const talkRoomId = userRoom?.talkRoom.id;
  // TODO: 複数room/共有機能/URL直アクセス対応時、roomIdをURLparamsから取得、API（/api/talkRoom/[id]）で認可チェック

  // 1回目tagと一致するレシピを残す
  const tagMatchedRecipes =
    recipes && filterRecipesByTags(recipes, selectedTags);

  // 2回目結果をさらに絞り込み、tagとqのANDで一致するレシピを残す
  const searchedRecipes =
    tagMatchedRecipes && filterRecipesByQuery(tagMatchedRecipes, selectedQuery);

  // リンク先URLを作成
  const getSearchTagUrl = (tag: string) => addSearchTag(currentParams, tag);

  // 検索バーの入力を検索条件に上書き
  const handleSearchSubmit = () => {
    const nextParams = updateSearchQuery(currentParams, search);
    const params = new URLSearchParams(nextParams);
    setSearch(params.get('q') ?? '');
    router.push(nextParams ? `/recipes?${nextParams}` : '/recipes');
  };

  // tag個別削除
  const handleSearchTagRemove = (removeTag: string) => {
    const nextParams = removeSearchTag(currentParams, removeTag);
    router.push(nextParams ? `/recipes?${nextParams}` : '/recipes');
  };

  // 自由入力個別削除
  const handleSearchQueryRemove = (removeWord: string) => {
    const nextParams = removeSearchQuery(currentParams, removeWord);
    router.push(nextParams ? `/recipes?${nextParams}` : '/recipes');
  };

  // 全件クリア
  const handleSearchAllClear = () => {
    setSearch('');
    router.push(`/recipes`);
  };

  const renderSideNav = () => {
    if (isRecipesLoading && !recipes) {
      return <Loading />;
    }

    if (!recipes || recipes.length === 0) {
      return <SideNav />;
    }

    const displayTags = getRecentRecipeTags(recipes);

    return (
      <SideNav>
        <TagList tags={displayTags} getTagUrl={getSearchTagUrl} />
      </SideNav>
    );
  };
  // TODO: SideNav共通化

  return (
    <div className="flex h-[calc(100vh-55px)] gap-8">
      <SideArea>{renderSideNav()}</SideArea>

      <main className="min-h-0 flex-1 overflow-y-auto px-8 lg:pl-0 lg:pr-8">
        <div className="mx-auto max-w-3xl">
          <div className="flex gap-2">
            <RecipeSearch
              value={search}
              onChange={setSearch}
              onSubmit={handleSearchSubmit}
              onClear={handleSearchAllClear}
            />
          </div>

          <h1 className="mb-6 text-2xl font-bold">あなたのレシピ一覧</h1>
          <RecipeListDataState
            recipes={recipes}
            recipesError={recipesError}
            userRoomErrorCode={userRoomErrorCode}
            isRecipesLoading={isRecipesLoading}
          />

          {(selectedTags.length > 0 || selectedQuery.length > 0) && (
            <ul className="mb-4 flex flex-wrap gap-2">
              {selectedTags.map((tag) => (
                <li key={tag}>
                  <Button
                    variant="search-chip"
                    className="before:mr-1 before:content-['#']"
                    onClick={() => handleSearchTagRemove(tag)}
                    ariaLabel={`タグ ${tag}を削除`}
                  >
                    {tag}
                  </Button>
                </li>
              ))}

              {selectedQuery.map((word, index) => (
                <li key={index}>
                  <Button
                    variant="search-chip"
                    onClick={() => handleSearchQueryRemove(word)}
                    ariaLabel={`検索語 ${word}を削除`}
                  >
                    {word}
                  </Button>
                </li>
              ))}
            </ul>
          )}

          {searchedRecipes &&
            // 検索時だけ件数を表示する
            (selectedTags.length > 0 || selectedQuery.length > 0) && (
              <h2 className="mb-4">検索結果：{searchedRecipes.length}件</h2>
            )}

          {searchedRecipes && searchedRecipes.length === 0 && (
            <p className="mb-4">該当のレシピがありません</p>
          )}

          {searchedRecipes && <RecipeList recipes={searchedRecipes} />}

          {talkRoomId && (
            <div className="mt-6">
              <Button href={`/talkRoom/${talkRoomId}`} variant="action-primary">
                <IconWrapper>
                  <Icon
                    src="/icons/system/chat.svg"
                    width={14}
                    height={14}
                    className="size-[14px]"
                  />
                </IconWrapper>
                <span>Chat</span>
              </Button>
            </div>
            // TODO: 常時表示するチャットルームへの導線を共通コンポーネント化
          )}
        </div>
      </main>
      {/* TODO: Main領域のスクロール構造を整理、共通化範囲を検討・TalkAreaを汎用名にリネーム検討 */}
    </div>
  );
}
