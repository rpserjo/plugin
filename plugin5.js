if (typeof Object.assign !== 'function') {
    Object.assign = function(target) {
        'use strict';

        if (target == null) {
            throw new TypeError('Cannot convert undefined or null to object');
        }

        var output = Object(target);

        for (var i = 1; i < arguments.length; i++) {
            var source = arguments[i];

            if (source != null) {
                for (var key in source) {
                    if (Object.prototype.hasOwnProperty.call(source, key)) {
                        output[key] = source[key];
                    }
                }
            }
        }

        return output;
    };
}

window.Lampa.Account = Object.assign({}, window.Lampa.Account, {
    hasPremium: function() {
        return 1;
    }
});
