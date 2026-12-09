(() => {
  'use strict';
  function scoreClear(score, time) {
    return score + Math.ceil(time * 2);
  }
  scoreClear(10, 42.3);
})();
