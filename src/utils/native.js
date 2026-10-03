/**
 * Native-shell integration for the Android app. Every export is a no-op in a
 * regular browser, so the website and the app share the same code path.
 */

import { Capacitor } from '@capacitor/core';
import { App } from '@capacitor/app';
import { Haptics, ImpactStyle } from '@capacitor/haptics';
import { SplashScreen } from '@capacitor/splash-screen';
import { StatusBar, Style } from '@capacitor/status-bar';

export const isNative = Capacitor.isNativePlatform();

/** A light tap of feedback for primary actions. */
export const tapFeedback = () => {
  if (isNative) Haptics.impact({ style: ImpactStyle.Light }).catch(() => {});
};

/**
 * Hardware back button: close an open dialog or menu first (they all listen
 * for Escape), then walk back through history, and only then leave the app.
 */
const handleBackButton = ({ canGoBack }) => {
  if (document.querySelector('[role="dialog"], [role="menu"]')) {
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    return;
  }

  const path = window.location.pathname;
  const atRoot = ['/', '/login', '/employee', '/manager', '/admin'].includes(path);

  if (canGoBack && !atRoot) window.history.back();
  else App.minimizeApp();
};

export const initNativeShell = async () => {
  if (!isNative) return;

  document.documentElement.classList.add('native');

  App.addListener('backButton', handleBackButton);

  // Haptic tick on every primary button press, app-wide.
  document.addEventListener(
    'pointerdown',
    (event) => {
      if (event.target.closest?.('.btn-primary, .btn-danger')) tapFeedback();
    },
    { passive: true }
  );

  try {
    await StatusBar.setStyle({ style: Style.Light });
    await StatusBar.setOverlaysWebView({ overlay: true });
  } catch {
    /* status bar plugin unavailable — keep the system default */
  }
};

/** Fade the launch splash out once the first real screen has painted. */
export const hideSplash = () => {
  if (isNative) SplashScreen.hide({ fadeOutDuration: 350 }).catch(() => {});
};
