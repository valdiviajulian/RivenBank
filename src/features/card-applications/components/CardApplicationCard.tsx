import type { AvailableCardProduct } from "../types";
import CardFace from "../../cards/components/CardFace";

type Props = {
  product?: AvailableCardProduct | null;
  userName?: string;
  miniature?: boolean;
};

export default function CardApplicationCard({
  product,
  userName,
  miniature = false,
}: Props) {
  return (
    <div aria-hidden="true">
      <CardFace product={product} holderName={userName} miniature={miniature} compactOnMobile={!miniature} />
    </div>
  );
}
