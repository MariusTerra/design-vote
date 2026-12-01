/* demo site: tabs and "show more" on the blog list */
document.addEventListener('click', function (e) {
  var b = e.target.closest('.utab-b');
  if (b) {
    var box = b.closest('.utabs');
    box.querySelectorAll('.utab-b,.utab-p').forEach(function (x) { x.classList.remove('on'); });
    b.classList.add('on');
    document.getElementById(b.dataset.tab).classList.add('on');
  }
  var m = e.target.closest('[data-more]');
  if (m) {
    var hidden = document.querySelectorAll('.post-hidden');
    for (var i = 0; i < Math.min(9, hidden.length); i++) hidden[i].classList.remove('post-hidden');
    if (hidden.length <= 9) m.style.display = 'none';
  }
});
