export function applyRotateEffect(element) {
  if (!element) return null;
  
  // Remove any existing rotate animation
  element.style.animation = '';
  
  // Add the rotate animation styles
  element.style.transformStyle = 'preserve-3d';
  element.style.perspective = '1000px';
  element.style.animation = 'rotate-y 2s linear infinite';
  element.style.transformOrigin = 'center center';

  // Create and inject keyframe animation if it doesn't exist
  if (!document.querySelector('#rotate-keyframes')) {
    const styleSheet = document.createElement('style');
    styleSheet.id = 'rotate-keyframes';
    styleSheet.textContent = `
      @keyframes rotate-y {
        from {
          transform: rotateY(0deg);
        }
        to {
          transform: rotateY(360deg);
        }
      }
    `;
    document.head.appendChild(styleSheet);
  }

  // Return cleanup function
  return () => {
    element.style.animation = '';
    element.style.transformStyle = '';
    element.style.perspective = '';
    element.style.transformOrigin = '';
  };
}