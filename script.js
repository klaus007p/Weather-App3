const apiKey = "100688a8d24e4a1ba0b121032262006";
const apiBaseUrl = `https://api.weatherapi.com/v1/forecast.json?key=${apiKey}&aqi=no&days=5`;

const searchForm = document.querySelector("#search-form");
const searchInput = document.querySelector("#search-input");


function getWeatherIcon(condition){
    const text = condition.toLowerCase();
    if(text.includes('sunny') || text.includes('clear')) return '☀️';
    if(text.includes('rain')) return '🌧️';
    if(text.includes('cloud')) return '☁️';
    if(text.includes('snow')) return '❄️';
    if(text.includes('storm')) return '⛈️';
    if(text.includes('wind')) return '⛈️';
    return '⛅';
}




async function checkWeather(city = 'Dehradun') {
    try {
        const response = await fetch(`${apiBaseUrl}&q=${encodeURIComponent(city)}`);
        if (!response.ok) throw new Error('City not found');
        const data = await response.json();

        
        document.querySelector('#city-name').innerHTML = data.location.name;
        document.querySelector('#temperature').innerHTML = `${data.current.temp_c}°C`;
        document.querySelector('#humidity').innerHTML = `${data.current.humidity}%`;
        document.querySelector('#wind-speed').innerHTML = `${data.current.wind_kph} km/h`;
        
        
        document.querySelector('#description').innerHTML = data.current.condition.text;
        document.querySelector('#feels-like').innerHTML = `${data.current.feelslike_c}°`;
        document.querySelector('#temp-high').innerHTML = `${data.forecast.forecastday[0].day.maxtemp_c}°`;
        document.querySelector('#temp-low').innerHTML = `${data.forecast.forecastday[0].day.mintemp_c}°`;
        document.querySelector('#uv-index').innerHTML = data.current.uv;
        document.querySelector('#visibility').innerHTML = `${data.current.vis_km}`;
        document.querySelector('#condition-tag').innerHTML = data.current.condition.text.toUpperCase();
        
        
        const dateTime = new Date(data.location.localtime);
        const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' };
        document.querySelector('#date-time').innerHTML = dateTime.toLocaleDateString('en-US', options);
        
        
        document.querySelector('#weather-icon').innerHTML = getWeatherIcon(data.current.condition.text);
        
        
        const hourlyContainer = document.querySelector('#hourly-forecast');
        const currentHour = new Date(data.location.localtime).getHours();
        const hourlyData = data.forecast.forecastday[0].hour.filter(h => new Date(h.time).getHours() >= currentHour).slice(0, 6);
        
        hourlyContainer.innerHTML = hourlyData.map(hour => {
            const time = new Date(hour.time);
            const displayTime = time.getHours() === currentHour ? 'Now' : `${time.getHours()}:00`;
            return `
                <div class="hourly-item flex flex-col items-center gap-1">
                    <span class="text-xs text-slate-400">${displayTime}</span>
                    <span class="text-lg">${getWeatherIcon(hour.condition.text)}</span>
                    <span class="text-sm font-medium">${Math.round(hour.temp_c)}°</span>
                </div>
            `;
        }).join('');
        
        
        const dailyContainer = document.querySelector('#daily-forecast');
        const dayNames = ['Today', 'Tomorrow', 'Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        
        dailyContainer.innerHTML = data.forecast.forecastday.map((day, index) => {
            const date = new Date(day.date);
            const dayName = index === 0 ? 'Today' : dayNames[date.getDay()] || date.toLocaleDateString('en-US', { weekday: 'short' });
            return `
                <li class="flex items-center justify-between py-2 text-sm">
                    <span class="text-slate-300 w-16">${dayName}</span>
                    <span class="text-lg">${getWeatherIcon(day.day.condition.text)}</span>
                    <span class="text-slate-400 w-24 text-right">${Math.round(day.day.maxtemp_c)}° / ${Math.round(day.day.mintemp_c)}°</span>
                </li>
            `;
        }).join('');
        
        document.querySelector('#status-message').classList.add('hidden');
    } catch (error) {
        document.querySelector('#status-message').innerHTML = '⚠️ ' + error.message;
        document.querySelector('#status-message').classList.remove('hidden');
    }
}


checkWeather('Dehradun');


searchForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const city = searchInput.value.trim();
    if (city) {
        checkWeather(city);
        searchInput.value = '';
    }
});
