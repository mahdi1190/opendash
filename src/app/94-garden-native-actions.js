/* A sign that something was done here: water on a bed, dust where you land, a coin's gleam. The rules say it once, in world px; the 3D garden
   shows it (94-garden-vale3d-verbs.js listens). true when there was a garden to show it in. */
window.GardenNativeActions = { effect(kind, x, y) { return !!(kind && Number.isFinite(x) && Number.isFinite(y) && window.GardenNative && GardenNative.active()); } };
