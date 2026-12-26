(function () {
  window.Lampa.Account = { ...window.Lampa.Account, hasPremium: () => true };
  console.log('Lampa check', window.Lampa.Account.hasPremium());
})();
