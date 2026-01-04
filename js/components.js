// components.js - 用于动态加载网站组件

// 加载导航栏组件
function loadNavbar() {
    const navbarContainer = document.getElementById('navbar-container');
    if (!navbarContainer) return;
    
    fetch('/components/navbar.html')
        .then(response => {
            if (!response.ok) {
                throw new Error('Network response was not ok');
            }
            return response.text();
        })
        .then(html => {
            navbarContainer.innerHTML = html;
            // 重新初始化导航栏相关的事件监听
            initNavbarEvents();
        })
        .catch(error => {
            console.error('Error loading navbar:', error);
        });
}

// 加载页脚组件
function loadFooter() {
    const footerContainer = document.getElementById('footer-container');
    if (!footerContainer) return;
    
    fetch('/components/footer.html')
        .then(response => {
            if (!response.ok) {
                throw new Error('Network response was not ok');
            }
            return response.text();
        })
        .then(html => {
            footerContainer.innerHTML = html;
        })
        .catch(error => {
            console.error('Error loading footer:', error);
        });
}

// 初始化导航栏事件
function initNavbarEvents() {
    // 移动菜单切换
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const navRight = document.querySelector('.nav-right');
    
    if (mobileMenuBtn && navRight) {
        mobileMenuBtn.addEventListener('click', () => {
            navRight.classList.toggle('active');
            const icon = mobileMenuBtn.querySelector('i');
            if (navRight.classList.contains('active')) {
                icon.classList.remove('fa-bars');
                icon.classList.add('fa-times');
            } else {
                icon.classList.remove('fa-times');
                icon.classList.add('fa-bars');
            }
        });
    }
    
    // 深色模式切换
    const themeToggle = document.getElementById('themeToggle');
    if (themeToggle) {
        // 检查用户之前的主题偏好
        const savedTheme = localStorage.getItem('theme');
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        
        // 初始化主题
        if (savedTheme === 'dark' || (!savedTheme && prefersDark)) {
            document.documentElement.setAttribute('data-theme', 'dark');
            themeToggle.querySelector('i').classList.remove('fa-moon');
            themeToggle.querySelector('i').classList.add('fa-sun');
        }
        
        themeToggle.addEventListener('click', () => {
            const currentTheme = document.documentElement.getAttribute('data-theme');
            if (currentTheme === 'dark') {
                document.documentElement.removeAttribute('data-theme');
                localStorage.setItem('theme', 'light');
                themeToggle.querySelector('i').classList.remove('fa-sun');
                themeToggle.querySelector('i').classList.add('fa-moon');
            } else {
                document.documentElement.setAttribute('data-theme', 'dark');
                localStorage.setItem('theme', 'dark');
                themeToggle.querySelector('i').classList.remove('fa-moon');
                themeToggle.querySelector('i').classList.add('fa-sun');
            }
        });
    }
    
    // 处理下拉菜单
    const dropdownItems = document.querySelectorAll('.nav-item.has-dropdown');
    dropdownItems.forEach(item => {
        const dropdownContent = item.querySelector('.dropdown-content');
        if (dropdownContent) {
            item.addEventListener('mouseenter', () => {
                dropdownContent.style.display = 'block';
            });
            item.addEventListener('mouseleave', () => {
                dropdownContent.style.display = 'none';
            });
        }
    });
}

// 当DOM加载完成后加载组件
document.addEventListener('DOMContentLoaded', () => {
    loadNavbar();
    loadFooter();
});