// A plain HTML message, usable even when the game itself cannot start.
const element = document.getElementById('message');

export function showMessage(text) {
  element.textContent = text;
  element.hidden = false;
}

export function hideMessage() {
  element.hidden = true;
}
