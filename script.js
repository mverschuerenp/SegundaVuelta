const candidates = [
    { name: "Franco Parisi", votes: 2552649 },
    { name: "Johannes Kaiser", votes: 1804773 },
    { name: "Evelyn Matthei", votes: 1613797 },
    { name: "Harold Mayne-Nicholls", votes: 163273 },
    { name: "Marco Enríquez-Ominami", votes: 154850 },
    { name: "Eduardo Artés", votes: 86041 }
];

const fixedCandidates = {
    jara: { name: "Jeannette Jara", votes: 3476615 },
    kast: { name: "José Antonio Kast", votes: 3097717 }
};

const totalVotes = 12949715; // Sum of all votes

// State to track slider values (0 to 100)
// 0 = Left = Jara
// 100 = Right = Kast
let sliderState = {};

function formatNumber(num) {
    return new Intl.NumberFormat('es-CL').format(Math.round(num));
}

function formatPercent(num) {
    return num.toLocaleString('es-CL', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + '%';
}

function init() {
    const slidersList = document.getElementById('sliders-list');

    candidates.forEach((c, index) => {
        sliderState[index] = 50; // Start at 50%

        const item = document.createElement('div');
        item.className = 'slider-item';
        item.innerHTML = `
            <div class="slider-header">
                <div class="slider-name">
                    <span>${c.name}</span>
                </div>
                <div class="slider-votes">${formatNumber(c.votes)} votos</div>
            </div>
            <div class="range-wrapper">
                <input type="range" min="0" max="100" value="50" data-index="${index}" id="slider-${index}">
            </div>
            <div class="slider-labels">
                <span class="to-jara"><span id="val-jara-${index}">50</span>% a Jara</span>
                <span class="to-kast"><span id="val-kast-${index}">50</span>% a Kast</span>
            </div>
        `;
        slidersList.appendChild(item);
    });

    // Add event listeners
    document.querySelectorAll('input[type=range]').forEach(input => {
        input.addEventListener('input', (e) => {
            const index = e.target.dataset.index;
            const val = parseInt(e.target.value);
            sliderState[index] = val;

            // Update label text
            // val is 0 (Jara) to 100 (Kast)
            const valToKast = val;
            const valToJara = 100 - val;

            document.getElementById(`val-jara-${index}`).textContent = valToJara;
            document.getElementById(`val-kast-${index}`).textContent = valToKast;

            // Update slider track background dynamically
            updateSliderBackground(e.target, val);

            calculate();
        });
        // Initialize background
        updateSliderBackground(input, 50);
    });

    calculate();
}

function updateSliderBackground(input, val) {
    const jaraColor = getComputedStyle(document.documentElement).getPropertyValue('--jara-color').trim();
    const kastColor = getComputedStyle(document.documentElement).getPropertyValue('--kast-color').trim();

    // Interpolate color for the track
    const c1 = hexToRgb(jaraColor);
    const c2 = hexToRgb(kastColor);

    // val is 0 (Jara) -> 100 (Kast)
    const ratio = val / 100;
    const r = Math.round(c1.r * (1 - ratio) + c2.r * ratio);
    const g = Math.round(c1.g * (1 - ratio) + c2.g * ratio);
    const b = Math.round(c1.b * (1 - ratio) + c2.b * ratio);
    const trackColor = `rgba(${r}, ${g}, ${b}, 0.3)`; // Semi-transparent track

    // Dynamic Track Color (Solid but changing)
    input.style.background = `linear-gradient(to right, ${trackColor} 0%, ${trackColor} 100%)`;
}

function hexToRgb(hex) {
    var shorthandRegex = /^#?([a-f\d])([a-f\d])([a-f\d])$/i;
    hex = hex.replace(shorthandRegex, function (m, r, g, b) {
        return r + r + g + g + b + b;
    });

    var result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16)
    } : { r: 0, g: 0, b: 0 };
}

function calculate() {
    let jaraTotal = fixedCandidates.jara.votes;
    let kastTotal = fixedCandidates.kast.votes;

    candidates.forEach((c, index) => {
        // Slider 0 (Left) = Jara. Slider 100 (Right) = Kast.
        // So % to Kast = val / 100.
        // % to Jara = 1 - (val / 100).
        const percentToKast = sliderState[index] / 100;
        const percentToJara = 1 - percentToKast;

        const votesToJara = c.votes * percentToJara;
        const votesToKast = c.votes * percentToKast;

        jaraTotal += votesToJara;
        kastTotal += votesToKast;
    });

    // Update UI
    const jaraPercent = (jaraTotal / totalVotes) * 100;
    const kastPercent = (kastTotal / totalVotes) * 100;

    document.getElementById('jara-votes').textContent = formatNumber(jaraTotal) + ' votos';
    document.getElementById('kast-votes').textContent = formatNumber(kastTotal) + ' votos';

    document.getElementById('jara-percent').textContent = formatPercent(jaraPercent);
    document.getElementById('kast-percent').textContent = formatPercent(kastPercent);

    // Update main progress bar
    document.getElementById('main-progress').style.width = `${jaraPercent}%`;

    // Highlight winner
    const jaraEl = document.querySelector('.candidate.jara');
    const kastEl = document.querySelector('.candidate.kast');

    // Simple opacity change to focus on winner
    if (jaraTotal > kastTotal) {
        jaraEl.style.opacity = '1';
        kastEl.style.opacity = '0.6';
    } else {
        jaraEl.style.opacity = '0.6';
        kastEl.style.opacity = '1';
    }
}

document.addEventListener('DOMContentLoaded', init);
