/**
 * Utility functions for aggressive browser storage cleanup
 * Can be called manually from browser console if needed
 */

export const clearAllBrowserStorage = () => {
  console.log('🧹 Manual storage cleanup initiated...');
  
  // Clear localStorage
  const localStorageCount = Object.keys(localStorage).length;
  console.log(`🗂️ Clearing ${localStorageCount} localStorage items...`);
  localStorage.clear();
  
  // Clear sessionStorage
  const sessionStorageCount = Object.keys(sessionStorage).length;
  console.log(`🗂️ Clearing ${sessionStorageCount} sessionStorage items...`);
  sessionStorage.clear();
  
  // Clear cookies
  console.log('🍪 Clearing all cookies...');
  document.cookie.split(";").forEach(cookie => {
    const eqPos = cookie.indexOf("=");
    const name = eqPos > -1 ? cookie.substr(0, eqPos).trim() : cookie.trim();
    
    // Clear for all possible domains
    document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/`;
    document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/;domain=${window.location.hostname}`;
    document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/;domain=.${window.location.hostname}`;
    
    if (window.location.hostname === 'localhost') {
      document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/;domain=localhost`;
      document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/;domain=.localhost`;
    }
  });
  
  // Clear IndexedDB
  if ('indexedDB' in window) {
    console.log('🗃️ Clearing IndexedDB databases...');
    const commonDBNames = [
      'tabee-app',
      'talentkeyai-app', 
      'candidate-data',
      'company-data',
      'user-data',
      'auth-data',
      'cache-data',
      'offline-data',
      'workbox-precache',
      'workbox-runtime',
      'keyval-store'
    ];
    
    commonDBNames.forEach(dbName => {
      try {
        const deleteReq = indexedDB.deleteDatabase(dbName);
        deleteReq.onsuccess = () => console.log(`✅ Deleted IndexedDB: ${dbName}`);
        deleteReq.onerror = () => console.log(`⚠️ Could not delete IndexedDB: ${dbName}`);
      } catch (error) {
        console.log(`⚠️ Error deleting IndexedDB ${dbName}:`, error);
      }
    });
  }
  
  // Clear Service Worker caches
  if ('caches' in window) {
    console.log('🗂️ Clearing Service Worker caches...');
    caches.keys().then(cacheNames => {
      console.log(`🔍 Found ${cacheNames.length} caches:`, cacheNames);
      return Promise.all(
        cacheNames.map(cacheName => {
          console.log(`🗑️ Deleting cache: ${cacheName}`);
          return caches.delete(cacheName);
        })
      );
    }).then(() => {
      console.log('✅ All Service Worker caches cleared');
    }).catch(error => {
      console.log('⚠️ Error clearing caches:', error);
    });
  }
  
  console.log('✅ Manual storage cleanup completed!');
  
  // Verify cleanup
  setTimeout(() => {
    const remainingLocal = Object.keys(localStorage).length;
    const remainingSession = Object.keys(sessionStorage).length;
    
    console.log('📊 Final verification:', {
      localStorageItems: remainingLocal,
      sessionStorageItems: remainingSession,
      authToken: localStorage.getItem('access_token'),
      user: localStorage.getItem('user')
    });
    
    if (remainingLocal === 0 && remainingSession === 0) {
      console.log('🎉 Perfect! All storage completely cleared!');
    } else {
      console.warn('⚠️ Some items remain. You may need to manually clear browser data via Settings.');
    }
  }, 500);
};

// Make it available globally for console access
(window as any).clearAllBrowserStorage = clearAllBrowserStorage;

// Export for programmatic use
export default clearAllBrowserStorage; 