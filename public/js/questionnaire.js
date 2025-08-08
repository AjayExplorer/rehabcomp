let questions = [];
let answers = [];
let currentQuestionIndex = 0;

document.addEventListener('DOMContentLoaded', function() {
    loadQuestionnaire();
});

async function loadQuestionnaire() {
    try {
        const response = await fetch('/api/questionnaire');
        const data = await response.json();
        
        if (response.ok) {
            questions = data.questions;
            document.getElementById('totalQuestions').textContent = questions.length;
            answers = new Array(questions.length).fill(null);
            displayQuestion();
        } else {
            if (response.status === 401) {
                window.location.href = '/login';
                return;
            }
            alert('Error loading questionnaire: ' + data.error);
        }
    } catch (error) {
        alert('Network error. Please try again.');
    }
}

function displayQuestion() {
    const container = document.getElementById('questionsContainer');
    const question = questions[currentQuestionIndex];
    
    container.innerHTML = `
        <div class="card-body p-4 animate-fade-in">
            <h4 class="mb-4">Question ${currentQuestionIndex + 1}</h4>
            <h5 class="mb-4">${question.question}</h5>
            <div class="options-container">
                ${question.options.map((option, index) => `
                    <button class="option-button ${answers[currentQuestionIndex] === option.value ? 'selected' : ''}" 
                            onclick="selectAnswer(${option.value})">
                        <div class="d-flex align-items-center">
                            <span class="me-3">${String.fromCharCode(65 + index)}</span>
                            <span>${option.text}</span>
                        </div>
                    </button>
                `).join('')}
            </div>
        </div>
    `;
    
    updateProgress();
    updateButtons();
}

function selectAnswer(value) {
    answers[currentQuestionIndex] = value;
    
    // Update button styles
    const buttons = document.querySelectorAll('.option-button');
    buttons.forEach(btn => btn.classList.remove('selected'));
    event.target.closest('.option-button').classList.add('selected');
    
    updateButtons();
}

function updateProgress() {
    const progress = ((currentQuestionIndex + 1) / questions.length) * 100;
    document.getElementById('progressBar').style.width = progress + '%';
    document.getElementById('currentQuestion').textContent = currentQuestionIndex + 1;
}

function updateButtons() {
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    const submitBtn = document.getElementById('submitBtn');
    
    prevBtn.disabled = currentQuestionIndex === 0;
    
    if (currentQuestionIndex === questions.length - 1) {
        nextBtn.style.display = 'none';
        submitBtn.style.display = 'inline-block';
        submitBtn.disabled = answers[currentQuestionIndex] === null;
    } else {
        nextBtn.style.display = 'inline-block';
        submitBtn.style.display = 'none';
        nextBtn.disabled = answers[currentQuestionIndex] === null;
    }
}

function nextQuestion() {
    if (currentQuestionIndex < questions.length - 1 && answers[currentQuestionIndex] !== null) {
        currentQuestionIndex++;
        displayQuestion();
    }
}

function previousQuestion() {
    if (currentQuestionIndex > 0) {
        currentQuestionIndex--;
        displayQuestion();
    }
}

async function submitAssessment() {
    // Check if all questions are answered
    if (answers.includes(null)) {
        alert('Please answer all questions before submitting.');
        return;
    }
    
    try {
        const response = await fetch('/api/assessment', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ answers }),
        });

        const data = await response.json();
        
        if (response.ok) {
            // Store results in sessionStorage for results page
            sessionStorage.setItem('assessmentResult', JSON.stringify(data));
            window.location.href = '/results';
        } else {
            alert('Error submitting assessment: ' + data.error);
        }
    } catch (error) {
        alert('Network error. Please try again.');
    }
}

// Logout function
async function logout() {
    try {
        const response = await fetch('/auth/logout', { method: 'POST' });
        if (response.ok) {
            window.location.href = '/';
        }
    } catch (error) {
        window.location.href = '/';
    }
}