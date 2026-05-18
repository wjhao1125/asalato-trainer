Page({
  data: {
    entryTricks: [
      { id: 't1', name: '摇动', nameEn: 'Shake', difficulty: 1, desc: '基础摇动，建立稳固的时值感知' },
      { id: 't2', name: '开放/闭合单手敲击', nameEn: 'Open/Close Click', difficulty: 1, desc: '控制离心力瞬间击打，要求声音清脆干净' },
      { id: 't3', name: '摇动敲击', nameEn: 'FlipFlop', difficulty: 2, desc: '摇动中加入敲击，形成复合节奏' },
      { id: 't4', name: '转手腕敲击', nameEn: 'Denden', difficulty: 2, desc: '双球交替前后击打，经典循环双击节奏' },
      { id: 't5', name: '上接球', nameEn: 'Up Catch', difficulty: 2, desc: '向上抛摆并在最高点用手掌捕获' },
      { id: 't6', name: '下接球', nameEn: 'Down Catch', difficulty: 2, desc: '向下顺势捕获惯性球，手臂同步下沉缓冲' },
      { id: 't7', name: '上接球敲击', nameEn: 'Up Catch Click', difficulty: 2, desc: '上接球后紧接敲击，连贯衔接两个动作' },
      { id: 't8', name: '下接球敲击', nameEn: 'Down Catch Click', difficulty: 2, desc: '下接球后紧接敲击，训练快速反应' },
      { id: 't9', name: '旋转', nameEn: 'Helicopter', difficulty: 3, desc: '球体绕手做圆周旋转，含空拍与交接' },
      { id: 't10', name: '换球', nameEn: 'Air Turn', difficulty: 2, desc: '两手间交换球体，训练双手协调配合' }
    ],
    leftSelectedId: '',
    rightSelectedId: '',
    leftVideoUrl: '',
    rightVideoUrl: '',
    comboVideoUrl: '',
    isComboMode: false,
    canStart: false
  },

  onSelectLeft(e) {
    const id = e.currentTarget.dataset.id;
    this.setData({ leftSelectedId: id });
    this.updateVideoState();
  },

  onSelectRight(e) {
    const id = e.currentTarget.dataset.id;
    this.setData({ rightSelectedId: id });
    this.updateVideoState();
  },

  updateVideoState() {
    const { leftSelectedId, rightSelectedId } = this.data;
    const hasLeft = !!leftSelectedId;
    const hasRight = !!rightSelectedId;
    const isComboMode = hasLeft && hasRight;

    let leftVideoUrl = '';
    let rightVideoUrl = '';
    let comboVideoUrl = '';

    if (isComboMode) {
      comboVideoUrl = `cloud://env-id/tricks/${leftSelectedId}_${rightSelectedId}_combo.mp4`;
    } else {
      if (hasLeft) {
        leftVideoUrl = `cloud://env-id/tricks/${leftSelectedId}_left.mp4`;
      }
      if (hasRight) {
        rightVideoUrl = `cloud://env-id/tricks/${rightSelectedId}_right.mp4`;
      }
    }

    this.setData({
      leftVideoUrl,
      rightVideoUrl,
      comboVideoUrl,
      isComboMode,
      canStart: hasLeft || hasRight
    });
  },

  navigateToPractice() {
    const { leftSelectedId, rightSelectedId, entryTricks } = this.data;
    const leftTrick = entryTricks.find(t => t.id === leftSelectedId);
    const rightTrick = entryTricks.find(t => t.id === rightSelectedId);
    const params = [
      `leftId=${leftSelectedId || ''}`,
      `leftName=${encodeURIComponent(leftTrick?.name || '静止')}`,
      `rightId=${rightSelectedId || ''}`,
      `rightName=${encodeURIComponent(rightTrick?.name || '静止')}`
    ].join('&');

    wx.navigateTo({ url: `/pages/practice/practice?${params}` });
  }
});
