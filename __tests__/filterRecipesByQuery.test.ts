import { filterRecipesByQuery } from '@authenticated/recipes/utils/filterRecipesByQuery';

describe('filterRecipesByQuery', () => {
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
  ];

  it('検索語が未指定の場合、レシピを全件返す', () => {
    const searchWord: string[] = [];

    const result = filterRecipesByQuery(recipes, searchWord);
    expect(result).toEqual(recipes);
  });

  it('検索語が1件の場合、部分一致するレシピを全件返す', () => {
    const searchWord = ['豆乳'];

    const result = filterRecipesByQuery(recipes, searchWord);
    expect(result).toEqual([recipes[0]]);
  });

  it('検索語が2件の場合、すべての検索語に部分一致するレシピを全件返す', () => {
    const searchWord = ['チンゲンサイ', 'きのこ'];

    const result = filterRecipesByQuery(recipes, searchWord);
    expect(result).toEqual([recipes[1]]);
  });

  it('タイトルに部分一致する検索語を持つレシピを全件返す', () => {
    const searchWord = ['クリーム'];

    const result = filterRecipesByQuery(recipes, searchWord);
    expect(result).toEqual([recipes[0]]);
  });

  it('ポイントに部分一致する検索語を持つレシピを全件返す', () => {
    const searchWord = ['食欲'];

    const result = filterRecipesByQuery(recipes, searchWord);
    expect(result).toEqual([recipes[1]]);
  });

  it('タグに部分一致する検索語を持つレシピだけを全件返す', () => {
    const searchWord = ['中華'];

    const result = filterRecipesByQuery(recipes, searchWord);
    expect(result).toEqual([recipes[1]]);
  });

  it('検索語に部分一致するレシピが複数ある場合、該当するレシピを全件返す', () => {
    const searchWord = ['豆'];

    const result = filterRecipesByQuery(recipes, searchWord);
    expect(result).toEqual([recipes[0], recipes[2], recipes[3]]);
  });

  it('一致する検索語がない場合、空配列を返す', () => {
    const searchWord = ['存在しない検索語'];

    const result = filterRecipesByQuery(recipes, searchWord);
    expect(result).toEqual([]);
  });
});
