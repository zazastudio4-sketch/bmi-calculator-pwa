// BMI Calculator App
let isMetric = true;

// DOM Elements
const heightInput = document.getElementById('height');
const weightInput = document.getElementById('weight');
const calculateBtn = document.getElementById('calculateBtn');
const resultDiv = document.getElementById('result');
const bmiNumber = document.getElementById('bmiNumber');
const bmiCategory = document.getElementById('bmiCategory');
const bmiIndicator = document.getElementById('bmiIndicator');
const healthTip = document.getElementById('healthTip');
const historyList = document.getElementById('historyList');
const clearHistoryBtn = document.getElementById('clearHistory');
const unitMetricBtn = document.getElementById('unitMetric');
const unitImperialBtn = document.getElementById('unitImperial');

// Initialize
loadHistory();

// Event Listeners
calculateBtn.addEventListener('click', calculateBMI);
clearHistoryBtn.addEventListener('click', clearHistory);
unitMetricBtn.addEventListener('click', () => setUnit('metric'));
unitImperialBtn.addEventListener('click', () => setUnit('imperial'));

// Allow Enter key to calculate
heightInput.addEventListener('keypress', (e) => { if(e.key === 'Enter') calculateBMI(); });
weightInput.addEventListener('keypress', (e) => { if(e.key === 'Enter') calculateBMI(); });

function setUnit(unit) {
    isMetric = unit === 'metric';
    
    if (isMetric) {
        unitMetricBtn.classList.add('active');
        unitImperialBtn.classList.remove('active');
        heightInput.placeholder = '170';
        weightInput.placeholder = '70';
        document.querySelector('.input-group:nth-child(1) label').textContent = 'Height (cm)';
        document.querySelector('.input-group:nth-child(2) label').textContent = 'Weight (kg)';
    } else {
        unitImperialBtn.classList.add('active');
        unitMetricBtn.classList.remove('active');
        heightInput.placeholder = '5\'9" or 69';
        weightInput.placeholder = '154';
        document.querySelector('.input-group:nth-child(1) label').textContent = 'Height (inches)';
        document.querySelector('.input-group:nth-child(2) label').textContent = 'Weight (lbs)';
    }
    
    heightInput.value = '';
    weightInput.value = '';
    resultDiv.classList.add('hidden');
}

function calculateBMI() {
    let height = parseFloat(heightInput.value);
    let weight = parseFloat(weightInput.value);
    
    if (!height || !weight) {
        showNotification('Please enter both height and weight');
        return;
    }
    
    let bmi;
    
    if (isMetric) {
        // Metric: kg / (m * m)
        bmi = weight / Math.pow(height / 100, 2);
    } else {
        // Imperial: (lbs / (in * in)) * 703
        bmi = (weight / Math.pow(height, 2)) * 703;
    }
    
    bmi = Math.round(bmi * 10) / 10; // Round to 1 decimal
    
    displayResult(bmi, height, weight);
    saveToHistory(bmi, height, weight);
}

function displayResult(bmi, height, weight) {
    resultDiv.classList.remove('hidden');
    
    bmiNumber.textContent = bmi;
    
    // Remove previous classes
    bmiCategory.classList.remove('underweight', 'normal', 'overweight', 'obese');
    
    let category;
    let tip;
    let color;
    
    if (bmi < 18.5) {
        category = 'Underweight';
        bmiCategory.classList.add('underweight');
        tip = 'Consider consulting a nutritionist to develop a healthy weight gain plan.';
        color = '#fc8181';
    } else if (bmi >= 18.5 && bmi < 25) {
        category = 'Normal Weight';
        bmiCategory.classList.add('normal');
        tip = 'Great job! Maintain your healthy lifestyle with balanced diet and exercise.';
        color = '#68d391';
    } else if (bmi >= 25 && bmi < 30) {
        category = 'Overweight';
        bmiCategory.classList.add('overweight');
        tip = 'Small changes in diet and increased activity can help reach a healthy weight.';
        color = '#f6e05e';
    } else {
        category = 'Obese';
        bmiCategory.classList.add('obese');
        tip = 'Consider speaking with a healthcare provider for personalized guidance.';
        color = '#fc8181';
    }
    
    bmiCategory.textContent = category;
    healthTip.textContent = '💡 ' + tip;
    
    // Position indicator on bar (maps BMI 15-40 to 0-100%)
    const percentage = Math.min(Math.max(((bmi - 15) / 25) * 100, 0), 100);
    bmiIndicator.style.left = percentage + '%';
    bmiIndicator.style.borderColor = color;
    
    // Scroll to result
    resultDiv.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function saveToHistory(bmi, height, weight) {
    let history = JSON.parse(localStorage.getItem('bmiHistory') || '[]');
    
    const entry = {
        bmi: bmi,
        height: height,
        weight: weight,
        unit: isMetric ? 'metric' : 'imperial',
        date: new Date().toLocaleString('en-US', { 
            month: 'short', 
            day: 'numeric', 
            hour: '2-digit', 
            minute: '2-digit' 
        })
    };
    
    history.unshift(entry);
    if (history.length > 20) history = history.slice(0, 20); // Keep last 20
    
    localStorage.setItem('bmiHistory', JSON.stringify(history));
    renderHistory();
}

function loadHistory() {
    renderHistory();
}

function renderHistory() {
    const history = JSON.parse(localStorage.getItem('bmiHistory') || '[]');
    
    if (history.length === 0) {
        historyList.innerHTML = '<p class="no-history">No calculations yet</p>';
        clearHistoryBtn.classList.add('hidden');
        return;
    }
    
    clearHistoryBtn.classList.remove('hidden');
    
    let html = '';
    history.forEach(item => {
        const unitLabel = item.unit === 'metric' ? 'kg' : 'lbs';
        const heightLabel = item.unit === 'metric' ? 'cm' : 'in';
        
        let categoryClass = '';
        if (item.bmi < 18.5) categoryClass = 'underweight';
        else if (item.bmi < 25) categoryClass = 'normal';
        else if (item.bmi < 30) categoryClass = 'overweight';
        else categoryClass = 'obese';
        
        html += `
            <div class="history-item">
                <div>
                    <span class="bmi">${item.bmi}</span>
                    <span class="${categoryClass}" style="font-size: 12px; margin-left: 8px;">
                        ${item.height}${heightLabel}, ${item.weight}${unitLabel}
                    </span>
                </div>
                <span class="date">${item.date}</span>
            </div>
        `;
    });
    
    historyList.innerHTML = html;
}

function clearHistory() {
    if (confirm('Clear all history?')) {
        localStorage.removeItem('bmiHistory');
        renderHistory();
    }
}

function showNotification(message) {
    // Simple notification using alert for now
    // In a real app, you might want a custom toast notification
    alert(message);
}

// Prevent double-tap zoom on mobile
let lastTouchEnd = 0;
document.addEventListener('touchend', (e) => {
    const now = Date.now();
    if (now - lastTouchEnd <= 300) {
        e.preventDefault();
    }
    lastTouchEnd = now;
}, false);
