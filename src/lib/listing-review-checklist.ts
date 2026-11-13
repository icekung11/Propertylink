export interface ListingReviewCheck {
  key: string
  label: string
  passed: boolean
}

interface ReviewListing {
  title: string | null
  description: string | null
  price: unknown
  category: { name: string } | null
  locations: { name: string } | null
  seller: { id: string; firstName: string; lastName: string } | null
  images: { image_url: string }[]
}

const hasText = (value: string | null | undefined) => !!value?.trim()

export function listingReviewChecklist(listing: ReviewListing): ListingReviewCheck[] {
  const price = Number(listing.price)
  return [
    { key: "title", label: "Title", passed: hasText(listing.title) },
    { key: "description", label: "Description", passed: hasText(listing.description) },
    { key: "price", label: "Price > 0", passed: Number.isFinite(price) && price > 0 },
    { key: "category", label: "Category", passed: hasText(listing.category?.name) },
    { key: "location", label: "Location", passed: hasText(listing.locations?.name) },
    { key: "seller", label: "Seller", passed: hasText(listing.seller?.id) && (hasText(listing.seller?.firstName) || hasText(listing.seller?.lastName)) },
    { key: "photos", label: "At least 3 photos", passed: listing.images.filter(image => hasText(image.image_url)).length >= 3 },
  ]
}
