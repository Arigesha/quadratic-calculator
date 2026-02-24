/**
 * Модуль для решения квадратных уравнений
 */

 class EquationSolver {
    
    /**
     * Решает квадратное уравнение ax² + bx + c = 0
     */
    static solve(a, b, c) {
        if (Math.abs(a) < 1e-10) {
            throw new Error('Коэффициент a не может быть равен нулю');
        }
        
        // Форматирование чисел для обычного отображения (без скобок)
        const formatNumber = (num) => {
            if (Math.abs(num) < 1e-10) return '0';
            if (Math.abs(Math.round(num) - num) < 1e-10) {
                return Math.round(num).toString();
            }
            return Math.round(num * 1000000) / 1000000;
        };
        
        // Форматирование числа для вставки в произведение или знаменатель:
        // если число отрицательное, заключаем его в скобки
        const formatForMultiplication = (num) => {
            const str = formatNumber(num);
            if (num < 0) return `(${str})`;
            return str;
        };
        
        // Вычисляем дискриминант
        const discriminant = b * b - 4 * a * c;
        const sqrtDiscriminant = Math.sqrt(Math.abs(discriminant));
        
        const aFormatted = formatNumber(a);
        const bFormatted = formatNumber(b);
        const cFormatted = formatNumber(c);
        const discValue = formatNumber(discriminant);
        
        // Для формул с умножением используем обёртку отрицательных чисел
        const aMult = formatForMultiplication(a);
        const bMult = formatForMultiplication(b);
        const cMult = formatForMultiplication(c);
        
        // Формула дискриминанта с правильными скобками для отрицательных a и c
        const discriminantFormula = `D = b² - 4ac = (${bFormatted})² - 4 × ${aMult} × ${cMult}`;
        
        let solution = {
            a: aFormatted,
            b: bFormatted,
            c: cFormatted,
            discriminant: discValue,
            discriminantValue: discriminant,
            discriminantFormula: discriminantFormula,
            type: '',
            roots: [],
            formulaSteps: [],
            finalRoots: []
        };
        
        // Анализ дискриминанта
        if (discriminant < 0) {
            solution.type = 'complex';
            solution.message = 'D < 0 ⇒ уравнение имеет два комплексных корня';
            
            const realPart = -b / (2 * a);
            const imaginaryPart = sqrtDiscriminant / (2 * a);
            
            const root1 = `${formatNumber(realPart)} + ${formatNumber(imaginaryPart)}i`;
            const root2 = `${formatNumber(realPart)} - ${formatNumber(imaginaryPart)}i`;
            
            solution.roots = [root1, root2];
            solution.finalRoots = [`x₁ = ${root1}`, `x₂ = ${root2}`];
            
        } else if (Math.abs(discriminant) < 1e-10) {
            solution.type = 'single';
            solution.message = 'D = 0 ⇒ уравнение имеет один корень (два совпадающих)';
            
            const root = -b / (2 * a);
            const rootFormatted = formatNumber(root);
            
            solution.roots = [rootFormatted];
            // В формуле для одного корня используем aMult для знаменателя
            solution.formulaSteps = [{
                formula: `x = -b / (2a) = ${formatForMultiplication(-b)} / (2 × ${aMult})`,
                value: rootFormatted
            }];
            solution.finalRoots = [`x₁ = x₂ = ${rootFormatted}`];
            
        } else {
            solution.type = 'real';
            solution.message = 'D > 0 ⇒ уравнение имеет два различных действительных корня';
            
            const root1 = (-b + sqrtDiscriminant) / (2 * a);
            const root2 = (-b - sqrtDiscriminant) / (2 * a);
            
            const root1Formatted = formatNumber(root1);
            const root2Formatted = formatNumber(root2);
            
            // Для формул используем formatForMultiplication для -b и a
            const minusB = formatForMultiplication(-b);
            const sqrtDFormatted = formatNumber(sqrtDiscriminant);
            
            solution.roots = [root1Formatted, root2Formatted];
            solution.formulaSteps = [
                {
                    formula: `x₁ = (-b + √D) / (2a) = (${minusB} + ${sqrtDFormatted}) / (2 × ${aMult})`,
                    value: root1Formatted
                },
                {
                    formula: `x₂ = (-b - √D) / (2a) = (${minusB} - ${sqrtDFormatted}) / (2 × ${aMult})`,
                    value: root2Formatted
                }
            ];
            solution.finalRoots = [`x₁ = ${root1Formatted}`, `x₂ = ${root2Formatted}`];
        }
        
        return solution;
    }
    
    /**
     * Сохраняет решение в историю
     */
    static saveToHistory(solution) {
        let history = JSON.parse(localStorage.getItem('quadraticHistory') || '[]');
        
        const historyEntry = {
            id: Date.now(),
            timestamp: new Date().toISOString(),
            date: new Date().toLocaleString('ru-RU'),
            a: solution.a,
            b: solution.b,
            c: solution.c,
            discriminant: solution.discriminant,
            discriminantValue: solution.discriminantValue,
            roots: solution.roots,
            type: solution.type,
            equation: `${solution.a}x² + ${solution.b}x + ${solution.c} = 0`
        };
        
        history.unshift(historyEntry);
        
        if (history.length > 100) {
            history = history.slice(0, 100);
        }
        
        localStorage.setItem('quadraticHistory', JSON.stringify(history));
    }
    
    /**
     * Получает историю решений
     */
    static getHistory() {
        return JSON.parse(localStorage.getItem('quadraticHistory') || '[]');
    }
    
    /**
     * Очищает историю решений
     */
    static clearHistory() {
        localStorage.removeItem('quadraticHistory');
    }
    
    /**
     * Экспортирует историю в JSON
     */
    static exportHistory() {
        const history = this.getHistory();
        return JSON.stringify(history, null, 2);
    }
}