function submitRanetoSearch(event, form) {
  const input = form?.querySelector('input[name="search"]');
  if (!input) return;

  event.preventDefault();
  const action = form.getAttribute('action') || '/';
  location.href = action + '?search=' + encodeURIComponent(input.value.trim());
}

document.addEventListener('submit', (event) => {
  submitRanetoSearch(event, event.target.closest('form.search-form'));
});
document.addEventListener('click', (event) => {
  const button = event.target.closest('button[type="submit"]');
  submitRanetoSearch(event, button?.closest('form.search-form'));
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Enter' && !event.isComposing && event.target.matches('input[name="search"]')) {
    submitRanetoSearch(event, event.target.closest('form.search-form'));
  }
});
