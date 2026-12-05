document.addEventListener('DOMContentLoaded', () => {
  const robot = document.querySelector('#robot-container');
  if (!robot) return;
  robot.classList.add('robot-scene-ready');
  robot.setAttribute('title', 'AI-powered developer assistant — coding in Java and PHP');
});
