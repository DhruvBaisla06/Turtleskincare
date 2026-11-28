import { PRODUCTS } from "@/lib/constants";
import { CollectionView } from "@/components/product/collection-view";

export default function BestsellersPage() {
  const bestsellers = PRODUCTS.filter((p) => p.isBestseller);

  return (
    <CollectionView
      products={bestsellers}
      bannerSubtitle="MOST LOVED BY YOUNG INDIA"
      bannerTitle="Community favorites. Proven"
      bannerHighlight="glow."
      bannerImage="/images/skin-motion.jpg"
      showSubCollections={false}
    />
  );
}
