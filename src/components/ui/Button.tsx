import { cn } from '@/lib/utils/cn';
import { primitives } from '@styles/primitives';
import { createShadow } from '@styles/tailwindTokens';
import Link from 'next/link';

// ボタン/リンクの共通処理
type Variant = keyof typeof buttonStyles;
type Props = {
  variant: Variant;
  className?: string; // 外部からの追加クラス
  onClick?: () => void;
  href?: string;
  ariaLabel?: string;
  type?: 'button' | 'submit';
  children: React.ReactNode;
};

const baseClassName =
  'flex items-center rounded-full transition-all duration-200 transform';

const beigeBase = {
  background: 'bg-beige-light',
  text: 'text-primary',
};

const grayBase = {
  background: 'bg-gray-slate-deep',
  text: 'text-white',
};

const headerBase = {
  shape:
    'justify-center w-[104px] h-[35px] text-[14px] active:translate-y-[2px] pb-[2px]', // pb-影の厚み分
  hover: 'hover:brightness-110',
};

const sideBase = {
  shape: 'gap-4 w-[200px] h-[48px] pl-8 active:translate-y-[2px]',
  hover: 'hover:brightness-110 active:shadow-none',
  text: 'text-white',
};

const actionBase = {
  shape: 'gap-2 justify-center w-[113px] h-[40px] text-[14px]',
  hover: 'hover:brightness-110',
  text: 'text-white',
};

// ボタンの形と色のセット
// スタイルの再利用・変更を容易にするため、背景・形状・文字・影などを役割別に管理する
const buttonStyles = {
  'header-signup': {
    ...beigeBase,
    ...headerBase,
    // 影の色（CSS変数）
    shadow: createShadow('hard', {
      base: primitives.black,
      highlight: primitives.black,
    }),
  },

  'header-login': {
    ...grayBase,
    ...headerBase,
    shadow: createShadow('hard-deep', {
      base: primitives.gray.dark,
      highlight: primitives.gray.light,
    }),
  },

  'header-logout': {
    ...grayBase,
    ...headerBase,
    shadow: createShadow('hard', {
      base: primitives.black,
      highlight: primitives.black,
    }),
  },

  'header-icon': {
    background: 'bg-gray-dusky',
    text: 'text-white',
    hover: 'hover:brightness-110',
    shape: 'justify-center w-10 h-10 p-0 shadow-none text-[14px]',
    shadow: undefined,
  },

  'side-chat': {
    background: 'bg-pink-soft active:bg-pink-soft-active',
    ...sideBase,
    shadow: createShadow('soft', {
      base: primitives.pink.softPink,
      highlight: primitives.gray.soft,
    }),
  },

  'side-mypage': {
    background: 'bg-gray-soft active:bg-gray-soft-active',
    ...sideBase,
    shadow: createShadow('soft', {
      base: primitives.softGray,
      highlight: primitives.softGray,
      accent: primitives.gray.foggy,
    }),
  },

  'side-my-recipes': {
    background: 'bg-beige-oyster active:bg-beige-oyster-active',
    ...sideBase,
    shadow: createShadow('soft', {
      base: primitives.beige.deep,
      highlight: primitives.beige.deep,
      accent: primitives.beige.deep,
    }),
  },

  'side-recipe-item': {
    ...beigeBase,
    hover: 'hover:bg-none hover:bg-beige-cement',
    shape:
      'justify-start w-full min-h-[40px] text-[14px] leading-[1.2] py-3 px-4',
    shadow: createShadow('hard', {
      base: primitives.black,
      highlight: primitives.black,
    }),
  },

  'side-all-recipe': {
    background: 'bg-transparent',
    text: 'text-primary',
    hover: 'hover:shadow-hard', // shadowOnlyOnHoverとtypeを揃える
    shape: 'w-full h-[40px] text-[14px] pl-8',
    shadow: createShadow('hard', {
      base: primitives.black,
      highlight: primitives.black,
    }),
    shadowOnlyOnHover: true, // 通常時は影なし、hover時のみ影を出す
  },

  'search-chip': {
    ...beigeBase,
    hover: 'hover:bg-none hover:bg-beige-cement',
    shape:
      "relative justify-start w-full min-h-[40px] text-[14px] leading-[1.2] py-3 pl-4 pr-6 after:content-['×'] after:absolute after:top-0 after:right-0",
    shadow: createShadow('hard', {
      base: primitives.black,
      highlight: primitives.black,
    }),
  },

  'action-navigation': {
    ...actionBase,
    background: 'bg-gray-solid',
    shadow: createShadow('soft', {
      base: primitives.pink.softPink,
      highlight: primitives.gray.soft,
    }),
  },

  'action-primary': {
    ...actionBase,
    background: 'bg-pink-strawberry',
    shadow: createShadow('rich-floating', {
      base: primitives.pink.right,
      highlight: primitives.gray.soft,
      accent: primitives.pink.softPink,
    }),
  },

  'action-danger': {
    ...actionBase,
    background: 'bg-gray-slate-light',
    shadow: createShadow('soft', {
      base: primitives.pink.softPink,
      highlight: primitives.gray.soft,
    }),
  },
} as const;

export const Button = ({
  variant,
  className,
  onClick,
  href,
  children,
  ariaLabel,
  type = 'button', // 意図しないフォーム送信を防ぐため、デフォルトはbutton
}: Props) => {
  // variantに対応するbuttonStylesを取得
  const config = buttonStyles[variant];

  const shadowOnlyOnHover =
    'shadowOnlyOnHover' in config && config.shadowOnlyOnHover;

  // 影の形・色の組み合わせによるTailwind定義の肥大化を防ぐため、影形と影色を分離して管理する
  // 影の形が同じで色だけ異なる場合に、影のクラスを新しく定義せず再利用できる
  // variantから取得した影形・深さ・ぼかしをclassNameで適用
  const shadowClassName = shadowOnlyOnHover
    ? 'shadow-none'
    : config.shadow?.type;
  // variantから取得した影色をCSS変数としてstyleで適用
  const shadowStyle = {
    ...(config.shadow?.vars ?? {}),
  };

  // スタイル結合
  const combinedClassName = cn(
    baseClassName,
    config.background,
    config.shape,
    config.text,
    config.hover,
    shadowClassName,
    className // 外部から受け取った追加スタイル
  );

  // ボタン様式見た目を持つ操作パーツ用 中身をLink or buttonとして扱う
  // 表示だけでクリック操作できない場合は含めない
  if (href) {
    return (
      <Link
        href={href}
        className={combinedClassName}
        style={shadowStyle}
        aria-label={ariaLabel}
      >
        {children}
      </Link>
    );
  }

  return (
    <button
      type={type}
      className={combinedClassName}
      style={shadowStyle}
      onClick={onClick}
      aria-label={ariaLabel}
    >
      {children}
    </button>
  );
};
