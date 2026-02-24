/**
 * Основной скрипт приложения
 */

 class QuadraticEquationApp {
    constructor() {
        this.initializeElements();
        this.bindEvents();
        this.initializeTheme();
        this.initializeHistory();
    }
    
    initializeElements() {
        // Навигация
        this.homeLink = document.getElementById('home-link');
        this.historyLink = document.getElementById('history-link');
        this.homePage = document.getElementById('home-page');
        this.historyPage = document.getElementById('history-page');
        this.themeToggle = document.getElementById('theme-toggle');
        
        // Форма
        this.form = document.getElementById('quadratic-form');
        this.aInput = document.getElementById('a');
        this.bInput = document.getElementById('b');
        this.cInput = document.getElementById('c');
        this.errorMessage = document.getElementById('error-message');
        this.solutionContainer = document.getElementById('solution-container');
        this.solutionContent = document.getElementById('solution-content');
        this.loadingContainer = document.getElementById('loading');
        this.copyButton = document.getElementById('copy-solution');
        this.exampleButton = document.getElementById('example-button');
        
        // История
        this.historyList = document.getElementById('history-list');
        this.emptyHistory = document.getElementById('empty-history');
        this.clearHistoryBtn = document.getElementById('clear-history');
        this.exportHistoryBtn = document.getElementById('export-history');
        this.historyCount = document.getElementById('history-count');
        
        // Уведомление
        this.notification = document.getElementById('copy-notification');
    }
    
    bindEvents() {
        // Навигация
        this.homeLink.addEventListener('click', (e) => {
            e.preventDefault();
            this.showPage('home');
        });
        
        this.historyLink.addEventListener('click', (e) => {
            e.preventDefault();
            this.showPage('history');
            this.displayHistory();
        });
        
        // Переключение темы
        this.themeToggle.addEventListener('click', () => {
            this.toggleTheme();
        });
        
        // Форма
        this.form.addEventListener('submit', (e) => {
            e.preventDefault();
            this.solveEquation();
        });
        
        this.exampleButton.addEventListener('click', () => {
            this.loadRandomExample();
        });
        
        // Копирование решения
        this.copyButton.addEventListener('click', () => {
            this.copySolution();
        });
        
        // История
        this.clearHistoryBtn.addEventListener('click', () => {
            this.clearHistory();
        });
        
        this.exportHistoryBtn.addEventListener('click', () => {
            this.exportHistory();
        });
    }
    
    initializeTheme() {
        const savedTheme = localStorage.getItem('theme');
        const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        
        if (savedTheme === 'dark' || (!savedTheme && systemPrefersDark)) {
            document.documentElement.setAttribute('data-theme', 'dark');
            this.themeToggle.innerHTML = '<i class="fas fa-sun"></i>';
        } else {
            document.documentElement.setAttribute('data-theme', 'light');
            this.themeToggle.innerHTML = '<i class="fas fa-moon"></i>';
        }
    }
    
    toggleTheme() {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
        
        this.themeToggle.innerHTML = newTheme === 'dark' 
            ? '<i class="fas fa-sun"></i>' 
            : '<i class="fas fa-moon"></i>';
        
        this.themeToggle.style.transform = 'rotate(360deg)';
        setTimeout(() => {
            this.themeToggle.style.transform = 'rotate(0deg)';
        }, 300);
    }
    
    initializeHistory() {
        if (!localStorage.getItem('quadraticHistory')) {
            localStorage.setItem('quadraticHistory', '[]');
        }
        this.updateHistoryCount();
    }
    
    showPage(pageName) {
        this.homeLink.classList.toggle('active', pageName === 'home');
        this.historyLink.classList.toggle('active', pageName === 'history');
        
        this.homePage.classList.toggle('active', pageName === 'home');
        this.historyPage.classList.toggle('active', pageName === 'history');
        
        window.scrollTo(0, 0);
    }
    
    loadRandomExample() {
        // Массив примеров, где ни один коэффициент не равен нулю (a ≠ 0 гарантировано)
        const examples = [
            { a: 1, b: -3, c: 2 },    // x² - 3x + 2 = 0
            { a: 1, b: 2, c: 1 },     // x² + 2x + 1 = 0
            { a: 1, b: 1, c: 1 },     // x² + x + 1 = 0
            { a: 2, b: -4, c: -6 },   // 2x² - 4x - 6 = 0
            { a: -1, b: 4, c: 4 },    // -x² + 4x + 4 = 0 (заменён -1,0,4)
            { a: 1, b: -5, c: 6 },    // x² - 5x + 6 = 0
            { a: 1, b: -2, c: -8 },   // x² - 2x - 8 = 0 (заменён 1,0,-9)
            { a: 3, b: -2, c: -1 }    // 3x² - 2x - 1 = 0
        ];
        
        const randomExample = examples[Math.floor(Math.random() * examples.length)];
        
        this.aInput.value = randomExample.a;
        this.bInput.value = randomExample.b;
        this.cInput.value = randomExample.c;
        
        this.showNotification(`Загружен пример: ${randomExample.a}x² + ${randomExample.b}x + ${randomExample.c} = 0`);
    }
    
    solveEquation() {
        const a = parseFloat(this.aInput.value);
        const b = parseFloat(this.bInput.value);
        const c = parseFloat(this.cInput.value);
        
        if (isNaN(a) || isNaN(b) || isNaN(c)) {
            this.showError();
            return;
        }
        
        if (Math.abs(a) < 1e-10) {
            this.showError('Коэффициент a не может быть равен нулю');
            return;
        }
        
        this.hideError();
        this.showLoading();
        
        // Имитация загрузки для лучшего UX
        setTimeout(() => {
            try {
                const solution = EquationSolver.solve(a, b, c);
                EquationSolver.saveToHistory(solution);
                this.updateHistoryCount();
                this.displaySolution(solution);
                
            } catch (error) {
                this.showError(error.message);
            } finally {
                this.hideLoading();
            }
        }, 500);
    }
    
    showError(message = 'Введите все коэффициенты') {
        this.errorMessage.innerHTML = `<i class="fas fa-exclamation-circle"></i> ${message}`;
        this.errorMessage.style.display = 'block';
        this.solutionContainer.style.display = 'none';
        
        setTimeout(() => {
            this.hideError();
        }, 5000);
    }
    
    hideError() {
        this.errorMessage.style.display = 'none';
    }
    
    showLoading() {
        this.loadingContainer.style.display = 'block';
        this.solutionContainer.style.display = 'none';
    }
    
    hideLoading() {
        this.loadingContainer.style.display = 'none';
    }
    
    displaySolution(solution) {
        let html = '';
        
        // Шаг 1: Вычисление дискриминанта
        html += `
            <div class="solution-step">
                <div class="step-title">
                    <i class="fas fa-calculator"></i> Шаг 1: Вычисляем дискриминант
                </div>
                <div class="step-content">
                    ${solution.discriminantFormula}<br>
                    D = ${solution.discriminant}
                </div>
            </div>
        `;
        
        // Шаг 2: Анализ дискриминанта
        html += `
            <div class="solution-step">
                <div class="step-title">
                    <i class="fas fa-chart-bar"></i> Шаг 2: Анализируем дискриминант
                </div>
                <div class="step-content">
                    ${solution.message}
                </div>
            </div>
        `;
        
        // Шаг 3: Вычисление корней (если есть формульные шаги)
        if (solution.formulaSteps && solution.formulaSteps.length > 0) {
            html += `
                <div class="solution-step">
                    <div class="step-title">
                        <i class="fas fa-square-root-alt"></i> Шаг 3: Вычисляем корни
                    </div>
                    <div class="step-content">
            `;
            
            solution.formulaSteps.forEach(step => {
                html += `${step.formula}<br>`;
                if (step.value) {
                    html += `= ${step.value}<br>`;
                }
            });
            
            html += `</div></div>`;
        }
        
        // Финальный ответ
        html += `
            <div class="final-solution">
        `;
        
        if (solution.type === 'complex') {
            html += `x₁ = ${solution.roots[0]}<br>x₂ = ${solution.roots[1]}`;
        } else if (solution.type === 'single') {
            html += `x<sub>1</sub> = x<sub>2</sub> = ${solution.roots[0]}`;
        } else {
            html += `x<sub>1</sub> = ${solution.roots[0]}<br>x<sub>2</sub> = ${solution.roots[1]}`;
        }
        
        html += `</div>`;
        
        this.solutionContent.innerHTML = html;
        this.solutionContainer.style.display = 'block';
        
        this.solutionContainer.scrollIntoView({ behavior: 'smooth' });
    }
    
    copySolution() {
        const solutionText = this.getSolutionText();
        
        navigator.clipboard.writeText(solutionText)
            .then(() => {
                this.showNotification('Решение скопировано в буфер обмена!');
            })
            .catch(err => {
                console.error('Ошибка копирования: ', err);
                this.showNotification('Не удалось скопировать решение', 'error');
            });
    }
    
    getSolutionText() {
        const a = this.aInput.value;
        const b = this.bInput.value;
        const c = this.cInput.value;
        
        let text = `Решение квадратного уравнения:\n`;
        text += `${a}x² + ${b}x + ${c} = 0\n\n`;
        
        const solutionContent = this.solutionContent.textContent;
        text += solutionContent;
        
        return text;
    }
    
    displayHistory() {
        const history = EquationSolver.getHistory();
        this.updateHistoryCount();
        
        if (history.length === 0) {
            this.historyList.style.display = 'none';
            this.emptyHistory.style.display = 'block';
            return;
        }
        
        this.emptyHistory.style.display = 'none';
        this.historyList.style.display = 'grid';
        
        let html = '';
        
        history.forEach((item, index) => {
            let rootsHtml = '';
            
            if (item.type === 'complex') {
                rootsHtml = `x₁ = ${item.roots[0]}, x₂ = ${item.roots[1]}`;
            } else if (item.type === 'single') {
                rootsHtml = `x₁ = x₂ = ${item.roots[0]}`;
            } else {
                rootsHtml = `x₁ = ${item.roots[0]}, x₂ = ${item.roots[1]}`;
            }
            
            html += `
                <div class="history-item" data-id="${item.id}">
                    <div class="history-equation">
                        <strong>${item.equation}</strong>
                        <span class="history-date">${item.date}</span>
                    </div>
                    <div class="history-discriminant">
                        D = ${item.discriminant}
                    </div>
                    <div class="history-roots">
                        ${rootsHtml}
                    </div>
                </div>
            `;
        });
        
        this.historyList.innerHTML = html;
        
        // Добавляем обработчики клика на элементы истории
        document.querySelectorAll('.history-item').forEach(item => {
            item.addEventListener('click', (e) => {
                const id = parseInt(item.dataset.id);
                const history = EquationSolver.getHistory();
                const historyItem = history.find(h => h.id === id);
                
                if (historyItem) {
                    this.loadFromHistory(historyItem);
                    this.showPage('home');
                }
            });
        });
    }
    
    loadFromHistory(item) {
        this.aInput.value = item.a;
        this.bInput.value = item.b;
        this.cInput.value = item.c;
        
        setTimeout(() => {
            this.solveEquation();
        }, 100);
    }
    
    updateHistoryCount() {
        const history = EquationSolver.getHistory();
        this.historyCount.textContent = history.length;
    }
    
    clearHistory() {
        const history = EquationSolver.getHistory();
        if (history.length === 0) {
            this.showNotification('История уже пуста');
            return;
        }
        
        if (confirm('Вы уверены, что хотите очистить всю историю поиска?')) {
            EquationSolver.clearHistory();
            this.displayHistory();
            this.showNotification('История очищена');
        }
    }
    
    exportHistory() {
        const history = EquationSolver.getHistory();
        
        if (history.length === 0) {
            this.showNotification('Нет данных для экспорта');
            return;
        }
        
        const dataStr = EquationSolver.exportHistory();
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(dataBlob);
        
        const link = document.createElement('a');
        link.href = url;
        link.download = `quadratic_equations_history_${new Date().toISOString().slice(0,10)}.json`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        URL.revokeObjectURL(url);
        
        this.showNotification(`Экспортировано ${history.length} уравнений`);
    }
    
    showNotification(message, type = 'success') {
        this.notification.textContent = message;
        this.notification.style.display = 'flex';
        
        if (type === 'error') {
            this.notification.style.backgroundColor = '#e74c3c';
        } else if (type === 'warning') {
            this.notification.style.backgroundColor = '#f39c12';
        } else {
            this.notification.style.backgroundColor = '#2ecc71';
        }
        
        setTimeout(() => {
            this.notification.style.display = 'none';
        }, 3000);
    }
}

// Инициализация приложения
document.addEventListener('DOMContentLoaded', () => {
    const app = new QuadraticEquationApp();
    window.app = app;
});