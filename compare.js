let allCars = [];
let currentUnit = 'kmh';

const select1 = document.getElementById('car-select-1');
const select2 = document.getElementById('car-select-2');
const resultContainer = document.getElementById('compare-result');
const unitButtons = document.querySelectorAll('.units button');

async function initCompare() {
    try {
        const response = await fetch('data.json');
        allCars = await response.json();

        if (allCars.length < 2) {
            resultContainer.innerHTML = '<div class="empty-message">В базе недостаточно автомобилей для сравнения.</div>';
            return;
        }

        allCars.forEach((car, index) => {
            const option1 = new Option(`${car.name} (${car.year})`, car.id);
            const option2 = new Option(`${car.name} (${car.year})`, car.id);
            select1.add(option1);
            select2.add(option2);
        });

        select1.selectedIndex = allCars.length > 1 ? 1 : 0;
        select2.selectedIndex = allCars.length > 2 ? 2 : 1;

        renderComparison();
    } catch (error) {
        resultContainer.innerHTML = '<div class="empty-message">Ошибка загрузки базы данных. Запустите сайт через Live Server.</div>';
        console.error(error);
    }
}

function parseSeconds(str) {
    if (!str) return Infinity;
    const num = parseFloat(str.replace(',', '.'));
    return isNaN(num) ? Infinity : num;
}

function renderComparison() {
    const car1 = allCars.find((c) => c.id === select1.value);
    const car2 = allCars.find((c) => c.id === select2.value);

    if (!car1 || !car2) return;

    const speed1 = currentUnit === 'kmh' ? car1.speedKmh : car1.speedMph;
    const speed2 = currentUnit === 'kmh' ? car2.speedKmh : car2.speedMph;
    const unitLabel = currentUnit === 'kmh' ? 'КМ/Ч' : 'М/Ч';

    const speed1Win = speed1 > speed2 ? 'winner' : '';
    const speed2Win = speed2 > speed1 ? 'winner' : '';

    const bar1 = Math.min((car1.speedKmh / 1228) * 100, 100);
    const bar2 = Math.min((car2.speedKmh / 1228) * 100, 100);

    const acc1 = parseSeconds(car1.zeroToSixty);
    const acc2 = parseSeconds(car2.zeroToSixty);
    const acc1Win = acc1 < acc2 ? 'winner' : '';
    const acc2Win = acc2 < acc1 ? 'winner' : '';

    resultContainer.innerHTML = `
    <!-- Карточки выбранных машин -->
    <div class="compare-cards">
      <article class="compare-car-card">
        <img src="${car1.image}" alt="${car1.name}" onerror="this.style.display='none'">
        <div class="compare-car-info">
          <div class="card-category">${car1.categoryLabel} • ${car1.year}</div>
          <h2><a href="car.html?id=${car1.id}" style="color: inherit; text-decoration: none;">${car1.name}</a></h2>
        </div>
      </article>

      <article class="compare-car-card">
        <img src="${car2.image}" alt="${car2.name}" onerror="this.style.display='none'">
        <div class="compare-car-info">
          <div class="card-category">${car2.categoryLabel} • ${car2.year}</div>
          <h2><a href="car.html?id=${car2.id}" style="color: inherit; text-decoration: none;">${car2.name}</a></h2>
        </div>
      </article>
    </div>

    <!-- Таблица характеристик -->
    <table class="compare-table">
      <tbody>
        <tr>
          <td class="${speed1Win}">
            <div class="speed-highlight">${speed1} <small style="font-family: 'Montserrat', sans-serif; font-size: 0.9rem;">${unitLabel}</small></div>
            <div class="bar-wrap"><div class="bar-fill" style="width: ${bar1}%"></div></div>
          </td>
          <th>Максимальная скорость</th>
          <td class="${speed2Win}">
            <div class="speed-highlight">${speed2} <small style="font-family: 'Montserrat', sans-serif; font-size: 0.9rem;">${unitLabel}</small></div>
            <div class="bar-wrap"><div class="bar-fill" style="width: ${bar2}%"></div></div>
          </td>
        </tr>
        <tr>
          <td class="${acc1Win}">${car1.zeroToSixty || '—'}</td>
          <th>Разгон 0–60 миль/ч</th>
          <td class="${acc2Win}">${car2.zeroToSixty || '—'}</td>
        </tr>
        <tr>
          <td>${car1.lapTime || 'Нет замера'}</td>
          <th>Время круга</th>
          <td>${car2.lapTime || 'Нет замера'}</td>
        </tr>
        <tr>
          <td>${car1.power || '—'}</td>
          <th>Силовая установка</th>
          <td>${car2.power || '—'}</td>
        </tr>
        <tr>
          <td>${car1.weight || '—'}</td>
          <th>Снаряженная масса</th>
          <td>${car2.weight || '—'}</td>
        </tr>
        <tr>
          <td>${car1.driver} (${car1.year})</td>
          <th>Пилот и год</th>
          <td>${car2.driver} (${car2.year})</td>
        </tr>
        <tr>
          <td>${car1.verified ? 'FIA / Официально' : 'Расчетный / 1-Way'}</td>
          <th>Статус рекорда</th>
          <td>${car2.verified ? 'FIA / Официально' : 'Расчетный / 1-Way'}</td>
        </tr>
      </tbody>
    </table>
  `;
}

select1.addEventListener('change', renderComparison);
select2.addEventListener('change', renderComparison);

unitButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
        unitButtons.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        currentUnit = btn.dataset.unit;
        renderComparison();
    });
});

initCompare();