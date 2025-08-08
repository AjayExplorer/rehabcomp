document.addEventListener('DOMContentLoaded', function() {
    loadResults();
});

async function loadResults() {
    try {
        // First try to get from sessionStorage (just submitted)
        let resultData = sessionStorage.getItem('assessmentResult');
        
        if (resultData) {
            resultData = JSON.parse(resultData);
            sessionStorage.removeItem('assessmentResult');
        } else {
            // Otherwise fetch from API
            const response = await fetch('/api/results');
            if (response.ok) {
                resultData = await response.json();
            } else {
                window.location.href = '/questionnaire';
                return;
            }
        }
        
        displayResults(resultData);
        loadRecommendations(resultData.level);
        
    } catch (error) {
        console.error('Error loading results:', error);
        alert('Error loading results. Please try again.');
    }
}

function displayResults(data) {
    const container = document.getElementById('resultsContent');
    const { score, level, percentage } = data;
    
    let levelClass, message, icon;
    
    switch(level) {
        case 'Low':
            levelClass = 'result-low';
            icon = 'bi-check-circle';
            message = 'Your assessment indicates a low level of concern. You\'re showing healthy patterns and good self-awareness.';
            break;
        case 'Moderate':
            levelClass = 'result-moderate';
            icon = 'bi-exclamation-triangle';
            message = 'Your assessment indicates some areas that could benefit from attention and support. This is a great time to develop healthier habits.';
            break;
        case 'High':
            levelClass = 'result-high';
            icon = 'bi-exclamation-circle';
            message = 'Your assessment indicates areas that would benefit significantly from support and intervention. Remember, seeking help is a sign of strength.';
            break;
    }
    
    container.innerHTML = `
        <div class="result-badge ${levelClass} rounded-3 p-4 mb-4">
            <i class="bi ${icon} display-2 mb-3"></i>
            <h2>${level} Level</h2>
            <p class="lead mb-0">Score: ${score}/50 (${Math.round(percentage)}%)</p>
        </div>
        <div class="result-message">
            <p class="fs-5">${message}</p>
            <p class="text-muted">
                Based on your responses, we've curated personalized resources to support your journey. 
                Explore the tabs below for videos, tips, and daily tasks tailored to your needs.
            </p>
        </div>
    `;
}

function loadRecommendations(level) {
    loadVideos(level);
    loadTips(level);
    loadTasks(level);
}

function loadVideos(level) {
    const container = document.getElementById('videosContainer');
    let videos;
    
    switch(level) {
        case 'Low':
            videos = [
                {
                    title: 'Maintaining Healthy Habits',
                    description: 'Tips for sustaining positive lifestyle choices',
                    thumbnail: 'https://images.pexels.com/photos/3757954/pexels-photo-3757954.jpeg?auto=compress&cs=tinysrgb&w=400',
                    url: 'https://youtu.be/Upghj4qIZhE?si=5s_PFdEE86RcA-qm'
                },
                {
                    title: 'Mindfulness for Students',
                    description: 'Simple meditation techniques for busy students',
                    thumbnail: 'https://images.pexels.com/photos/3760072/pexels-photo-3760072.jpeg?auto=compress&cs=tinysrgb&w=400',
                    url: 'https://youtu.be/Upghj4qIZhE?si=5s_PFdEE86RcA-qm'
                },
                {
                    title: 'Building Resilience',
                    description: 'Strategies to handle stress and challenges',
                    thumbnail: 'https://images.pexels.com/photos/3757942/pexels-photo-3757942.jpeg?auto=compress&cs=tinysrgb&w=400',
                    url: 'https://youtu.be/Upghj4qIZhE?si=5s_PFdEE86RcA-qm'
                }
            ];
            break;
        case 'Moderate':
            videos = [
                {
                    title: 'Understanding Addiction',
                    description: 'Educational content about addiction and recovery',
                    thumbnail: 'https://images.pexels.com/photos/5699456/pexels-photo-5699456.jpeg?auto=compress&cs=tinysrgb&w=400',
                    url: 'https://youtu.be/Upghj4qIZhE?si=5s_PFdEE86RcA-qm'
                },
                {
                    title: 'Coping Strategies',
                    description: 'Healthy ways to manage stress and triggers',
                    thumbnail: 'https://images.pexels.com/photos/4056535/pexels-photo-4056535.jpeg?auto=compress&cs=tinysrgb&w=400',
                    url: 'https://youtu.be/Upghj4qIZhE?si=5s_PFdEE86RcA-qm'
                },
                {
                    title: 'Building Support Networks',
                    description: 'The importance of connection in recovery',
                    thumbnail: 'https://images.pexels.com/photos/3184360/pexels-photo-3184360.jpeg?auto=compress&cs=tinysrgb&w=400',
                    url: 'https://youtu.be/Upghj4qIZhE?si=5s_PFdEE86RcA-qm'
                }
            ];
            break;
        case 'High':
            videos = [
                {
                    title: 'Crisis Support Resources',
                    description: 'Immediate help and professional resources',
                    thumbnail: 'https://images.pexels.com/photos/4101143/pexels-photo-4101143.jpeg?auto=compress&cs=tinysrgb&w=400',
                    url: 'https://youtu.be/Upghj4qIZhE?si=5s_PFdEE86RcA-qm'
                },
                {
                    title: 'Recovery Success Stories',
                    description: 'Inspiring journeys of recovery and hope',
                    thumbnail: 'https://images.pexels.com/photos/3184291/pexels-photo-3184291.jpeg?auto=compress&cs=tinysrgb&w=400',
                    url: 'https://youtu.be/Upghj4qIZhE?si=5s_PFdEE86RcA-qm'
                },
                {
                    title: 'Professional Treatment Options',
                    description: 'Understanding different therapy approaches',
                    thumbnail: 'https://images.pexels.com/photos/4101143/pexels-photo-4101143.jpeg?auto=compress&cs=tinysrgb&w=400',
                    url: 'https://youtu.be/Upghj4qIZhE?si=5s_PFdEE86RcA-qm'
                }
            ];
            break;
    }
    
    container.innerHTML = videos.map(video => `
        <div class="col-md-4 mb-4">
            <div class="card video-card h-100">
                <img src="${video.thumbnail}" class="card-img-top" alt="${video.title}" style="height: 200px; object-fit: cover;">
                <div class="card-body d-flex flex-column">
                    <h6 class="card-title">${video.title}</h6>
                    <p class="card-text text-muted flex-grow-1">${video.description}</p>
                    <a href="${video.url}" target="_blank" class="btn btn-primary btn-sm">
                        <i class="bi bi-play-circle me-1"></i> Watch Video
                    </a>
                </div>
            </div>
        </div>
    `).join('');
}

function loadTips(level) {
    const container = document.getElementById('tipsContainer');
    let tips;
    
    switch(level) {
        case 'Low':
            tips = [
                'Practice daily mindfulness for 5-10 minutes',
                'Maintain a consistent sleep schedule',
                'Stay connected with friends and family',
                'Engage in regular physical activity',
                'Set healthy boundaries with technology',
                'Practice gratitude journaling'
            ];
            break;
        case 'Moderate':
            tips = [
                'Identify your personal triggers',
                'Develop a daily routine and stick to it',
                'Practice deep breathing exercises',
                'Seek support from trusted friends or family',
                'Consider joining a support group',
                'Limit exposure to triggering environments'
            ];
            break;
        case 'High':
            tips = [
                'Reach out to a mental health professional',
                'Consider intensive outpatient programs',
                'Remove access to harmful substances/behaviors',
                'Build a crisis support plan',
                'Focus on basic self-care (eating, sleeping)',
                'Consider involving family in your recovery'
            ];
            break;
    }
    
    container.innerHTML = tips.map(tip => `
        <div class="col-md-6 mb-3">
            <div class="card bg-darker border-0 h-100">
                <div class="card-body d-flex align-items-center">
                    <i class="bi bi-lightbulb-fill text-warning me-3 fs-4"></i>
                    <p class="mb-0">${tip}</p>
                </div>
            </div>
        </div>
    `).join('');
}

function loadTasks(level) {
    const container = document.getElementById('tasksContainer');
    let tasks;
    
    switch(level) {
        case 'Low':
            tasks = [
                'Take a 10-minute walk outdoors',
                'Write down 3 things you\'re grateful for',
                'Connect with a friend or family member',
                'Practice a hobby you enjoy',
                'Do one act of kindness for someone else',
                'Read something inspirational'
            ];
            break;
        case 'Moderate':
            tasks = [
                'Identify one trigger and plan how to avoid it',
                'Practice a 5-minute breathing exercise',
                'Write in a journal about your feelings',
                'Reach out to one person in your support network',
                'Complete one small, achievable goal',
                'Avoid high-risk situations for the day'
            ];
            break;
        case 'High':
            tasks = [
                'Contact a counselor or therapist',
                'Remove one item that triggers your habit',
                'Ask someone to be your accountability partner',
                'Research local support groups',
                'Practice basic self-care (shower, eat, sleep)',
                'Write down your reasons for wanting to change'
            ];
            break;
    }
    
    container.innerHTML = tasks.map((task, index) => `
        <div class="col-md-6 mb-3">
            <div class="card bg-darker border-0 h-100">
                <div class="card-body">
                    <div class="d-flex align-items-center mb-2">
                        <div class="badge bg-primary rounded-pill me-3">${index + 1}</div>
                        <h6 class="mb-0">Daily Task</h6>
                    </div>
                    <p class="mb-3">${task}</p>
                    <button class="btn btn-success btn-sm" onclick="completeTask(this)">
                        <i class="bi bi-check-circle me-1"></i> Mark Complete
                    </button>
                </div>
            </div>
        </div>
    `).join('');
}

function completeTask(button) {
    button.innerHTML = '<i class="bi bi-check-circle-fill me-1"></i> Completed!';
    button.disabled = true;
    button.classList.replace('btn-success', 'btn-outline-success');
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