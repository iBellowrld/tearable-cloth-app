(function() {
  'use strict';

  const firebaseConfig = {
    apiKey: 'AIzaSyAyLUWSwoq8fiJr6VSPbC_f9ngMVvN5lVE',
    authDomain: 'comtearable.firebaseapp.com',
    projectId: 'comtearable',
    storageBucket: 'comtearable.firebasestorage.app',
    messagingSenderId: '211197772537',
    appId: '1:211197772537:web:2d43653fb2822dc0c0d828',
    measurementId: 'G-6QZ8WTSPLF'
  };

  const state = { ready: false, user: null, error: null, provider: 'loading' };
  let webAuth = null;
  let nativeListenerReady = false;

  function getNativeAuth() {
    return window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.FirebaseAuthentication
      ? window.Capacitor.Plugins.FirebaseAuthentication
      : null;
  }

  function normalizeUser(user) {
    if (!user) return null;
    return {
      uid: user.uid || '',
      email: user.email || '',
      displayName: user.displayName || '',
      photoUrl: user.photoUrl || user.photoURL || '',
      isAnonymous: !!user.isAnonymous,
      providerId: user.providerId || '',
      providerData: user.providerData || []
    };
  }

  function getState() {
    return { ready: state.ready, user: state.user, error: state.error, provider: state.provider };
  }

  function notify(user, error, provider) {
    state.ready = true;
    state.user = normalizeUser(user);
    state.error = error ? getErrorMessage(error) : null;
    if (provider) state.provider = provider;
    window.dispatchEvent(new CustomEvent('tearable-auth-state', { detail: getState() }));
  }

  function getErrorMessage(error) {
    if (!error) return '';
    const code = error.code || '';
    const raw = (error.message || String(error) || '').toLowerCase();
    if (code === 'auth/invalid-email') return 'Enter a valid email address.';
    if (code === 'auth/missing-password') return 'Enter your password.';
    if (code === 'auth/weak-password') return 'Use at least 6 characters for the password.';
    if (code === 'auth/email-already-in-use') return 'That email already has an account. Log in instead.';
    if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') return 'Email or password is incorrect.';
    if (code === 'auth/operation-not-allowed') return 'This sign-in method is not enabled yet.';
    if (code === 'auth/network-request-failed') return 'Check your internet connection and try again.';
    if (code === 'auth/unauthorized-domain') return 'Google sign-in works in the Android app. Use email or guest in this local preview.';
    if (code === 'auth/popup-closed-by-user') return 'Google sign-in was cancelled.';
    if (raw.includes('activity is cancelled') || raw.includes('activity canceled') || raw.includes('cancelled by the user') || raw.includes('canceled by the user')) return 'Google sign-in could not finish. Add the Android SHA-1 in Firebase, then download the latest google-services.json.';
    if (raw.includes('given string is empty') || raw.includes('empty or null')) return 'Enter your email and password.';
    return 'Sign-in could not finish. Please try again.';
  }

  function ensureWebAuth() {
    if (webAuth) return webAuth;
    if (!window.firebase || !window.firebase.auth) throw new Error('Firebase auth is not ready yet. Check your connection and try again.');
    if (!window.firebase.apps.length) window.firebase.initializeApp(firebaseConfig);
    webAuth = window.firebase.auth();
    return webAuth;
  }

  async function bootNative(plugin) {
    if (!nativeListenerReady && plugin.addListener) {
      nativeListenerReady = true;
      await plugin.addListener('authStateChange', function(event) { notify(event.user || null, null, 'native'); });
    }
    const result = await plugin.getCurrentUser();
    notify(result.user || null, null, 'native');
  }

  function bootWeb() {
    const auth = ensureWebAuth();
    auth.onAuthStateChanged(function(user) { notify(user, null, 'web'); }, function(error) { notify(null, error, 'web'); });
  }

  async function boot() {
    try {
      const nativeAuth = getNativeAuth();
      if (nativeAuth) { await bootNative(nativeAuth); return; }
      bootWeb();
    } catch (error) {
      notify(null, error, 'unavailable');
    }
  }

  async function signInGoogle() {
    const nativeAuth = getNativeAuth();
    if (nativeAuth) {
      const result = await nativeAuth.signInWithGoogle();
      notify(result.user || null, null, 'native');
      return result.user;
    }
    const auth = ensureWebAuth();
    const provider = new window.firebase.auth.GoogleAuthProvider();
    const result = await auth.signInWithPopup(provider);
    notify(result.user || null, null, 'web');
    return result.user;
  }

  async function signInEmail(email, password) {
    const nativeAuth = getNativeAuth();
    if (nativeAuth) {
      const result = await nativeAuth.signInWithEmailAndPassword({ email, password });
      notify(result.user || null, null, 'native');
      return result.user;
    }
    const result = await ensureWebAuth().signInWithEmailAndPassword(email, password);
    notify(result.user || null, null, 'web');
    return result.user;
  }

  async function createEmail(email, password) {
    const nativeAuth = getNativeAuth();
    if (nativeAuth) {
      const result = await nativeAuth.createUserWithEmailAndPassword({ email, password });
      notify(result.user || null, null, 'native');
      return result.user;
    }
    const result = await ensureWebAuth().createUserWithEmailAndPassword(email, password);
    notify(result.user || null, null, 'web');
    return result.user;
  }

  async function signInGuest() {
    const nativeAuth = getNativeAuth();
    if (nativeAuth) {
      const result = await nativeAuth.signInAnonymously();
      notify(result.user || null, null, 'native');
      return result.user;
    }
    const result = await ensureWebAuth().signInAnonymously();
    notify(result.user || null, null, 'web');
    return result.user;
  }

  async function signOut() {
    const nativeAuth = getNativeAuth();
    if (nativeAuth) { await nativeAuth.signOut(); notify(null, null, 'native'); return; }
    await ensureWebAuth().signOut();
    notify(null, null, 'web');
  }

  window.TearableAuth = { getState, signInGoogle, signInEmail, createEmail, signInGuest, signOut, getErrorMessage };
  boot();
})();