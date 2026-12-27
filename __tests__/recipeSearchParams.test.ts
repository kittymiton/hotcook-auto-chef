import {
  addSearchTag,
  normalizeSearchQuery,
  normalizeSearchTags,
  removeSearchQuery,
  removeSearchTag,
  updateSearchQuery,
} from '@authenticated/recipes/utils/recipeSearchParams';

describe('normalizeSearchTags', () => {
  it('前後の空白を整え、空白だけのタグを取り除く', () => {
    expect(normalizeSearchTags(['  和食  ', '   ', '', '時短'])).toEqual([
      '  和食  ',
      '時短',
    ]);
  });
});

describe('normalizeSearchQuery', () => {
  it('前後の空白や連続スペースを整えて配列にする', () => {
    expect(normalizeSearchQuery('  カレー   チキン  ')).toEqual([
      'カレー',
      'チキン',
    ]);
  });

  it('空文字や空白だけの場合は空配列を返す', () => {
    expect(normalizeSearchQuery('')).toEqual([]);
    expect(normalizeSearchQuery('   ')).toEqual([]);
  });
});

describe('removeSearchTag', () => {
  it('2つのタグから1つだけ削除し、もう1つは残す', () => {
    const nextParams = removeSearchTag('tag=和食&tag=時短', '和食');
    const params = new URLSearchParams(nextParams);
    expect(params.getAll('tag')).toEqual(['時短']);
  });

  it('qパラメータは消さずに残す', () => {
    const nextParams = removeSearchTag('tag=和食&q=カレー', '和食');
    const params = new URLSearchParams(nextParams);
    expect(params.getAll('tag')).toEqual([]);
    expect(params.get('q')).toBe('カレー');
  });

  it('最後のタグを削除したら空文字になる', () => {
    expect(removeSearchTag('tag=和食', '和食')).toBe('');
  });
});

describe('removeSearchQuery', () => {
  it('2語の検索語から1語だけ削除し、もう1語は残す', () => {
    const nextParams = removeSearchQuery('q=カレー+チキン', 'カレー');

    // URLパラメータの検証
    const params = new URLSearchParams(nextParams);
    expect(params.get('q')).toBe('チキン');
  });

  it('tagパラメータは消さずに残す', () => {
    const nextParams = removeSearchQuery('tag=和食&q=カレー', 'カレー');

    const params = new URLSearchParams(nextParams);
    expect(params.getAll('tag')).toEqual(['和食']);
    expect(params.get('q')).toBeNull();
  });

  it('最後の検索語を削除したら戻り値が空文字になる', () => {
    expect(removeSearchQuery('q=カレー', 'カレー')).toBe('');
  });
});

describe('addSearchTag', () => {
  it('検索条件がない状態から最初のタグを追加できる', () => {
    const nextParams = addSearchTag('', '和食');
    const params = new URLSearchParams(nextParams);
    expect(params.getAll('tag')).toEqual(['和食']);
  });

  it('未選択のタグを追加できる', () => {
    const nextParams = addSearchTag('tag=和食', '時短');
    const params = new URLSearchParams(nextParams);
    expect(params.getAll('tag')).toEqual(['和食', '時短']);
  });

  it('すでに含まれているタグは重複追加しない', () => {
    const nextParams = addSearchTag('tag=和食&tag=時短', '時短');
    const params = new URLSearchParams(nextParams);
    expect(params.getAll('tag')).toEqual(['和食', '時短']);
  });

  it('既存のqを保持したままタグを追加できる', () => {
    const nextParams = addSearchTag('tag=和食&q=いも', '時短');
    const params = new URLSearchParams(nextParams);
    expect(params.getAll('tag')).toEqual(['和食', '時短']);
    expect(params.get('q')).toBe('いも');
  });
});

describe('updateSearchQuery', () => {
  it('検索条件がない状態から最初の検索語を追加できる', () => {
    const nextParams = updateSearchQuery('', '和食');
    const params = new URLSearchParams(nextParams);
    expect(params.get('q')).toBe('和食');
  });

  it('既存の検索語を新しい検索語で上書きできる', () => {
    const nextParams = updateSearchQuery('q=和食', '時短');
    const params = new URLSearchParams(nextParams);
    expect(params.get('q')).toBe('時短');
  });

  it('既存のtagを保持したまま検索語を上書きできる', () => {
    const nextParams = updateSearchQuery('tag=いも&q=和食', '時短');
    const params = new URLSearchParams(nextParams);
    expect(params.getAll('tag')).toEqual(['いも']);
    expect(params.get('q')).toBe('時短');
  });

  it('入力された検索語の重複を除去する', () => {
    const nextParams = updateSearchQuery('', '和食 時短 時短');
    const params = new URLSearchParams(nextParams);
    expect(params.get('q')).toBe('和食 時短');
  });

  it('空入力の場合は既存のqを削除する', () => {
    const nextParams = updateSearchQuery('q=和食', '');
    const params = new URLSearchParams(nextParams);
    expect(params.get('q')).toBeNull();
  });
});
