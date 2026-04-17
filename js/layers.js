export function initializeElements() {
  // Add accordion functionality
  const accordionHeaders = document.querySelectorAll('.element-accordion-header');
  
  accordionHeaders.forEach(header => {
    header.addEventListener('click', () => {
      const content = header.nextElementSibling;
      const isActive = header.classList.contains('active');
      
      // Close all accordions
      accordionHeaders.forEach(h => {
        h.classList.remove('active');
        h.nextElementSibling.classList.remove('active');
      });
      
      // Toggle clicked accordion
      if (!isActive) {
        header.classList.add('active');
        content.classList.add('active');
      }
    });
  });

  const elementButtons = document.querySelectorAll('.element-btn');

  elementButtons.forEach(button => {
    button.addEventListener('click', () => {
      // Deactivate all buttons first
      elementButtons.forEach(btn => btn.classList.remove('active'));
      
      // Activate clicked button
      button.classList.add('active');
      
      // Get the element type
      const elementType = button.dataset.type;

      // Create a custom event to notify the app to create this component
      window.dispatchEvent(new CustomEvent('createcomponent', {
        detail: { type: elementType }
      }));
    });
  });

  return {
    updateElementsPanel(type) {
      // Activate the button for the current component type
      elementButtons.forEach(btn => {
        btn.classList.toggle('active', btn.dataset.type === type);
      });
    }
  };
}