/* Tiny stand-in for the Lottie library: the original site used Lottie (300 KB) only to animate the
   three-line menu icon into an X. This draws the same icon with SVG and CSS and keeps the same API
   that script.js calls (loadAnimation, setSpeed, playSegments, currentFrame). */
window.lottie = {
  loadAnimation({ container }) {
    container.innerHTML = '<svg class="pbf-burger" viewBox="0 0 48 48" aria-hidden="true" focusable="false"><path d="M8 13h32"/><path d="M8 24h32"/><path d="M8 35h32"/></svg>';
    return {
      currentFrame: 0,
      setSpeed() {},
      playSegments(seg) {
        const open = seg[0] === 0;
        this.currentFrame = open ? 14 : 0;
        container.classList.toggle("pbf-burger-open", open);
        container.setAttribute("aria-expanded", String(open));
        container.setAttribute("aria-label", open ? "Close the menu" : "Open the menu");
      },
    };
  },
};
