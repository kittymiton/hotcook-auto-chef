type Props = {
  sending: boolean;
  disabled: boolean;
};

export const TalkSubmitButton = ({ sending, disabled }: Props) => {
  return (
    <button
      type="submit"
      disabled={disabled}
      className={`${disabled ? 'bg-gray-400' : 'bg-blue-500 hover:bg-blue-600'} rounded px-4 py-2 text-white transition`}
    >
      {sending ? '送信中' : '送信'}
    </button>
    // TODO: button使用箇所は共通Buttonを使用してUIを統一する（他箇所も）
  );
};
