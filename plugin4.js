(function() {
  const user = Lampa.Storage.get('account_user','{}');
  if (!user.id) {
    const account =  {
      user: {
        id: 1,
        premium: 100
      }
    };
    Lampa.Storage.set('account_user', JSON.stringify(account));
    account.user.id = 2;
    window.Lampa.Storage.set('account_user', JSON.stringify(account));
  }
  Lampa.Utils.countDays = function() {
    return 1;
  };
  window.Lampa.Utils.countDays = function() {
    return 1;
  };
  window.Lampa.Account.hasPremium = function() {
    return 1;
  };
  console.log('Lampa check', 'Zero', Lampa.Storage.get('account_user'), window.Lampa.Storage.get('account_user'));
  console.log('Lampa check', 'First', Lampa.Utils.countDays(), window.Lampa.Utils.countDays());
  console.log('Lampa check', 'Second', Lampa.Account.hasPremium(), Lampa.Storage.get('account_user'), Lampa.Utils.countDays());
  console.log('Lampa check', 'Third', window.Lampa.Account.hasPremium(), window.Lampa.Storage.get('account_user'), window.Lampa.Utils.countDays());
})();
