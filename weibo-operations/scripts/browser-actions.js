/**
 * 微博浏览器自动化操作脚本
 * Weibo Browser Automation Actions
 *
 * 使用 Chrome 远程调试模式连接已有浏览器
 * 启动 Chrome 时需带 --remote-debugging-port=9222 参数
 *
 * 使用方法:
 *   1. 先确保关闭所有 Chrome 窗口
 *   2. 启动 Chrome: start chrome --remote-debugging-port=9222
 *   3. 访问 weibo.com 并登录
 *   4. 在 OpenClaw 中调用此脚本
 */

const puppeteer = require('puppeteer');
const http = require('http');

const DEFAULT_DEBUG_URL = 'ws://127.0.0.1:9222';
const DEBUG_HTTP_URL = 'http://127.0.0.1:9222';

/**
 * 检查 Chrome 调试端口是否可用
 * @returns {Promise<boolean>}
 */
async function checkDebugPort() {
  return new Promise((resolve) => {
    http.get(`${DEBUG_HTTP_URL}/json`, (res) => {
      resolve(res.statusCode === 200);
    }).on('error', () => {
      resolve(false);
    });
  });
}

/**
 * 连接到已有浏览器
 * @param {string} wsUrl - WebSocket URL (默认 ws://127.0.0.1:9222)
 * @throws {Error} 如果连接失败
 */
async function connectBrowser(wsUrl = DEFAULT_DEBUG_URL) {
  // 先检查端口是否可用
  const isAvailable = await checkDebugPort();
  if (!isAvailable) {
    throw new Error(
      'Chrome 调试端口未开启。请确保：\n' +
      '1. 已运行: start chrome --remote-debugging-port=9222\n' +
      '2. 没有其他 Chrome 进程占用端口\n' +
      '3. 可以访问 http://localhost:9222/json 验证'
    );
  }

  return await puppeteer.connect({
    browserWSEndpoint: wsUrl,
    defaultViewport: null,
  });
}

/**
 * 断开浏览器连接
 * @param {Browser} browser
 */
async function disconnectBrowser(browser) {
  await browser.disconnect();
}

/**
 * 获取或创建微博标签页
 * @param {Browser} browser
 */
async function getWeiboTab(browser) {
  const pages = await browser.pages();

  // 查找已有的微博页面
  for (const page of pages) {
    try {
      const url = page.url();
      if (url.includes('weibo.com')) {
        await page.bringToFront();
        return page;
      }
    } catch {
      // 页面可能已关闭
    }
  }

  // 没有微博页面则创建新的
  const page = await browser.newPage();
  await page.goto('https://weibo.com', { waitUntil: 'networkidle2' });
  return page;
}

/**
 * 等待元素可点击
 * @param {Page} page
 * @param {string} selector
 */
async function waitAndClick(page, selector, timeout = 10000) {
  await page.waitForSelector(selector, { visible: true, timeout });
  await page.click(selector);
}

/**
 * 检查登录状态
 * @param {Page} page
 */
async function checkLoginStatus(page) {
  try {
    // 检查是否存在登录按钮 (未登录时会显示)
    const loginBtn = await page.$('[data-click-area="login"]');
    if (loginBtn) {
      return false;
    }
    // 检查是否存在用户头像 (已登录)
    const avatar = await page.$('[data-click-area="avatar"]');
    return !!avatar;
  } catch {
    return false;
  }
}

const WeiboActions = {
  /**
   * 连接已有浏览器
   * @param {string} wsUrl - Chrome 远程调试 WebSocket 地址
   */
  connect: async (wsUrl = DEFAULT_DEBUG_URL) => {
    const browser = await connectBrowser(wsUrl);
    return browser;
  },

  /**
   * 断开浏览器连接
   * @param {Browser} browser
   */
  disconnect: async (browser) => {
    await disconnectBrowser(browser);
  },

  /**
   * 发布微博
   * @param {Browser} browser - 已连接的浏览器
   * @param {string} content - 微博内容
   * @param {Object} options - 配置选项
   * @param {string[]} options.topics - 话题标签数组
   */
  postWeibo: async (browser, content, options = {}) => {
    const { topics = [] } = options;

    const page = await getWeiboTab(browser);

    // 检查登录状态
    const isLoggedIn = await checkLoginStatus(page);
    if (!isLoggedIn) {
      throw new Error('未登录微博，请确保 Chrome 已登录微博后重启远程调试模式');
    }

    // 点击发布框
    // 微博发布框的定位方式
    const publishSelectors = [
      '[data-click-area="publish"]',
      '[aria-label="有什么新鲜事想分享给大家？"]',
      '.W_input',
      '[placeholder="有什么新鲜事想分享给大家？"]'
    ];

    let published = false;
    for (const selector of publishSelectors) {
      try {
        await waitAndClick(page, selector, 3000);
        published = true;
        break;
      } catch {
        // 尝试下一个选择器
      }
    }

    if (!published) {
      throw new Error('无法定位到发布框，请手动检查页面结构');
    }

    await page.waitForTimeout(500);

    // 输入内容
    const textareaSelectors = [
      '[aria-label="有什么新鲜事想分享给大家？"]',
      '[placeholder="有什么新鲜事想分享给大家？"]',
      '.W_input'
    ];

    let inputSuccess = false;
    for (const selector of textareaSelectors) {
      try {
        await page.type(selector, content, { delay: 50 });
        inputSuccess = true;
        break;
      } catch {
        // 尝试下一个选择器
      }
    }

    if (!inputSuccess) {
      throw new Error('无法输入内容，请手动检查页面结构');
    }

    // 添加话题标签
    for (const topic of topics) {
      await page.keyboard.type(` #${topic}#`);
    }

    await page.waitForTimeout(300);

    // 点击发布按钮
    const submitSelectors = [
      '[data-click-area="submit"]',
      '[node-type="submit"]',
      '.W_btn_a',
      'a[action-type="submit"]'
    ];

    for (const selector of submitSelectors) {
      try {
        await waitAndClick(page, selector, 2000);
        break;
      } catch {
        // 尝试下一个选择器
      }
    }

    // 等待发布完成
    await page.waitForTimeout(2000);

    return { success: true, message: '微博发布成功' };
  },

  /**
   * 获取热搜榜单
   * @param {Browser} browser
   */
  getHotSearch: async (browser) => {
    const page = await getWeiboTab(browser);
    await page.goto('https://s.weibo.com/top/summary', { waitUntil: 'networkidle2' });

    const results = await page.evaluate(() => {
      const items = document.querySelectorAll('.list .item');
      const data = [];

      items.forEach((item) => {
        const rank = item.querySelector('.rank')?.textContent?.trim();
        const topic = item.querySelector('.topic')?.textContent?.trim();
        const hot = item.querySelector('.hot')?.textContent?.trim();

        if (rank && topic) {
          data.push({
            rank: parseInt(rank),
            topic,
            hot: hot || ''
          });
        }
      });

      return data;
    });

    return results;
  },

  /**
   * 获取娱乐榜
   * @param {Browser} browser
   */
  getEntertainmentRank: async (browser) => {
    const page = await getWeiboTab(browser);
    await page.goto('https://weibo.com/hot/realtime', { waitUntil: 'networkidle2' });

    const results = await page.evaluate(() => {
      const items = document.querySelectorAll('[data-type="娱乐"] .item, .enter-item');
      const data = [];

      items.forEach((item) => {
        const title = item.querySelector('.title, .topic_title')?.textContent?.trim();
        const hot = item.querySelector('.hot, .hot-value')?.textContent?.trim();

        if (title) {
          data.push({
            title,
            hot: hot || ''
          });
        }
      });

      return data;
    });

    return results;
  },

  /**
   * 分析账号帖子
   * @param {Browser} browser
   * @param {string} username - 微博用户名 (不带@)
   */
  analyzeAccount: async (browser, username) => {
    const page = await getWeiboTab(browser);
    await page.goto(`https://weibo.com/${username}`, { waitUntil: 'networkidle2' });

    // 获取基础信息
    const stats = await page.evaluate(() => {
      const getText = (selector) => document.querySelector(selector)?.textContent?.trim() || '0';

      return {
        followers: getText('[data-click-area="followers"]'),
        following: getText('[data-click-area="following"]'),
        posts: getText('[data-click-area="weibo"]')
      };
    });

    // 向下滚动加载更多帖子
    for (let i = 0; i < 3; i++) {
      await page.evaluate(() => window.scrollBy(0, 500));
      await page.waitForTimeout(500);
    }

    // 获取帖子列表
    const posts = await page.evaluate(() => {
      const items = document.querySelectorAll('.article .item, .WB_feed .WB_card');
      const data = [];

      items.forEach((item) => {
        const content = item.querySelector('.content')?.textContent?.trim();
        const likes = item.querySelector('.like, [node-type="like"]')?.textContent?.trim();
        const comments = item.querySelector('.comment, [node-type="comment"]')?.textContent?.trim();
        const reposts = item.querySelector('.repost, [node-type="repost"]')?.textContent?.trim();
        const time = item.querySelector('.time, .time_w')?.textContent?.trim();

        if (content) {
          data.push({
            content,
            likes: likes || '0',
            comments: comments || '0',
            reposts: reposts || '0',
            time
          });
        }
      });

      return data;
    });

    // 分析发帖规律
    const analysis = analyzePostPatterns(posts);

    return {
      username,
      stats,
      posts,
      analysis
    };
  },

  /**
   * 搜索话题
   * @param {Browser} browser
   * @param {string} keyword - 搜索关键词
   */
  searchTopic: async (browser, keyword) => {
    const page = await getWeiboTab(browser);
    await page.goto(`https://s.weibo.com/weibo?q=${encodeURIComponent(keyword)}`, {
      waitUntil: 'networkidle2'
    });

    const results = await page.evaluate(() => {
      const items = document.querySelectorAll('.article .item, .WB_feed .WB_card');
      const data = [];

      items.forEach((item) => {
        const content = item.querySelector('.content')?.textContent?.trim();
        const user = item.querySelector('.name, .nickname')?.textContent?.trim();
        const likes = item.querySelector('.like')?.textContent?.trim();

        if (content) {
          data.push({
            content,
            user,
            likes: likes || '0'
          });
        }
      });

      return data;
    });

    return results;
  },

  /**
   * 获取用户当前浏览器视图的截图
   * @param {Browser} browser
   */
  screenshot: async (browser) => {
    const pages = await browser.pages();
    const activePage = pages[pages.length - 1];
    return await activePage.screenshot({ encoding: 'base64' });
  }
};

/**
 * 分析帖子规律
 * @param {Array} posts - 帖子数组
 */
function analyzePostPatterns(posts) {
  if (!posts || posts.length === 0) {
    return {
      avgLikes: 0,
      avgComments: 0,
      avgReposts: 0,
      postingFrequency: 'unknown',
      bestTimes: [],
      contentTypes: { original: 0, reposts: 0 }
    };
  }

  // 计算平均互动
  const parseNum = (str) => {
    if (!str) return 0;
    const num = parseFloat(str.replace(/[^0-9.]/g, ''));
    if (str.includes('万')) return num * 10000;
    return num;
  };

  const avgLikes = posts.reduce((sum, p) => sum + parseNum(p.likes), 0) / posts.length;
  const avgComments = posts.reduce((sum, p) => sum + parseNum(p.comments), 0) / posts.length;
  const avgReposts = posts.reduce((sum, p) => sum + parseNum(p.reposts), 0) / posts.length;

  // 提取发布时间规律
  const times = posts.map(p => p.time).filter(Boolean);

  // 识别内容类型
  const originalCount = posts.filter(p => p.content && !p.content.includes('转发')).length;
  const repostsCount = posts.length - originalCount;

  return {
    avgLikes: Math.round(avgLikes),
    avgComments: Math.round(avgComments),
    avgReposts: Math.round(avgReposts),
    postingFrequency: posts.length > 0 ? `${posts.length}条/采样` : 'unknown',
    bestTimes: times,
    contentTypes: {
      original: originalCount,
      reposts: repostsCount,
      originalRatio: Math.round((originalCount / posts.length) * 100) + '%'
    }
  };
}

module.exports = WeiboActions;
