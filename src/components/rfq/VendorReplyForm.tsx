'use client';

import React, { useState, useMemo } from 'react';
import { useReviewStore } from '@/stores/useReviewStore';
import { useRoleStore } from '@/stores/useRoleStore';
import { Button } from '@/components/ui/Button';
import { toast } from '@/stores/useToastStore';
import { MessageSquareReply } from 'lucide-react';
import { cn } from '@/utils/cn';

export interface VendorReplyFormProps {
  reviewId: string;
  onReplied: () => void;
  className?: string;
}

export function VendorReplyForm({
  reviewId,
  onReplied,
  className,
}: VendorReplyFormProps) {
  const role = useRoleStore((s) => s.role);
  const allReviews = useReviewStore((s) => s.reviews);
  const review = useMemo(() => allReviews.find((r) => r.id === reviewId), [allReviews, reviewId]);
  const replyToReview = useReviewStore((s) => s.replyToReview);

  const [reply, setReply] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedReply, setSubmittedReply] = useState<string | null>(null);

  // If already replied (from store or local submission), replace form with reply text
  const currentReply = submittedReply || review?.vendorReply;
  if (currentReply) {
    return (
      <div className={cn('mt-3 rounded-r-xl border-l-2 border-primary bg-cream p-3 text-xs space-y-1', className)}>
        <span className="font-semibold text-primary block">Balasan Penjual:</span>
        <p className="text-text-dark/80 leading-relaxed">&ldquo;{currentReply}&rdquo;</p>
      </div>
    );
  }

  // Only show when role === 'seller' and review.vendorReply is undefined
  if (role !== 'seller') {
    return null;
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedReply = reply.trim();
    if (!trimmedReply) return;

    setIsSubmitting(true);
    try {
      replyToReview(reviewId, trimmedReply);
      setSubmittedReply(trimmedReply);
      toast.success('Balasan berhasil dikirim!');
      onReplied();
    } catch {
      toast.error('Gagal mengirim balasan.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className={cn(
        'mt-3 rounded-xl border border-secondary/20 bg-cream/40 p-3 sm:p-4 space-y-2.5',
        className
      )}
    >
      <div className="flex items-center gap-1.5 text-xs font-semibold text-secondary">
        <MessageSquareReply className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Balas sebagai Penjual</span>
      </div>

      <textarea
        rows={2}
        value={reply}
        onChange={(e) => setReply(e.target.value)}
        placeholder="Tulis balasan publik untuk ulasan pembeli ini..."
        className="w-full rounded-lg border border-border bg-white p-2.5 text-xs text-text-dark placeholder:text-muted/60 focus:border-caramel focus:outline-none focus:ring-1 focus:ring-caramel resize-none"
        required
      />

      <div className="flex justify-end">
        <Button
          type="submit"
          variant="secondary"
          size="sm"
          isLoading={isSubmitting}
          disabled={!reply.trim() || isSubmitting}
        >
          Kirim Balasan
        </Button>
      </div>
    </form>
  );
}

