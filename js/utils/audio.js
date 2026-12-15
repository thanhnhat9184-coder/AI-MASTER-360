/**
 * AI MASTER 360 - HỆ THỐNG ÂM THANH TRUNG TÂM (AudioManager – 100% Web Audio API)
 * Tự tổng hợp 23 hiệu ứng âm thanh (SFX) + 3 bản nhạc nền (BGM) chạy mượt trực tiếp trên trình duyệt:
 * - Không phụ thuộc tệp âm thanh bên ngoài, không vi phạm bản quyền, không lỗi 404.
 * - Lưu cấu hình âm lượng SFX, BGM, Tắt tiếng (Mute) bền vững vào localStorage.
 * - Xuất cả `audioManager` và alias `soundEngine` để tương thích tuyệt đối toàn hệ thống.
 */

const AUDIO_PREFS_KEY = 'ai_master_360_audio_prefs_v1';

export const AUDIO_CATALOG = [
  // Nhóm 1: Tương tác giao diện & Trò chơi
  { id: 'click', group: 'Tương tác & Trò chơi', label: 'Bấm nút', method: 'playClick' },
  { id: 'select', group: 'Tương tác & Trò chơi', label: 'Chọn đáp án', method: 'playSelect' },
  { id: 'giftOpen', group: 'Tương tác & Trò chơi', label: 'Mở hộp quà', method: 'playGiftOpen' },
  { id: 'doorOpen', group: 'Tương tác & Trò chơi', label: 'Mở cửa hang', method: 'playDoorOpen' },
  { id: 'cardFlip', group: 'Tương tác & Trò chơi', label: 'Lật thẻ', method: 'playCardFlip' },
  { id: 'puzzleOpen', group: 'Tương tác & Trò chơi', label: 'Mở mảnh ghép', method: 'playPuzzleOpen' },
  { id: 'wheelClick', group: 'Tương tác & Trò chơi', label: 'Vòng quay', method: 'playWheelClick' },
  { id: 'diceRoll', group: 'Tương tác & Trò chơi', label: 'Xúc xắc', method: 'playDiceRoll' },

  // Nhóm 2: Bắt đầu, Đếm ngược & Kết quả
  { id: 'gameStart', group: 'Cuộc thi & Đồng hồ', label: 'Bắt đầu trò chơi', method: 'playGameStart' },
  { id: 'countdown', group: 'Cuộc thi & Đồng hồ', label: 'Đếm ngược 3-2-1', method: 'playCountdown' },
  { id: 'tick', group: 'Cuộc thi & Đồng hồ', label: 'Tích tắc', method: 'playTick' },
  { id: 'urgentTick', group: 'Cuộc thi & Đồng hồ', label: 'Sắp hết giờ', method: 'playUrgentTick' },
  { id: 'timeout', group: 'Cuộc thi & Đồng hồ', label: 'Hết giờ', method: 'playTimeout' },
  { id: 'correct', group: 'Cuộc thi & Đồng hồ', label: 'Trả lời đúng', method: 'playCorrect' },
  { id: 'wrong', group: 'Cuộc thi & Đồng hồ', label: 'Trả lời sai', method: 'playWrong' },
  { id: 'scoreUp', group: 'Cuộc thi & Đồng hồ', label: 'Cộng điểm', method: 'playScoreUp' },
  { id: 'loseTurn', group: 'Cuộc thi & Đồng hồ', label: 'Mất lượt', method: 'playLoseTurn' },

  // Nhóm 3: Hiệu lệnh lớp học & Ăn mừng
  { id: 'schoolBell', group: 'Lớp học & Ăn mừng', label: 'Chuông báo', method: 'playSchoolBell' },
  { id: 'drum', group: 'Lớp học & Ăn mừng', label: 'Tiếng trống', method: 'playDrum' },
  { id: 'cheer', group: 'Lớp học & Ăn mừng', label: 'Cổ vũ', method: 'playCheer' },
  { id: 'applause', group: 'Lớp học & Ăn mừng', label: 'Vỗ tay', method: 'playApplause' },
  { id: 'victory', group: 'Lớp học & Ăn mừng', label: 'Chiến thắng', method: 'playVictory' },
  { id: 'firework', group: 'Lớp học & Ăn mừng', label: 'Pháo hoa', method: 'playFirework' }
];

export const BGM_TRACKS = [
  { id: 'fun', label: 'Nhạc nền vui nhộn', desc: 'Giai điệu vui tươi cho khởi động & trò chơi lớp học' },
  { id: 'suspense', label: 'Nhạc nền hồi hộp', desc: 'Tiết tấu kịch tính cho Rung chuông vàng & Triệu phú' },
  { id: 'preschool', label: 'Nhạc nền mầm non', desc: 'Âm thanh hộp nhạc trong trẻo, dịu nhẹ cho trẻ 3–6 tuổi' }
];

class AudioManager {
  constructor() {
    this.ctx = null;
    this.enabled = true;
    this.sfxVolume = 0.8; // 0..1
    this.bgmVolume = 0.35; // 0..1
    this.currentBgm = null; // null | 'fun' | 'suspense' | 'preschool'
    this._bgmTimer = null;
    this._bgmStep = 0;
    this._listeners = new Set();
    this._loadPrefs();
  }

  _loadPrefs() {
    try {
      const raw = localStorage.getItem(AUDIO_PREFS_KEY);
      if (!raw) return;
      const p = JSON.parse(raw);
      if (typeof p.enabled === 'boolean') this.enabled = p.enabled;
      if (typeof p.sfxVolume === 'number') this.sfxVolume = Math.min(1, Math.max(0, p.sfxVolume));
      if (typeof p.bgmVolume === 'number') this.bgmVolume = Math.min(1, Math.max(0, p.bgmVolume));
    } catch { /* ignore storage errors */ }
  }

  _savePrefs() {
    try {
      localStorage.setItem(AUDIO_PREFS_KEY, JSON.stringify({
        enabled: this.enabled,
        sfxVolume: this.sfxVolume,
        bgmVolume: this.bgmVolume
      }));
    } catch { /* ignore */ }
    this._notify();
  }

  subscribe(fn) {
    this._listeners.add(fn);
    return () => this._listeners.delete(fn);
  }

  _notify() {
    this._listeners.forEach((fn) => {
      try { fn(this.getState()); } catch { /* ignore */ }
    });
  }

  getState() {
    return {
      enabled: this.enabled,
      sfxVolume: this.sfxVolume,
      bgmVolume: this.bgmVolume,
      currentBgm: this.currentBgm
    };
  }

  _ensureCtx() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setEnabled(flag) {
    this.enabled = Boolean(flag);
    if (!this.enabled) this.stopBgm(false);
    this._savePrefs();
  }

  isEnabled() {
    return this.enabled;
  }

  setSfxVolume(v) {
    this.sfxVolume = Math.min(1, Math.max(0, Number(v)));
    this._savePrefs();
  }

  setBgmVolume(v) {
    this.bgmVolume = Math.min(1, Math.max(0, Number(v)));
    this._savePrefs();
  }

  _tone(freq, duration, type = 'sine', baseVol = 0.22, delay = 0, slideToFreq = null, isBgm = false) {
    if (!this.enabled) return;
    const scale = isBgm ? this.bgmVolume : this.sfxVolume;
    const vol = Math.max(0.0002, baseVol * scale);
    if (vol <= 0.0005) return;
    const ctx = this._ensureCtx();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideToFreq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideToFreq), now + duration);
    }
    gain.gain.setValueAtTime(0.0005, now);
    gain.gain.exponentialRampToValueAtTime(vol, now + Math.min(0.02, duration * 0.25));
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.03);
  }

  _noiseBurst(duration = 0.25, filterFreq = 1200, q = 1, baseVol = 0.22, delay = 0) {
    if (!this.enabled || this.sfxVolume <= 0.001) return;
    const ctx = this._ensureCtx();
    if (!ctx) return;
    const startAt = ctx.currentTime + delay;
    const len = Math.max(1, Math.floor(ctx.sampleRate * duration));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const env = Math.sin((i / len) * Math.PI);
      data[i] = (Math.random() * 2 - 1) * env;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const flt = ctx.createBiquadFilter();
    flt.type = 'bandpass';
    flt.frequency.value = filterFreq;
    flt.Q.value = q;
    const g = ctx.createGain();
    g.gain.setValueAtTime(baseVol * this.sfxVolume, startAt);
    g.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);
    src.connect(flt);
    flt.connect(g);
    g.connect(ctx.destination);
    src.start(startAt);
  }

  /* ==================== 23 SYNTHESIZED SFX ==================== */
  // 1. Bấm nút
  playClick() {
    this._tone(740, 0.045, 'triangle', 0.14, 0, 520);
  }

  // 2. Chọn đáp án
  playSelect() {
    this._tone(587.33, 0.07, 'sine', 0.18, 0);
    this._tone(783.99, 0.08, 'sine', 0.16, 0.05);
  }

  // 3. Mở hộp quà
  playGiftOpen() {
    this._tone(440, 0.09, 'triangle', 0.2, 0, 660);
    this._tone(659.25, 0.12, 'triangle', 0.24, 0.08);
    this._tone(880, 0.16, 'sine', 0.26, 0.16);
    this._tone(1318.5, 0.28, 'sine', 0.22, 0.24);
  }

  // 4. Mở cửa hang bí mật
  playDoorOpen() {
    this._tone(140, 0.36, 'sawtooth', 0.18, 0, 220);
    this._noiseBurst(0.28, 420, 2, 0.15, 0.05);
    this._tone(523.25, 0.18, 'triangle', 0.2, 0.3);
    this._tone(783.99, 0.26, 'triangle', 0.22, 0.42);
  }

  // 5. Lật thẻ
  playCardFlip() {
    this._noiseBurst(0.08, 2400, 1.5, 0.18, 0);
    this._tone(460, 0.07, 'triangle', 0.14, 0.02, 720);
  }

  // 6. Mở mảnh ghép
  playPuzzleOpen() {
    this._tone(523.25, 0.09, 'triangle', 0.2, 0);
    this._tone(659.25, 0.1, 'triangle', 0.22, 0.07);
    this._tone(1046.5, 0.18, 'sine', 0.2, 0.14);
  }

  // 7. Vòng quay
  playWheelClick() {
    this._tone(680, 0.028, 'triangle', 0.14, 0, 480);
  }

  // 8. Xúc xắc
  playDiceRoll() {
    for (let i = 0; i < 6; i++) {
      const f = 320 + Math.random() * 480;
      this._tone(f, 0.04, 'square', 0.1, i * 0.055);
    }
    this._tone(660, 0.12, 'triangle', 0.2, 0.36);
  }

  // 9. Bắt đầu trò chơi
  playGameStart() {
    this._tone(392, 0.12, 'triangle', 0.22, 0);
    this._tone(523.25, 0.12, 'triangle', 0.24, 0.11);
    this._tone(659.25, 0.14, 'triangle', 0.26, 0.22);
    this._tone(783.99, 0.32, 'triangle', 0.3, 0.34);
  }

  // 10. Đếm ngược 3-2-1
  playCountdown() {
    this._tone(523.25, 0.12, 'sine', 0.22, 0);
    this._tone(523.25, 0.12, 'sine', 0.22, 0.24);
    this._tone(523.25, 0.12, 'sine', 0.22, 0.48);
    this._tone(1046.5, 0.28, 'triangle', 0.28, 0.72);
  }

  // 11. Tích tắc
  playTick() {
    this._tone(880, 0.04, 'sine', 0.11, 0);
  }

  // 12. Cảnh báo sắp hết giờ
  playUrgentTick() {
    this._tone(1046.5, 0.075, 'square', 0.15, 0);
    this._tone(1318.5, 0.055, 'sine', 0.12, 0.08);
  }

  // 13. Hết giờ
  playTimeout() {
    this._tone(440, 0.22, 'sawtooth', 0.22, 0);
    this._tone(349.23, 0.22, 'sawtooth', 0.22, 0.22);
    this._tone(261.63, 0.48, 'sawtooth', 0.24, 0.44);
  }

  // 14. Trả lời đúng
  playCorrect() {
    this._tone(523.25, 0.14, 'triangle', 0.26, 0);
    this._tone(659.25, 0.14, 'triangle', 0.26, 0.1);
    this._tone(783.99, 0.28, 'triangle', 0.3, 0.2);
  }

  // 15. Trả lời sai
  playWrong() {
    this._tone(240, 0.2, 'sawtooth', 0.2, 0, 195);
    this._tone(175, 0.34, 'sawtooth', 0.22, 0.16, 130);
  }

  // 16. Cộng điểm
  playScoreUp() {
    this._tone(783.99, 0.08, 'sine', 0.22, 0);
    this._tone(1046.5, 0.1, 'sine', 0.24, 0.07);
    this._tone(1567.98, 0.2, 'sine', 0.2, 0.15);
  }

  // 17. Mất lượt
  playLoseTurn() {
    this._tone(392, 0.15, 'triangle', 0.22, 0, 311);
    this._tone(311, 0.18, 'triangle', 0.22, 0.15, 233);
    this._tone(233, 0.3, 'sawtooth', 0.18, 0.32, 165);
  }

  // 18. Chuông báo lớp học
  playSchoolBell() {
    for (let i = 0; i < 6; i++) {
      this._tone(1320, 0.08, 'triangle', 0.24, i * 0.1);
      this._tone(1760, 0.08, 'sine', 0.18, i * 0.1 + 0.04);
    }
  }

  // 19. Tiếng trống
  playDrum() {
    this._tone(170, 0.36, 'sine', 0.6, 0, 48);
    this._noiseBurst(0.12, 320, 1.2, 0.25, 0);
  }

  // 20. Cổ vũ
  playCheer() {
    this._tone(523.25, 0.12, 'triangle', 0.22, 0);
    this._tone(659.25, 0.12, 'triangle', 0.24, 0.1);
    this._tone(783.99, 0.14, 'triangle', 0.26, 0.2);
    this._tone(1046.5, 0.34, 'triangle', 0.28, 0.3);
    this._noiseBurst(0.65, 1600, 1.4, 0.2, 0.12);
  }

  // 21. Vỗ tay
  playApplause() {
    for (let i = 0; i < 7; i++) {
      this._noiseBurst(0.14, 1150 + (i % 3) * 280, 1.2, 0.26, i * 0.11);
    }
  }

  // 22. Chiến thắng
  playVictory() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5];
    const times = [0, 0.12, 0.24, 0.38, 0.56, 0.68];
    notes.forEach((n, i) => {
      this._tone(n, i === notes.length - 1 ? 0.55 : 0.16, 'triangle', 0.28, times[i]);
    });
  }

  // 23. Pháo hoa (tiếng phóng + nổ tách lách)
  playFirework() {
    this._tone(320, 0.26, 'sine', 0.14, 0, 1250);
    this._noiseBurst(0.32, 900, 0.8, 0.34, 0.24);
    for (let i = 0; i < 6; i++) {
      this._noiseBurst(0.09, 2600 + i * 320, 2.2, 0.18, 0.32 + i * 0.08);
    }
  }

  playById(id) {
    const found = AUDIO_CATALOG.find((x) => x.id === id);
    if (found && typeof this[found.method] === 'function') {
      this[found.method]();
    }
  }

  /* ==================== 3 PROCEDURAL LOOPABLE BGM TRACKS ==================== */
  startBgm(trackId = 'fun') {
    if (!this.enabled) {
      this.enabled = true;
    }
    if (this.currentBgm === trackId && this._bgmTimer) return;
    this.stopBgm(false);
    this.currentBgm = trackId;
    this._bgmStep = 0;

    // 3 distinct cheerful / suspense / preschool procedural melodies (royalty-free synthesis)
    const patterns = {
      fun: {
        tempoMs: 280,
        notes: [523.25, 659.25, 783.99, 659.25, 880, 783.99, 659.25, 587.33, 523.25, 587.33, 659.25, 783.99, 659.25, 587.33, 523.25, 0],
        bass: [261.63, 0, 196, 0, 220, 0, 196, 0, 174.61, 0, 196, 0, 261.63, 0, 196, 0],
        wave: 'triangle'
      },
      suspense: {
        tempoMs: 320,
        notes: [220, 0, 261.63, 246.94, 220, 0, 293.66, 261.63, 220, 0, 329.63, 311.13, 293.66, 261.63, 246.94, 0],
        bass: [110, 110, 0, 110, 110, 110, 0, 130.81, 110, 110, 0, 146.83, 130.81, 0, 123.47, 0],
        wave: 'sine'
      },
      preschool: {
        tempoMs: 360,
        notes: [523.25, 523.25, 783.99, 783.99, 880, 880, 783.99, 0, 698.46, 698.46, 659.25, 659.25, 587.33, 587.33, 523.25, 0],
        bass: [261.63, 0, 329.63, 0, 349.23, 0, 329.63, 0, 293.66, 0, 261.63, 0, 293.66, 0, 261.63, 0],
        wave: 'sine'
      }
    };

    const pat = patterns[trackId] || patterns.fun;
    const playStep = () => {
      if (!this.enabled || !this.currentBgm) return;
      const idx = this._bgmStep % pat.notes.length;
      const lead = pat.notes[idx];
      const low = pat.bass[idx];
      if (lead) this._tone(lead, (pat.tempoMs / 1000) * 0.85, pat.wave, 0.22, 0, null, true);
      if (low) this._tone(low, (pat.tempoMs / 1000) * 0.9, 'sine', 0.16, 0, null, true);
      this._bgmStep++;
    };

    playStep();
    this._bgmTimer = setInterval(playStep, pat.tempoMs);
    this._notify();
  }

  stopBgm(notify = true) {
    if (this._bgmTimer) {
      clearInterval(this._bgmTimer);
      this._bgmTimer = null;
    }
    this.currentBgm = null;
    if (notify) this._notify();
  }
}

export const audioManager = new AudioManager();
// Backward-compatible alias so every existing module keeps working seamlessly
export const soundEngine = audioManager;
