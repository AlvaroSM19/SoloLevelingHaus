"use client";
import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, MessageSquare, Send, Loader2, CheckCircle } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface FeedbackModalProps {
  isOpen: boolean;
  onClose: () => void;
  username?: string;
}

export default function FeedbackModal({ isOpen, onClose, username }: FeedbackModalProps) {
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('suggestion');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');
  const { t } = useTranslation();

  // Reset form when modal opens
  useEffect(() => {
    if (isOpen) {
      setContent('');
      setCategory('suggestion');
      setSubmitted(false);
      setError('');
    }
  }, [isOpen]);

  // Handle escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [isOpen, onClose]);

  // Prevent body scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (content.trim().length < 10) {
      setError(t('feedback.minCharactersError'));
      return;
    }

    setIsSubmitting(true);

    try {
      const res = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content: content.trim(),
          username: username || null,
          category,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to submit feedback');
      }

      setSubmitted(true);
      setTimeout(() => {
        onClose();
      }, 2000);

    } catch (err: any) {
      setError(err.message || t('feedback.somethingWentWrong'));
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/80 backdrop-blur-sm"
        onClick={onClose}
      />
      
      {/* Modal */}
      <div className="relative w-full max-w-lg bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 border border-emerald-500/30 rounded-2xl shadow-2xl shadow-black/50 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-emerald-500/20 bg-gradient-to-r from-emerald-900/20 to-transparent">
          <div className="flex items-center gap-3">
            <MessageSquare className="w-5 h-5 text-emerald-400" />
            <h2 className="text-lg font-bold text-emerald-100">{t('feedback.sendFeedback')}</h2>
          </div>
          <button 
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-white/10 transition text-emerald-200/70 hover:text-emerald-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6">
          {submitted ? (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <div className="w-16 h-16 rounded-full bg-emerald-500/20 flex items-center justify-center mb-4">
                <CheckCircle className="w-8 h-8 text-emerald-400" />
              </div>
              <h3 className="text-xl font-bold text-emerald-300 mb-2">{t('feedback.thankYou')}</h3>
              <p className="text-emerald-200/70">{t('feedback.successMessage')}</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Category */}
              <div>
                <label className="block text-sm font-semibold text-emerald-200/80 mb-2">{t('feedback.category')}</label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    { value: 'suggestion', label: t('feedback.categories.suggestion') },
                    { value: 'bug', label: t('feedback.categories.bug') },
                    { value: 'complaint', label: t('feedback.categories.complaint') },
                    { value: 'other', label: t('feedback.categories.other') },
                  ].map((cat) => (
                    <button
                      key={cat.value}
                      type="button"
                      onClick={() => setCategory(cat.value)}
                      className={`px-3 py-2 rounded-lg text-xs font-semibold transition ${
                        category === cat.value
                          ? 'bg-emerald-500/30 border-emerald-400 text-emerald-100 border-2'
                          : 'bg-slate-700/50 border-slate-600/50 text-slate-300 border hover:bg-slate-700'
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Message */}
              <div>
                <label className="block text-sm font-semibold text-emerald-200/80 mb-2">
                  {t('feedback.yourMessage')} <span className="text-emerald-400">*</span>
                </label>
                <textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder={t('feedback.messagePlaceholder')}
                  className="w-full h-32 px-4 py-3 rounded-xl bg-slate-800/80 border border-slate-600/50 text-emerald-100 placeholder:text-slate-500 focus:outline-none focus:border-emerald-500/50 focus:ring-2 focus:ring-emerald-500/20 resize-none"
                  maxLength={2000}
                  required
                />
                <div className="flex justify-between mt-1">
                  <span className="text-[10px] text-slate-500">{t('feedback.minCharacters')}</span>
                  <span className={`text-[10px] ${content.length > 1800 ? 'text-emerald-400' : 'text-slate-500'}`}>
                    {content.length}/2000
                  </span>
                </div>
              </div>

              {/* Error */}
              {error && (
                <div className="px-4 py-3 rounded-xl bg-red-500/20 border border-red-500/30 text-red-300 text-sm">
                  {error}
                </div>
              )}

              {/* Submit */}
              <button
                type="submit"
                disabled={isSubmitting || content.trim().length < 10}
                className="w-full flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-bold text-sm bg-gradient-to-r from-emerald-500 via-green-500 to-emerald-500 text-black shadow-lg shadow-emerald-900/30 hover:brightness-110 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    {t('feedback.sending')}
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    {t('feedback.submitButton')}
                  </>
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

// Standalone button component that can be used anywhere
export function FeedbackButton() {
  const [isOpen, setIsOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const { t } = useTranslation();

  useEffect(() => {
    setMounted(true);
  }, []);
  
  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gradient-to-r from-pink-500/80 to-purple-500/80 hover:from-pink-500 hover:to-purple-500 text-white font-semibold text-xs tracking-wide shadow-md shadow-purple-900/30 transition-all hover:scale-105 hover:shadow-lg"
      >
        <MessageSquare className="w-3.5 h-3.5" />
        {t('feedback.buttonLabel')}
      </button>
      {mounted && createPortal(
        <FeedbackModal 
          isOpen={isOpen} 
          onClose={() => setIsOpen(false)} 
        />,
        document.body
      )}
    </>
  );
}
