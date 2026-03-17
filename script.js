document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('inputForm');
    const tableContainer = document.querySelector('.table-container');
    const downloadBtn = document.getElementById('downloadBtn');
    
    // Feature content display functionality
    const featureToggles = document.querySelectorAll('.feature-toggle');
    const featureContent = document.getElementById('featureContent');
    const featureContentTitle = document.getElementById('featureContentTitle');
    const featureContentBody = document.getElementById('featureContentBody');
    const mainFormContent = document.getElementById('mainFormContent');
    
    // Feature content data
    const featureData = {
        'feature-features': {
            title: '功能特点',
            content: `
                <ul>
                    <li>多渠道支持：支持京东渠道和腾讯渠道</li>
                    <li>多种人群圈选：SKU人群、品牌人群、类目人群、特征人群</li>
                    <li>多SKU和品牌支持：支持多个SKU和品牌类别，用英文逗号分隔</li>
                    <li>时间周期设置：支持不同时间周期的行为数据筛选</li>
                    <li>Excel导出：生成Excel文件用于人群定向</li>
                    <li>状态保存：切换模式时自动保存各模块的生成结果和输入值</li>
                </ul>
            `
        },
        'feature-basic': {
            title: '基本操作',
            content: `
                <ol>
                    <li>选择渠道：在左侧边栏选择京东渠道或腾讯渠道</li>
                    <li>选择模式：在选定渠道下选择SKU人群、品牌人群、类目人群或特征人群模式</li>
                    <li>输入信息：填写SKU和相关类目信息</li>
                    <li>生成表格：点击"生成表格"按钮生成人群表格</li>
                    <li>下载表格：点击"下载表格"按钮导出Excel文件</li>
                </ol>
            `
        },
        'feature-modes': {
            title: '模式说明',
            content: `
                <ul>
                    <li>SKU人群模式：根据SKU和商品名称生成SKU人群表格</li>
                    <li>品牌人群模式：根据SKU和品牌类别生成品牌人群表格</li>
                    <li>类目人群模式：根据SKU和类目生成类目人群表格</li>
                    <li>特征人群模式：根据SKU、类目和特征标签生成特征人群表格（仅保留15/30浏未）</li>
                </ul>
            `
        },
        'feature-feedback': {
            title: '优化反馈',
            content: `
                <div style="text-align: center; padding: 20px;">
                    <p style="margin-bottom: 20px;">如有优化建议或问题，欢迎扫码添加微信反馈</p>
                    <div style="display: inline-block; padding: 20px; background-color: white; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
                        <img src="wechat-qr.png" alt="微信二维码" style="width: 200px; height: 200px;">
                    </div>
                </div>
            `
        }
    };
    
    // Define time periods
    const timePeriods = [3, 7, 15, 30];
    const purchaseExcludePeriod = 180;
    
    // Track current channel and mode
    let currentChannel = 'jd'; // 'jd' for 京东, 'tx' for 腾讯
    let currentMode = 'brand'; // 'brand', 'category', or 'feature'
    
    // Add a flag to prevent multiple submissions
    let isGenerating = false;
    
    // Storage for channel and mode-specific content
    let modeContent = {
        jd: {
            brand: '',
            sku: '',
            category: '',
            feature: ''
        },
        tx: {
            brand: '',
            category: ''
        }
    };
    
    // Track download button visibility for each channel and mode
    let downloadButtonVisible = {
        jd: {
            brand: false,
            sku: false,
            category: false,
            feature: false
        },
        tx: {
            brand: false,
            category: false
        }
    };
    
    // Storage for channel and mode-specific input values
    let modeInputs = {
        jd: {
            brand: {
                sku: '',
                brand: ''
            },
            sku: {
                sku: '',
                brand: ''
            },
            category: {
                sku: '',
                brand: ''
            },
            feature: {
                sku: '',
                brand: '',
                featureCategory: '',
                featureName: '',
                featureFilter: ''
            }
        },
        tx: {
            brand: {
                sku: '',
                brand: ''
            },
            category: {
                sku: '',
                brand: ''
            }
        }
    };
    
    // Initialize event listeners
    function initEventListeners() {
        // Feature toggle functionality
        featureToggles.forEach(toggle => {
            toggle.addEventListener('click', handleFeatureToggle);
        });
        
        // Channel and mode buttons - show main form content when clicked
        const channelBtns = document.querySelectorAll('.channel-btn');
        channelBtns.forEach(btn => {
            btn.addEventListener('click', handleChannelBtnClick);
        });
        
        // 京东渠道
        document.getElementById('jdBrandModeBtn').addEventListener('click', () => setMode('jd', 'brand'));
        document.getElementById('jdSkuModeBtn').addEventListener('click', () => setMode('jd', 'sku'));
        document.getElementById('jdCategoryModeBtn').addEventListener('click', () => setMode('jd', 'category'));
        document.getElementById('jdFeatureModeBtn').addEventListener('click', () => setMode('jd', 'feature'));
        
        // 腾讯渠道
        document.getElementById('txBrandModeBtn').addEventListener('click', () => setMode('tx', 'brand'));
        document.getElementById('txCategoryModeBtn').addEventListener('click', () => setMode('tx', 'category'));
        
        // Form submission
        form.addEventListener('submit', handleFormSubmit);
        
        // Download button
        downloadBtn.addEventListener('click', handleDownload);
    }
    
    // Handle feature toggle click
    function handleFeatureToggle() {
        const targetId = this.getAttribute('data-target');
        const data = featureData[targetId];
        
        if (data) {
            // Remove active class from all channel buttons and feature toggles
            document.querySelectorAll('.channel-btn').forEach(btn => btn.classList.remove('active'));
            featureToggles.forEach(t => t.classList.remove('active'));
            
            // Add active class to current feature toggle
            this.classList.add('active');
            
            // Show feature content
            featureContentTitle.textContent = data.title;
            featureContentBody.innerHTML = data.content;
            featureContent.style.display = 'block';
            mainFormContent.style.display = 'none';
        }
    }
    
    // Handle channel button click
    function handleChannelBtnClick() {
        // Remove active class from all feature toggles
        featureToggles.forEach(t => t.classList.remove('active'));
        
        featureContent.style.display = 'none';
        mainFormContent.style.display = 'block';
    }
    
    // Set mode function
    function setMode(channel, mode) {
        // Save current content and input values before switching
        if (currentChannel && currentMode) {
            saveCurrentState();
        }
        
        currentChannel = channel;
        currentMode = mode;
        
        // Show main form content
        featureContent.style.display = 'none';
        mainFormContent.style.display = 'block';
        
        // Update UI
        updateUIForMode(channel, mode);
        
        // Restore input values and content
        restoreState(channel, mode);
        
        console.log(`Switched to ${channel} channel, ${mode} mode`);
    }
    
    // Save current state
    function saveCurrentState() {
        modeContent[currentChannel][currentMode] = tableContainer.innerHTML;
        downloadButtonVisible[currentChannel][currentMode] = downloadBtn.style.display !== 'none';
        
        // Save input values
        modeInputs[currentChannel][currentMode].sku = document.getElementById('sku').value;
        modeInputs[currentChannel][currentMode].brand = document.getElementById('brand').value;
        
        // Save feature-specific input values if in feature mode
        if (currentMode === 'feature') {
            modeInputs[currentChannel][currentMode].featureCategory = document.getElementById('featureCategory').value;
            modeInputs[currentChannel][currentMode].featureName = document.getElementById('featureName').value;
            modeInputs[currentChannel][currentMode].featureFilter = document.getElementById('featureFilter').value;
        }
    }
    
    // Update UI for selected mode
    function updateUIForMode(channel, mode) {
        // Show main form and table container
        document.getElementById('inputForm').style.display = 'block';
        tableContainer.style.display = 'block';
        downloadBtn.style.display = downloadButtonVisible[channel][mode] ? 'block' : 'none';
        
        // Update channel and mode buttons
        // Reset all buttons
        document.querySelectorAll('.channel-btn').forEach(btn => btn.classList.remove('active'));
        // Activate current button
        document.getElementById(`${channel}${mode.charAt(0).toUpperCase() + mode.slice(1)}ModeBtn`).classList.add('active');
        
        // Update input label based on mode
        if (mode === 'brand') {
            document.getElementById('brandLabel').textContent = '品牌三级类目:';
        } else if (mode === 'sku') {
            document.getElementById('brandLabel').textContent = '商品名称:';
        } else if (mode === 'category' || mode === 'feature') {
            document.getElementById('brandLabel').textContent = '三级类目:';
        }
        
        // Show/hide feature-specific inputs
        const featureInputs = document.getElementById('featureInputs');
        const featureNameInputs = document.getElementById('featureNameInputs');
        const featureFilterInputs = document.getElementById('featureFilterInputs');
        
        if (mode === 'feature') {
            featureInputs.style.display = 'block';
            featureNameInputs.style.display = 'block';
            featureFilterInputs.style.display = 'block';
        } else {
            featureInputs.style.display = 'none';
            featureNameInputs.style.display = 'none';
            featureFilterInputs.style.display = 'none';
        }
    }
    
    // Restore state for selected mode
    function restoreState(channel, mode) {
        // Restore input values for the new channel and mode
        document.getElementById('sku').value = modeInputs[channel][mode].sku;
        document.getElementById('brand').value = modeInputs[channel][mode].brand;
        
        // Restore feature-specific input values if in feature mode
        if (mode === 'feature') {
            document.getElementById('featureCategory').value = modeInputs[channel][mode].featureCategory;
            document.getElementById('featureName').value = modeInputs[channel][mode].featureName;
            document.getElementById('featureFilter').value = modeInputs[channel][mode].featureFilter;
        }
        
        // Restore content for the new channel and mode
        if (modeContent[channel][mode]) {
            tableContainer.innerHTML = modeContent[channel][mode];
        } else {
            // Clear content if no saved content
            tableContainer.innerHTML = '';
        }
    }
    
    // Handle form submission
    function handleFormSubmit(e) {
        e.preventDefault();
        
        // Prevent multiple submissions
        if (isGenerating) {
            console.log('Already generating tables, skipping');
            return;
        }
        
        // Validate inputs
        if (!validateInputs()) {
            return;
        }
        
        isGenerating = true;
        console.log('Form submitted, starting generation');
        
        // Show loading indicator
        showLoadingIndicator();
        
        try {
            // Get input values and split by commas, then deduplicate
            const skus = getInputValues('sku');
            const brands = getInputValues('brand');
            
            console.log('SKUs:', skus);
            console.log('Brands:', brands);
            
            // Clear existing content completely
            clearTableContainer();
            
            // Clear saved content for current channel and mode since we're generating new tables
            modeContent[currentChannel][currentMode] = '';
            downloadButtonVisible[currentChannel][currentMode] = false;
            
            // Generate tables based on current channel and mode
            console.log(`Starting table generation in ${currentChannel} channel, ${currentMode} mode`);
            const tableCount = generateTables(skus, brands);
            
            console.log(`Table generation completed, created ${tableCount} tables`);
            
            // Show main download button (for all tables)
            downloadBtn.style.display = 'block';
            console.log('Download button shown');
            
            // Save the generated content for the current channel and mode
            modeContent[currentChannel][currentMode] = tableContainer.innerHTML;
            downloadButtonVisible[currentChannel][currentMode] = true;
            console.log('Content saved for current channel and mode');
            
            // Check if tables were actually created
            const tables = document.querySelectorAll('.resultTable');
            console.log(`Actually found ${tables.length} tables in DOM`);
            
            // Show success notification
            showNotification(`成功生成 ${tableCount} 个表格`, 'success');
        } catch (error) {
            console.error('Error generating tables:', error);
            showNotification('生成表格时出错，请检查控制台日志', 'error');
        } finally {
            // Reset the flag
            isGenerating = false;
            // Hide loading indicator
            hideLoadingIndicator();
            console.log('Generation flag reset');
        }
    }
    
    // Show notification
    function showNotification(message, type = 'info') {
        // Create notification element if it doesn't exist
        let notificationElement = document.getElementById('notification');
        if (!notificationElement) {
            notificationElement = document.createElement('div');
            notificationElement.id = 'notification';
            notificationElement.style.cssText = `
                position: fixed;
                top: 20px;
                right: 20px;
                padding: 15px 20px;
                border-radius: 5px;
                color: white;
                font-weight: bold;
                z-index: 1000;
                transform: translateX(400px);
                transition: transform 0.3s ease;
            `;
            document.body.appendChild(notificationElement);
        }
        
        // Set notification type
        if (type === 'success') {
            notificationElement.style.backgroundColor = '#4CAF50';
        } else if (type === 'error') {
            notificationElement.style.backgroundColor = '#f44336';
        } else {
            notificationElement.style.backgroundColor = '#2196F3';
        }
        
        // Set message
        notificationElement.textContent = message;
        
        // Show notification
        notificationElement.style.transform = 'translateX(0)';
        
        // Hide notification after 3 seconds
        setTimeout(() => {
            notificationElement.style.transform = 'translateX(400px)';
        }, 3000);
    }
    
    // Show loading indicator
    function showLoadingIndicator() {
        // Create loading element if it doesn't exist
        let loadingElement = document.getElementById('loadingIndicator');
        if (!loadingElement) {
            loadingElement = document.createElement('div');
            loadingElement.id = 'loadingIndicator';
            loadingElement.style.cssText = `
                position: fixed;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                background: rgba(255, 255, 255, 0.9);
                padding: 20px;
                border-radius: 10px;
                box-shadow: 0 2px 10px rgba(0,0,0,0.2);
                z-index: 1000;
                display: flex;
                align-items: center;
                gap: 10px;
            `;
            loadingElement.innerHTML = `
                <div style="width: 20px; height: 20px; border: 2px solid #f3f3f3; border-top: 2px solid #3498db; border-radius: 50%; animation: spin 1s linear infinite;"></div>
                <span>生成表格中，请稍候...</span>
                <style>@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }</style>
            `;
            document.body.appendChild(loadingElement);
        } else {
            loadingElement.style.display = 'flex';
        }
    }
    
    // Hide loading indicator
    function hideLoadingIndicator() {
        const loadingElement = document.getElementById('loadingIndicator');
        if (loadingElement) {
            loadingElement.style.display = 'none';
        }
    }
    
    // Validate inputs
    function validateInputs() {
        const skuInput = document.getElementById('sku').value.trim();
        const brandInput = document.getElementById('brand').value.trim();
        
        // Check if SKU is empty
        if (!skuInput) {
            showNotification('请输入SKU', 'error');
            document.getElementById('sku').focus();
            return false;
        }
        
        // Check if brand/category is empty
        if (!brandInput) {
            showNotification('请输入品牌三级类目或三级类目', 'error');
            document.getElementById('brand').focus();
            return false;
        }
        
        // Validate feature-specific inputs if in feature mode
        if (currentMode === 'feature') {
            const featureCategoryInput = document.getElementById('featureCategory').value.trim();
            const featureNameInput = document.getElementById('featureName').value.trim();
            
            if (!featureCategoryInput) {
                showNotification('请输入特征分类', 'error');
                document.getElementById('featureCategory').focus();
                return false;
            }
            
            if (!featureNameInput) {
                showNotification('请输入特征名称', 'error');
                document.getElementById('featureName').focus();
                return false;
            }
        }
        
        return true;
    }
    
    // Get input values and split by commas, then deduplicate
    function getInputValues(inputId) {
        return [...new Set(document.getElementById(inputId).value.split(',').map(s => s.trim()).filter(s => s))];
    }
    
    // Clear table container
    function clearTableContainer() {
        while (tableContainer.firstChild) {
            tableContainer.removeChild(tableContainer.firstChild);
        }
        console.log('Container cleared');
    }
    
    // Generate tables based on current channel and mode
    function generateTables(skus, brands) {
        let tableCount = 0;
        
        if (currentMode === 'brand') {
            tableCount = generateBrandTables(skus, brands);
        } else if (currentMode === 'sku') {
            tableCount = generateSkuTables(skus, brands);
        } else if (currentMode === 'category') {
            tableCount = generateCategoryTables(skus, brands);
        } else if (currentMode === 'feature') {
            tableCount = generateFeatureTables(skus, brands);
        }
        
        return tableCount;
    }
    
    // Generate brand tables
    function generateBrandTables(skus, brands) {
        // Create a single table
        const table = document.createElement('table');
        table.className = 'resultTable';
        table.id = `table-${currentChannel}-brand`;
        
        // Create table header
        if (currentChannel === 'tx') {
            // 腾讯渠道表格格式
            table.innerHTML = `
                <thead>
                    <tr>
                        <th>子账户id (默认)</th>
                        <th>一级</th>
                        <th>二级</th>
                        <th>三级</th>
                        <th>SKU</th>
                        <th>行为</th>
                        <th>时间</th>
                        <th>来源</th>
                        <th>价格偏好</th>
                        <th>二级类目</th>
                        <th>价格二级类目</th>
                        <th>筛选选项</th>
                        <th>人群名称</th>
                    </tr>
                </thead>
                <tbody>
                    <!-- Rows will be added here -->
                </tbody>
            `;
        } else {
            // 京东渠道表格格式
            table.innerHTML = `
                <thead>
                    <tr>
                        <th>三级分类</th>
                        <th>标签名称</th>
                        <th>筛选项</th>
                        <th>sku</th>
                        <th>交并差组合</th>
                        <th>组合1方式</th>
                        <th>组合2方式</th>
                        <th>组合1和2方式</th>
                        <th>排除组合方式</th>
                        <th>人群包名称</th>
                    </tr>
                </thead>
                <tbody>
                    <!-- Rows will be added here -->
                </tbody>
            `;
        }
        
        // Create table body
        const tbody = table.querySelector('tbody');
        
        // Add rows for all SKUs and brands
        for (let i = 0; i < skus.length; i++) {
            const sku = skus[i];
            const brand = brands[i] || brands[0]; // Use corresponding brand or first brand if no match
            
            if (currentChannel === 'tx') {
                // 腾讯渠道品牌人群逻辑
                addTxBrandRows(tbody, sku, brand);
            } else {
                // 京东渠道品牌人群逻辑
                addJdBrandRows(tbody, sku, brand);
            }
        }
        
        // Add table to container
        tableContainer.appendChild(table);
        return 1; // Return 1 since we're creating only one table
    }
    
    // Generate SKU tables
    function generateSkuTables(skus, brands) {
        // Create a single table
        const table = document.createElement('table');
        table.className = 'resultTable';
        table.id = `table-${currentChannel}-sku`;
        
        // 京东渠道SKU人群逻辑
        table.innerHTML = `
            <thead>
                <tr>
                    <th>三级分类</th>
                    <th>标签名称</th>
                    <th>筛选项</th>
                    <th>sku</th>
                    <th>交并差组合</th>
                    <th>组合1方式</th>
                    <th>组合2方式</th>
                    <th>组合1和2方式</th>
                    <th>排除组合方式</th>
                    <th>人群包名称</th>
                </tr>
            </thead>
            <tbody>
                <!-- Rows will be added here -->
            </tbody>
        `;
        
        // Create table body
        const tbody = table.querySelector('tbody');
        
        // Add rows for all SKUs and brands
        for (let i = 0; i < skus.length; i++) {
            const sku = skus[i];
            const brand = brands[i] || brands[0]; // Use corresponding brand or first brand if no match
            addJdSkuRows(tbody, sku, brand);
        }
        
        // Add table to container
        tableContainer.appendChild(table);
        return 1; // Return 1 since we're creating only one table
    }
    
    // Add腾讯渠道品牌人群行
    function addTxBrandRows(tbody, sku, brand) {
        const subAccountId = '301039960180';
        const actions = ['浏览', '意向'];
        // 修改时间周期为7/10/15/30
        const txBrandPeriods = [7, 10, 15, 30];
        
        txBrandPeriods.forEach(period => {
            actions.forEach(action => {
                console.log(`Generating TX table row: ${sku} - ${brand} - ${period}天 - ${action}`);
                
                // 类目行为行
                const categoryTr = document.createElement('tr');
                categoryTr.innerHTML = `
                    <td>${subAccountId}</td>
                    <td>标签市场</td>
                    <td>用户行为</td>
                    <td>类目行为</td>
                    <td>三级:${sku}</td>
                    <td>${action}</td>
                    <td>${period}</td>
                    <td>pc,微信,手Q,app</td>
                    <td></td>
                    <td></td>
                    <td></td>
                    <td></td>
                    <td>PW-${brand}${period}${action === '浏览' ? 'L' : 'Y'}</td>
                `;
                tbody.appendChild(categoryTr);
                
                // 品牌行为行
                const brandTr = document.createElement('tr');
                brandTr.innerHTML = `
                    <td>${subAccountId}</td>
                    <td>标签市场</td>
                    <td>用户行为</td>
                    <td>品牌行为</td>
                    <td>三级:${sku}</td>
                    <td>${action}</td>
                    <td>${period}</td>
                    <td></td>
                    <td></td>
                    <td></td>
                    <td></td>
                    <td></td>
                    <td>PW-${brand}${period}${action === '浏览' ? 'L' : 'Y'}</td>
                `;
                tbody.appendChild(brandTr);
            });
        });
    }
    
    // Add京东渠道品牌人群行
    function addJdBrandRows(tbody, sku, brand) {
        timePeriods.forEach(period => {
            console.log(`Generating table row: ${sku} - ${brand} - ${period}天`);
            
            // Generate table rows with merged cells
            const rowPairs = [
                {
                    brandRow: {
                        category: '品牌',
                        label: '品牌+三级类目行为',
                        filter: `浏览-近${period}天`,
                        sku: sku,
                        group: '组合1',
                        packageName: `PW-${brand}${period}浏未`
                    },
                    categoryRow: {
                        category: '类目',
                        label: '类目行为',
                        filter: `购买-近${purchaseExcludePeriod}天-三级类目`,
                        sku: sku,
                        group: '排除组合'
                    }
                },
                {
                    brandRow: {
                        category: '品牌',
                        label: '品牌+三级类目行为',
                        filter: `加购-近${period}天`,
                        sku: sku,
                        group: '组合1',
                        packageName: `PW-${brand}${period}加未`
                    },
                    categoryRow: {
                        category: '类目',
                        label: '类目行为',
                        filter: `购买-近${purchaseExcludePeriod}天-三级类目`,
                        sku: sku,
                        group: '排除组合'
                    }
                }
            ];
            
            // Add rows to table with merged cells
            rowPairs.forEach(pair => {
                // Add brand row with rowspan
                const brandTr = document.createElement('tr');
                brandTr.innerHTML = `
                    <td>${pair.brandRow.category}</td>
                    <td>${pair.brandRow.label}</td>
                    <td>${pair.brandRow.filter}</td>
                    <td>${pair.brandRow.sku}</td>
                    <td>${pair.brandRow.group}</td>
                    <td></td>
                    <td></td>
                    <td></td>
                    <td></td>
                    <td rowspan="2">${pair.brandRow.packageName}</td>
                `;
                tbody.appendChild(brandTr);
                
                // Add category row without package name cell
                const categoryTr = document.createElement('tr');
                categoryTr.innerHTML = `
                    <td>${pair.categoryRow.category}</td>
                    <td>${pair.categoryRow.label}</td>
                    <td>${pair.categoryRow.filter}</td>
                    <td>${pair.categoryRow.sku}</td>
                    <td>${pair.categoryRow.group}</td>
                    <td></td>
                    <td></td>
                    <td></td>
                    <td></td>
                `;
                tbody.appendChild(categoryTr);
            });
        });
    }
    
    // Add京东渠道SKU人群行
    function addJdSkuRows(tbody, sku, brand) {
        timePeriods.forEach(period => {
            console.log(`Generating SKU table row: ${sku} - ${brand} - ${period}天`);
            
            // Generate table rows with merged cells
            const rowPairs = [
                {
                    skuRow: {
                        category: '商品',
                        label: '商品行为',
                        filter: `浏览-近${period}天`,
                        sku: sku,
                        group: '组合1',
                        packageName: `SKU-${brand}-${sku}-${period}浏未`
                    },
                    categoryRow: {
                        category: '类目',
                        label: '类目行为',
                        filter: `购买-近${purchaseExcludePeriod}天-三级类目`,
                        sku: sku,
                        group: '排除组合'
                    }
                },
                {
                    skuRow: {
                        category: '商品',
                        label: '商品行为',
                        filter: `加购-近${period}天`,
                        sku: sku,
                        group: '组合1',
                        packageName: `SKU-${brand}-${sku}-${period}加未`
                    },
                    categoryRow: {
                        category: '类目',
                        label: '类目行为',
                        filter: `购买-近${purchaseExcludePeriod}天-三级类目`,
                        sku: sku,
                        group: '排除组合'
                    }
                }
            ];
            
            // Add rows to table with merged cells
            rowPairs.forEach(pair => {
                // Add SKU row with rowspan
                const skuTr = document.createElement('tr');
                skuTr.innerHTML = `
                    <td>${pair.skuRow.category}</td>
                    <td>${pair.skuRow.label}</td>
                    <td>${pair.skuRow.filter}</td>
                    <td>${pair.skuRow.sku}</td>
                    <td>${pair.skuRow.group}</td>
                    <td></td>
                    <td></td>
                    <td></td>
                    <td></td>
                    <td rowspan="2">${pair.skuRow.packageName}</td>
                `;
                tbody.appendChild(skuTr);
                
                // Add category row without package name cell
                const categoryTr = document.createElement('tr');
                categoryTr.innerHTML = `
                    <td>${pair.categoryRow.category}</td>
                    <td>${pair.categoryRow.label}</td>
                    <td>${pair.categoryRow.filter}</td>
                    <td>${pair.categoryRow.sku}</td>
                    <td>${pair.categoryRow.group}</td>
                    <td></td>
                    <td></td>
                    <td></td>
                    <td></td>
                `;
                tbody.appendChild(categoryTr);
            });
        });
    }
    
    // Generate category tables
    function generateCategoryTables(skus, brands) {
        // Create a single table
        const table = document.createElement('table');
        table.className = 'resultTable';
        table.id = `table-${currentChannel}-category`;
        
        if (currentChannel === 'tx') {
            // 腾讯渠道类目人群逻辑
            table.innerHTML = `
                <thead>
                    <tr>
                        <th>子账户id (默认)</th>
                        <th>一级</th>
                        <th>二级</th>
                        <th>三级</th>
                        <th>SKU</th>
                        <th>行为</th>
                        <th>时间</th>
                        <th>来源</th>
                        <th>价格偏好</th>
                        <th>二级类目</th>
                        <th>价格二级类目</th>
                        <th>筛选选项</th>
                        <th>人群名称</th>
                    </tr>
                </thead>
                <tbody>
                    <!-- Rows will be added here -->
                </tbody>
            `;
            
            // Create table body
            const tbody = table.querySelector('tbody');
            
            // Add rows for all SKUs and categories
            for (let i = 0; i < skus.length; i++) {
                const sku = skus[i];
                const category = brands[i] || brands[0]; // Use corresponding category or first category if no match
                addTxCategoryRows(tbody, sku, category);
            }
        } else {
            // 京东渠道类目人群逻辑
            table.innerHTML = `
                <thead>
                    <tr>
                        <th>三级分类</th>
                        <th>标签名称</th>
                        <th>筛选项</th>
                        <th>sku</th>
                        <th>交并差组合</th>
                        <th>组合1方式</th>
                        <th>组合2方式</th>
                        <th>组合1和2方式</th>
                        <th>排除组合方式</th>
                        <th>人群包名称</th>
                    </tr>
                </thead>
                <tbody>
                    <!-- Rows will be added here -->
                </tbody>
            `;
            
            // Create table body
            const tbody = table.querySelector('tbody');
            
            // Add rows for all SKUs and categories
            for (let i = 0; i < skus.length; i++) {
                const sku = skus[i];
                const category = brands[i] || brands[0]; // Use corresponding category or first category if no match
                addJdCategoryRows(tbody, sku, category);
            }
        }
        
        // Add table to container
        tableContainer.appendChild(table);
        return 1; // Return 1 since we're creating only one table
    }
    
    // Add腾讯渠道类目人群行
    function addTxCategoryRows(tbody, sku, category) {
        const subAccountId = '301039960180';
        
        // 只生成特定的时间和行为组合
        const combinations = [
            { period: 7, action: '浏览', actionCode: 'L', timeUnit: 'W' },
            { period: 7, action: '意向', actionCode: 'Y', timeUnit: 'W' },
            { period: 10, action: '浏览', actionCode: 'L', timeUnit: 'W' },
            { period: 10, action: '意向', actionCode: 'Y', timeUnit: 'W' },
            { period: 15, action: '浏览', actionCode: 'L', timeUnit: 'W' },
            { period: 15, action: '意向', actionCode: 'Y', timeUnit: 'W' },
            { period: 30, action: '浏览', actionCode: 'L', timeUnit: 'W' },
            { period: 30, action: '意向', actionCode: 'Y', timeUnit: 'W' },
            { period: 180, action: '购买', actionCode: 'G', timeUnit: 'M' },
            { period: 365, action: '购买', actionCode: 'G', timeUnit: 'M' }
        ];
        
        combinations.forEach(comb => {
            console.log(`Generating TX category table row: ${sku} - ${category} - ${comb.period}天 - ${comb.action}`);
            
            // 类目行为行
            const categoryTr = document.createElement('tr');
            categoryTr.innerHTML = `
                <td>${subAccountId}</td>
                <td>标签市场</td>
                <td>用户行为</td>
                <td>类目行为</td>
                <td>三级:${sku}</td>
                <td>${comb.action}</td>
                <td>${comb.period}</td>
                <td>pc,微信,手Q,app</td>
                <td></td>
                <td></td>
                <td></td>
                <td></td>
                <td>L3${comb.timeUnit}-${category}${comb.period}${comb.actionCode}</td>
            `;
            tbody.appendChild(categoryTr);
        });
    }
    
    // Add京东渠道类目人群行
    function addJdCategoryRows(tbody, sku, category) {
        timePeriods.forEach(period => {
            const rowPairs = [
                {
                    categoryRow: {
                        category: '类目',
                        label: '类目行为',
                        filter: `浏览-近${period}天-三级类目`,
                        sku: sku, // Use current SKU
                        group: '组合1',
                        packageName: `${currentChannel === 'tx' ? 'TX-L3W-' : 'L3W-'}${category}${period}浏未`
                    },
                    excludeRow: {
                        category: '类目',
                        label: '类目行为',
                        filter: `购买-近${purchaseExcludePeriod}天-三级类目`,
                        sku: sku, // Use current SKU
                        group: '排除组合'
                    }
                },
                {
                    categoryRow: {
                        category: '类目',
                        label: '类目行为',
                        filter: `加购-近${period}天-三级类目`,
                        sku: sku, // Use current SKU
                        group: '组合1',
                        packageName: `${currentChannel === 'tx' ? 'TX-L3W-' : 'L3W-'}${category}${period}加未`
                    },
                    excludeRow: {
                        category: '类目',
                        label: '类目行为',
                        filter: `购买-近${purchaseExcludePeriod}天-三级类目`,
                        sku: sku, // Use current SKU
                        group: '排除组合'
                    }
                }
            ];
            
            // Add rows to table with merged cells
            rowPairs.forEach(pair => {
                // Add category row with rowspan
                const categoryTr = document.createElement('tr');
                categoryTr.innerHTML = `
                    <td>${pair.categoryRow.category}</td>
                    <td>${pair.categoryRow.label}</td>
                    <td>${pair.categoryRow.filter}</td>
                    <td>${pair.categoryRow.sku}</td>
                    <td>${pair.categoryRow.group}</td>
                    <td></td>
                    <td></td>
                    <td></td>
                    <td></td>
                    <td rowspan="2">${pair.categoryRow.packageName}</td>
                `;
                tbody.appendChild(categoryTr);
                
                // Add exclude row without package name cell
                const excludeTr = document.createElement('tr');
                excludeTr.innerHTML = `
                    <td>${pair.excludeRow.category}</td>
                    <td>${pair.excludeRow.label}</td>
                    <td>${pair.excludeRow.filter}</td>
                    <td>${pair.excludeRow.sku}</td>
                    <td>${pair.excludeRow.group}</td>
                    <td></td>
                    <td></td>
                    <td></td>
                    <td></td>
                `;
                tbody.appendChild(excludeTr);
            });
        });
    }
    
    // Generate feature tables
    function generateFeatureTables(skus, brands) {
        // Create a single table
        const table = document.createElement('table');
        table.className = 'resultTable';
        table.id = `table-${currentChannel}-feature`;
        
        // Create table header
        table.innerHTML = `
            <thead>
                <tr>
                    <th>三级分类</th>
                    <th>标签名称</th>
                    <th>筛选项</th>
                    <th>sku</th>
                    <th>交并差组合</th>
                    <th>组合1方式</th>
                    <th>组合2方式</th>
                    <th>组合1和2方式</th>
                    <th>排除组合方式</th>
                    <th>人群包名称</th>
                </tr>
            </thead>
            <tbody>
                <!-- Rows will be added here -->
            </tbody>
        `;
        
        // Create table body
        const tbody = table.querySelector('tbody');
        
        const featureCategories = getInputValues('featureCategory');
        const featureNames = getInputValues('featureName');
        const featureFilters = getInputValues('featureFilter');
        
        console.log('Feature Categories:', featureCategories);
        console.log('Feature Names:', featureNames);
        console.log('Feature Filters:', featureFilters);
        
        // Add rows for all SKUs, categories, and features
        for (let i = 0; i < skus.length; i++) {
            const sku = skus[i];
            const category = brands[i] || brands[0]; // Use corresponding category or first category if no match
            
            for (let j = 0; j < featureCategories.length; j++) {
                const featureCategory = featureCategories[j];
                const featureName = featureNames[j] || '';
                const featureFilter = featureFilters[j] || '';
                
                addFeatureRows(tbody, sku, category, featureCategory, featureName, featureFilter);
            }
        }
        
        // Add table to container
        tableContainer.appendChild(table);
        return 1; // Return 1 since we're creating only one table
    }
    
    // Add feature rows
    function addFeatureRows(tbody, sku, category, featureCategory, featureName, featureFilter) {
        // Generate table rows with merged cells for feature mode - only 15 and 30 days
        const featurePeriods = [15, 30];
        
        featurePeriods.forEach(period => {
            const rows = [
                {
                    featureRow: {
                        category: featureCategory,
                        label: featureName,
                        filter: featureFilter,
                        sku: sku,
                        group: '组合1'
                    }
                },
                {
                    categoryRow: {
                        category: '类目',
                        label: '类目行为',
                        filter: `浏览-近${period}天-三级类目`,
                        sku: sku,
                        group: '组合1'
                    }
                },
                {
                    excludeRow: {
                        category: '类目',
                        label: '类目行为',
                        filter: `购买-近${purchaseExcludePeriod}天-三级类目`,
                        sku: sku,
                        group: '排除组合'
                    }
                }
            ];
            
            // Calculate package name - remove parentheses and their contents
            const cleanFeatureName = featureName.replace(/\([^)]*\)/g, '').trim();
            const packageName = `${currentChannel === 'tx' ? 'TX-' : ''}${cleanFeatureName}-${category}${period}浏未`;
            
            // Add rows to table with merged cells
            rows.forEach((row, index) => {
                const tr = document.createElement('tr');
                if (row.featureRow) {
                    // Remove parentheses and their contents from feature name
                    const cleanLabel = row.featureRow.label.replace(/\([^)]*\)/g, '').trim();
                    tr.innerHTML = `
                        <td>${row.featureRow.category}</td>
                        <td>${cleanLabel}</td>
                        <td>${row.featureRow.filter}</td>
                        <td>${row.featureRow.sku}</td>
                        <td>${row.featureRow.group}</td>
                        <td></td>
                        <td></td>
                        <td></td>
                        <td></td>
                        <td rowspan="3">${packageName}</td>
                    `;
                } else if (row.categoryRow) {
                    tr.innerHTML = `
                        <td>${row.categoryRow.category}</td>
                        <td>${row.categoryRow.label}</td>
                        <td>${row.categoryRow.filter}</td>
                        <td>${row.categoryRow.sku}</td>
                        <td>${row.categoryRow.group}</td>
                        <td></td>
                        <td></td>
                        <td></td>
                        <td></td>
                    `;
                } else if (row.excludeRow) {
                    tr.innerHTML = `
                        <td>${row.excludeRow.category}</td>
                        <td>${row.excludeRow.label}</td>
                        <td>${row.excludeRow.filter}</td>
                        <td>${row.excludeRow.sku}</td>
                        <td>${row.excludeRow.group}</td>
                        <td></td>
                        <td></td>
                        <td></td>
                        <td></td>
                    `;
                }
                tbody.appendChild(tr);
            });
        });
    }
    
    // Add separator
    function addSeparator() {
        const separator = document.createElement('hr');
        tableContainer.appendChild(separator);
    }
    
    // Check if XLSX library is loaded, if not, load it dynamically with retry mechanism
    function ensureXLSXLoaded() {
        return new Promise((resolve, reject) => {
            if (typeof XLSX !== 'undefined') {
                console.log('XLSX library is already loaded');
                resolve(XLSX);
                return;
            }
            
            console.log('Loading XLSX library...');
            
            // Retry function with maximum 3 attempts
            let attempts = 0;
            const maxAttempts = 3;
            
            function loadScript() {
                attempts++;
                console.log(`Loading XLSX library, attempt ${attempts}/${maxAttempts}`);
                
                // Create script element to load XLSX
                const script = document.createElement('script');
                script.src = 'https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js';
                script.onload = () => {
                    console.log('XLSX library loaded successfully');
                    resolve(XLSX);
                };
                script.onerror = () => {
                    console.error(`Failed to load XLSX library, attempt ${attempts}`);
                    if (attempts < maxAttempts) {
                        // Retry after 2 seconds
                        setTimeout(loadScript, 2000);
                    } else {
                        reject(new Error('Failed to load XLSX library after multiple attempts'));
                    }
                };
                
                document.head.appendChild(script);
            }
            
            loadScript();
        });
    }
    
    // Handle download
    async function handleDownload() {
        try {
            // Show loading indicator during download
            showLoadingIndicator();
            
            // Ensure XLSX library is loaded
            const XLSX = await ensureXLSXLoaded();
            
            // Get all tables
            const tables = document.querySelectorAll('.resultTable');
            if (tables.length === 0) {
                console.log('No tables to download');
                showNotification('没有表格可以下载', 'error');
                hideLoadingIndicator();
                return;
            }
            
            console.log(`Found ${tables.length} tables to download`);
            
            // Get the first table (for now, we'll only download the first table)
            const table = tables[0];
            
            // Validate table structure
            if (!table || !table.rows || table.rows.length === 0) {
                console.error('Invalid table structure');
                showNotification('表格结构无效，无法下载', 'error');
                hideLoadingIndicator();
                return;
            }
            
            try {
                // Create worksheet directly from original table to preserve merged cells
                console.log('Creating worksheet from table');
                const ws = XLSX.utils.table_to_sheet(table);
                
                // Add merged cells information if needed
                // This ensures merged cells are preserved in the Excel output
                if (ws['!merges']) {
                    console.log('Merged cells detected and preserved');
                }
                
                // Create workbook and add worksheet
                const wb = XLSX.utils.book_new();
                XLSX.utils.book_append_sheet(wb, ws, '表格1');
                
                // Generate Excel file as array buffer
                console.log('Generating Excel file');
                const excelBuffer = XLSX.write(wb, {
                    bookType: 'xlsx',
                    type: 'array',
                    compression: true
                });
                
                // Create blob with correct MIME type
                const blob = new Blob([excelBuffer], {
                    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
                });
                
                // Create download URL
                const url = URL.createObjectURL(blob);
                
                // Create and trigger download link
                const link = document.createElement('a');
                link.href = url;
                link.download = `rpa_table_${currentChannel === 'jd' ? 'jd' : 'tx'}_${currentMode}_${new Date().getTime()}.xlsx`;
                
                // Ensure link is in the DOM
                document.body.appendChild(link);
                
                // Force download
                link.dispatchEvent(new MouseEvent('click', {
                    bubbles: true,
                    cancelable: true,
                    view: window
                }));
                
                // Clean up
                setTimeout(() => {
                    document.body.removeChild(link);
                    URL.revokeObjectURL(url);
                }, 100);
                
                console.log('Excel file downloaded successfully');
                showNotification('表格下载成功', 'success');
            } catch (excelError) {
                console.error('Error generating Excel:', excelError);
                // Provide more specific error message for debugging
                const errorMsg = currentChannel === 'jd' ? '京东渠道表格下载失败，请检查表格结构' : '表格下载失败，请稍后重试';
                showNotification(errorMsg, 'error');
                
                // Log table structure for debugging
                console.log('Table structure:', table.outerHTML.substring(0, 500) + '...');
            } finally {
                // Hide loading indicator
                hideLoadingIndicator();
            }
        } catch (error) {
            console.error('Error in download function:', error);
            showNotification('下载表格时出错，请稍后重试', 'error');
            hideLoadingIndicator();
        }
    }
    
    // Initialize the application
    function init() {
        initEventListeners();
        console.log('Application initialized');
    }
    
    // Start the application
    init();
});