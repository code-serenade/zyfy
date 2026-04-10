/**
 * 建议收集浮动按钮
 * 在医生端页面自动添加建议反馈入口
 * 使用方法：在页面中引入此JS文件即可自动显示浮动按钮
 */

(function() {
    'use strict';

    // 检查是否已经添加过按钮（防止重复添加）
    if (document.getElementById('feedbackFloatBtn')) {
        return;
    }

    // 等待DOM加载完成
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initFeedbackButton);
    } else {
        initFeedbackButton();
    }

    function initFeedbackButton() {
        // 创建浮动按钮容器
        const container = document.createElement('div');
        container.id = 'feedbackFloatBtn';
        container.className = 'fixed bottom-20 right-6 z-40';
        container.style.cssText = 'position: fixed; bottom: 5rem; right: 1.5rem; z-index: 40;';

        // 按钮HTML
        container.innerHTML = `
            <div class="relative group">
                <button id="feedbackBtn"
                        class="w-14 h-14 rounded-full shadow-2xl flex items-center justify-center transition-all duration-300"
                        style="background: linear-gradient(135deg, #f59e0b 0%, #ea580c 100%); color: white; border: none; cursor: pointer;"
                        onmouseover="this.style.transform='scale(1.1)'; this.style.boxShadow='0 20px 40px rgba(245, 158, 11, 0.5)';"
                        onmouseout="this.style.transform='scale(1)'; this.style.boxShadow='0 10px 25px rgba(0, 0, 0, 0.3)';"
                        onclick="window.location.href='feedback.html';">
                    <i class="fa fa-lightbulb-o" style="font-size: 1.5rem;"></i>
                </button>
                <!-- 提示文字 -->
                <div class="feedback-tooltip"
                     style="position: absolute; right: 70px; top: 50%; transform: translateY(-50%); background: #1f2937; color: white; padding: 0.5rem 0.75rem; border-radius: 0.5rem; font-size: 0.875rem; white-space: nowrap; opacity: 0; transition: opacity 0.3s; pointer-events: none;">
                    建议反馈
                    <div style="position: absolute; right: -6px; top: 50%; transform: translateY(-50%); width: 0; height: 0; border-left: 6px solid #1f2937; border-top: 6px solid transparent; border-bottom: 6px solid transparent;"></div>
                </div>
            </div>
        `;

        // 添加到页面
        document.body.appendChild(container);

        // 鼠标悬停显示提示
        const btn = container.querySelector('#feedbackBtn');
        const tooltip = container.querySelector('.feedback-tooltip');

        btn.addEventListener('mouseenter', function() {
            tooltip.style.opacity = '1';
        });

        btn.addEventListener('mouseleave', function() {
            tooltip.style.opacity = '0';
        });

        // 添加跳动动画样式
        const style = document.createElement('style');
        style.textContent = `
            @keyframes feedbackBounce {
                0%, 100% { transform: translateY(0) scale(1.1); }
                50% { transform: translateY(-10px) scale(1.1); }
            }
            #feedbackBtn:hover {
                animation: feedbackBounce 0.5s ease-in-out;
            }
            .fa-lightbulb-o {
                animation: pulse 2s ease-in-out infinite;
            }
            @keyframes pulse {
                0%, 100% { opacity: 1; }
                50% { opacity: 0.7; }
            }
        `;
        document.head.appendChild(style);

        console.log('建议收集浮动按钮已加载');
    }
})();
