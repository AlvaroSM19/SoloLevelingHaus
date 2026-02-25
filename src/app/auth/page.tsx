"use client";
import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useAuth } from '@/lib/useAuth';
import { Lock, Eye, EyeOff, CheckCircle2, Trophy, Zap } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export const dynamic = 'force-dynamic';

function AuthContent() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const { t } = useTranslation();
  
  const prettyError = (code: string) => {
    return t(`auth.errors.${code}`, { defaultValue: code.replace(/_/g, ' ') });
  };

  const { user, loading, login, register } = useAuth();
  const search = useSearchParams();
  const initialMode = (search.get('mode') === 'register') ? 'register' : 'login';
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const doLogin = async () => {
    setBusy(true); setError(null);
    try { await login(identifier, password); } catch (e: any) { setError(e.message); } finally { setBusy(false); }
  };
  
  const doRegister = async () => {
    setBusy(true); setError(null);
    try { await register(email, username, password); } catch (e: any) { setError(e.message); } finally { setBusy(false); }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      mode === 'login' ? doLogin() : doRegister();
    }
  };

  useEffect(() => {
    const m = (search.get('mode') === 'register') ? 'register' : 'login';
    setMode(m);
  }, [search]);

  useEffect(() => {
    if (user) {
      const t = setTimeout(() => router.replace('/'), 200);
      return () => clearTimeout(t);
    }
  }, [user, router]);

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-slate-950 via-blue-950 to-slate-950">
      <div className="flex items-center gap-3 text-blue-300/80">
        <div className="w-5 h-5 border-2 border-blue-400 border-t-transparent rounded-full animate-spin" />
        {t('common.loading')}
      </div>
    </div>
  );

  if (user) return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-slate-950 via-blue-950 to-slate-950 text-blue-100">
      <div className="flex items-center gap-3 text-blue-300/80">
        <CheckCircle2 className="w-5 h-5 text-emerald-400" />
        <span>{t('auth.welcomeRedirecting')}</span>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-blue-950 to-slate-950 text-blue-100 py-8 px-4 flex items-center justify-center">
      <div className="w-full max-w-5xl flex flex-col lg:flex-row gap-8 items-center">
        
        {/* Left side - Benefits & Trust indicators */}
        <div className="flex-1 max-w-md lg:pr-8">
          <div className="mb-8">
            <h1 className="text-3xl lg:text-4xl font-extrabold mb-3 bg-gradient-to-r from-emerald-300 via-green-300 to-emerald-400 bg-clip-text text-transparent">
              {mode === 'login' ? t('auth.welcomeBack') : t('auth.joinOnePieceHaus')}
            </h1>
            <p className="text-blue-200/70 text-sm lg:text-base">
              {mode === 'login' 
                ? t('auth.signInDescription')
                : t('auth.registerDescription')}
            </p>
          </div>

          {/* Benefits */}
          <div className="space-y-4 mb-8">
            <div className="flex items-start gap-3 p-3 rounded-xl bg-emerald-900/20 border border-emerald-500/10">
              <div className="w-10 h-10 rounded-lg bg-emerald-500/20 flex items-center justify-center flex-shrink-0">
                <Trophy className="w-5 h-5 text-emerald-400" />
              </div>
              <div>
                <h3 className="font-semibold text-emerald-100 text-sm">{t('auth.competeOnLeaderboards')}</h3>
                <p className="text-xs text-emerald-300/60">{t('auth.competeDescription')}</p>
              </div>
            </div>
            
            <div className="flex items-start gap-3 p-3 rounded-xl bg-emerald-900/20 border border-emerald-500/10">
              <div className="w-10 h-10 rounded-lg bg-emerald-500/20 flex items-center justify-center flex-shrink-0">
                <Zap className="w-5 h-5 text-emerald-400" />
              </div>
              <div>
                <h3 className="font-semibold text-emerald-100 text-sm">{t('auth.earnXpLevelUp')}</h3>
                <p className="text-xs text-emerald-300/60">{t('auth.earnXpDescription')}</p>
              </div>
            </div>
            
            <div className="flex items-start gap-3 p-3 rounded-xl bg-gradient-to-r from-emerald-900/30 to-green-900/20 border border-emerald-500/20">
              <div className="w-10 h-10 rounded-lg bg-emerald-500/20 flex items-center justify-center flex-shrink-0">
                <svg className="w-5 h-5 text-emerald-400" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M5 16L3 5l5.5 5L12 4l3.5 6L21 5l-2 11H5zm14 3c0 .6-.4 1-1 1H6c-.6 0-1-.4-1-1v-1h14v1z"/>
                </svg>
              </div>
              <div>
                <h3 className="font-semibold text-emerald-100 text-sm">{t('auth.hausUniverseAccount')}</h3>
                <p className="text-xs text-emerald-300/60">{t('auth.hausUniverseDescription')}</p>
              </div>
            </div>
          </div>

          {/* Trust indicators */}
          <div className="hidden lg:flex items-center gap-6 text-xs text-emerald-300/50">
            <div className="flex items-center gap-1.5">
              <Lock className="w-4 h-4" />
              <span>{t('auth.secureEncrypted')}</span>
            </div>
          </div>
        </div>

        {/* Right side - Auth form */}
        <div className="w-full max-w-md">
          <div className="bg-gradient-to-b from-slate-900/90 to-slate-900/70 border border-emerald-500/20 rounded-2xl p-6 lg:p-8 shadow-2xl shadow-emerald-900/20 backdrop-blur-xl">
            {/* Tab switcher */}
            <div className="flex rounded-xl bg-slate-800/50 p-1 mb-6">
              <button 
                onClick={() => setMode('login')}
                className={`flex-1 py-2.5 px-4 rounded-lg text-sm font-semibold transition-all ${
                  mode === 'login' 
                    ? 'bg-blue-500 text-white shadow-lg shadow-blue-500/25' 
                    : 'text-blue-300/70 hover:text-blue-200'
                }`}
              >
                {t('auth.signIn')}
              </button>
              <button 
                onClick={() => setMode('register')}
                className={`flex-1 py-2.5 px-4 rounded-lg text-sm font-semibold transition-all ${
                  mode === 'register' 
                    ? 'bg-blue-500 text-white shadow-lg shadow-blue-500/25' 
                    : 'text-blue-300/70 hover:text-blue-200'
                }`}
              >
                {t('auth.createAccount')}
              </button>
            </div>

            <div className="space-y-4" onKeyPress={handleKeyPress}>
              {mode === 'login' ? (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-blue-200/80 mb-1.5 tracking-wide">
                      {t('auth.emailOrUsername')}
                    </label>
                    <input 
                      type="text"
                      value={identifier} 
                      onChange={e => setIdentifier(e.target.value)}
                      placeholder={t('auth.emailOrUsernamePlaceholder')}
                      autoComplete="username"
                      className="w-full px-4 py-3 rounded-xl bg-slate-800/70 border border-slate-600/50 outline-none text-sm text-white placeholder:text-slate-500 focus:border-blue-400 focus:ring-2 focus:ring-blue-400/20 transition-all" 
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-blue-200/80 mb-1.5 tracking-wide">
                      {t('auth.password')}
                    </label>
                    <div className="relative">
                      <input 
                        type={showPassword ? 'text' : 'password'}
                        value={password} 
                        onChange={e => setPassword(e.target.value)}
                        placeholder={t('auth.passwordPlaceholder')}
                        autoComplete="current-password"
                        className="w-full px-4 py-3 pr-12 rounded-xl bg-slate-800/70 border border-slate-600/50 outline-none text-sm text-white placeholder:text-slate-500 focus:border-blue-400 focus:ring-2 focus:ring-blue-400/20 transition-all" 
                      />
                      <button 
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-blue-300 transition"
                      >
                        {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                      </button>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-blue-200/80 mb-1.5 tracking-wide">
                      {t('auth.emailAddress')}
                    </label>
                    <input 
                      type="email"
                      value={email} 
                      onChange={e => setEmail(e.target.value)}
                      placeholder={t('auth.emailPlaceholder')}
                      autoComplete="email"
                      className="w-full px-4 py-3 rounded-xl bg-slate-800/70 border border-slate-600/50 outline-none text-sm text-white placeholder:text-slate-500 focus:border-blue-400 focus:ring-2 focus:ring-blue-400/20 transition-all" 
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-blue-200/80 mb-1.5 tracking-wide">
                      {t('auth.username')}
                    </label>
                    <input 
                      type="text"
                      value={username} 
                      onChange={e => setUsername(e.target.value.toUpperCase())}
                      placeholder={t('auth.usernamePlaceholder')}
                      autoComplete="username"
                      className="w-full px-4 py-3 rounded-xl bg-slate-800/70 border border-slate-600/50 outline-none text-sm text-white placeholder:text-slate-500 focus:border-blue-400 focus:ring-2 focus:ring-blue-400/20 transition-all" 
                    />
                    <p className="mt-1 text-[10px] text-slate-500">{t('auth.usernameHint')}</p>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-blue-200/80 mb-1.5 tracking-wide">
                      {t('auth.password')}
                    </label>
                    <div className="relative">
                      <input 
                        type={showPassword ? 'text' : 'password'}
                        value={password} 
                        onChange={e => setPassword(e.target.value)}
                        placeholder={t('auth.createPassword')}
                        autoComplete="new-password"
                        className="w-full px-4 py-3 pr-12 rounded-xl bg-slate-800/70 border border-slate-600/50 outline-none text-sm text-white placeholder:text-slate-500 focus:border-blue-400 focus:ring-2 focus:ring-blue-400/20 transition-all" 
                      />
                      <button 
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-blue-300 transition"
                      >
                        {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                      </button>
                    </div>
                    <p className="mt-1 text-[10px] text-slate-500">{t('auth.passwordHint')}</p>
                  </div>
                </>
              )}

              {error && (
                <div className="flex items-center gap-2 text-sm font-medium px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300">
                  <svg className="w-4 h-4 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                  {prettyError(error)}
                </div>
              )}

              <button 
                disabled={busy} 
                onClick={mode === 'login' ? doLogin : doRegister}
                className={`w-full py-3.5 rounded-xl font-bold text-sm text-white shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed ${
                  mode === 'login'
                    ? 'bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 shadow-emerald-500/25'
                    : 'bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-400 hover:to-green-500 shadow-emerald-500/25'
                }`}
              >
                {busy ? (
                  <span className="flex items-center justify-center gap-2">
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    {mode === 'login' ? t('auth.signingIn') : t('auth.creatingAccount')}
                  </span>
                ) : (
                  mode === 'login' ? t('auth.signIn') : t('auth.createFreeAccount')
                )}
              </button>
            </div>

            {/* Privacy notice */}
            <div className="mt-6 pt-5 border-t border-emerald-700/30">
              <p className="text-[11px] text-center text-emerald-200/50 leading-relaxed">
                {t('auth.termsNotice')}{' '}
                <a href="/terms" className="text-emerald-400 hover:underline">{t('auth.termsOfService')}</a>
                {' '}{t('auth.and')}{' '}
                <a href="/privacy" className="text-emerald-400 hover:underline">{t('auth.privacyPolicy')}</a>.
                <br />
                <span className="text-emerald-300/40">{t('auth.neverShareInfo')}</span>
              </p>
            </div>

            {/* Security badges - mobile */}
            <div className="lg:hidden flex items-center justify-center gap-4 mt-5 text-[10px] text-emerald-400/50">
              <div className="flex items-center gap-1">
                <Lock className="w-3 h-3" />
                <span>{t('auth.encrypted')}</span>
              </div>
            </div>
          </div>

          {/* Additional trust text */}
          <p className="text-center text-xs text-emerald-400/40 mt-4">
            🔒 {t('auth.dataProtected')}
          </p>
        </div>
      </div>
    </div>
  );
}

export default function AuthPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-slate-950 via-blue-950 to-slate-950">
        <div className="flex items-center gap-3 text-blue-300/80">
          <div className="w-5 h-5 border-2 border-blue-400 border-t-transparent rounded-full animate-spin" />
          {/* Suspense fallback can't use t() - i18n not loaded yet */}
          Loading...
        </div>
      </div>
    }>
      <AuthContent />
    </Suspense>
  );
}
