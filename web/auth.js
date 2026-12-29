/* Lingo Quest authentication and progress-event transport. Public key only. */
(function () {
  const config = window.LQ_SUPABASE_CONFIG || {};
  let client = null;
  let initError = '';
  const listeners = [];
  const api = {
    configured: false,
    ready: Promise.resolve(null),
    init: function () { return initClient(); },
    getSession: async function () {
      if (!client) return null;
      const result = await client.auth.getSession();
      if (result.error) throw result.error;
      return result.data.session;
    },
    onChange: function (fn) { listeners.push(fn); },
    readProgressEvents: async function () {
      if (!client) throw new Error('Account connection is not ready.');
      const result = await client.from('progress_events').select('event_id,event_type,occurred_at,local_date,payload').order('occurred_at', { ascending: true });
      if (result.error) throw result.error;
      return result.data || [];
    },
    saveGuestProgressBackup: async function (backupKeyHash, payload, expectedRevision) {
      if (!client) throw new Error('Cloud backup is not ready.');
      const result = await client.rpc('save_guest_progress_backup', {
        p_backup_key_hash: backupKeyHash,
        p_payload: payload,
        p_expected_revision: expectedRevision || 0
      });
      if (result.error) throw result.error;
      return result.data;
    },
    restoreGuestProgressBackup: async function (backupKeyHash) {
      if (!client) throw new Error('Cloud backup is not ready.');
      const result = await client.rpc('restore_guest_progress_backup', {
        p_backup_key_hash: backupKeyHash
      });
      if (result.error) throw result.error;
      return result.data;
    },
    claimEventReward: async function (eventId, rewardAmount) {
      if (!client) throw new Error('Account connection is not ready.');
      const result = await client.rpc('claim_event_reward', { p_event_id: eventId, p_reward_amount: rewardAmount });
      if (result.error) throw result.error;
      return result.data === true;
    },
    importGuestProgress: async function (importId, payload) {
      if (!client) throw new Error('Account connection is not ready.');
      const result = await client.rpc('import_guest_progress', {
        p_import_id: importId,
        p_payload: payload
      });
      if (result.error) throw result.error;
      return result.data === true;
    },
    insertProgressEvents: async function (events) {
      if (!client) throw new Error('Account connection is not ready.');
      if (!events || !events.length) return;
      const result = await client.from('progress_events').upsert(events, { onConflict: 'event_id', ignoreDuplicates: true });
      if (result.error) throw result.error;
    },
    signUp: async function (email, password) {
      if (!client) throw new Error(initError || 'Cloud sign-in is not configured yet.');
      const result = await client.auth.signUp({ email: email, password: password });
      if (result.error) throw result.error;
      return result.data;
    },
    signIn: async function (email, password) {
      if (!client) throw new Error(initError || 'Cloud sign-in is not configured yet.');
      const result = await client.auth.signInWithPassword({ email: email, password: password });
      if (result.error) throw result.error;
      return result.data;
    },
    google: async function () {
      if (!client) throw new Error(initError || 'Cloud sign-in is not configured yet.');
      const result = await client.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: window.location.href.split('#')[0] }
      });
      if (result.error) throw result.error;
      return result.data;
    },
    signOut: async function () {
      if (!client) return;
      const result = await client.auth.signOut({ scope: 'local' });
      if (result.error) throw result.error;
    }
  };
  window.LQAuth = api;

  let initPromise = null;

  function loadSdk() {
    if (window.supabase && window.supabase.createClient) return Promise.resolve();
    return new Promise(function (resolve, reject) {
      var script = document.createElement('script');
      script.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.121.0';
      script.onload = resolve;
      script.onerror = function () { reject(new Error('Could not load the sign-in library.')); };
      document.head.appendChild(script);
    });
  }

  function initClient() {
    if (client) return Promise.resolve(client);
    if (initPromise) return initPromise;
    initPromise = (async function () {
      if (!config.url || !config.publishableKey) {
        initError = 'Add your Supabase publishable key in web/supabase-config.js to enable accounts.';
        return null;
      }
      try { await loadSdk(); } catch (e) {
        initError = e.message || 'The sign-in library could not load. Check your connection and reload.';
        return null;
      }
      client = window.supabase.createClient(config.url, config.publishableKey, {
        auth: { autoRefreshToken: true, persistSession: true, detectSessionInUrl: true }
      });
      api.configured = true;
      client.auth.onAuthStateChange(function (_event, session) {
        listeners.slice().forEach(function (fn) {
          try { fn(session); } catch (e) { console.error(e); }
        });
      });
      return api.getSession();
    })().catch(function (error) {
      initError = error && error.message ? error.message : 'Could not initialize sign-in.';
      return null;
    });
    api.ready = initPromise;
    return initPromise;
  }
})();
