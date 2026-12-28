export const normalizeSearchTags = (tags: string[]) =>
  tags.map((tag) => tag.trim()).filter(Boolean);

export const normalizeSearchQuery = (query: string) =>
  query.trim().split(/\s+/).filter(Boolean);

export const removeSearchTag = (currentParams: string, removeTag: string) => {
  const params = new URLSearchParams(currentParams);
  const selectedTags = normalizeSearchTags(params.getAll('tag'));
  const remainingTags = selectedTags.filter((tag) => tag !== removeTag);
  params.delete('tag');
  remainingTags.forEach((tag) => {
    params.append('tag', tag);
  });
  return params.toString();
};

export const addSearchTag = (currentParams: string, tag: string) => {
  const params = new URLSearchParams(currentParams);
  const selectedTags = normalizeSearchTags(params.getAll('tag'));
  // 同じタグがクリックされた場合、確定済み検索条件に重複追加させない
  if (!selectedTags.includes(tag)) {
    params.append('tag', tag);
  }
  return params.toString();
};

export const removeSearchQuery = (
  currentParams: string,
  removeWord: string
) => {
  const params = new URLSearchParams(currentParams);
  const selectedQuery = normalizeSearchQuery(params.get('q') ?? '');
  const remainingQuery = selectedQuery
    .filter((word) => word !== removeWord)
    .join(' ');

  if (remainingQuery) {
    params.set('q', remainingQuery);
  } else {
    params.delete('q');
  }
  return params.toString();
};

export const updateSearchQuery = (
  currentParams: string,
  searchQuery: string
) => {
  const params = new URLSearchParams(currentParams);
  const inputQuery = normalizeSearchQuery(searchQuery);
  const nextQuery = [...new Set(inputQuery)].join(' ');
  if (nextQuery) {
    params.set('q', nextQuery);
  } else {
    // 空入力の場合
    params.delete('q');
  }
  return params.toString();
};
