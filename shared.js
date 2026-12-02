export const localStorageVariableNameWatchlist = 'watchlist';

const inWatchlistBtnText = '<button class="in-watchlist-btn">In Watchlist!</button>';
const removeBtnText = '<button class="remove-watchlist-btn"><span class="watchlist-btn-icon"><img class="plus-icon" src="./imgs/remove_icon.png" alt="add to watchlist button"></span>Remove</button>';
const addToWatchlistBtnText = '<button class="add-watchlist-btn"><span class="watchlist-btn-icon"><img class="remove-icon" src="./imgs/plus_icon.png" alt="add to watchlist button"></span>WatchList</button>';

export let watchlistIDsArr = JSON.parse(localStorage.getItem(localStorageVariableNameWatchlist)) || [];

function saveWatchlist() {
  localStorage.setItem(localStorageVariableNameWatchlist, JSON.stringify(watchlistIDsArr));
}

export function getEachMovieHTML(movie, isWatchlistPAge = false) {
  let watchlistBtnHTML = addToWatchlistBtnText;
  if(isWatchlistPAge){
    watchlistBtnHTML = removeBtnText;
  } else if(watchlistIDsArr.includes(movie.imdbID)){
    watchlistBtnHTML = inWatchlistBtnText;
  }

  const posterURL = (movie.Poster && movie.Poster !== 'N/A')
  ? movie.Poster
  :'./imgs/default-movie-icon.png';

  return `
    <li class="movie" data-movieid="${movie.imdbID}">
      <img class="movie-poster" src="${posterURL}" alt="" loading="lazy" onerror="this.onerror=null; this.src='./imgs/default-movie-icon.png'">
      <div class="movie-desc">
        <h3 class="movie-title">${movie.Title}<span class="stars">${movie.imdbRating}<img class="star-img" src="./imgs/star_icon.svg" alt="stars film rating"></span></h3>
        <div class="movie-option-container">
          <p class="movie-runtime">${movie.Runtime}</p>
          <p class="movie-genre">${movie.Genre}</p>
          ${watchlistBtnHTML}
        </div>
        <div class="synopsis-container">
          <p class="movie-synopsis movie-synopsis-short">${movie.Plot}</p>
          <button class="read-more-btn"> Read More</button>
        </div>
      </div>
    </li>
  `;
}

function updateReadMore(text) {
  const btn = text.parentElement.querySelector('.read-more-btn');

  const clampedHeight = text.clientHeight;

  text.style.display = 'block';
  text.style.webkitLineClamp = 'none';
  text.style.lineClamp = 'none';
  text.style.overflow = 'visible';
  const fullHeight = text.scrollHeight;

  text.style.display = '';
  text.style.webkitLineClamp = '';
  text.style.lineClamp = '';
  text.style.overflow = '';

  btn.style.display = fullHeight <= clampedHeight + 1 ? 'none' : '';
}

const synopsisObserver = new ResizeObserver(entries => {
  entries.forEach(entry => updateReadMore(entry.target));
});

export function observeSynopses(container) {
  synopsisObserver.disconnect();
  container.querySelectorAll('.movie-synopsis').forEach(el => synopsisObserver.observe(el));
}

function readMoreBtnClicked(btn) {
  const container = btn.closest('.synopsis-container');
  const text = container.querySelector('.movie-synopsis');
  text.classList.remove('movie-synopsis-short');
}

function addToWatchlist(btn) {
  const movieID = btn.closest('.movie').dataset.movieid;
  if (!watchlistIDsArr.includes(movieID)) {
    watchlistIDsArr.push(movieID);
    saveWatchlist();
  }
  btn.outerHTML = inWatchlistBtnText;
}

function removeFromWatchlist(btn) {
  const card = btn.closest('.movie');
  watchlistIDsArr = watchlistIDsArr.filter(id => id !== card.dataset.movieid);
  saveWatchlist();

  if (btn.closest('#watchlist-movies-container')) {
    card.nextElementSibling?.remove();
    card.remove();
  } else {
    btn.outerHTML = addToWatchlistBtnText;
  }
}

export function handleCardClick(e) {
  const addBtn = e.target.closest('.add-watchlist-btn');
  const inBtn = e.target.closest('.in-watchlist-btn');
  const removeBtn = e.target.closest('.remove-watchlist-btn');
  const readMoreBtn = e.target.closest('.read-more-btn');

  if (addBtn) addToWatchlist(addBtn);
  else if (inBtn || removeBtn) removeFromWatchlist(inBtn || removeBtn);
  else if (readMoreBtn) readMoreBtnClicked(readMoreBtn);
}