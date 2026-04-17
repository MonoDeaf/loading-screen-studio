export function applyHoverTiltEffect(element, params = {}) {
  if (!element) return null;

  const settings = {
    maxTilt: params.maxTilt || 15,
    scale: params.scale || 1.05,
    speed: params.speed || 150,
    shadowAmount: params.shadowAmount || 30,
    zIndex: params.zIndex || 100
  };

  // Store original styles
  const originalZIndex = element.style.zIndex || window.getComputedStyle(element).zIndex;
  let originalTransform = window.getComputedStyle(element).transform;
  if (originalTransform === 'none') originalTransform = '';

  // Ensure proper positioning
  if (window.getComputedStyle(element).position === 'static') {
    element.style.position = 'relative';
  }

  // Add transition
  element.style.transition = `transform ${settings.speed}ms ease-out, 
                            box-shadow ${settings.speed}ms ease-out, 
                            z-index ${settings.speed}ms ease-out`;

  function handleMouseMove(e) {
    const { left, top, width, height } = element.getBoundingClientRect();
    const centerX = left + width / 2;
    const centerY = top + height / 2;

    const deltaX = (e.clientX - centerX) / (width / 2);
    const deltaY = (e.clientY - centerY) / (height / 2);

    const rotationY = deltaX * settings.maxTilt;
    const rotationX = -deltaY * settings.maxTilt;

    const shadowX = -deltaX * settings.shadowAmount;
    const shadowY = -deltaY * settings.shadowAmount;

    const newTransform = `${originalTransform} scale(${settings.scale}) 
                         rotateY(${rotationY}deg) rotateX(${rotationX}deg)`;

    element.style.transform = newTransform;
    element.style.boxShadow = `${shadowX}px ${shadowY}px ${settings.shadowAmount}px rgba(0, 0, 0, 0.5)`;
    element.style.zIndex = settings.zIndex;
  }

  function handleMouseLeave() {
    element.style.transform = originalTransform;
    element.style.boxShadow = '';
    element.style.zIndex = originalZIndex;
  }

  // Add event listeners
  element.addEventListener('mousemove', handleMouseMove);
  element.addEventListener('mouseleave', handleMouseLeave);

  // Return cleanup function
  return () => {
    element.removeEventListener('mousemove', handleMouseMove);
    element.removeEventListener('mouseleave', handleMouseLeave);
    element.style.transform = originalTransform;
    element.style.boxShadow = '';
    element.style.zIndex = originalZIndex;
    element.style.transition = '';
  };
}