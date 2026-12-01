const searchInput = document.getElementById('search-input');
const runSearchBtn = document.getElementById('go-search-btn');
const moviesContainer = document.getElementById('movies-container')
const exploringContainer = document.getElementById('exploring-container');
const main = document.getElementById('main');

const inWatchlistBtnText = '<button class="in-watchlist-btn">In Watchlist!</button>';
const addToWatchlistBtnText = '<button class="add-watchlist-btn"><span class="add-watchlist-plus"><img class="plus-icon" src="./imgs/plus_icon.png" alt="add to watchlist button"></span>WatchList</button>';

const localStorageVariableNameWatchlist = 'watchlist';

let watchlistIDsArr = JSON.parse(localStorage.getItem(localStorageVariableNameWatchlist)) || [];

let searchingOptions = '';
let movieArr = [];

searchInput.addEventListener('focus', () => {
  runSearchBtn.style.display = 'block';
});

searchInput.addEventListener('blur', () => {
  setTimeout(()=>{runSearchBtn.style.display = 'none'}, 200)
});

function getEachMovieHTML(arrByMovieImdbID){
  let watchlistBtnInnerHTML = addToWatchlistBtnText;
  if(watchlistIDsArr.includes(arrByMovieImdbID.imdbID)){
    watchlistBtnInnerHTML = inWatchlistBtnText;
  }  
  return `
    <li class="movie" data-movieid="${arrByMovieImdbID.imdbID}">
      <img class="movie-poster" src="${arrByMovieImdbID.Poster}" alt="" loading="lazy">
      <div class="movie-desc">
        <h3 class="movie-title">${arrByMovieImdbID.Title}<span class="stars">${arrByMovieImdbID.imdbRating}<img class="star-img" src="./imgs/star_icon.svg" alt="stars film rating"></span></h3>
        <div class="movie-option-container">
          <p class="movie-runtime">${arrByMovieImdbID.Runtime}</p>
          <p class="movie-genre">${arrByMovieImdbID.Genre}</p>
          ${watchlistBtnInnerHTML}
        </div>
        <div class="synopsis-container">
          <p class="movie-synopsis movie-synopsis-short">${arrByMovieImdbID.Plot}</p>
          <button class="read-more-btn"> Read More</button>
        </div>
      </div>
    </li>
    <div class="horizontal-line"></div>
  `;
}

async function getAllMoviesHTML() {
  searchingOptions = searchInput.value.split(' ');
  const response = await fetch(`http://www.omdbapi.com/?i=tt3896198&apikey=e05d7e9c&s=${searchingOptions}`);
  const data = await response.json();
  movieArr = data.Search;

  if (data.Response === 'False') {
    return '<p>Nothing there :(</p>';
  }

  let movieArrHTML = await Promise.all(movieArr.map(async (movie) => {
    const response = await fetch(`http://www.omdbapi.com/?apikey=e05d7e9c&s&i=${movie.imdbID}`);
    const data = await response.json();
    console.log(data);
    return getEachMovieHTML(data);
  }))
  return movieArrHTML.join('');
};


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

async function renderMovies() {
  exploringContainer.style.display = 'none';
  main.style.gap = '0';
  moviesContainer.innerHTML = await getAllMoviesHTML();
  synopsisObserver.disconnect();
  moviesContainer.innerHTML = await getAllMoviesHTML();
  moviesContainer.querySelectorAll('.movie-synopsis').forEach(el => synopsisObserver.observe(el));
}

function watvhlistButtonClicked(btn){
  const movieID = btn.closest('.movie').dataset.movieid;
  const targetBtn = btn.closest('.add-watchlist-btn');
    if (!watchlistIDsArr.includes(movieID)) {
      watchlistIDsArr.push(movieID);
    }
  targetBtn.outerHTML = inWatchlistBtnText;

  localStorage.setItem(localStorageVariableNameWatchlist ,JSON.stringify(watchlistIDsArr));
}

function readMoreBtnClicked(btn){
  const container = btn.closest('.synopsis-container');
  const movieSynops = container.querySelector('.movie-synopsis');
  movieSynops.classList.remove('movie-synopsis-short');
}

function removeFromWatchlist(btn){
  const movieID = btn.closest('.movie').dataset.movieid;
  if (watchlistIDsArr.includes(movieID)) {
      watchlistIDsArr = watchlistIDsArr.filter(id => id !== movieID);
      localStorage.setItem(localStorageVariableNameWatchlist, JSON.stringify(watchlistIDsArr));
      btn.outerHTML = addToWatchlistBtnText;
    }
}

moviesContainer.addEventListener('click', (e) => {
  const watvhlistButton = e.target.closest('.add-watchlist-btn');
  const readMoreBtn = e.target.closest('.read-more-btn');
  const inWatclistBtn = e.target.closest('.in-watchlist-btn');

  if (watvhlistButton){
    watvhlistButtonClicked(watvhlistButton);
  }

  if(readMoreBtn){
    readMoreBtnClicked(readMoreBtn);
  }

  if(inWatclistBtn){
    removeFromWatchlist(inWatclistBtn);
  }

})

runSearchBtn.addEventListener('click', renderMovies);

searchInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    renderMovies();
    searchInput.blur();
  }
});

