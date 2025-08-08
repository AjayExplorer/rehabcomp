let moodChart;
let selectedMood = null;

document.addEventListener('DOMContentLoaded', function() {
    loadUserData();
    loadDailyQuote();
    loadMoodHistory();
    setupEventListeners();
});

async function loadUserData() {
    try {
        const response = await fetch('/auth/me');
        if (response.ok) {
            const data = await response.json();
            document.getElementById('username').textContent = data.user.username;
            
            // Calculate days active
            const joinDate = new Date(data.user.joinDate);
            const today = new Date();
            const daysActive = Math.floor((today - joinDate) / (1000 * 60 * 60 * 24)) + 1;
            document.getElementById('daysActive').textContent = daysActive;
            
            // Get latest assessment result
            if (data.user.assessmentResults && data.user.assessmentResults.length > 0) {
                const latest = data.user.assessmentResults[data.user.assessmentResults.length - 1];
                document.getElementById('currentLevel').textContent = latest.level;
            }
        } else {
            window.location.href = '/login';
        }
    } catch (error) {
        console.error('Error loading user data:', error);
    }
}

async function loadDailyQuote() {
    try {
        const response = await fetch('/api/quote');
        if (response.ok) {
            const data = await response.json();
            document.getElementById('dailyQuote').textContent = data.quote;
        }
    } catch (error) {
        console.error('Error loading quote:', error);
    }
}

async function loadMoodHistory() {
    try {
        const response = await fetch('/api/mood-history');
        if (response.ok) {
            const data = await response.json();
            displayMoodChart(data.moodHistory);
            calculateAverageMood(data.moodHistory);
        }
    } catch (error) {
        console.error('Error loading mood history:', error);
    }
}

function displayMoodChart(moodHistory) {
    const ctx = document.getElementById('moodChart').getContext('2d');
    
    // Prepare data for the last 7 days
    const last7Days = [];
    const moodData = [];
    const today = new Date();
    
    for (let i = 6; i >= 0; i--) {
        const date = new Date(today);
        date.setDate(date.getDate() - i);
        last7Days.push(date.toLocaleDateString('en', { weekday: 'short' }));
        
        // Find mood for this date
        const mood = moodHistory.find(entry => {
            const entryDate = new Date(entry.date);
            return entryDate.toDateString() === date.toDateString();
        });
        
        moodData.push(mood ? mood.mood : null);
    }
    
    if (moodChart) {
        moodChart.destroy();
    }
    
    moodChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: last7Days,
            datasets: [{
                label: 'Mood Level',
                data: moodData,
                borderColor: '#6366f1',
                backgroundColor: 'rgba(99, 102, 241, 0.1)',
                borderWidth: 3,
                fill: true,
                tension: 0.4,
                pointBackgroundColor: '#6366f1',
                pointBorderColor: '#ffffff',
                pointBorderWidth: 2,
                pointRadius: 6
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    max: 5,
                    ticks: {
                        stepSize: 1,
                        color: '#64748b'
                    },
                    grid: {
                        color: 'rgba(100, 116, 139, 0.2)'
                    }
                },
                x: {
                    ticks: {
                        color: '#64748b'
                    },
                    grid: {
                        color: 'rgba(100, 116, 139, 0.2)'
                    }
                }
            }
        }
    });
}

function calculateAverageMood(moodHistory) {
    if (moodHistory.length === 0) {
        document.getElementById('averageMood').textContent = '-';
        return;
    }
    
    const sum = moodHistory.reduce((acc, entry) => acc + entry.mood, 0);
    const average = (sum / moodHistory.length).toFixed(1);
    document.getElementById('averageMood').textContent = average;
}

function setupEventListeners() {
    // Enter key in chat input
    document.getElementById('chatInput').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            sendMessage();
        }
    });
}

function showMoodModal() {
    const modal = new bootstrap.Modal(document.getElementById('moodModal'));
    modal.show();
}

function selectMood(mood) {
    selectedMood = mood;
    
    // Update visual selection
    document.querySelectorAll('.mood-option').forEach(option => {
        option.classList.remove('selected');
    });
    document.querySelector(`[data-mood="${mood}"]`).classList.add('selected');
    
    // Submit mood after selection
    setTimeout(submitMood, 500);
}

async function submitMood() {
    if (!selectedMood) return;
    
    try {
        const response = await fetch('/api/mood', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ mood: selectedMood }),
        });
        
        if (response.ok) {
            const modal = bootstrap.Modal.getInstance(document.getElementById('moodModal'));
            modal.hide();
            
            // Show success message
            showNotification('Mood tracked successfully!', 'success');
            
            // Reload mood history
            loadMoodHistory();
            selectedMood = null;
        } else {
            const data = await response.json();
            showNotification(data.error || 'Error tracking mood', 'error');
        }
    } catch (error) {
        showNotification('Network error. Please try again.', 'error');
    }
}

function toggleChatbot() {
    const modal = new bootstrap.Modal(document.getElementById('chatbotModal'));
    modal.show();
}

function sendMessage() {
    const input = document.getElementById('chatInput');
    const message = input.value.trim();
    
    if (!message) return;
    
    const chatMessages = document.getElementById('chatMessages');
    
    // Add user message
    chatMessages.innerHTML += `
        <div class="chat-message user-message">
            <strong>You:</strong> ${message}
        </div>
    `;
    
    input.value = '';
    
    // Simple chatbot responses
    setTimeout(() => {
        const responses = [
            "Thank you for sharing. How are you feeling about that?",
            "That sounds challenging. Remember that every step forward counts, no matter how small.",
            "I understand. Have you tried any of the coping strategies we discussed?",
            "Your feelings are valid. Recovery is a journey, not a destination.",
            "That's great progress! Keep up the good work.",
            "Consider talking to a counselor if you're struggling with these feelings.",
            "Have you completed your daily tasks today?",
            "Remember to practice self-compassion during difficult times.",
            "What's one small thing you can do today to take care of yourself?",
            "I'm here to support you. What would be most helpful right now?"
        ];
        
        const randomResponse = responses[Math.floor(Math.random() * responses.length)];
        
        chatMessages.innerHTML += `
            <div class="chat-message bot-message">
                <strong>Support Bot:</strong> ${randomResponse}
            </div>
        `;
        
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }, 1000);
    
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function showNotification(message, type) {
    const notification = document.createElement('div');
    notification.className = `alert alert-${type === 'success' ? 'success' : 'danger'} alert-dismissible fade show position-fixed`;
    notification.style.cssText = 'top: 20px; right: 20px; z-index: 9999; min-width: 300px;';
    notification.innerHTML = `
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.remove();
    }, 5000);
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