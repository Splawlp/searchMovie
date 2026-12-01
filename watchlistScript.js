import { localStorageVariableNameWatchlist, getEachMovieHTML, handleCardClick, observeSynopses } from './shared.js';

const movieContainer = document.getElementById('watchlist-movies-container');
const exploringContainer = document.getElementById('exploring-container');

async function renderWatchlist() {
  const ids = JSON.parse(localStorage.getItem(localStorageVariableNameWatchlist)) || [];
  if (ids.length === 0) return;

  exploringContainer.style.display = 'none';

  const html = await Promise.all(ids.map(async (id) => {
    const r = await fetch(`https://www.omdbapi.com/?apikey=e05d7e9c&i=${id}`);
    return getEachMovieHTML(await r.json());
  }));

  movieContainer.innerHTML = html.join('');
  observeSynopses(movieContainer);
}

movieContainer.addEventListener('click', handleCardClick);
renderWatchlist();