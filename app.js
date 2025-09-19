// ================= DADOS =================
const monthlyLabels = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
const monthlyValues = [420, 480, 530, 500, 610, 700, 740, 680, 720, 760, 800, 860];

const donutData = {
    labels: ['Consumíveis', 'Medicamentos', 'EPI', 'Manutenção'],
    values: [45, 25, 20, 10]
};

const ordersData = [
    { id: 'PO-1001', user: 'Ana', items: 3, status: 'Concluído', date: '2025-09-10' },
    { id: 'PO-1002', user: 'Bruno', items: 1, status: 'Pendente', date: '2025-09-11' },
    { id: 'PO-1003', user: 'Carla', items: 5, status: 'Em processo', date: '2025-09-11' },
    { id: 'PO-1004', user: 'Daniel', items: 2, status: 'Concluído', date: '2025-09-12' }
];

const activitiesData = [
    { text: 'Ana iniciou retirada #PO-1001', time: '2m' },
    { text: 'Estoque de Agulha Tipo 1 baixo', time: '12m' },
    { text: 'Bruno solicitou 1x Seringa 5ml', time: '1h' }
];

let barChartInstance;

// ================= CORES DA MARCA DASA =================
const DASA_COLORS = {
    darkBlue: '#0D274D',
    redAccent: '#EF4123',
    lightBlueAccent: '#5AC3E5',
    success: '#28A745',
    gray: '#6C757D'
};

// ================= RENDERIZAÇÃO DOS GRÁFICOS =================
function initCharts() {
    // Gráfico de Barras (Retiradas Mensais)
    const ctxBar = document.getElementById('barChart').getContext('2d');
    barChartInstance = new Chart(ctxBar, {
        type: 'bar',
        data: {
            labels: monthlyLabels,
            datasets: [{
                label: 'Retiradas',
                data: monthlyValues,
                backgroundColor: (context) => {
                    const i = context.dataIndex;
                    return i >= monthlyValues.length - 2 ? DASA_COLORS.redAccent : DASA_COLORS.lightBlueAccent;
                },
                borderRadius: 6,
                barThickness: 20
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
                x: { grid: { display: false }, ticks: { color: 'rgba(255,255,255,0.7)' } },
                y: { grid: { color: 'rgba(255,255,255,0.1)' }, ticks: { color: 'rgba(255,255,255,0.7)' }, beginAtZero: true }
            }
        }
    });

    // Gráfico de Donut (Distribuição)
    const ctxDonut = document.getElementById('donutChart').getContext('2d');
    const donut = new Chart(ctxDonut, {
        type: 'doughnut',
        data: {
            labels: donutData.labels,
            datasets: [{
                data: donutData.values,
                backgroundColor: [DASA_COLORS.lightBlueAccent, DASA_COLORS.success, DASA_COLORS.redAccent, DASA_COLORS.gray],
                hoverOffset: 8,
                borderWidth: 0
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: '70%',
            plugins: { legend: { display: false } }
        }
    });

    // Legenda customizada para o Gráfico de Donut
    const legend = document.getElementById('legend');
    legend.innerHTML = '';
    donutData.labels.forEach((label, i) => {
        const color = donut.data.datasets[0].backgroundColor[i];
        const value = donutData.values[i];
        
        const legendItem = document.createElement('span');
        legendItem.className = 'legend-item d-flex align-items-center';

        const swatch = document.createElement('span');
        swatch.className = 'legend-item-swatch';
        swatch.style.backgroundColor = color;

        legendItem.appendChild(swatch);
        legendItem.append(`${label} `);

        const small = document.createElement('small');
        small.className = 'text-white ms-auto';
        small.textContent = `${value}%`;

        legendItem.appendChild(small);
        legend.appendChild(legendItem);
    });
}

// ================= RENDERIZAÇÃO DE DADOS (SEGURA) =================
function renderOrders(orders) {
    const tbody = document.getElementById('ordersTable');
    tbody.innerHTML = '';
    
    const statusBadges = {
        'Concluído': 'bg-success',
        'Pendente': 'bg-warning text-dark',
        'Em processo': 'bg-info text-dark'
    };

    orders.forEach(o => {
        const tr = document.createElement('tr');
        const badgeClass = statusBadges[o.status] || 'bg-secondary';
        
        // Células criadas com textContent para segurança
        tr.innerHTML = `
          <td><strong></strong></td>
          <td></td>
          <td></td>
          <td><span class="badge ${badgeClass}"></span></td>
          <td class="text-white-50"></td>
          <td><button class="btn btn-sm btn-outline-light">Ver</button></td>
        `;
        
        tr.cells[0].firstElementChild.textContent = o.id;
        tr.cells[1].textContent = o.user;
        tr.cells[2].textContent = o.items;
        tr.cells[3].firstElementChild.textContent = o.status;
        tr.cells[4].textContent = o.date;
        
        tbody.appendChild(tr);
    });
}

function renderActivities(activities) {
    const list = document.getElementById('activityList');
    list.innerHTML = '';
    activities.forEach(a => {
        const li = document.createElement('li');
        li.className = 'list-group-item bg-transparent text-white';
        
        const container = document.createElement('div');
        container.className = 'd-flex justify-content-between';

        const textDiv = document.createElement('div');
        textDiv.textContent = a.text;

        const timeSmall = document.createElement('small');
        timeSmall.className = 'text-white-50';
        timeSmall.textContent = a.time;

        container.append(textDiv, timeSmall);
        li.appendChild(container);
        list.appendChild(li);
    });
}

// ================= INTERAÇÕES =================
function attachInteractions() {
    document.getElementById('exportCsv').addEventListener('click', (e) => {
        e.preventDefault();
        let csv = 'Pedido,Usuário,Itens,Status,Data\n';
        ordersData.forEach(o => {
            csv += `${o.id},${o.user},${o.items},${o.status},${o.date}\n`;
        });
        
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'pedidos.csv';
        a.click();
        URL.revokeObjectURL(url);
    });

    document.getElementById('refreshData').addEventListener('click', (e) => {
        e.preventDefault();
        const lastValueIndex = monthlyValues.length - 1;
        monthlyValues[lastValueIndex] += Math.round(Math.random() * 40 - 10);
        
        barChartInstance.data.datasets[0].data = monthlyValues;
        barChartInstance.update();
    });
}

// ================= INICIALIZAÇÃO =================
document.addEventListener('DOMContentLoaded', () => {
    initCharts();
    renderOrders(ordersData);
    renderActivities(activitiesData);
    attachInteractions();
});