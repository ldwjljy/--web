// 页面加载完成后执行
window.addEventListener('DOMContentLoaded', function() {
    // 获取所有项目项
    const projectItems = document.querySelectorAll('.project-item');
    
    // 项目分类筛选功能
    const filterBtns = document.querySelectorAll('.filter-btn');
    
    // 为每个筛选按钮添加点击事件监听
    filterBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            // 移除所有按钮的active类
            filterBtns.forEach(b => b.classList.remove('active'));
            // 为当前点击的按钮添加active类
            this.classList.add('active');
            
            // 获取筛选类别
            const filter = this.getAttribute('data-filter');
            
            // 根据筛选类别显示或隐藏项目项
            projectItems.forEach(item => {
                // 获取项目的类别
                const category = item.getAttribute('data-category');
                
                // 如果筛选类别是'all'，或者项目类别与筛选类别匹配，则显示项目
                if (filter === 'all' || filter === category) {
                    item.style.display = 'block';
                } else {
                    item.style.display = 'none';
                }
            });
        });
    });
    
    // 为每个项目项添加点击事件监听
    projectItems.forEach(item => {
        // 检查项目项是否有data-url属性
        const url = item.getAttribute('data-url');
        
        // 如果有URL，则添加点击跳转功能
        if (url) {
            // 设置鼠标悬停样式
            item.style.cursor = 'pointer';
            
            // 添加点击事件
            item.addEventListener('click', function() {
                window.location.href = url;
            });
        }
    });

    // 隐私政策链接跳转
    const privacyLinks = document.querySelectorAll('a[href="/privacy.html"]');
    privacyLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            window.location.href = '/privacy.html';
        });
    });

    // 移动菜单切换
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    if (mobileMenuBtn) {
        mobileMenuBtn.addEventListener('click', function() {
            const navRight = document.querySelector('.nav-right');
            navRight.classList.toggle('active');
        });
    }

    // 深色模式切换
    const themeToggle = document.getElementById('themeToggle');
    if (themeToggle) {
        themeToggle.addEventListener('click', function() {
            // 检查当前主题
            const isDarkTheme = document.body.getAttribute('data-theme') === 'dark';
            
            // 切换主题
            if (isDarkTheme) {
                document.body.removeAttribute('data-theme');
            } else {
                document.body.setAttribute('data-theme', 'dark');
            }
            
            // 更新图标
            const icon = themeToggle.querySelector('i');
            if (isDarkTheme) {
                icon.classList.remove('fa-sun');
                icon.classList.add('fa-moon');
            } else {
                icon.classList.remove('fa-moon');
                icon.classList.add('fa-sun');
            }
        });
    }

    // 音乐播放器切换
    const musicToggle = document.getElementById('musicToggle');
    const musicPanel = document.getElementById('musicPanel');
    const closeMusic = document.getElementById('closeMusic');
    
    // 也尝试获取music-toggle, music-panel, close-music这些可能的ID
    const musicToggleAlt = document.getElementById('music-toggle');
    const musicPanelAlt = document.getElementById('music-panel');
    const closeMusicAlt = document.getElementById('close-music');
    
    // 使用存在的元素
    const actualMusicToggle = musicToggle || musicToggleAlt;
    const actualMusicPanel = musicPanel || musicPanelAlt;
    const actualCloseMusic = closeMusic || closeMusicAlt;
    
    if (actualMusicToggle && actualMusicPanel) {
        actualMusicToggle.addEventListener('click', function() {
            actualMusicPanel.classList.toggle('active');
        });
    }
    
    if (actualCloseMusic && actualMusicPanel) {
        actualCloseMusic.addEventListener('click', function() {
            actualMusicPanel.classList.remove('active');
        });
    }
});