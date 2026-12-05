document.addEventListener('DOMContentLoaded', () => {
  const robot = document.getElementById('robot-container');
  const brandGroup = document.getElementById('navbarBrandGroup');
  // Enforce the intended DOM location even if another script or old markup moved it.
  if (robot && brandGroup && robot.parentElement !== brandGroup) {
    brandGroup.appendChild(robot);
  }
  if (robot) {
    robot.classList.add('robot-scene-ready');
    robot.setAttribute('title', 'AI-powered developer assistant — coding in Java and PHP');
  }
});
