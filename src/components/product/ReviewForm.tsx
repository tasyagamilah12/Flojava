'use client';

import React, { useState, useMemo } from 'react';
import { Star, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useReviewStore } from '@/stores/useReviewStore';
import { toast } from '@/stores/useToastStore';
import { cn } from '@/utils/cn';

export interface ReviewFormProps {
  productId: string;
  orderId: string;
  productName?: string;
  onCancel?: () => void;
  onSuccess?: (reviewId: string) => void;
  className?: string;
}

const SCORE_LABELS: Record<number, string> = {
  1: 'Sangat Buruk',
  2: 'Buruk',
  3: 'Cukup',
  4: 'Baik',
  5: 'Sangat Puas',
};

export function ReviewForm({
  productId,
  orderId,
  productName,
  onCancel,
  onSuccess,
  className,
}: ReviewFormProps) {
  const submitReview = useReviewStore((s) => s.submitReview);
  const allReviews = useReviewStore((s) => s.reviews);

  const [score, setScore] = useState<number>(0);
  const [hoverScore, setHoverScore] = useState<number>(0);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [errors, setErrors] = useState<{ score?: string; title?: string; body?: string }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  // If already reviewed, replace with static confirmation
  const isAlreadyReviewed = useMemo(() => {
    if (!orderId || !orderId.trim()) return false;
    const normalized = orderId.trim().toLowerCase();
    return allReviews.some(
      (r) => r.productId === productId && r.orderId.trim().toLowerCase() === normalized
    );
  }, [allReviews, productId, orderId]);

  if (isSubmitted || isAlreadyReviewed) {
    return (
      <div className={cn('rounded-2xl border border-border bg-white p-6 shadow-sm', className)}>
        <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-800">
          <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <h4 className="font-semibold text-sm">Ulasan sudah dikirim</h4>
            <p className="text-xs text-emerald-700 mt-1 leading-relaxed">
              Terima kasih! Ulasan Anda untuk pesanan <strong>{orderId}</strong>
              {productName ? ` (${productName})` : ''} telah berhasil disimpan.
            </p>
          </div>
        </div>
      </div>
    );
  }

  const displayScore = hoverScore || score;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: { score?: string; title?: string; body?: string } = {};

    if (!score || score < 1 || score > 5) {
      newErrors.score = 'Silakan pilih bintang penilaian (1–5).';
    }

    if (!body.trim()) {
      newErrors.body = 'Ulasan wajib diisi.';
    } else if (body.trim().length < 10) {
      newErrors.body = `Ulasan minimal 10 karakter (saat ini ${body.trim().length} karakter).`;
    }

    if (title.length > 80) {
      newErrors.title = 'Judul ulasan maksimal 80 karakter.';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setIsSubmitting(true);
    try {
      const reviewId = submitReview({
        productId,
        orderId,
        score,
        title: title.trim() || undefined,
        body: body.trim(),
      });

      toast.success('Ulasan berhasil dikirim!');
      setIsSubmitted(true);
      onSuccess?.(reviewId);
    } catch {
      setErrors({ body: 'Gagal mengirim ulasan. Silakan coba lagi.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className={cn('rounded-2xl border border-border bg-white p-6 sm:p-7 shadow-sm', className)}>
      {/* Header */}
      <div className="space-y-1">
        <h3 className="font-serif text-xl font-bold text-primary tracking-wide">
          TULIS ULASANMU
        </h3>
        <p className="text-xs text-muted">
          Pesanan: <span className="font-mono font-medium text-text-dark">{orderId}</span>
          {productName && <span> · {productName}</span>}
        </p>
      </div>

      <hr className="border-border/70 my-4" />

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        {/* Star Selector */}
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-text-dark">Penilaian:</span>
            <div
              className="flex items-center gap-1"
              onMouseLeave={() => setHoverScore(0)}
              role="radiogroup"
              aria-label="Pilih rating bintang"
            >
              {[1, 2, 3, 4, 5].map((starVal) => (
                <button
                  key={starVal}
                  type="button"
                  onClick={() => {
                    setScore(starVal);
                    setErrors((prev) => ({ ...prev, score: undefined }));
                  }}
                  onMouseEnter={() => setHoverScore(starVal)}
                  className="p-1 -m-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-caramel rounded"
                  role="radio"
                  aria-checked={score === starVal}
                  aria-label={`${starVal} bintang`}
                >
                  <Star
                    className={cn(
                      'w-6 h-6 transition-colors',
                      starVal <= displayScore
                        ? 'fill-caramel text-caramel'
                        : 'fill-transparent text-border hover:text-caramel/70'
                    )}
                  />
                </button>
              ))}
            </div>
            <span className="text-xs text-muted italic">
              {displayScore > 0 ? SCORE_LABELS[displayScore] : '(klik untuk pilih)'}
            </span>
          </div>
          {errors.score && (
            <p className="text-xs text-rose-600 mt-1.5">{errors.score}</p>
          )}
        </div>

        {/* Title (Optional, max 80 chars) */}
        <div>
          <div className="flex items-center justify-between mb-1">
            <label htmlFor="review-title-input" className="text-xs font-semibold text-text-dark">
              Judul ulasan (opsional)
            </label>
            <span
              className={cn(
                'text-[11px] font-mono',
                title.length > 80 ? 'text-rose-600 font-bold' : 'text-muted'
              )}
            >
              {title.length}/80
            </span>
          </div>
          <input
            id="review-title-input"
            type="text"
            value={title}
            maxLength={80}
            onChange={(e) => {
              setTitle(e.target.value);
              if (errors.title) setErrors((prev) => ({ ...prev, title: undefined }));
            }}
            placeholder="Contoh: Kualitas roasting konsisten dan aroma segar"
            className={cn(
              'w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-text-dark placeholder:text-muted/60 transition-colors',
              'focus:border-caramel focus:outline-none focus:ring-1 focus:ring-caramel',
              errors.title ? 'border-rose-400 bg-rose-50/20' : 'border-border'
            )}
          />
          {errors.title && (
            <p className="text-xs text-rose-600 mt-1">{errors.title}</p>
          )}
        </div>

        {/* Body Textarea (Required, min 10 chars) */}
        <div>
          <div className="flex items-center justify-between mb-1">
            <label htmlFor="review-body-input" className="text-xs font-semibold text-text-dark">
              Ulasanmu <span className="text-rose-500">*</span>
            </label>
            <span
              className={cn(
                'text-[11px] font-mono',
                body.trim().length < 10 && body.length > 0 ? 'text-amber-700' : 'text-muted'
              )}
            >
              {body.length} karakter (min. 10)
            </span>
          </div>
          <textarea
            id="review-body-input"
            rows={4}
            value={body}
            onChange={(e) => {
              setBody(e.target.value);
              if (errors.body) setErrors((prev) => ({ ...prev, body: undefined }));
            }}
            placeholder="Bagikan ulasan mengenai cita rasa, aroma, kondisi kemasan, maupun proses pengiriman..."
            className={cn(
              'w-full rounded-xl border bg-white p-3.5 text-sm text-text-dark placeholder:text-muted/60 transition-colors resize-none',
              'focus:border-caramel focus:outline-none focus:ring-1 focus:ring-caramel',
              errors.body ? 'border-rose-400 bg-rose-50/20' : 'border-border'
            )}
          />
          {errors.body && (
            <p className="text-xs text-rose-600 mt-1">{errors.body}</p>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-3 pt-1">
          {onCancel && (
            <Button
              type="button"
              variant="outline"
              size="md"
              onClick={onCancel}
              disabled={isSubmitting}
            >
              Batal
            </Button>
          )}
          <Button
            type="submit"
            variant="primary"
            size="md"
            isLoading={isSubmitting}
          >
            Kirim Ulasan
          </Button>
        </div>
      </form>
    </div>
  );
}

