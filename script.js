const API_KEY = "3cec58d53de077ff22b29e8cd2fefd3b";

const tempEl = document.getElementById("temp");
const descEl = document.getElementById("desc");
const placeEl = document.getElementById("place");
const forecastEl = document.getElementById("forecast");

let todaySpeech = "";
let weekSpeech = "";

/* SEARCH */
document.getElementById("search").onclick = () => {
  const city = document.getElementById("city").value.trim();
  if(city) getCity(city);
};

/* GPS */
document.getElementById("gps").onclick = () => {
  navigator.geolocation.getCurrentPosition(pos => {
    getByCoords(pos.coords.latitude, pos.coords.longitude);
  });
};

function getCity(city){
  fetch(`https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric`)
    .then(r => r.json())
    .then(data => {
      updateToday(data);
      getForecast(data.coord.lat, data.coord.lon);
    });
}

function getByCoords(lat, lon){
  fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`)
    .then(r => r.json())
    .then(data => {
      updateToday(data);
      getForecast(lat, lon);
    });
}

function updateToday(data){
  tempEl.innerText = Math.round(data.main.temp) + "°C";
  descEl.innerText = data.weather[0].description.toUpperCase();
  placeEl.innerText = data.name + ", " + data.sys.country;

  todaySpeech = `
Today in ${data.name}, temperature is ${Math.round(data.main.temp)} degrees Celsius.
Weather is ${data.weather[0].description}.
Humidity ${data.main.humidity} percent.
Wind speed ${data.wind.speed} meters per second.
  `;
}

function getForecast(lat, lon){
  fetch(`https://api.openweathermap.org/data/2.5/onecall?lat=${lat}&lon=${lon}&exclude=current,minutely,hourly,alerts&appid=${API_KEY}&units=metric`)
    .then(r => r.json())
    .then(data => showForecast(data));
}

function showForecast(data){
  forecastEl.innerHTML = "";
  weekSpeech = "Here is the 7-day weather forecast. ";

  data.daily.slice(0,7).forEach(day=>{
    const date = new Date(day.dt*1000);
    const name = date.toLocaleDateString("en-US",{weekday:"long"});
    const feeling = describeDay(day.weather[0].main);

    forecastEl.innerHTML += `
      <div class="day">
        <b>${name}</b><br>
        ${Math.round(day.temp.day)}°C<br>
        ${day.weather[0].main}<br>
        <small>${feeling}</small>
      </div>
    `;

    weekSpeech += `
On ${name}, temperature will be ${Math.round(day.temp.day)} degrees Celsius.
Weather will be ${day.weather[0].description}. ${feeling}. `;
  });
}

function describeDay(main){
  if(main==="Rain") return "Rainy day, carry umbrella.";
  if(main==="Clear") return "Sunny and pleasant.";
  if(main==="Clouds") return "Cloudy but calm.";
  if(main==="Thunderstorm") return "Stormy, stay safe.";
  if(main==="Snow") return "Cold and snowy.";
  return "Normal weather conditions.";
}

/* VOICE BUTTONS */
document.getElementById("voiceToday").onclick = () => speak(todaySpeech);
document.getElementById("voiceWeek").onclick = () => speak(weekSpeech);

function speak(text){
  if(!text) return alert("Search city first");
  const msg = new SpeechSynthesisUtterance(text);
  msg.lang = "en-US";
  speechSynthesis.speak(msg);
}
