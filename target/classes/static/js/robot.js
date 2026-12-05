document.addEventListener('DOMContentLoaded', () => {
  const robot = document.getElementById('robot-container');
  const brandGroup = document.getElementById('navbarBrandGroup');
  // Enforce the intended DOM location even if another script or old markup moved it.
  if (robot && brandGroup) {
    // Keep the robot FIRST, followed by the Dharunkumar brand text.
    if (robot.parentElement !== brandGroup || brandGroup.firstElementChild !== robot) {
      brandGroup.insertBefore(robot, brandGroup.firstElementChild);
    }
  }
  if (robot) {
    robot.classList.add('robot-scene-ready');
    robot.setAttribute('title', 'AI-powered developer assistant — coding in Java and PHP');
  }
});
