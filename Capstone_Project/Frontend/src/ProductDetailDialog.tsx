import React, { FormEvent, useEffect, useRef, useState } from "react";
import { apiRequest } from "./api";
import { Product, ProductReview, User } from "./types";

type Props = {
  product: Product | null;
  user: User | null;
  inWishlist: boolean;
  onClose: () => void;
  onAddToCart: (product: Product) => Promise<void>;
  onToggleWishlist: (product: Product) => Promise<void>;
};

export function ProductDetailDialog({
  product,
  user,
  inWishlist,
  onClose,
  onAddToCart,
  onToggleWishlist,
}: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [reviews, setReviews] = useState<ProductReview[]>([]);
  const [activeImage, setActiveImage] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [reviewError, setReviewError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (product) {
      if (!dialog.open && typeof dialog.showModal === "function") {
        dialog.showModal();
      }
      const primary =
        product.images && product.images.length > 0
          ? product.images[0].imageUrl
          : product.imageUrl || "";
      setActiveImage(primary);
      setReviewError("");
      apiRequest<ProductReview[]>(`/api/products/${product.id}/reviews`)
        .then(setReviews)
        .catch(() => setReviews([]));
    } else if (dialog.open) {
      dialog.close();
    }
  }, [product]);

  async function submitReview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!product || !user) return;
    setSubmitting(true);
    setReviewError("");
    try {
      const created = await apiRequest<ProductReview>(
        `/api/products/${product.id}/reviews`,
        {
          method: "POST",
          body: JSON.stringify({
            userId: String(user.id),
            reviewerName: user.name,
            rating,
            comment: comment.trim(),
          }),
        }
      );
      setReviews((prev) => [created, ...prev]);
      setComment("");
      setRating(5);
    } catch (error) {
      setReviewError(
        error instanceof Error ? error.message : "Could not submit review"
      );
    } finally {
      setSubmitting(false);
    }
  }

  const gallery =
    product?.images && product.images.length > 0
      ? product.images.map((i) => i.imageUrl)
      : product?.imageUrl
      ? [product.imageUrl]
      : [];

  return (
    <dialog
      ref={dialogRef}
      className="detail-dialog"
      aria-labelledby="product-dialog-title"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === dialogRef.current) {
          dialogRef.current.close();
        }
      }}
    >
      {product && (
        <div className="detail-dialog-inner">
          <div className="dialog-header">
            <div>
              <p className="eyebrow">{product.category || "CATALOG"}</p>
              <h1 id="product-dialog-title">{product.name}</h1>
            </div>
            <button
              type="button"
              className="btn btn-quiet"
              onClick={() => dialogRef.current?.close()}
            >
              Close
            </button>
          </div>

          <div className="detail-summary">
            <div className="gallery-col">
              {activeImage ? (
                <img
                  src={activeImage}
                  alt={product.name}
                  className="detail-image"
                />
              ) : (
                <div className="product-art">
                  <span>{product.name.slice(0, 1)}</span>
                </div>
              )}
              {gallery.length > 1 && (
                <div className="gallery-thumbs">
                  {gallery.map((url, idx) => (
                    <button
                      key={idx}
                      type="button"
                      className={`thumb-btn ${
                        activeImage === url ? "thumb-active" : ""
                      }`}
                      onClick={() => setActiveImage(url)}
                      aria-label={`View image ${idx + 1} for ${product.name}`}
                    >
                      <img src={url} alt="" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="detail-meta">
              <div className="detail-price-row">
                <span className="detail-price">${product.price.toFixed(2)}</span>
                <span className="rating-pill">
                  ★ {(product.averageRating || 0).toFixed(1)} (
                  {product.reviewCount || reviews.length} reviews)
                </span>
              </div>
              <p className="muted">{product.description}</p>
              <p className="stock-pill">
                {product.stock > 0
                  ? `${product.stock} units ready to ship`
                  : "Currently out of stock"}
              </p>
              <div className="detail-actions">
                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={product.stock <= 0}
                  onClick={() => onAddToCart(product)}
                >
                  Add to Cart
                </button>
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => onToggleWishlist(product)}
                >
                  {inWishlist ? "Saved in Wishlist" : "Save to Wishlist"}
                </button>
              </div>
            </div>
          </div>

          <section className="reviews-section" aria-label="Customer reviews">
            <h2>Customer Reviews ({reviews.length})</h2>

            {user && (
              <form className="review-form" onSubmit={submitReview}>
                <fieldset className="rating-fieldset">
                  <legend>Your rating</legend>
                  <div className="rating-options">
                    {[1, 2, 3, 4, 5].map((score) => (
                      <label key={score} className="radio-inline">
                        <input
                          type="radio"
                          name="rating"
                          value={score}
                          checked={rating === score}
                          onChange={() => setRating(score)}
                        />
                        <span>{score} ★</span>
                      </label>
                    ))}
                  </div>
                </fieldset>
                <div className="field">
                  <label htmlFor="review-comment">Write a review</label>
                  <textarea
                    id="review-comment"
                    name="comment"
                    rows={3}
                    required
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Share build quality, sizing, or delivery impressions..."
                  />
                </div>
                {reviewError && (
                  <div className="alert alert-error" role="alert">
                    {reviewError}
                  </div>
                )}
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={submitting}
                >
                  {submitting ? "Posting..." : "Post Review"}
                </button>
              </form>
            )}

            {reviews.length === 0 ? (
              <p className="muted">
                No customer reviews yet. Be the first to review this item.
              </p>
            ) : (
              <ul className="review-list">
                {reviews.map((review) => (
                  <li key={review.id} className="review-item">
                    <div className="review-meta">
                      <strong>{review.reviewerName}</strong>
                      <span className="rating-stars">
                        {"★".repeat(review.rating)}
                      </span>
                    </div>
                    <p>{review.comment}</p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      )}
    </dialog>
  );
}
