/** An animation on a thing of the garden or on the page: both answer to animate(). */
function gardenVisualAnimate(target, keyframes, timing) { return target.animate(keyframes, timing); }
function gardenVisualIsNative(target) { return !!(target && window.GardenNativeArt && target instanceof GardenNativeArt.Node); }
function gardenVisualStyle(target, property) { return gardenVisualIsNative(target) ? target.style[property] || (property === 'translate' ? '0 0' : property === 'opacity' ? '1' : 'none') : getComputedStyle(target)[property]; }

/** A hush over the garden, or the stopped clock: what moves by itself holds still. */
function gardenVisualAmbientPause(svg) {
  if (gardenVisualIsNative(svg) && window.GardenNative && GardenNative.setAmbientPaused) GardenNative.setAmbientPaused({ hush: svg.classList.contains('gd-hush'), frozen: svg.hasAttribute('data-garden-frozen') });
}
