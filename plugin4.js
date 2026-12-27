(function() {
  Lampa.Utils.countDays = function() {
    return 1;
  };
  window.Lampa.Utils.countDays = function() {
    return 1;
  };
  console.log('Lampa check 1', Lampa.Utils.countDays());
  console.log('Lampa check 2', Lampa.Account.hasPremium());
  console.log('Lampa check 3', window.Lampa.Account.hasPremium());
})();
