let audioContext = null;
let alarmTimer = null;
let alarmPlaying = false;

function playAlarm() {
  if (alarmPlaying) return;

  alarmPlaying = true;
  audioContext = new (window.AudioContext || window.webkitAudioContext)();

  function ring() {
    if (!alarmPlaying) return;

    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();

    oscillator.type = "sine";
    oscillator.frequency.value = 880;

    gain.gain.setValueAtTime(0.3, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(
      0.001,
      audioContext.currentTime + 0.8
    );

    oscillator.connect(gain);
    gain.connect(audioContext.destination);

    oscillator.start();
    oscillator.stop(audioContext.currentTime + 0.8);
  }

  ring();
  alarmTimer = setInterval(ring, 1200);
}

async function stopAlarm() {
  alarmPlaying = false;
  clearInterval(alarmTimer);

  if (audioContext) {
    await audioContext.close();
    audioContext = null;
  }
}

window.playAlarm = playAlarm;
window.stopAlarm = stopAlarm;
