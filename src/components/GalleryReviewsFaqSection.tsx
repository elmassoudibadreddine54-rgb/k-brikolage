import React, { useState } from 'react';
import { ChevronDown, Star, Wrench } from 'lucide-react';
import { getT } from '../i18n/translations';
import { createCustomerReview } from '../services/bricolageStore';
import { CustomerReviewRecord, Language, ServiceItem } from '../types/bricolage';

interface GalleryReviewsFaqSectionProps {
  lang: Language;
  services: ServiceItem[];
  reviews: CustomerReviewRecord[];
  onReviewAdded: (review: CustomerReviewRecord) => void;
}

export function GalleryReviewsFaqSection({
  lang,
  services,
  reviews,
  onReviewAdded,
}: GalleryReviewsFaqSectionProps) {
  const t = getT(lang);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [openFaq, setOpenFaq] = useState<number>(0);

  // Add Review Form State
  const [authorName, setAuthorName] = useState('');
  const [neighborhood, setNeighborhood] = useState('');
  const [serviceLabel, setServiceLabel] = useState(
    services[0] ? (lang === 'fr' ? services[0].titleFr : services[0].titleAr) : 'Climatisation'
  );
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [reviewNotice, setReviewNotice] = useState<string | null>(null);

  const avgRating =
    reviews.length > 0
      ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
      : '5.0';

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (authorName.trim().length < 2 || comment.trim().length < 5) return;

    setSubmitting(true);
    setReviewNotice(null);
    try {
      const created = await createCustomerReview({
        authorName: authorName.trim(),
        neighborhood: neighborhood.trim() || 'Ouarzazate',
        serviceLabel: serviceLabel.trim() || 'Dépannage',
        rating,
        comment: comment.trim(),
      });
      onReviewAdded(created);
      setAuthorName('');
      setNeighborhood('');
      setComment('');
      setRating(5);
      setReviewNotice(t.galleryReviews.reviewSuccess);
    } catch (err) {
      console.error('Review creation error:', err);
      setReviewNotice(
        lang === 'fr'
          ? 'Impossible de publier l’avis pour le moment.'
          : 'تعذر نشر التقييم حالياً.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      {/* Before / After Showcase + Customer Reviews */}
      <section className="py-16 sm:py-20 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
          {/* Before/After Cases */}
          <div className="space-y-8">
            <div className="max-w-2xl space-y-2.5">
              <p className="text-sm font-bold text-orange-600 dark:text-orange-400">
                {t.galleryReviews.eyebrow}
              </p>
              <h2 className="text-2xl sm:text-4xl font-extrabold text-[#0e203b] dark:text-white">
                {t.galleryReviews.title}
              </h2>
              <p className="text-base text-slate-600 dark:text-slate-300">
                {t.galleryReviews.subtitle}
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {t.galleryReviews.cases.map((item) => (
                <article
                  key={item.title}
                  className="rounded-2xl overflow-hidden bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex flex-col"
                >
                  <div className="aspect-[4/3] bg-[#0e203b] overflow-hidden">
                    {!failedImages[item.title] ? (
                      <img
                        src={item.image}
                        alt={item.title}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedImages((prev) => ({ ...prev, [item.title]: true }))
                        }
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center p-6 text-white">
                        <Wrench className="w-8 h-8 text-orange-400 mb-2" aria-hidden="true" />
                        <p className="text-sm font-bold">{item.title}</p>
                      </div>
                    )}
                  </div>

                  <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-3">
                      <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                        {item.location} · {item.metric}
                      </p>
                      <h3 className="text-lg font-bold text-[#0e203b] dark:text-white">
                        {item.title}
                      </h3>

                      <div className="space-y-2.5 pt-1 text-sm">
                        <div>
                          <span className="font-bold text-slate-500 dark:text-slate-400">
                            {t.galleryReviews.beforeLabel} :{' '}
                          </span>
                          <span className="text-slate-600 dark:text-slate-300">
                            {item.before}
                          </span>
                        </div>
                        <div>
                          <span className="font-bold text-emerald-700 dark:text-emerald-400">
                            {t.galleryReviews.afterLabel} :{' '}
                          </span>
                          <span className="text-slate-800 dark:text-slate-100 font-medium">
                            {item.after}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>

          {/* Reviews Grid + Add Review Form */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start pt-8 border-t border-slate-200 dark:border-slate-800">
            {/* Existing Reviews */}
            <div className="lg:col-span-7 space-y-5">
              <div className="flex flex-wrap items-baseline justify-between gap-4">
                <h3 className="text-2xl font-extrabold text-[#0e203b] dark:text-white">
                  {t.galleryReviews.reviewsTitle}
                </h3>
                <div className="flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-200 tabular-nums">
                  <Star className="w-4 h-4 fill-orange-500 text-orange-500" aria-hidden="true" />
                  <span>{avgRating} / 5</span>
                  <span className="text-slate-400" aria-hidden="true">
                    ·
                  </span>
                  <span className="text-slate-500 dark:text-slate-400">
                    {reviews.length} {lang === 'fr' ? 'avis' : 'تقييمات'}
                  </span>
                </div>
              </div>

              <div className="space-y-4">
                {reviews.slice(0, 6).map((rev) => (
                  <article
                    key={rev.id}
                    className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-sm font-bold text-[#0e203b] dark:text-white">
                          {rev.authorName}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {rev.neighborhood} · {rev.serviceLabel}
                        </p>
                      </div>
                      <div
                        className="flex items-center gap-0.5"
                        aria-label={`${rev.rating} / 5`}
                      >
                        {[1, 2, 3, 4, 5].map((n) => (
                          <Star
                            key={n}
                            className={`w-4 h-4 ${
                              n <= rev.rating
                                ? 'fill-orange-500 text-orange-500'
                                : 'text-slate-300 dark:text-slate-700'
                            }`}
                            aria-hidden="true"
                          />
                        ))}
                      </div>
                    </div>
                    <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                      {rev.comment}
                    </p>
                  </article>
                ))}
              </div>
            </div>

            {/* Add Review Form */}
            <div className="lg:col-span-5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-5">
              <h3 className="text-xl font-extrabold text-[#0e203b] dark:text-white">
                {t.galleryReviews.addReviewTitle}
              </h3>

              <form onSubmit={handleReviewSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="rev-name"
                    className="block text-sm font-semibold text-slate-800 dark:text-slate-200"
                  >
                    {t.galleryReviews.yourName} *
                  </label>
                  <input
                    id="rev-name"
                    type="text"
                    required
                    maxLength={60}
                    value={authorName}
                    onChange={(e) => setAuthorName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-white min-h-[44px]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="rev-hood"
                      className="block text-sm font-semibold text-slate-800 dark:text-slate-200"
                    >
                      {t.galleryReviews.yourNeighborhood}
                    </label>
                    <input
                      id="rev-hood"
                      type="text"
                      maxLength={80}
                      value={neighborhood}
                      onChange={(e) => setNeighborhood(e.target.value)}
                      placeholder="Hay Asalam"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-white min-h-[44px]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="rev-service"
                      className="block text-sm font-semibold text-slate-800 dark:text-slate-200"
                    >
                      {t.galleryReviews.yourService}
                    </label>
                    <select
                      id="rev-service"
                      value={serviceLabel}
                      onChange={(e) => setServiceLabel(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-white min-h-[44px]"
                    >
                      {services.map((s) => {
                        const label = lang === 'fr' ? s.titleFr : s.titleAr;
                        return (
                          <option key={s.id} value={label}>
                            {label}
                          </option>
                        );
                      })}
                    </select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <span className="block text-sm font-semibold text-slate-800 dark:text-slate-200">
                    {t.galleryReviews.yourRating}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        aria-label={`${star} / 5`}
                        className="p-1.5 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-800 cursor-pointer"
                      >
                        <Star
                          className={`w-6 h-6 ${
                            star <= rating
                              ? 'fill-orange-500 text-orange-500'
                              : 'text-slate-300 dark:text-slate-700'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="rev-comment"
                    className="block text-sm font-semibold text-slate-800 dark:text-slate-200"
                  >
                    {t.galleryReviews.yourComment} *
                  </label>
                  <textarea
                    id="rev-comment"
                    rows={3}
                    required
                    maxLength={500}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder={t.galleryReviews.commentPlaceholder}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-white"
                  />
                </div>

                {reviewNotice && (
                  <p className="text-sm font-semibold text-emerald-700 dark:text-emerald-400">
                    {reviewNotice}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full px-5 py-3.5 rounded-xl bg-[#0e203b] hover:bg-orange-600 dark:bg-orange-500 dark:hover:bg-orange-600 disabled:opacity-60 text-white text-sm font-bold transition-colors min-h-[46px] cursor-pointer"
                >
                  {submitting
                    ? t.galleryReviews.publishing
                    : t.galleryReviews.publishReview}
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-16 sm:py-20 bg-slate-50 dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="space-y-2.5 mb-10">
            <p className="text-sm font-bold text-orange-600 dark:text-orange-400">
              {t.faq.eyebrow}
            </p>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-[#0e203b] dark:text-white">
              {t.faq.title}
            </h2>
          </div>

          <div className="divide-y divide-slate-200 dark:divide-slate-800 border-y border-slate-200 dark:border-slate-800">
            {t.faq.items.map((faqItem, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={faqItem.q} className="py-4">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    aria-expanded={isOpen}
                    className="w-full flex items-center justify-between gap-4 text-start py-2 cursor-pointer"
                  >
                    <span className="text-base sm:text-lg font-bold text-[#0e203b] dark:text-white">
                      {faqItem.q}
                    </span>
                    <ChevronDown
                      className={`w-5 h-5 text-orange-500 shrink-0 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen && (
                    <p className="pt-2 pb-1 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                      {faqItem.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
