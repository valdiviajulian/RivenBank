import { ElementType, ReactNode } from "react";
import clsx from "clsx";
type Props = {
  children: ReactNode;
  level?: 1 | 2 | 3 | 4 | 5 | 6;
  className?: string;
};
export default function Heading({ children, level = 1, className }: Props) {
  const Tag: ElementType = `h${level}`;
  return (
    <Tag
      className={clsx(level === 1 ? "page-title" : "section-title", className)}
    >
      {children}
    </Tag>
  );
}
