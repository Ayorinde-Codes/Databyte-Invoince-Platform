export type RecaptchaAction = 'login' | 'register' | 'forgot_password';

declare global {
  interface Window {
    grecaptcha?: {
      ready: (callback: () => void) => void;
      execute: (siteKey: string, options: { action: string }) => Promise<string>;
    };
  }
}

let loadPromise: Promise<void> | null = null;

const siteKey = (): string | undefined => {
  const key = import.meta.env.VITE_RECAPTCHA_SITE_KEY;
  return typeof key === 'string' && key.trim() ? key.trim() : undefined;
};

const loadScript = (key: string): Promise<void> => {
  if (window.grecaptcha) return Promise.resolve();
  if (loadPromise) return loadPromise;

  loadPromise = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = `https://www.google.com/recaptcha/api.js?render=${encodeURIComponent(key)}`;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => {
      loadPromise = null;
      script.remove();
      reject(new Error('Failed to load reCAPTCHA'));
    };
    document.head.appendChild(script);
  });
  return loadPromise;
};

// No site key (local dev) → no token; backend has it off too
export const getRecaptchaToken = async (action: RecaptchaAction): Promise<string | undefined> => {
  const key = siteKey();
  if (!key) return undefined;

  await loadScript(key);
  const g = window.grecaptcha;
  if (!g) throw new Error('reCAPTCHA failed to initialize');

  return new Promise((resolve, reject) => {
    g.ready(() => g.execute(key, { action }).then(resolve).catch(reject));
  });
};

export const withRecaptcha = async <T extends object>(
  action: RecaptchaAction,
  body: T
): Promise<T & { recaptcha_token?: string }> => {
  const token = await getRecaptchaToken(action);
  return token ? { ...body, recaptcha_token: token } : body;
};
