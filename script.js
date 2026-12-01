import { getEachMovieHTML, handleCardClick, observeSynopses } from './shared.js';

const searchInput = document.getElementById('search-input');
const runSearchBtn = document.getElementById('go-search-btn');
const moviesContainer = document.getElementById('movies-container');
const exploringContainer = document.getElementById('exploring-container');
const main = document.getElementById('main');

searchInput.addEventListener('focus', () => {
  runSearchBtn.style.display = 'block';
});

searchInput.addEventListener('blur', () => {
  setTimeout(() => { runSearchBtn.style.display = 'none'; }, 200);
});

async function getAllMoviesHTML() {
  const query = encodeURIComponent(searchInput.value.trim());
  const response = await fetch(`https://www.omdbapi.com/?apikey=e05d7e9c&s=${query}`);
  const data = await response.json();

  if (data.Response === 'False') {
    return '<p>Nothing there :(</p>';
  }

  const movieArrHTML = await Promise.all(data.Search.map(async (movie) => {
    const r = await fetch(`https://www.omdbapi.com/?apikey=e05d7e9c&i=${movie.imdbID}`);
    return getEachMovieHTML(await r.json());
  }));

  return movieArrHTML.join('');
}

async function renderMovies() {
  exploringContainer.style.display = 'none';
  main.style.gap = '0';
  moviesContainer.innerHTML = await getAllMoviesHTML();
  observeSynopses(moviesContainer);
}

moviesContainer.addEventListener('click', handleCardClick);
runSearchBtn.addEventListener('click', renderMovies);

searchInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    renderMovies();
    searchInput.blur();
  }
});