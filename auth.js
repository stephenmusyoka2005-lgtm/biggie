// 🔐 SIGNUP (local only — upgrade to backend later)
function signup(e) {
  e.preventDefault();
  const username = document.getElementById('new-username').value;
  const password = document.getElementById('new-password').value;

  const users = JSON.parse(localStorage.getItem('users') || '{}');
  if (users[username]) {
    alert('Username already exists!');
    return;
  }

  users[username] = password;
  localStorage.setItem('users', JSON.stringify(users));
  alert('Account created! You can now log in.');
  window.location.href = 'login.html';
}

// 🔐 LOGIN
function login(e) {
  e.preventDefault();
  const username = document.getElementById('username').value;
  const password = document.getElementById('password').value;

  const users = JSON.parse(localStorage.getItem('users') || '{}');
  if (users[username] === password) {
    localStorage.setItem('loggedInUser', username);
    window.location.href = 'index.html';
  } else {
    alert('Invalid credentials!');
  }
}

// 🔐 AUTH CHECK
function checkAuth() {
  const user = localStorage.getItem('loggedInUser');
  if (!user) {
    alert('You must log in first.');
    window.location.href = 'login.html';
  }
}

// 🔐 LOGOUT
function logout() {
  localStorage.removeItem('loggedInUser');
  window.location.href = 'login.html';
}

// 📌 ADD TO WATCHLIST
function addToWatchlist(imdbID) {
  const username = localStorage.getItem('loggedInUser');
  if (!username) {
    alert("Please log in to save movies.");
    return;
  }

  fetch("watchlist.php", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, imdb_id: imdbID })
  })
    .then(res => res.json())
    .then(data => {
      if (data.status === "saved") {
        alert("📌 Movie added to your watchlist!");
      } else {
        alert(data.error || "Could not save movie.");
      }
    })
    .catch(err => {
      console.error("Watchlist error:", err);
      alert("Something went wrong.");
    });
}

// ⭐ SUBMIT RATING
function rateMovie(imdbID, rating) {
  const username = localStorage.getItem('loggedInUser');
  if (!username || !rating) return;

  fetch("ratemovie.php", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, imdb_id: imdbID, rating: parseInt(rating) })
  })
    .then(res => res.json())
    .then(data => {
      if (data.status === "rated") {
        alert("⭐ Rating submitted!");
      } else {
        alert(data.error || "Could not submit rating.");
      }
    })
    .catch(err => {
      console.error("Rating error:", err);
      alert("Something went wrong.");
    });
}

// 📝 SUBMIT REVIEW
function submitReview(imdbID, review) {
  const username = localStorage.getItem('loggedInUser');
  if (!username || !review.trim()) return;

  fetch("review.php", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, imdb_id: imdbID, review })
  })
    .then(res => res.json())
    .then(data => {
      if (data.status === "reviewed") {
        console.log("📝 Review submitted.");
      } else {
        console.warn("Review failed:", data.error);
      }
    })
    .catch(err => {
      console.error("Review error:", err);
    });
}

// 🎬 SEARCH MOVIES
function searchMovie() {
  const query = document.getElementById('search').value;
  if (!query) return;
  fetchMovies(query);
}

// 🎬 FETCH MOVIES FROM OMDB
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

// 🎥 FETCH TRAILER FROM YOUTUBE
console.log("Fetching trailer for:", title);
function fetchTrailer(title, imdbID) {
  const trailerDiv = document.getElementById(`trailer-${imdbID}`);
  if (!trailerDiv) return;

  const query = `${title} official trailer`;

  fetch(`https://www.googleapis.com/youtube/v3/search?part=snippet&q=${encodeURIComponent(query)}&key=AIzaSyB_CGXsWg1c87kTZeAn4j9cUrIuc32Yih8&type=video&maxResults=5`)
    .then(res => res.json())
    .then(data => {
      const trailers = data.items?.filter(item => item.id?.videoId) || [];

      if (trailers.length > 0) {
        trailerDiv.innerHTML = trailers.map(video => `
          <iframe width="100%" height="200"
            src="https://www.youtube.com/embed/${video.id.videoId}"
            frameborder="0" allowfullscreen>
          </iframe>
        `).join('');
      } else {
        trailerDiv.innerHTML = `
          <p>🚫 No trailers found. <a href="https://www.youtube.com/results?search_query=${encodeURIComponent(title + ' trailer')}" target="_blank">Search on YouTube</a></p>
        `;
      }
    })
    .catch(err => {
      console.error("Trailer fetch error:", err);
      trailerDiv.innerHTML = `<p>🚫 Trailer failed to load.</p>`;
    });
}


