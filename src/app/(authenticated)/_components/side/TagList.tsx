import { Button } from '../../../../components/ui/Button';

type Props = {
  tags: string[];
  getTagUrl: (tag: string) => string;
};

// リンク付きのタグを表示
export const TagList = ({ tags, getTagUrl }: Props) => {
  return (
    <div className="flex flex-col gap-4">
      <h2 className="text-sm">最近のタグ</h2>
      {/* TODO: 最近タグ→おすすめのタグをスコアリングして表示する */}
      <ul className="flex flex-wrap gap-2">
        {tags.map((tag) => (
          <li key={tag}>
            <Button
              href={`/recipes/?${getTagUrl(tag)}`}
              variant="side-recipe-item"
              className="w-fit before:mr-1 before:content-['#']"
              ariaLabel={`タグ ${tag}で検索`}
            >
              <span>{tag}</span>
            </Button>
          </li>
        ))}
      </ul>
    </div>
  );
};
