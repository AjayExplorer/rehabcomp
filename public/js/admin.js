document.addEventListener('DOMContentLoaded', function() {
    loadStats();
});

async function loadStats() {
    try {
        const response = await fetch('/api/admin/stats');
        if (response.ok) {
            const data = await response.json();
            displayStats(data);
            createChart(data.levelDistribution);
        } else {
            console.error('Error loading stats');
        }
    } catch (error) {
        console.error('Network error:', error);
    }
}

function displayStats(data) {
    document.getElementById('totalUsers').textContent = data.totalUsers;
    document.getElementById('recentUsers').textContent = data.recentUsers;
    document.getElementById('lowCount').textContent = data.levelDistribution.lowCount;
    document.getElementById('moderateCount').textContent = data.levelDistribution.moderateCount;
    document.getElementById('highCount').textContent = data.levelDistribution.highCount;
}

function createChart(levelDistribution) {
    const ctx = document.getElementById('riskChart').getContext('2d');
    
    new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Low Risk', 'Moderate Risk', 'High Risk'],
            datasets: [{
                data: [
                    levelDistribution.lowCount,
                    levelDistribution.moderateCount,
                    levelDistribution.highCount
                ],
                backgroundColor: [
                    '#10b981',
                    '#f59e0b',
                    '#ef4444'
                ],
                borderColor: [
                    '#059669',
                    '#d97706',
                    '#dc2626'
                ],
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        color: '#f8fafc',
                        padding: 20
                    }
                }
            }
        }
    });
}