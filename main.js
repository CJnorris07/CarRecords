let allRecords = [];
let currentUnit = 'kmh';
let currentFilter = 'all';
let currentSort = 'speed';
let searchQuery = '';
const recordsList = document.getElementById('records-list');
const searchInput = document.getElementById('search');
const filterButtons = document.querySelectorAll('.filters button');
const unitButtons = document.querySelectorAll('.units button');
const sortLinks = document.querySelectorAll('.sort-link');
const sectionTitle = document.querySelector('.records h2');
const sortTitles = {
  speed: 'Рейтинг по максимальной скорости',
  accel: 'Рейтинг по разгону 0-60 миль/ч',
  lap: 'Рекорды времени круга (Нюрбургринг)'
};
function parseSeconds(str) {
  if (!str) return Infinity;
  const num = parseFloat(str.replace(',', '.'));
  return isNaN(num) ? Infinity : num;
}
function parseLapTime(str) {
  if (!str) return Infinity;
  const match = str.match(/(\d+):(\d+(?:\.\d+)?)/);
  if (!match) return Infinity;
  return parseInt(match[1], 10) * 60 + parseFloat(match[2]);
}
async function loadRecords() {
  try {
    const response = await fetch('data.json');
    if (!response.ok) {
      throw new Error('Ошибка загрузки базы данных');
    }
    allRecords = await response.json();
    renderRecords();
  } catch (error) {
    recordsList.innerHTML = `
      <div class="empty-message">
        Не удалось загрузить базу рекордов. Убедитесь, что сайт запущен через локальный сервер (Live Server).
      </div>
    `;
    console.error(error);
  }
}
function renderRecords() {
  const filtered = allRecords.filter((car) => {
    const matchesCategory = currentFilter === 'all' || car.category === currentFilter;
    const matchesLap = currentSort !== 'lap' || Boolean(car.lapTime);
    const query = searchQuery.toLowerCase();
    const matchesSearch =
      car.name.toLowerCase().includes(query) ||
      car.driver.toLowerCase().includes(query) ||
      car.location.toLowerCase().includes(query);
    return matchesCategory && matchesLap && matchesSearch;
  });
  filtered.sort((a, b) => {
    if (currentSort === 'speed') {
      return b.speedKmh - a.speedKmh;
    }
    if (currentSort === 'accel') {
      return parseSeconds(a.zeroToSixty) - parseSeconds(b.zeroToSixty);
    }
    if (currentSort === 'lap') {
      return parseLapTime(a.lapTime) - parseLapTime(b.lapTime);
    }
    return 0;
  });
  if (sectionTitle) {
    sectionTitle.textContent = sortTitles[currentSort];
  }
  recordsList.innerHTML = '';
  if (filtered.length === 0) {
    recordsList.innerHTML = `
      <div class="empty-message">
        По вашему запросу рекордов не найдено. Попробуйте изменить параметры поиска.
      </div>
    `;
    return;
  }
  filtered.forEach((car) => {
    const speedValue = currentUnit === 'kmh' ? car.speedKmh : car.speedMph;
    const speedLabel = currentUnit === 'kmh' ? 'КМ/Ч' : 'М/Ч';
    const badgeClass = car.verified ? 'card-badge' : 'card-badge unverified';
    const badgeText = car.verified ? 'FIA / официально' : 'Расчетный / 1-way';
    let mainMetricHtml = `${speedValue} <span>${speedLabel}</span>`;
    if (currentSort === 'accel') {
      mainMetricHtml = `${car.zeroToSixty} <span>0–60 MPH</span>`;
    } else if (currentSort === 'lap' && car.lapTime) {
      const pureTime = car.lapTime.split(' ')[0];
      mainMetricHtml = `${pureTime} <span>КРУГ</span>`;
    }
    const lapTimeHtml = car.lapTime ? `<li>Время круга: <strong>${car.lapTime}</strong></li>` : '';
    const card = document.createElement('article');
    card.className = 'card';
    card.innerHTML = `
      <div class="card-img-wrap">
        <img src="${car.image}" alt="${car.name}" onerror="this.style.display='none'">
        <span class="${badgeClass}">${badgeText}</span>
      </div>

      <div class="card-body">
        <div>
          <div class="card-category">${car.categoryLabel} • ${car.year}</div>
          <h3 class="card-title">${car.name}</h3>
        </div>

        <div class="card-speed">
          ${mainMetricHtml}
        </div>

        <ul class="card-specs">
          <li>Макс. скорость: <strong>${speedValue} ${speedLabel}</strong></li>
          <li>Разгон 0–60 миль/ч: <strong>${car.zeroToSixty}</strong></li>
          ${lapTimeHtml}
          <li>Пилот: <strong>${car.driver}</strong></li>
        </ul>

        <a href="car.html?id=${car.id}" class="card-link">Подробнее о рекорде</a>
      </div>
    `;
    recordsList.appendChild(card);
  });
}
sortLinks.forEach((link) => {
  link.addEventListener('click', (e) => {
    e.preventDefault();
    sortLinks.forEach((l) => l.classList.remove('active'));
    link.classList.add('active');
    currentSort = link.dataset.sort;
    renderRecords();
  });
});
unitButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    unitButtons.forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    currentUnit = btn.dataset.unit;
    renderRecords();
  });
});
filterButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    filterButtons.forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    currentFilter = btn.dataset.filter;
    renderRecords();
  });
});
searchInput.addEventListener('input', e => {
  searchQuery = e.target.value.trim();
  renderRecords();
});
loadRecords();