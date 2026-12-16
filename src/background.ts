chrome.commands.onCommand.addListener((command) => {
  if (command !== "burn-the-page") return;
  void chrome.tabs.query({ active: true, currentWindow: true }).then((tabs) => {
    const id = tabs[0]?.id;
    if (id === undefined) return;
    void chrome.tabs.sendMessage(id, { type: "BURN" });
  });
});

chrome.action.onClicked.addListener((tab) => {
  if (tab.id === undefined) return;
  void chrome.tabs.sendMessage(tab.id, { type: "BURN" });
});
