const FOCUS_SECONDS = 45 * 60;
const BREAK_SECONDS = 10 * 60;

const NOISE_OPTIONS = [
  { name: '雨声', src: 'https://cdn.pixabay.com/audio/2021/08/04/audio_bb630cc098.mp3' },
  { name: '咖啡馆', src: 'https://cdn.pixabay.com/audio/2021/08/09/audio_11e0464cea.mp3' },
  { name: '森林溪流', src: 'https://cdn.pixabay.com/audio/2022/03/15/audio_8d1f4af5b4.mp3' }
];

const QUOTES = [
  '休息不是偷懒，是为了下一轮更高效。',
  '把注意力拉回呼吸，你已经做得很好。',
  '现在站起来伸展一下肩颈吧。',
  '再坚持几轮，今天会很有成就感。'
];

Page({
  data: {
    day: '',
    slot: '',
    subject: '自习',
    phase: 'focus',
    phaseText: '专注时间',
    remain: FOCUS_SECONDS,
    displayTime: '45:00',
    tip: '专心学习，先完成一个小目标',
    running: false,
    timerId: null,
    noiseOptions: NOISE_OPTIONS,
    noiseIndex: 0,
    noiseEnabled: false,
    waterCount: 0,
    plantScale: 1,
    quote: QUOTES[0]
  },

  onLoad(options) {
    this.setData({
      day: options.day || '今天',
      slot: options.slot || '当前任务',
      subject: decodeURIComponent(options.subject || '自习')
    });
    this.audio = wx.createInnerAudioContext();
    this.audio.loop = true;
    this.audio.src = NOISE_OPTIONS[0].src;
  },

  onUnload() {
    this.clearTimer();
    this.audio && this.audio.destroy();
  },

  toggleTimer() {
    if (this.data.running) {
      this.clearTimer();
      this.setData({ running: false });
      return;
    }
    const timerId = setInterval(() => this.tick(), 1000);
    this.setData({ timerId, running: true });
  },

  resetTimer() {
    this.clearTimer();
    this.setData({
      phase: 'focus',
      phaseText: '专注时间',
      remain: FOCUS_SECONDS,
      displayTime: this.formatTime(FOCUS_SECONDS),
      running: false,
      tip: '专心学习，先完成一个小目标',
      waterCount: 0,
      plantScale: 1
    });
  },

  clearTimer() {
    if (this.data.timerId) {
      clearInterval(this.data.timerId);
      this.setData({ timerId: null });
    }
  },

  tick() {
    const remain = this.data.remain - 1;
    if (remain >= 0) {
      this.setData({
        remain,
        displayTime: this.formatTime(remain)
      });
      return;
    }

    if (this.data.phase === 'focus') {
      wx.showToast({ title: '专注完成，休息一下', icon: 'none' });
      this.setData({
        phase: 'break',
        phaseText: '休息时间',
        remain: BREAK_SECONDS,
        displayTime: this.formatTime(BREAK_SECONDS),
        tip: '喝口水，动一动，准备下一轮'
      });
      return;
    }

    wx.showToast({ title: '休息结束，开始下一轮', icon: 'none' });
    this.setData({
      phase: 'focus',
      phaseText: '专注时间',
      remain: FOCUS_SECONDS,
      displayTime: this.formatTime(FOCUS_SECONDS),
      tip: '重新进入学习状态，加油！'
    });
  },

  formatTime(total) {
    const m = String(Math.floor(total / 60)).padStart(2, '0');
    const s = String(total % 60).padStart(2, '0');
    return `${m}:${s}`;
  },

  toggleNoise(e) {
    const enabled = e.detail.value;
    this.setData({ noiseEnabled: enabled });
    if (enabled) {
      this.audio.play();
      return;
    }
    this.audio.pause();
  },

  changeNoise(e) {
    const noiseIndex = Number(e.detail.value);
    this.setData({ noiseIndex });
    this.audio.src = NOISE_OPTIONS[noiseIndex].src;
    if (this.data.noiseEnabled) {
      this.audio.play();
    }
  },

  waterPlant() {
    const nextCount = this.data.waterCount + 1;
    const plantScale = 1 + Math.min(nextCount * 0.03, 0.35);
    this.setData({ waterCount: nextCount, plantScale });
  },

  randomQuote() {
    const quote = QUOTES[Math.floor(Math.random() * QUOTES.length)];
    this.setData({ quote });
  }
});
