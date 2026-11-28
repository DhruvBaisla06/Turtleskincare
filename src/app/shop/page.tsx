import { PRODUCTS } from "@/lib/constants";
import { CollectionView } from "@/components/product/collection-view";

export default function ShopPage() {
  return (
    <CollectionView
      products={PRODUCTS}
      bannerSubtitle="TURTLE™ COLLECTION"
      bannerTitle="Formulated with intent. Backed by"
      bannerHighlight="science."
      bannerImage="/images/macro-skin.jpg"
      showSubCollections
    />
  );
}
