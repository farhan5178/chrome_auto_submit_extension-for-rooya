// Background Script for Labelmaster Auto-Submitter

// Listen for messages from content scripts
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'nextTab') {
    console.log("Labelmaster Extension: Received request to switch to the next tab.");
    
    // Query all tabs in the current window
    chrome.tabs.query({ currentWindow: true }, (tabs) => {
      if (!tabs || tabs.length <= 1) {
        console.log("Labelmaster Extension: No other tabs to switch to.");
        return;
      }
      
      // Find the currently active tab
      const activeTab = tabs.find(tab => tab.active);
      if (!activeTab) {
        console.error("Labelmaster Extension: Active tab not found.");
        return;
      }
      
      const activeIndex = tabs.indexOf(activeTab);
      // Determine the next tab's index (wrapping around if it's the last tab)
      const nextIndex = (activeIndex + 1) % tabs.length;
      const nextTab = tabs[nextIndex];
      
      if (nextTab && nextTab.id !== undefined) {
        chrome.tabs.update(nextTab.id, { active: true }, () => {
          console.log(`Labelmaster Extension: Switched to tab index ${nextIndex} (ID: ${nextTab.id})`);
        });
      }
    });
  }
});
