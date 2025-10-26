const OMDB_KEY = 'c73834d0';
const YOUTUBE_KEY = 'AIzaSyB_CGXsWg1c87kTZeAn4j9cUrIuc32Yih8';

function getUserId() {
  return localStorage.getItem('user_id') || 1; // fallback for testing
}

function searchMovie() {
  const query = document.getElementById('search').value;
  if (!query) return;
  fetchMovies(query);
}

function searchCategory(category) {
  const keywords = {
    horror: ['zombie', 'ghost', 'vampire', 'slasher'],
    comedy: ['funny', 'comedy', 'laugh'],
    action: ['explosion', 'fight', 'war'],
    romance: ['love', 'romantic', 'kiss'],
    'sci-fi': ['space', 'alien', 'robot']
  };
  const keywordList = keywords[category];
  const randomKeyword = keywordList[Math.floor(Math.random() * keywordList.length)];
  fetchMovies(randomKeyword);
}

function fetchMovies(keyword) {
  const container = document.getElementById('movie-container');
  container.innerHTML = '<p>Searching...</p>';

  fetch(`https://www.omdbapi.com/?s=${encodeURIComponent(keyword)}&apikey=c73834d0`)
    .then(res => res.json())
    .then(data => {
      console.log("OMDB response:", data);
      container.innerHTML = '';

      if (data.Response === "True" && data.Search) {
        data.Search.forEach(movie => {
          const imdbID = movie.imdbID;
          const card = document.createElement('div');
          card.className = 'movie-card';
          card.innerHTML = `
            <img src="${movie.Poster !== 'N/A' ? movie.Poster : 'https://via.placeholder.com/300x450'}" />
            <h3>${movie.Title}</h3>
            <p>${movie.Year}</p>

            <select onchange="rateMovie('${imdbID}', this.value)">
              <option value="">Rate</option>
              <option value="1">⭐</option>
              <option value="2">⭐⭐</option>
              <option value="3">⭐⭐⭐</option>
              <option value="4">⭐⭐⭐⭐</option>
              <option value="5">⭐⭐⭐⭐⭐</option>
            </select>

            <textarea placeholder="Write a review..." onblur="submitReview('${imdbID}', this.value)"></textarea>
            <button onclick="addToWatchlist('${imdbID}')">📌 Save to Watchlist</button>
            <div id="trailer-${imdbID}">Loading trailer...</div>
          `;
          container.appendChild(card);
          fetchTrailer(movie.Title, imdbID);
        });
      } else {
        container.innerHTML = `<p>🚫 No movies found for "${keyword}".</p>`;
      }
    })
    .catch(err => {
      console.error("Fetch error:", err);
      container.innerHTML = '<p>🚫 Something went wrong while searching.</p>';
    });
}


function fetchTrailer(title, imdbID) {
  const query = `${title} official trailer`;
  const trailerDiv = document.getElementById(`trailer-${imdbID}`);
  if (!trailerDiv) return;

  fetch(`https://www.googleapis.com/youtube/v3/search?part=snippet&q=${encodeURIComponent(query)}&key=AIzaSyB_CGXsWg1c87kTZeAn4j9cUrIuc32Yih8&type=video&maxResults=1`)
    .then(res => res.json())
    .then(data => {
      const videoId = data.items?.[0]?.id?.videoId;
      if (videoId) {
        trailerDiv.innerHTML = `
          <iframe width="100%" height="300"
            src="https://www.youtube.com/embed/${videoId}"
            frameborder="0" allowfullscreen>
          </iframe>
        `;
      } else {
        trailerDiv.innerHTML = `
          <p>🚫 Trailer not available. <a href="https://www.youtube.com/results?search_query=${encodeURIComponent(title + ' trailer')}" target="_blank">Search on YouTube</a></p>
        `;
      }
    })
    .catch(err => {
      console.error("Trailer fetch error:", err);
      trailerDiv.innerHTML = `<p>🚫 Trailer failed to load.</p>`;
    });
}



function getMovieDetails(imdbID) {
  const card = document.querySelector(`[data-imdb="${imdbID}"]`);
  const title = card.querySelector('h3').textContent;
  const year = card.querySelector('p').textContent;
  const poster = card.querySelector('img').src;
  return { imdb_id: imdbID, title, year, poster };
}

function rateMovie(imdbID, rating) {
  const movie = getMovieDetails(imdbID);
  fetch('add_movie.php', {
    method: 'POST',
    body: JSON.stringify(movie)
  }).then(() => {
    fetch('rate_movie.php', {
      method: 'POST',
      body: JSON.stringify({ imdb_id: imdbID, rating: rating, user_id: getUserId() })
    });
  });
}

function submitReview(imdbID, review) {
  const movie = getMovieDetails(imdbID);
  fetch('add_movie.php', {
    method: 'POST',
    body: JSON.stringify(movie)
  }).then(() => {
    fetch('review_movie.php', {
      method: 'POST',
      body: JSON.stringify({ imdb_id: imdbID, review: review, user_id: getUserId() })
    });
  });
}

function addToWatchlist(imdbID) {
  const movie = getMovieDetails(imdbID);
  fetch('add_movie.php', {
    method: 'POST',
    body: JSON.stringify(movie)
  }).then(() => {
    fetch('add_to_watchlist.php', {
      method: 'POST',
      body: JSON.stringify({ imdb_id: imdbID, user_id: getUserId() })
    });
  });
}
