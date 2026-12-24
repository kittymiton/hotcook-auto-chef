import { Button } from '../../../../components/ui/Button';

type Props = {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  onClear: () => void;
};

export const RecipeSearch = ({ value, onChange, onSubmit, onClear }: Props) => {
  return (
    <form
      className="mb-4 flex gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        // 親から受け取った検索関数を実行
        onSubmit();
      }}
    >
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="レシピを検索"
        className="w-full rounded-full border border-gray-300 bg-white px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-300"
      />
      {/* 検索UIを一体化、再利用できるようボタンを持つ */}
      <Button variant="action-primary" type="submit" className="w-60">
        検索
      </Button>
      <Button variant="action-danger" onClick={onClear}>
        クリア
      </Button>
    </form>
  );
};
