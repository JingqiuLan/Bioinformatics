const WEEK_DAYS = ['周一', '周二', '周三', '周四', '周五'];
const SLOTS = ['第1节', '第2节', '第3节', '第4节', '晚自习'];
const STORAGE_KEY = 'bio_pomodoro_schedule';

function buildDefaultHints() {
  const pool = getApp().globalData.defaultCourseNames;
  const hints = {};
  WEEK_DAYS.forEach((day, colIdx) => {
    hints[day] = {};
    SLOTS.forEach((slot, rowIdx) => {
      hints[day][slot] = pool[(rowIdx + colIdx) % pool.length];
    });
  });
  return hints;
}

function createDefaultSchedule() {
  const schedule = {};
  WEEK_DAYS.forEach((day) => {
    schedule[day] = {};
    SLOTS.forEach((slot) => {
      schedule[day][slot] = {
        subject: '',
        note: ''
      };
    });
  });
  return schedule;
}

Page({
  data: {
    weekDays: WEEK_DAYS,
    slots: SLOTS,
    schedule: createDefaultSchedule(),
    defaultHints: {},
    showEditor: false,
    editing: { day: '', slot: '' },
    form: { subject: '', note: '' }
  },

  onLoad() {
    const defaultHints = buildDefaultHints();
    const localSchedule = wx.getStorageSync(STORAGE_KEY);
    this.setData({
      defaultHints,
      schedule: localSchedule || this.data.schedule
    });
  },

  startFocus(e) {
    const { day, slot } = e.currentTarget.dataset;
    const info = this.data.schedule[day][slot] || {};
    wx.navigateTo({
      url: `/pages/timer/timer?day=${day}&slot=${slot}&subject=${encodeURIComponent(info.subject || this.data.defaultHints[day][slot])}`
    });
  },

  openEditor(e) {
    const { day, slot } = e.currentTarget.dataset;
    const data = this.data.schedule[day][slot] || { subject: '', note: '' };
    this.setData({
      showEditor: true,
      editing: { day, slot },
      form: { ...data }
    });
  },

  closeEditor() {
    this.setData({ showEditor: false });
  },

  noop() {},

  onSubjectInput(e) {
    this.setData({ 'form.subject': e.detail.value });
  },

  onNoteInput(e) {
    this.setData({ 'form.note': e.detail.value });
  },

  saveCell() {
    const { day, slot } = this.data.editing;
    const schedule = this.data.schedule;
    schedule[day][slot] = { ...this.data.form };
    this.setData({ schedule, showEditor: false });
    wx.setStorageSync(STORAGE_KEY, schedule);
  },

  deleteCell() {
    const { day, slot } = this.data.editing;
    const schedule = this.data.schedule;
    schedule[day][slot] = { subject: '', note: '' };
    this.setData({ schedule, showEditor: false });
    wx.setStorageSync(STORAGE_KEY, schedule);
  },

  resetSchedule() {
    const schedule = createDefaultSchedule();
    this.setData({ schedule });
    wx.setStorageSync(STORAGE_KEY, schedule);
    wx.showToast({ title: '已恢复默认', icon: 'success' });
  }
});
