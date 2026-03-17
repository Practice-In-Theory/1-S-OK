const express = require('express');
const puppeteer = require('puppeteer');
const cors = require('cors');

const app = express();
const port = 3001;

app.use(cors());
app.use(express.json());

// 存储登录状态
let browserInstance = null;
let pageInstance = null;

// 初始化浏览器
async function initBrowser() {
    if (!browserInstance) {
        browserInstance = await puppeteer.launch({
            headless: false, // 非无头模式，方便查看登录过程
            args: ['--no-sandbox', '--disable-setuid-sandbox']
        });
        pageInstance = await browserInstance.newPage();
        // 设置用户代理
        await pageInstance.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36');
    }
    return { browser: browserInstance, page: pageInstance };
}

// 登录京东
app.get('/api/login', async (req, res) => {
    try {
        const { browser, page } = await initBrowser();
        
        // 导航到京东登录页面
        await page.goto('https://passport.jd.com/new/login.aspx', {
            waitUntil: 'networkidle2'
        });
        
        // 等待用户登录
        await page.waitForNavigation({
            waitUntil: 'networkidle2',
            timeout: 60000 // 60秒超时
        });
        
        // 检查是否登录成功
        const cookies = await page.cookies();
        const isLoggedIn = cookies.some(cookie => cookie.name === 'unick');
        
        if (isLoggedIn) {
            res.json({ success: true, message: '登录成功' });
        } else {
            res.json({ success: false, message: '登录失败' });
        }
    } catch (error) {
        console.error('登录错误:', error);
        res.status(500).json({ success: false, message: '登录过程中出错' });
    }
});

// 抓取京东SKU信息
app.get('/api/sku/:sku', async (req, res) => {
    const { sku } = req.params;
    const url = `https://item.jd.com/${sku}.html`;
    
    try {
        const { browser, page } = await initBrowser();
        
        // 导航到商品页面，增加超时设置
        await page.goto(url, {
            waitUntil: 'networkidle2',
            timeout: 30000 // 30秒超时
        });
        
        // 等待面包屑导航加载，增加重试机制
        let categoryPath = [];
        let brand = '';
        let retryCount = 0;
        const maxRetries = 2;
        
        while (retryCount <= maxRetries) {
            try {
                // 等待面包屑导航加载
                await page.waitForSelector('.crumb-wrap .crumb', { timeout: 10000 });
                
                // 提取面包屑导航
                categoryPath = await page.evaluate(() => {
                    const breadcrumb = document.querySelector('.crumb-wrap .crumb');
                    const links = breadcrumb.querySelectorAll('a');
                    const path = [];
                    
                    links.forEach(link => {
                        const text = link.textContent.trim();
                        if (text && text !== '首页' && text !== '商品详情') {
                            path.push(text);
                        }
                    });
                    
                    return path;
                });
                
                // 提取品牌信息
                brand = await page.evaluate(() => {
                    // 尝试多种品牌信息选择器
                    const selectors = [
                        '.p-parameter li:contains("品牌") a',
                        '.p-parameter li:contains("品牌")',
                        '.brand-info a',
                        '.brand-name'
                    ];
                    
                    for (const selector of selectors) {
                        const brandElement = document.querySelector(selector);
                        if (brandElement) {
                            return brandElement.textContent.trim();
                        }
                    }
                    return '';
                });
                
                // 如果成功获取数据，跳出循环
                break;
            } catch (retryError) {
                console.warn(`尝试获取SKU ${sku}信息失败，重试 ${retryCount + 1}/${maxRetries}:`, retryError.message);
                retryCount++;
                if (retryCount > maxRetries) {
                    throw retryError;
                }
                // 等待1秒后重试
                await new Promise(resolve => setTimeout(resolve, 1000));
            }
        }
        
        // 构建响应数据
        const result = {
            sku: sku,
            category1: categoryPath[0] || '未知',
            category2: categoryPath[1] || '未知',
            category3: categoryPath[2] || '未知',
            brand: brand || '未知'
        };
        
        console.log(`Fetched SKU info for ${sku}:`, result);
        res.json(result);
    } catch (error) {
        console.error(`抓取SKU ${sku}信息错误:`, error);
        // 构建错误响应
        const errorResult = {
            sku: sku,
            category1: '未知',
            category2: '未知',
            category3: '未知',
            brand: '未知'
        };
        res.json(errorResult);
    }
});

// 关闭浏览器
app.get('/api/logout', async (req, res) => {
    try {
        if (browserInstance) {
            await browserInstance.close();
            browserInstance = null;
            pageInstance = null;
            res.json({ success: true, message: '已退出登录' });
        } else {
            res.json({ success: false, message: '未登录' });
        }
    } catch (error) {
        console.error('退出登录错误:', error);
        res.status(500).json({ success: false, message: '退出登录过程中出错' });
    }
});

app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});
