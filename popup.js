// Popup Logic for Labelmaster Auto-Submitter

document.addEventListener('DOMContentLoaded', () => {
  const toggle = document.getElementById('toggleExtension');
  const statusText = document.getElementById('statusText');
  const statusCard = document.getElementById('statusCard');

  // Load configuration from storage
  chrome.storage.local.get(['enabled'], (result) => {
    // Default to enabled (true) if undefined
    const isEnabled = result.enabled !== false;
    toggle.checked = isEnabled;
    updateUI(isEnabled);
  });

  // Handle toggle change
  toggle.addEventListener('change', () => {
    const isEnabled = toggle.checked;
    chrome.storage.local.set({ enabled: isEnabled }, () => {
      updateUI(isEnabled);
    });
  });

  // Helper to update the popup interface based on state
  function updateUI(enabled) {
    if (enabled) {
      statusText.textContent = 'Active';
      statusCard.classList.add('active');
    } else {
      statusText.textContent = 'Inactive';
      statusCard.classList.remove('active');
    }
  }
});
