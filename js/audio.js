window.SpellPainter = window.SpellPainter || {};

window.SpellPainter.Audio = (() => {
  let ctx = null;
  let muted = false;
  let musicTimer = null;
  const BGM_NOTES = [220, 261.63, 329.63, 392, 440, 392, 329.63, 293.66];
  let bgmIndex = 0;

  function ensureContext() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) ctx = new AudioCtx();
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume();
    }
    return ctx;
  }

  function playTone(freq, endFreq, duration, type = 'sine', volume = 0.15) {
    if (muted) return;
    const ac = ensureContext();
    if (!ac) return;

    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ac.currentTime);
    if (endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), ac.currentTime + duration);
    }

    gain.gain.setValueAtTime(volume, ac.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + duration);

    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start();
    osc.stop(ac.currentTime + duration);
  }

  return {
    init: ensureContext,
    isMuted: () => muted,
    toggleMute: () => {
      muted = !muted;
      return muted;
    },
    startMusic() {
      if (musicTimer) return;
      ensureContext();
      musicTimer = setInterval(() => {
        if (muted) return;
        const freq = BGM_NOTES[bgmIndex % BGM_NOTES.length];
        bgmIndex++;
        playTone(freq, freq * 0.99, 0.55, 'sine', 0.035);
      }, 650);
    },
    stopMusic() {
      if (musicTimer) {
        clearInterval(musicTimer);
        musicTimer = null;
      }
    },
    playDrawTick() {
      playTone(680 + Math.random() * 240, 920, 0.06, 'sine', 0.04);
    },
    playJump() {
      playTone(220, 480, 0.14, 'sine', 0.11);
    },
    playPlatformActivate() {
      playTone(440, 660, 0.22, 'triangle', 0.1);
      setTimeout(() => playTone(660, 880, 0.25, 'sine', 0.09), 70);
    },
    playVictory() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, i) => {
        setTimeout(() => playTone(n, n, 0.28, 'triangle', 0.13), i * 110);
      });
    },
    playCast(spell) {
      if (spell === 'bolt') {
        playTone(520, 180, 0.22, 'sawtooth', 0.12);
      } else if (spell === 'lightning') {
        playTone(880, 120, 0.18, 'square', 0.12);
        setTimeout(() => playTone(660, 90, 0.14, 'sawtooth', 0.1), 50);
      } else if (spell === 'frost') {
        playTone(740, 1180, 0.3, 'triangle', 0.14);
      } else if (spell === 'shield') {
        playTone(320, 640, 0.35, 'sine', 0.16);
      }
    },
    playHit() {
      playTone(160, 60, 0.1, 'triangle', 0.1);
    },
    playPlayerHit() {
      playTone(140, 55, 0.22, 'sawtooth', 0.16);
    },
    playWave() {
      playTone(392, 523.25, 0.25, 'sine', 0.14);
      setTimeout(() => playTone(523.25, 659.25, 0.3, 'sine', 0.14), 120);
    },
    playGameOver() {
      playTone(260, 80, 0.6, 'sawtooth', 0.16);
    }
  };
})();
