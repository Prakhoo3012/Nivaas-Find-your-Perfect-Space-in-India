// For buttons whose feature is not built yet. ComingSoonToast shows the message.
// Search the project for comingSoon( to see everything still to build.
export const comingSoon = (feature) =>
  window.dispatchEvent(new CustomEvent("coming-soon", { detail: feature }));
