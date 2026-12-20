interface Props {
  size?: number;
  className?: string;
}

export function LogoMark({ size = 24, className }: Props) {
  return <img src="/logo.svg" width={size} height={size} alt="My Finances" draggable={false} className={className} />;
}
