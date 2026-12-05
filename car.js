let currentCar = null;
let currentUnit = 'kmh';

const detailsContainer = document.getElementById('car-details');
const unitButtons = document.querySelectorAll('.units button');
const params = new URLSearchParams(window.location.search);
const carId = params.get('id');

async function loadCarDetails() {
  if (!carId) {
    showError('Автомобиль не выбран. Вернитесь на главную страницу и выберите рекорд.');
    return;
  }
  try {
    const response = await fetch('data.json');
    const records = await response.json();
    currentCar = records.find((item) => item.id === carId);
    if (!currentCar) {
      showError('Запись с таким идентификатором не найдена в базе данных.');
      return;
    }
    document.title = `${currentCar.name} — Рекорд скорости | CarRecords`;
    renderCarPage();
  } catch (error) {
    showError('Ошибка загрузки данных. Убедитесь, что проект запущен через локальный сервер.');
    console.error(error);
  }
}

function renderCarPage() {
  const speedValue = currentUnit === 'kmh' ? currentCar.speedKmh : currentCar.speedMph;
  const speedLabel = currentUnit === 'kmh' ? 'КМ/Ч' : 'MPH';
  const statusText = currentCar.verified
    ? 'Официально подтверждено (FIA / Сертификация)'
    : 'Расчетная скорость / Заезд в 1 сторону';

  const lapRow = currentCar.lapTime
    ? `<tr><th>Лучшее время круга</th><td>${currentCar.lapTime}</td></tr>`
    : '';
  detailsContainer.innerHTML = `
    <section class="car-hero">
      <div class="car-photo">
        <img src="${currentCar.image}" alt="${currentCar.name}" onerror="this.parentElement.innerHTML='Фото автомобиля (${currentCar.name})'">
      </div>

      <div class="car-summary">
        <div>
          <div class="card-category">${currentCar.categoryLabel} • ${currentCar.year}</div>
          <h1>${currentCar.name}</h1>
        </div>

        <div class="car-main-stat">
          <div class="stat-label">Максимальная скорость</div>
          <div class="stat-value">${speedValue} <span>${speedLabel}</span></div>
        </div>

        <p class="car-description">${currentCar.description}</p>

        <a href="${currentCar.videoUrl}" target="_blank" rel="noopener noreferrer" class="video-btn">
          Смотреть видео заезда
        </a>
      </div>
    </section>
    <section class="specs-section">
      <h2>Технические характеристики и протокол рекорда</h2>
      <table class="specs-table">
        <tbody>
          <tr>
            <th>Пилот</th>
            <td>${currentCar.driver}</td>
          </tr>
          <tr>
            <th>Дата фиксации</th>
            <td>${currentCar.date}</td>
          </tr>
          <tr>
            <th>Место / Трасса</th>
            <td>${currentCar.location}</td>
          </tr>
          <tr>
            <th>Статус рекорда</th>
            <td>${statusText}</td>
          </tr>
          <tr>
            <th>Разгон 0–60 миль/ч</th>
            <td>${currentCar.zeroToSixty}</td>
          </tr>
          ${lapRow}
          <tr>
            <th>Силовая установка</th>
            <td>${currentCar.power}</td>
          </tr>
          <tr>
            <th>Снаряженная масса</th>
            <td>${currentCar.weight}</td>
          </tr>
        </tbody>
      </table>
    </section>
  `;
}

function showError(message) {
  detailsContainer.innerHTML = `
    <div class="empty-message">
      <p style="margin-bottom: 16px;">${message}</p>
      <a href="index.html" class="card-link">Вернуться к списку рекордов</a>
    </div>
  `;
}

unitButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    unitButtons.forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    currentUnit = btn.dataset.unit;
    if (currentCar) {
      renderCarPage();
    }
  });
});

loadCarDetails();
