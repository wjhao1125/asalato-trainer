Page({
  data: {
    leftName: '静止',
    rightName: '静止',
    leftVideoUrl: '',
    rightVideoUrl: '',
    comboVideoUrl: '',
    isComboMode: false,
    bpm: 90,
    bars: 4,
    isPlaying: false,
    isBeating: false,
    isCountingIn: false,
    countInBeat: 0,
    currentBar: 1,
    currentBeat: 1
  },

  audioContext: null,
  nextNoteTime: 0.0,
  timerId: null,
  scheduleAheadTime: 0.1,
  totalBeatsPlayed: 0,
  countInTotal: 4,

  onLoad(options) {
    const leftName = decodeURIComponent(options.leftName || '静止');
    const rightName = decodeURIComponent(options.rightName || '静止');
    const leftId = options.leftId || '';
    const rightId = options.rightId || '';
    const hasLeft = !!leftId;
    const hasRight = !!rightId;
    const isComboMode = hasLeft && hasRight;

    let leftVideoUrl = '';
    let rightVideoUrl = '';
    let comboVideoUrl = '';

    if (isComboMode) {
      comboVideoUrl = `cloud://env-id/tricks/${leftId}_${rightId}_combo.mp4`;
    } else if (hasLeft) {
      leftVideoUrl = `cloud://env-id/tricks/${leftId}_left.mp4`;
    } else if (hasRight) {
      rightVideoUrl = `cloud://env-id/tricks/${rightId}_right.mp4`;
    }

    this.setData({
      leftName, rightName,
      leftVideoUrl, rightVideoUrl, comboVideoUrl,
      isComboMode
    });

    this.initAudioEngine();
  },

  onUnload() {
    this.stopMetronome();
    if (this.audioContext) {
      this.audioContext.close().catch(() => {});
    }
  },

  initAudioEngine() {
    if (wx.createWebAudioContext) {
      this.audioContext = wx.createWebAudioContext();
    } else {
      wx.showModal({
        title: '提示',
        content: '当前微信版本不支持高精度节拍器，请升级微信',
        showCancel: false
      });
    }
  },

  goBack() {
    wx.navigateBack();
  },

  increaseBpm() {
    if (this.data.bpm < 180) this.setData({ bpm: this.data.bpm + 5 });
  },

  decreaseBpm() {
    if (this.data.bpm > 60) this.setData({ bpm: this.data.bpm - 5 });
  },

  increaseBars() {
    if (this.data.bars < 32) this.setData({ bars: this.data.bars + 1 });
  },

  decreaseBars() {
    if (this.data.bars > 1) this.setData({ bars: this.data.bars - 1 });
  },

  onBpmChange(e) {
    this.setData({ bpm: e.detail.value });
  },

  onBpmChanging(e) {
    this.setData({ bpm: e.detail.value });
  },

  toggleMetronome() {
    if (!this.audioContext) {
      wx.showToast({ title: '音频引擎不可用', icon: 'none' });
      return;
    }
    if (this.data.isPlaying) {
      this.stopMetronome();
    } else {
      this.startMetronome();
    }
  },

  startMetronome() {
    if (this.audioContext.state === 'suspended') {
      this.audioContext.resume();
    }
    this.totalBeatsPlayed = 0;
    this.setData({
      isPlaying: true,
      isCountingIn: true,
      countInBeat: 0,
      currentBar: 1,
      currentBeat: 1
    });
    this.nextNoteTime = this.audioContext.currentTime + 0.05;
    this.schedulerLoop();
  },

  stopMetronome() {
    this.setData({
      isPlaying: false,
      isBeating: false,
      isCountingIn: false,
      countInBeat: 0,
      currentBar: 1,
      currentBeat: 1
    });
    if (this.timerId) {
      clearTimeout(this.timerId);
      this.timerId = null;
    }
  },

  schedulerLoop() {
    if (!this.data.isPlaying) return;
    while (this.nextNoteTime < this.audioContext.currentTime + this.scheduleAheadTime) {
      this.scheduleNote(this.nextNoteTime);
      this.advanceNote();
    }
    this.timerId = setTimeout(() => this.schedulerLoop(), 25);
  },

  advanceNote() {
    const secondsPerBeat = 60.0 / this.data.bpm;
    this.nextNoteTime += secondsPerBeat;
  },

  scheduleNote(time) {
    this.totalBeatsPlayed++;
    const isCountIn = this.totalBeatsPlayed <= this.countInTotal;
    const totalPracticeBeats = this.data.bars * 4;

    if (isCountIn) {
      this.playCountInClick(time);
      wx.nextTick(() => {
        this.setData({ countInBeat: this.totalBeatsPlayed, isCountingIn: true });
      });
    } else {
      const practiceIndex = this.totalBeatsPlayed - this.countInTotal - 1;
      const currentBar = Math.floor(practiceIndex / 4) + 1;
      const currentBeat = (practiceIndex % 4) + 1;

      if (practiceIndex >= totalPracticeBeats) {
        this.stopMetronome();
        return;
      }

      this.playBeatClick(time, currentBeat === 1);
      wx.nextTick(() => {
        this.setData({
          isCountingIn: false,
          currentBar,
          currentBeat,
          isBeating: true
        });
        setTimeout(() => {
          if (this.data.isPlaying) this.setData({ isBeating: false });
        }, 60);
      });
    }
  },

  playCountInClick(time) {
    const ctx = this.audioContext;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.frequency.setValueAtTime(1800, time);
    gain.gain.setValueAtTime(0.7, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.08);
    osc.start(time);
    osc.stop(time + 0.08);
  },

  playBeatClick(time, isDownbeat) {
    const ctx = this.audioContext;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.frequency.setValueAtTime(isDownbeat ? 1200 : 900, time);
    gain.gain.setValueAtTime(isDownbeat ? 0.8 : 0.5, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.05);
    osc.start(time);
    osc.stop(time + 0.05);
  }
});
