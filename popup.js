// Popup Logic for Labelmaster Auto-Submitter

document.addEventListener('DOMContentLoaded', () => {
  const toggle = document.getElementById('toggleExtension');
  const statusText = document.getElementById('statusText');
  const statusCard = document.getElementById('statusCard');

  const toggleNextTab = document.getElementById('toggleNextTab');
  const tabStatusText = document.getElementById('tabStatusText');
  const tabCard = document.getElementById('tabCard');

  // Load configuration from storage
  chrome.storage.local.get(['enabled', 'autoNextTab'], (result) => {
    // Default to enabled (true) if undefined
    const isEnabled = result.enabled !== false;
    toggle.checked = isEnabled;
    updateUI(isEnabled);

    // Default autoNextTab to false if undefined
    const isAutoNextTab = result.autoNextTab === true;
    toggleNextTab.checked = isAutoNextTab;
    updateTabUI(isAutoNextTab);
  });

  // Handle toggle change
  toggle.addEventListener('change', () => {
    const isEnabled = toggle.checked;
    chrome.storage.local.set({ enabled: isEnabled }, () => {
      updateUI(isEnabled);
    });
  });

  // Handle next tab toggle change
  toggleNextTab.addEventListener('change', () => {
    const isAutoNextTab = toggleNextTab.checked;
    chrome.storage.local.set({ autoNextTab: isAutoNextTab }, () => {
      updateTabUI(isAutoNextTab);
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

  // Helper to update the next tab UI card based on state
  function updateTabUI(enabled) {
    if (enabled) {
      tabStatusText.textContent = 'Active';
      tabCard.classList.add('active');
    } else {
      tabStatusText.textContent = 'Inactive';
      tabCard.classList.remove('active');
    }
  }
});
