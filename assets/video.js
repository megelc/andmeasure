/*
 * Tutorial videos that load only when tapped.
 *
 * A page shows the video as a link to YouTube with our own copy of its
 * thumbnail, so nothing comes from YouTube or Google while the page opens
 * (the privacy policy says so). Tapping it puts YouTube's player, in its
 * privacy-enhanced mode (youtube-nocookie.com), in place of the picture
 * and starts the video. Without this script the link opens the video on
 * YouTube.
 *
 *   <a class="video-link" href="https://www.youtube.com/watch?v=ID"
 *      data-yt="ID" data-title="Title for the player">...</a>
 */
(function () {
  function videoLink(el) {
    while (el && el !== document) {
      if (el.getAttribute && el.getAttribute('data-yt')) return el;
      el = el.parentNode;
    }
    return null;
  }

  document.addEventListener('click', function (event) {
    if (event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    var link = videoLink(event.target);
    if (!link) return;
    var id = link.getAttribute('data-yt');
    if (!/^[A-Za-z0-9_-]{11}$/.test(id)) return;
    event.preventDefault();
    var frame = document.createElement('iframe');
    frame.src = 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0';
    frame.title = link.getAttribute('data-title') || 'Video';
    frame.className = 'video-frame';
    // The thumbnail's size, so the player fills the same space even with a
    // stylesheet cached from before the video styles (CSS overrides these).
    if (link.offsetWidth) {
      frame.width = link.offsetWidth;
      frame.height = link.offsetHeight || Math.round(link.offsetWidth * 9 / 16);
    }
    frame.style.border = '0';
    frame.setAttribute('allow', 'accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; web-share');
    frame.setAttribute('allowfullscreen', '');
    frame.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
    link.parentNode.replaceChild(frame, link);
    frame.focus();
  });
})();
