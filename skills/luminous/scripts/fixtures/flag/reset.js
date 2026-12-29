function tick() {
  if (left <= 0) { left = 15 * 60; }
  label.textContent = "Offer ends in " + left--;
}
