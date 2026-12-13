/**
 * ChartJS Helpers for Admin Dashboard Analytics
 */

const dashboardCharts = {
    instances: {},

    // Destroy existing chart instance if it exists
    destroyChart(id) {
        if (this.instances[id]) {
            this.instances[id].destroy();
            delete this.instances[id];
        }
    },

    // 1. Ticket Trends Line Chart (3 datasets: Open, In Progress, Closed)
    renderTrends(canvasId, labels, dataObj, isDarkMode = false) {
        this.destroyChart(canvasId);
        const ctx = document.getElementById(canvasId);
        if (!ctx) return;

        const gridColor = isDarkMode ? '#243049' : '#f1f5f9';
        const textColor = isDarkMode ? '#94a3b8' : '#64748b';

        this.instances[canvasId] = new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [
                    {
                        label: 'Open',
                        data: dataObj.open || [],
                        borderColor: '#4f46e5', // Indigo/Blue
                        backgroundColor: '#4f46e5',
                        borderWidth: 2,
                        pointBackgroundColor: '#4f46e5',
                        pointRadius: 4,
                        pointHoverRadius: 6,
                        tension: 0.4,
                        fill: false
                    },
                    {
                        label: 'In Progress',
                        data: dataObj.in_progress || [],
                        borderColor: '#10b981', // Teal/Green
                        backgroundColor: '#10b981',
                        borderWidth: 2,
                        pointBackgroundColor: '#10b981',
                        pointRadius: 4,
                        pointHoverRadius: 6,
                        tension: 0.4,
                        fill: false
                    },
                    {
                        label: 'Closed',
                        data: dataObj.closed || [],
                        borderColor: '#ef4444', // Red
                        backgroundColor: '#ef4444',
                        borderWidth: 2,
                        pointBackgroundColor: '#ef4444',
                        pointRadius: 4,
                        pointHoverRadius: 6,
                        tension: 0.4,
                        fill: false
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: true,
                        position: 'top',
                        align: 'center',
                        labels: {
                            usePointStyle: true,
                            pointStyle: 'circle',
                            boxWidth: 8,
                            boxHeight: 8,
                            padding: 20,
                            color: textColor,
                            font: { family: 'Plus Jakarta Sans', size: 12, weight: '600' }
                        }
                    }
                },
                scales: {
                    x: {
                        grid: { display: false },
                        ticks: { color: textColor, font: { family: 'Plus Jakarta Sans', size: 11 } }
                    },
                    y: {
                        grid: { color: gridColor, drawTicks: false },
                        border: { dash: [5, 5] },
                        ticks: { 
                            color: textColor, 
                            font: { family: 'Plus Jakarta Sans', size: 11 },
                            precision: 0
                        }
                    }
                }
            }
        });
    },

    // 2. Category Distribution Doughnut
    renderCategories(canvasId, categoryData, isDarkMode = false) {
        this.destroyChart(canvasId);
        const ctx = document.getElementById(canvasId);
        if (!ctx) return;

        const labels = Object.keys(categoryData);
        const data = Object.values(categoryData);
        const textColor = isDarkMode ? '#f8fafc' : '#0f172a';

        const colors = [
            '#4f46e5', // Indigo
            '#10b981', // Green
            '#f59e0b', // Amber
            '#06b6d4', // Cyan
            '#ec4899', // Pink
            '#8b5cf6', // Purple
            '#64748b'  // Slate
        ];

        this.instances[canvasId] = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: labels,
                datasets: [{
                    data: data,
                    backgroundColor: colors.slice(0, labels.length),
                    borderWidth: isDarkMode ? 2 : 1,
                    borderColor: isDarkMode ? '#161f30' : '#ffffff'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            color: isDarkMode ? '#94a3b8' : '#64748b',
                            font: { family: 'Plus Jakarta Sans', size: 11 },
                            padding: 15
                        }
                    }
                },
                cutout: '70%'
            }
        });
    },

    // 3. Priority Distribution Doughnut Chart
    renderPriorities(canvasId, priorityData, isDarkMode = false) {
        this.destroyChart(canvasId);
        const ctx = document.getElementById(canvasId);
        if (!ctx) return;

        const order = ['Low', 'Medium', 'High', 'Critical'];
        const data = order.map(k => priorityData[k] || 0);
        const labels = order.map(k => `${k} (${priorityData[k] || 0})`);
        
        const colors = [
            '#4f46e5', // Low - Blue
            '#10b981', // Medium - Teal
            '#f59e0b', // High - Orange
            '#ef4444'  // Critical - Red
        ];

        const textColor = isDarkMode ? '#94a3b8' : '#64748b';

        this.instances[canvasId] = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: labels,
                datasets: [{
                    data: data,
                    backgroundColor: colors,
                    borderWidth: isDarkMode ? 2 : 1,
                    borderColor: isDarkMode ? '#161f30' : '#ffffff'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'right',
                        align: 'center',
                        labels: {
                            usePointStyle: true,
                            pointStyle: 'rectRounded',
                            boxWidth: 12,
                            boxHeight: 12,
                            color: textColor,
                            font: { family: 'Plus Jakarta Sans', size: 12, weight: '600' },
                            padding: 15
                        }
                    }
                },
                cutout: '70%'
            }
        });
    }
};
