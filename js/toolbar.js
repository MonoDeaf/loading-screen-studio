export function initializeToolbar() {
  const tools = document.querySelectorAll('.tool');
  
  tools.forEach(tool => {
    tool.addEventListener('click', () => {
      tools.forEach(t => t.classList.remove('active'));
      tool.classList.add('active');
    });
  });
}