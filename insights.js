// Keep the direct link available until the embedded feed renders.
const feed = document.querySelector('[data-elfsight-app-lazy]');
const fallback = document.querySelector('#feed-fallback');
function checkFeed() {
  fallback.hidden = feed.offsetHeight > 120;
}
new ResizeObserver(checkFeed).observe(feed);
checkFeed();
