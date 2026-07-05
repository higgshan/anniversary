/**
 * 背景音乐控制模块
 * 优先使用 bgm.mp3，没有则用 Web Audio 合成《I Believe》钢琴旋律
 */
const MusicController = (() => {
  let audio = null;
  let btn = null;
  let isPlaying = false;
  let isInitialized = false;

  let audioCtx = null;
  let isSynthPlaying = false;
  let synthNodes = [];

  // === 《I Believe》申升勋 — 完整旋律（数字简谱 → MIDI） ===
  // 原调: Ab major, 这里用 G major (G=67) 便于合成
  // 节奏: 每个子数组 = 一小节，数字 = 半拍为单位
  // 音高映射: 1=G4(67) 2=A4(69) 3=B4(71) 4=C5(72) 5=D5(74) 6=E5(76) 7=F#5(78)
  //           1'=G5(79) 2'=A5(81)
  // 0 = 休止, - = 延续前音

  const SCALE = {
    '1': 67, '2': 69, '3': 71, '4': 72, '5': 74, '6': 76, '7': 78,
    '1h': 79, '2h': 81, '3h': 83, '4h': 84, '5h': 86,
    '5l': 62, '6l': 64, '7l': 66,
  };

  // 主旋律 — 完整的《I Believe》副歌 + 高潮
  // [音名, 时值(拍)], 每拍≈0.4秒
  const MELODY_NOTES = [
    // === 第一段 (温柔) ===
    // "I believe 그댄 곁에 없지만"
    ['5',2],['6',2], ['1h',4],['2h',2],['3h',2],['2h',2],['1h',2],['6',2],['5',2],
    ['0',1],
    ['5',2],['6',2], ['1h',4],['2h',2],['3h',2],['2h',2],['1h',4],
    ['0',2],
    // "이대로 이별은 아니겠죠" ← 高潮开始
    ['3h',2],['2h',2], ['1h',2],['7',2], ['1h',2],['2h',2], ['1h',4],
    ['0',1],
    ['7',2],['6',2], ['5',4],
    ['0',2],

    // === 第二段 (情感递进) ===
    // "I believe 나에게 아픔은"
    ['5',2],['6',2], ['1h',4],['2h',2],['3h',2],['2h',2],['1h',2],['6',2],['5',2],
    ['0',1],
    ['5',2],['6',2], ['1h',4],['2h',2],['3h',4],
    ['0',2],
    // "그대란걸 알기에" ← 真正的高潮
    ['5h',2],['4h',2], ['3h',2],['2h',2], ['3h',2],['4h',2], ['3h',4],
    ['0',1],
    ['2h',2],['1h',2], ['6',4],
    ['0',2],

    // === 第三段 (最高潮) ===
    // "I believe 워~ 우워~"
    ['5h',3],['4h',1], ['3h',4],['2h',4],
    ['1h',2],['2h',2], ['3h',2],['1h',2], ['6',4],
    ['0',2],
    // "그대여야만 하죠"
    ['5',2],['6',2], ['1h',2],['7',2], ['1h',2],['2h',2], ['1h',2],['7',2],
    ['6',4],
    ['0',2],
    // 结尾
    ['5',2],['6',2], ['1h',2],['2h',2], ['3h',2],['2h',2], ['1h',4],
    ['0',4],
  ];

  // 和弦进行 (G major: G=I, C=IV, D=V, Em=vi, Bm=iii, Am=ii)
  // 每个和弦持续2拍
  const CHORD_SEQ = [
    'G','D','Em','Bm', 'C','G','Am','D',
    'G','D','Em','Bm', 'C','D','G','G',
    'C','D','G','Em', 'C','D','G','G',
    'C','D','Bm','Em', 'Am','D','G','G',
    'C','D','G','Em', 'C','D','G','G',
  ];

  const CHORD_MAP = {
    'G':  [55, 59, 62],    // G B D
    'C':  [48, 55, 60, 64], // C E G (bass C)
    'D':  [50, 57, 62, 66], // D F# A (bass D)
    'Em': [52, 59, 64],    // E G B
    'Bm': [47, 54, 59, 62], // B D F# (bass B)
    'Am': [45, 57, 60],    // A C E (bass A)
  };

  let melodyIndex = 0;
  let chordIndex = 0;
  let beatTime = 0;
  const BPM = 72;
  const BEAT_DUR = 60 / BPM; // 每拍秒数

  function init(bgmSrc) {
    audio = document.getElementById('bgm');
    btn = document.getElementById('btn-music');
    if (!btn) return;

    if (audio && bgmSrc) {
      audio.src = bgmSrc;
      audio.loop = true;
      audio.volume = 0.5;
    }

    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      toggle();
    });

    const initOnInteraction = () => {
      if (!isInitialized) {
        isInitialized = true;
        if (audio && audio.src && audio.src.includes('bgm.mp3')) {
          audio.load();
        }
      }
    };
    document.addEventListener('touchstart', initOnInteraction, { once: true });
    document.addEventListener('click', initOnInteraction, { once: true });
  }

  function toggle() {
    if (audio && audio.src && audio.src.includes('bgm.mp3')) {
      if (isPlaying) {
        audio.pause();
        setPlayingState(false);
      } else {
        audio.play().then(() => setPlayingState(true)).catch(() => toggleSynth());
      }
    } else {
      toggleSynth();
    }
  }

  // === 更好的钢琴音色 ===
  function makePianoNote(ctx, freq, startTime, duration, velocity) {
    // 多层泛音模拟钢琴
    const harmonics = [
      { ratio: 1, amp: 1.0 },       // 基频
      { ratio: 2, amp: 0.5 },       // 八度
      { ratio: 3, amp: 0.25 },      // 五度+八度
      { ratio: 4, amp: 0.12 },      // 双八度
      { ratio: 5, amp: 0.06 },      // 大三度
    ];

    const masterGain = ctx.createGain();
    const now = ctx.currentTime + startTime;

    harmonics.forEach(h => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq * h.ratio;
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(velocity * h.amp * 0.4, now + 0.003);
      gain.gain.exponentialRampToValueAtTime(velocity * h.amp * 0.2, now + 0.15);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(masterGain);
      osc.start(now);
      osc.stop(now + duration + 0.1);
    });

    // 轻柔的滤波
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = freq * 3 + 2000;
    filter.Q.value = 0.5;
    masterGain.connect(filter);
    filter.connect(ctx.destination);

    return masterGain;
  }

  function playChord(ctx, chordName, startTime, duration, velocity) {
    const notes = CHORD_MAP[chordName];
    if (!notes) return;
    notes.forEach(n => {
      makePianoNote(ctx, 440 * Math.pow(2, (n - 69) / 12), startTime, duration, velocity * 0.7);
    });
  }

  function playMelodyNote(ctx, noteKey, startTime, duration, velocity) {
    if (noteKey === '0' || noteKey === '-') return; // 休止或延续
    const midi = SCALE[noteKey];
    if (!midi) return;
    makePianoNote(ctx, 440 * Math.pow(2, (midi - 69) / 12), startTime, duration * 0.9, velocity);
  }

  function scheduleNext() {
    if (!isSynthPlaying) return;

    const ctx = audioCtx;
    const now = ctx.currentTime;
    const lookAhead = 0.2; // 提前200ms调度
    const scheduleAhead = 2.0; // 一次调度2秒

    while (beatTime < now + scheduleAhead) {
      // 和弦（每两拍换一个）
      const chord = CHORD_SEQ[chordIndex % CHORD_SEQ.length];
      playChord(ctx, chord, beatTime - now, BEAT_DUR * 2, 0.18);

      // 旋律音符
      const note = MELODY_NOTES[melodyIndex % MELODY_NOTES.length];
      playMelodyNote(ctx, note[0], beatTime - now, note[1] * BEAT_DUR, 0.6);

      // 前进
      const noteBeats = note[1];
      beatTime += noteBeats * BEAT_DUR;

      melodyIndex++;
      if (melodyIndex >= MELODY_NOTES.length) {
        melodyIndex = 0;
        // 旋律循环时和弦也重置
      }

      // 每两拍推进和弦
      if (noteBeats >= 2 || melodyIndex % 4 === 0) {
        chordIndex++;
      }
    }

    synthNodes.push(setTimeout(() => scheduleNext(), 1000));
  }

  function toggleSynth() {
    if (isSynthPlaying) {
      stopSynth();
      setPlayingState(false);
    } else {
      startSynth();
      setPlayingState(true);
    }
  }

  function startSynth() {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }

    isSynthPlaying = true;
    if (audio) { audio.pause(); isPlaying = false; }

    melodyIndex = 0;
    chordIndex = 0;
    beatTime = audioCtx.currentTime + 0.5;

    scheduleNext();
  }

  function stopSynth() {
    isSynthPlaying = false;
    synthNodes.forEach(t => clearTimeout(t));
    synthNodes = [];
  }

  function setPlayingState(playing) {
    if (btn) {
      btn.className = playing ? 'playing' : 'paused';
      btn.setAttribute('aria-label', playing ? '暂停音乐' : '播放音乐');
    }
  }

  function pause() {
    if (isPlaying && audio) { audio.pause(); setPlayingState(false); }
    if (isSynthPlaying) { stopSynth(); setPlayingState(false); }
  }

  return { init, toggle, pause, isPlaying: () => isPlaying || isSynthPlaying };
})();
