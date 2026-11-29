const searchInput = document.getElementById('search-input');
const runSearchBtn = document.getElementById('go-search-btn');
const moviesContainer = document.getElementById('movies-container')
const exploringContainer = document.getElementById('exploring-container');
const main = document.getElementById('main');
let searchingOptions = 'spider man';
let movieArr = [];

searchInput.addEventListener('focus', () => {
  runSearchBtn.style.display = 'block';
});

searchInput.addEventListener('blur', () => {
  setTimeout(()=>{runSearchBtn.style.display = 'none'}, 200)
});

async function getMoviesHTML() {
  searchingOptions = searchInput.value.split(' ');
  const response = await fetch(`http://www.omdbapi.com/?i=tt3896198&apikey=e05d7e9c&s=${searchingOptions}`);
  const data = await response.json();
  movieArr = data.Search
  let movieArrHTML = await Promise.all(movieArr.map(async (movie) => {
    let movieDetail = await getMovieDetail(movie.imdbID);
    return `
      <li class="movie" data-movieid="${movie.imdbID}">
        <img class="movie-poster" src="${movie.Poster}" alt="" loading="lazy">
        <div class="movie-desc">
          <h3 class="movie-title">${movie.Title}<span class="stars">${movieDetail.imdbRating}<img src="./imgs/star_icon.svg" alt="stars film rating"></span></h3>
          <div class="movie-option-container">
            <p class="movie-runtime">${movieDetail.Runtime}</p>
            <p class="movie-genre">${movieDetail.Genre}</p>
            <button class="add-watchlist-btn"><span class="add-watchlist-plus"> + WatchList</span></button>
          </div>
          <p class="movie-synopsis">${movieDetail.Plot}<button class="read-more">Read More</button></p>
        </div>
      </li>
      <div class="horizontal-line"></div>
      `;
  }))
  return movieArrHTML.join();
};

async function getMovieDetail(movieImdbID) {
  const response = await fetch(`http://www.omdbapi.com/?apikey=e05d7e9c&s&i=${movieImdbID}`);
  const data = await response.json();
  return data;
}

async function renderMovies() {
  exploringContainer.style.display = 'none';
  main.style.gap = '0';
  moviesContainer.innerHTML = await getMoviesHTML();
}

runSearchBtn.addEventListener('click', renderMovies);

searchInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    renderMovies();
    searchInput.blur();
  }
});