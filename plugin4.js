(function() {
  Lampa.Utils.countDays = function() {
    return 1;
  };
  window.Lampa.Utils.countDays = function() {
    return 1;
  };
  console.log('Lampa check', 'First', Lampa.Utils.countDays());
  console.log('Lampa check', 'Second', Lampa.Account.hasPremium());
  console.log('Lampa check', 'Third', window.Lampa.Account.hasPremium());
})();
