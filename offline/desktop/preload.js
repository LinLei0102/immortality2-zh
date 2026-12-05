'use strict';
// 只暴露极少量信息给页面，不注入任何可写 API。
const { contextBridge } = require('electron');
contextBridge.exposeInMainWorld('dshDesktop', {
  version: process.versions.electron,
  platform: process.platform
});
