// Auto-Submitter Content Script for labelmaster.rooya.ai

// Check if extension is enabled (default to true)
let isEnabled = true;
let isAutoNextTab = false;

chrome.storage.local.get(['enabled', 'autoNextTab'], (result) => {
  if (result.enabled !== undefined) {
    isEnabled = result.enabled;
  }
  if (result.autoNextTab !== undefined) {
    isAutoNextTab = result.autoNextTab;
  }
});

// Listen for updates from popup
chrome.storage.onChanged.addListener((changes, namespace) => {
  if (namespace === 'local') {
    if (changes.enabled) {
      isEnabled = changes.enabled.newValue;
    }
    if (changes.autoNextTab) {
      isAutoNextTab = changes.autoNextTab.newValue;
    }
  }
});

// Helper to find the submit button on the page
function findSubmitButton() {
  console.log("Labelmaster Extension: Searching for submit button...");

  // 1. Look for explicit submit buttons or buttons containing submit/save texts
  const selectors = [
    'button[type="submit"]',
    'input[type="submit"]',
    'button.submit',
    'button.save',
    'button.btn-primary',
    'button.primary',
    '.submit-btn',
    '.save-btn',
    '[class*="submit"]',
    '[class*="save"]',
    '[id*="submit"]',
    '[id*="save"]'
  ];

  for (const selector of selectors) {
    try {
      const btn = document.querySelector(selector);
      if (btn && !btn.disabled && isVisible(btn)) {
        console.log("Labelmaster Extension: Found button by selector:", selector, btn);
        return btn;
      }
    } catch (e) {
      // Ignore invalid selectors
    }
  }

  // 2. Search all buttons/clickable elements by text content or attributes
  const buttons = Array.from(document.querySelectorAll('button, [role="button"], a.btn, input[type="button"], span, div'));
  const submitKeywords = [
    'submit', 'save', 'confirm', 'next', 'done', 'send', 'approve',
    'সাবমিট', 'দাখিল', 'সংরক্ষণ', 'পরবর্তী', 'নিশ্চিত', 'update', 'আপডেট'
  ];

  for (const btn of buttons) {
    const text = (btn.textContent || btn.value || '').toLowerCase().trim();
    const matchesKeyword = submitKeywords.some(keyword => text === keyword || text.includes(keyword));
    
    if (!matchesKeyword) continue;
    
    // Only consider spans or divs if they look like buttons (e.g. have pointer cursor or class containing btn/button)
    const isClickableElement = btn.tagName === 'BUTTON' || 
                              btn.getAttribute('role') === 'button' ||
                              btn.classList.contains('btn') ||
                              btn.classList.contains('button') ||
                              window.getComputedStyle(btn)?.cursor === 'pointer';

    if (isClickableElement && !btn.disabled && isVisible(btn)) {
      console.log("Labelmaster Extension: Found button by text content:", text, btn);
      return btn;
    }
  }

  console.warn("Labelmaster Extension: No active submit button found.");
  return null;
}

// Helper to find the skip button on the page
function findSkipButton() {
  console.log("Labelmaster Extension: Searching for skip button...");

  // 1. Look for explicit skip buttons or buttons containing skip/ignore texts
  const selectors = [
    'button.skip',
    'button.ignore',
    '.skip-btn',
    '.ignore-btn',
    '[class*="skip"]',
    '[class*="ignore"]',
    '[id*="skip"]',
    '[id*="ignore"]'
  ];

  for (const selector of selectors) {
    try {
      const btn = document.querySelector(selector);
      if (btn && !btn.disabled && isVisible(btn)) {
        console.log("Labelmaster Extension: Found skip button by selector:", selector, btn);
        return btn;
      }
    } catch (e) {
      // Ignore invalid selectors
    }
  }

  // 2. Search all buttons/clickable elements by text content or attributes
  const buttons = Array.from(document.querySelectorAll('button, [role="button"], a.btn, input[type="button"], span, div'));
  const skipKeywords = [
    'skip', 'ignore', 'pass', 'bad din', 'bad-din', 'বাদ দিন', 'এড়িয়ে যান', 'এড়িয়ে যাও', 'স্কিপ'
  ];

  for (const btn of buttons) {
    const text = (btn.textContent || btn.value || '').toLowerCase().trim();
    const matchesKeyword = skipKeywords.some(keyword => text === keyword || text.includes(keyword));
    
    if (!matchesKeyword) continue;
    
    const isClickableElement = btn.tagName === 'BUTTON' || 
                              btn.getAttribute('role') === 'button' ||
                              btn.classList.contains('btn') ||
                              btn.classList.contains('button') ||
                              window.getComputedStyle(btn)?.cursor === 'pointer';

    if (isClickableElement && !btn.disabled && isVisible(btn)) {
      console.log("Labelmaster Extension: Found skip button by text content:", text, btn);
      return btn;
    }
  }

  console.warn("Labelmaster Extension: No active skip button found.");
  return null;
}

// Helper to check if an element is visible
function isVisible(el) {
  if (!el) return false;
  const style = window.getComputedStyle(el);
  if (!style || style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') {
    return false;
  }
  // Fallback to offset check but don't strictly require it if getBoundingClientRect has size
  const rect = el.getBoundingClientRect();
  if (rect.width === 0 && rect.height === 0 && el.offsetWidth === 0) {
    return false;
  }
  return true;
}

// Main keydown listener
window.addEventListener('keydown', (event) => {
  // Only trigger if enabled
  if (!isEnabled) return;

  // 1. Enter key handling for Submit
  if (event.key === 'Enter' && !event.shiftKey && !event.ctrlKey && !event.altKey && !event.metaKey) {
    console.log("Labelmaster Extension: Enter key detected.");
    
    // If user is typing in a textarea, they likely want a newline, so skip auto-submit
    if (document.activeElement && document.activeElement.tagName === 'TEXTAREA') {
      console.log("Labelmaster Extension: Focus is on TEXTAREA. Skipping auto-submit.");
      return;
    }

    const submitBtn = findSubmitButton();
    if (submitBtn) {
      // Prevent default Enter behavior (like form reload before our handling)
      event.preventDefault();
      
      // Highlight the button briefly for visual feedback before clicking
      const originalOutline = submitBtn.style.outline;
      submitBtn.style.outline = '3px solid #6366f1';
      submitBtn.style.boxShadow = '0 0 10px #6366f1';
      
      setTimeout(() => {
        submitBtn.style.outline = originalOutline;
        submitBtn.style.boxShadow = '';
        submitBtn.click();
        console.log("Labelmaster Extension: Clicked submit button.");
      }, 150);
    }
  }

  // 2. Space key handling for Skip
  if ((event.key === ' ' || event.key === 'Spacebar') && !event.shiftKey && !event.ctrlKey && !event.altKey && !event.metaKey) {
    // Check if the user is focused on an input/textarea/editable field where they want to type a space
    const activeEl = document.activeElement;
    const isInputField = activeEl && (
      activeEl.tagName === 'INPUT' || 
      activeEl.tagName === 'TEXTAREA' || 
      activeEl.isContentEditable
    );

    if (isInputField) {
      // Let the user type space normally
      return;
    }

    console.log("Labelmaster Extension: Space key detected.");
    const skipBtn = findSkipButton();
    if (skipBtn) {
      // Prevent page scrolling with Spacebar
      event.preventDefault();

      // Highlight the button briefly for visual feedback before clicking (red-ish glow for skip)
      const originalOutline = skipBtn.style.outline;
      skipBtn.style.outline = '3px solid #ef4444';
      skipBtn.style.boxShadow = '0 0 10px #ef4444';
      
      setTimeout(() => {
        skipBtn.style.outline = originalOutline;
        skipBtn.style.boxShadow = '';
        skipBtn.click();
      }, 150);
    }
  }
});

// Listen to click events on the document to switch to the next tab when the submit button is clicked
document.addEventListener('click', (event) => {
  if (!isEnabled || !isAutoNextTab) return;

  const submitBtn = findSubmitButton();
  if (submitBtn && (submitBtn === event.target || submitBtn.contains(event.target))) {
    console.log("Labelmaster Extension: Submit button click detected. Switching tab in 300ms...");
    setTimeout(() => {
      try {
        if (chrome.runtime && chrome.runtime.id) {
          chrome.runtime.sendMessage({ action: "nextTab" });
        }
      } catch (err) {
        console.warn("Labelmaster Extension: Extension context invalidated. Please refresh the page.", err);
      }
    }, 300);
  }
});


