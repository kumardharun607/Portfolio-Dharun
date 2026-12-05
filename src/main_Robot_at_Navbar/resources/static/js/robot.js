/* Animated portfolio AI robot companion (CSS-driven, no external 3D assets required). */
document.addEventListener('DOMContentLoaded', () => {
  const host = document.getElementById('robot-container');
  if (!host) return;
  host.innerHTML = `
    <div class="mini-ai-robot" role="img" aria-label="Animated AI robot typing on a keyboard">
      <div class="robot-aura"></div>
      <div class="robot-antenna"><i></i></div>
      <div class="robot-head"><span class="robot-ear left"></span><span class="robot-ear right"></span>
        <div class="robot-face"><i class="robot-eye"></i><i class="robot-eye"></i><b class="robot-mouth"></b></div>
      </div>
      <div class="robot-neck"></div><div class="robot-body"><span class="robot-core">AI</span>
        <i class="robot-arm arm-left"></i><i class="robot-arm arm-right"></i>
      </div>
      <div class="robot-desk"><span class="robot-keyboard"></span></div>
      <div class="robot-caption"><span class="robot-live-dot"></span> AI ASSISTANT · TYPING</div>
    </div>`;
  host.title = 'Dharun portfolio AI assistant';
});
