// script.js - Cinema Vortex | Complete with Working Read More
// Admin Password: cinephiles@76

// ========== ADMIN CONFIGURATION ==========
const ADMIN_PASSWORD = "cinephiles@76";
let isAdminMode = false;

// ========== DEFAULT GENRES ==========
let GENRES_LIST = ["Action", "Comedy", "Horror", "Drama", "Sci-Fi", "Romance", "Thriller"];

// ========== EMPTY MOVIE COLLECTION (You add movies) ==========
let moviesCollection = [];

// Helper function
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substring(2);
}

// ========== DOM ELEMENTS ==========
const moviesGrid = document.getElementById('moviesGrid');
const genreCloud = document.getElementById('genreCloud');
const resetBtn = document.getElementById('resetBtn');
const filterStats = document.getElementById('filterStats');
const adminLoginBtn = document.getElementById('adminLoginBtn');
const adminPanel = document.getElementById('adminPanel');
const adminBadge = document.getElementById('adminBadge');
const logoutBtn = document.getElementById('logoutBtn');

// Login Modal
const loginModal = document.getElementById('loginModal');
const closeLoginBtn = document.getElementById('closeLoginBtn');
const cancelLoginBtn = document.getElementById('cancelLoginBtn');
const submitLoginBtn = document.getElementById('submitLoginBtn');
const adminPasswordInput = document.getElementById('adminPassword');
const loginError = document.getElementById('loginError');

// Add Modal
const addModal = document.getElementById('addModal');
const openAddBtn = document.getElementById('openAddBtn');
const closeModalBtn = document.getElementById('closeModalBtn');
const cancelBtn = document.getElementById('cancelBtn');
const submitBtn = document.getElementById('submitMovieBtn');
const movieTitleInput = document.getElementById('movieTitle');
const movieDescInput = document.getElementById('movieDesc');
const movieImageInput = document.getElementById('movieImage');
const genreCheckboxes = document.getElementById('genreCheckboxes');
const imagePreview = document.getElementById('imagePreview');

// Edit Modal
const editModal = document.getElementById('editModal');
const closeEditModalBtn = document.getElementById('closeEditModalBtn');
const cancelEditBtn = document.getElementById('cancelEditBtn');
const saveEditBtn = document.getElementById('saveEditBtn');
const editMovieTitle = document.getElementById('editMovieTitle');
const editMovieDesc = document.getElementById('editMovieDesc');
const editMovieImage = document.getElementById('editMovieImage');
const editGenreCheckboxes = document.getElementById('editGenreCheckboxes');

// Genre Manager
const genreManagerModal = document.getElementById('genreManagerModal');
const openGenreManagerBtn = document.getElementById('openGenreManagerBtn');
const closeGenreManagerBtn = document.getElementById('closeGenreManagerBtn');
const closeGenreManagerFooterBtn = document.getElementById('closeGenreManagerFooterBtn');
const newGenreNameInput = document.getElementById('newGenreName');
const addGenreBtn = document.getElementById('addGenreBtn');
const genreListContainer = document.getElementById('genreListContainer');

let activeGenre = "all";
let currentEditingMovieId = null;

// ========== STORAGE FUNCTIONS ==========
function saveGenresToStorage() {
    localStorage.setItem('customGenres', JSON.stringify(GENRES_LIST));
}

function loadGenresFromStorage() {
    const saved = localStorage.getItem('customGenres');
    if (saved) {
        GENRES_LIST = JSON.parse(saved);
    }
}

function saveMoviesToStorage() {
    localStorage.setItem('movieCollection', JSON.stringify(moviesCollection));
}

function loadMoviesFromStorage() {
    const saved = localStorage.getItem('movieCollection');
    if (saved) {
        moviesCollection = JSON.parse(saved);
    }
}

// ========== ESCAPE HTML ==========
function escapeHtml(str) {
    if (!str) return '';
    return str.replace(/[&<>]/g, function(m) {
        if (m === '&') return '&amp;';
        if (m === '<') return '&lt;';
        if (m === '>') return '&gt;';
        return m;
    });
}

// ========== BUILD GENRE CHECKBOXES ==========
function buildGenreCheckboxes(container, selectedGenres = [], isEdit = false) {
    if (!container) return;
    
    container.innerHTML = '';
    GENRES_LIST.forEach(genre => {
        const checkboxDiv = document.createElement('div');
        checkboxDiv.className = 'genre-checkbox-item';
        if (selectedGenres.includes(genre)) {
            checkboxDiv.classList.add('selected');
        }
        
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.value = genre;
        checkbox.id = `${isEdit ? 'edit' : 'add'}_genre_${genre.replace(/\s/g, '_')}`;
        checkbox.checked = selectedGenres.includes(genre);
        
        const label = document.createElement('label');
        label.htmlFor = checkbox.id;
        label.textContent = genre;
        
        checkboxDiv.appendChild(checkbox);
        checkboxDiv.appendChild(label);
        
        checkbox.addEventListener('change', (e) => {
            if (e.target.checked) {
                checkboxDiv.classList.add('selected');
            } else {
                checkboxDiv.classList.remove('selected');
            }
        });
        
        container.appendChild(checkboxDiv);
    });
}

function getSelectedGenres(container) {
    const selected = [];
    if (!container) return selected;
    
    const checkboxes = container.querySelectorAll('input[type="checkbox"]');
    checkboxes.forEach(cb => {
        if (cb.checked) {
            selected.push(cb.value);
        }
    });
    return selected;
}

// ========== RENDER GENRE FILTERS ==========
function renderGenreFilters() {
    genreCloud.innerHTML = `<div class="genre-chip ${activeGenre === 'all' ? 'active' : ''}" data-genre="all">✨ All Genres</div>`;
    
    GENRES_LIST.forEach(genre => {
        const chip = document.createElement('div');
        chip.className = `genre-chip ${activeGenre === genre ? 'active' : ''}`;
        chip.setAttribute('data-genre', genre);
        chip.textContent = genre;
        chip.addEventListener('click', () => {
            activeGenre = genre;
            renderGenreFilters();
            renderMovies();
        });
        genreCloud.appendChild(chip);
    });
    
    const allChip = document.querySelector('.genre-chip[data-genre="all"]');
    if (allChip) {
        allChip.addEventListener('click', () => {
            activeGenre = "all";
            renderGenreFilters();
            renderMovies();
        });
    }
}

// ========== DELETE MOVIE ==========
function deleteMovie(movieId, movieTitle) {
    const toast = document.createElement('div');
    toast.className = 'delete-toast';
    toast.innerHTML = `
        <span>🗑️ Delete "${movieTitle}"?</span>
        <button id="confirmDelete">Yes, Delete</button>
        <button id="cancelDelete">Cancel</button>
    `;
    document.body.appendChild(toast);
    
    document.getElementById('confirmDelete').addEventListener('click', () => {
        moviesCollection = moviesCollection.filter(movie => movie.id !== movieId);
        saveMoviesToStorage();
        toast.remove();
        renderMovies();
        renderGenreFilters();
        
        const successToast = document.createElement('div');
        successToast.className = 'delete-toast';
        successToast.style.background = 'rgba(0,255,100,0.2)';
        successToast.style.borderColor = '#00ff66';
        successToast.innerHTML = `<span>✅ "${movieTitle}" removed</span>`;
        document.body.appendChild(successToast);
        setTimeout(() => successToast.remove(), 2000);
    });
    
    document.getElementById('cancelDelete').addEventListener('click', () => {
        toast.remove();
    });
    
    setTimeout(() => {
        if (document.body.contains(toast)) toast.remove();
    }, 10000);
}

// ========== EDIT MOVIE ==========
function editMovie(movie) {
    if (!isAdminMode) return;
    currentEditingMovieId = movie.id;
    editMovieTitle.value = movie.title;
    editMovieDesc.value = movie.description;
    editMovieImage.value = movie.imageUrl || '';
    buildGenreCheckboxes(editGenreCheckboxes, movie.genres || [], true);
    editModal.style.display = 'flex';
}

function saveEditMovie() {
    if (!isAdminMode) return;
    if (!currentEditingMovieId) return;
    
    const newDescription = editMovieDesc.value.trim();
    const newImageUrl = editMovieImage.value.trim();
    const selectedGenres = getSelectedGenres(editGenreCheckboxes);
    
    if (!newDescription) {
        alert("Please enter a description!");
        return;
    }
    if (selectedGenres.length === 0) {
        alert("Please select at least one genre!");
        return;
    }
    
    const movieIndex = moviesCollection.findIndex(m => m.id === currentEditingMovieId);
    if (movieIndex !== -1) {
        moviesCollection[movieIndex].description = newDescription;
        if (newImageUrl) moviesCollection[movieIndex].imageUrl = newImageUrl;
        moviesCollection[movieIndex].genres = selectedGenres;
        saveMoviesToStorage();
    }
    
    editModal.style.display = 'none';
    renderMovies();
    renderGenreFilters();
    currentEditingMovieId = null;
}

// ========== READ MORE TOGGLE FUNCTION - FIXED ==========
window.toggleReadMore = function(buttonElement) {
    // Find the parent card and description elements
    const card = buttonElement.closest('.movie-card-cosmic');
    const descElement = card.querySelector('.card-description');
    const fullText = descElement.getAttribute('data-full-text');
    
    if (!descElement || !fullText) return;
    
    const isExpanded = descElement.classList.contains('expanded');
    
    if (isExpanded) {
        // Collapse - show only 120 characters
        descElement.textContent = fullText.substring(0, 120) + '...';
        descElement.classList.remove('expanded');
        descElement.classList.add('collapsed');
        buttonElement.innerHTML = '<i class="fas fa-chevron-down"></i> Read More';
    } else {
        // Expand - show full text
        descElement.textContent = fullText;
        descElement.classList.remove('collapsed');
        descElement.classList.add('expanded');
        buttonElement.innerHTML = '<i class="fas fa-chevron-up"></i> Read Less';
    }
};

// ========== RENDER MOVIES WITH READ MORE ==========
function renderMovies() {
    let filtered = [...moviesCollection];
    if (activeGenre !== "all") {
        filtered = filtered.filter(movie => 
            movie.genres && movie.genres.includes(activeGenre)
        );
    }
    
    filterStats.textContent = `${filtered.length} Movies`;
    
    if (filtered.length === 0) {
        moviesGrid.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-film" style="font-size: 4rem; opacity: 0.5;"></i>
                <p>No movies yet. ${isAdminMode ? 'Click "Add New Movie" to get started!' : 'Login as admin to add your first movie!'}</p>
            </div>
        `;
        return;
    }
    
    moviesGrid.innerHTML = filtered.map(movie => {
        const fullDescription = movie.description;
        const needsReadMore = fullDescription.length > 120;
        const shortDescription = needsReadMore ? fullDescription.substring(0, 120) + '...' : fullDescription;
        
        return `
            <div class="movie-card-cosmic" data-movie-id="${movie.id}">
                <div class="card-image" style="background-image: url('${movie.imageUrl || 'https://via.placeholder.com/300x280?text=No+Image'}');">
                    <div class="card-overlay"></div>
                </div>
                <div class="card-content">
                    <div class="card-title">${escapeHtml(movie.title)}</div>
                    <div class="genre-badges">
                        ${movie.genres.map(g => `<span class="genre-badge-multi">${escapeHtml(g)}</span>`).join('')}
                    </div>
                    <div class="card-description-wrapper">
                        <div class="card-description collapsed" data-full-text="${escapeHtml(fullDescription).replace(/"/g, '&quot;')}">${escapeHtml(shortDescription)}</div>
                        ${needsReadMore ? `<button class="btn-read-more" onclick="window.toggleReadMore(this)">
                            <i class="fas fa-chevron-down"></i> Read More
                        </button>` : ''}
                    </div>
                    ${isAdminMode ? `
                        <div class="card-actions">
                            <button class="btn-edit" onclick="window.editMovieById('${movie.id}')">
                                <i class="fas fa-edit"></i> Edit
                            </button>
                            <button class="btn-delete" onclick="window.deleteMovieById('${movie.id}', '${escapeHtml(movie.title).replace(/'/g, "\\'")}')">
                                <i class="fas fa-trash-alt"></i> Delete
                            </button>
                        </div>
                    ` : ''}
                </div>
            </div>
        `;
    }).join('');
}

window.editMovieById = function(movieId) {
    if (!isAdminMode) return;
    const movie = moviesCollection.find(m => m.id === movieId);
    if (movie) editMovie(movie);
};

window.deleteMovieById = function(movieId, movieTitle) {
    if (!isAdminMode) return;
    deleteMovie(movieId, movieTitle);
};

// ========== ADMIN FUNCTIONS ==========
function enableAdminMode() {
    isAdminMode = true;
    adminPanel.style.display = 'block';
    adminBadge.style.display = 'block';
    adminLoginBtn.innerHTML = '<i class="fas fa-shield-alt"></i><span>Admin Active</span>';
    adminLoginBtn.style.background = 'linear-gradient(95deg, #ff006e, #8338ec)';
    adminLoginBtn.style.color = 'white';
    renderMovies();
}

function disableAdminMode() {
    isAdminMode = false;
    adminPanel.style.display = 'none';
    adminBadge.style.display = 'none';
    adminLoginBtn.innerHTML = '<i class="fas fa-lock"></i><span>Admin Login</span>';
    adminLoginBtn.style.background = '';
    adminLoginBtn.style.color = '';
    renderMovies();
}

function showLoginModal() {
    loginModal.style.display = 'flex';
    adminPasswordInput.value = '';
    loginError.style.display = 'none';
}

function closeLoginModal() {
    loginModal.style.display = 'none';
}

function attemptLogin() {
    const password = adminPasswordInput.value;
    if (password === ADMIN_PASSWORD) {
        closeLoginModal();
        enableAdminMode();
    } else {
        loginError.style.display = 'block';
    }
}

function logout() {
    disableAdminMode();
}

// ========== RESET FILTER ==========
function resetFilter() {
    activeGenre = "all";
    renderGenreFilters();
    renderMovies();
}

// ========== ADD MOVIE MODAL ==========
function openAddModal() {
    if (!isAdminMode) return;
    addModal.style.display = 'flex';
    movieTitleInput.value = '';
    movieDescInput.value = '';
    movieImageInput.value = '';
    imagePreview.innerHTML = '<i class="fas fa-eye"></i> Preview will appear';
    buildGenreCheckboxes(genreCheckboxes, [], false);
}

function closeAddModal() {
    addModal.style.display = 'none';
}

function closeEditModal() {
    editModal.style.display = 'none';
    currentEditingMovieId = null;
}

// ========== GENRE MANAGER ==========
function openGenreManager() {
    if (!isAdminMode) return;
    renderGenreManagerList();
    genreManagerModal.style.display = 'flex';
}

function closeGenreManager() {
    genreManagerModal.style.display = 'none';
    newGenreNameInput.value = '';
}

function renderGenreManagerList() {
    if (!genreListContainer) return;
    
    if (GENRES_LIST.length === 0) {
        genreListContainer.innerHTML = '<div style="color: #888; padding: 10px;">No genres yet. Add one above!</div>';
        return;
    }
    
    genreListContainer.innerHTML = GENRES_LIST.map(genre => `
        <div class="genre-manager-item">
            <span>${escapeHtml(genre)}</span>
            <button class="remove-genre-btn" data-genre="${escapeHtml(genre)}">
                <i class="fas fa-times"></i>
            </button>
        </div>
    `).join('');
    
    document.querySelectorAll('.remove-genre-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const genreToRemove = btn.getAttribute('data-genre');
            removeGenre(genreToRemove);
        });
    });
}

function addNewGenre() {
    if (!isAdminMode) return;
    const newGenre = newGenreNameInput.value.trim();
    
    if (!newGenre) {
        alert("Please enter a genre name!");
        return;
    }
    
    if (GENRES_LIST.includes(newGenre)) {
        alert(`"${newGenre}" already exists!`);
        return;
    }
    
    GENRES_LIST.push(newGenre);
    saveGenresToStorage();
    renderGenreFilters();
    renderGenreManagerList();
    
    newGenreNameInput.value = '';
    alert(`✅ "${newGenre}" added to genres!`);
}

function removeGenre(genreToRemove) {
    if (!isAdminMode) return;
    if (GENRES_LIST.length <= 1) {
        alert("You need at least one genre!");
        return;
    }
    
    const confirmRemove = confirm(`Remove "${genreToRemove}" genre? Movies with this genre will keep it but won't appear in filters until you edit them.`);
    if (!confirmRemove) return;
    
    GENRES_LIST = GENRES_LIST.filter(g => g !== genreToRemove);
    saveGenresToStorage();
    
    if (activeGenre === genreToRemove) {
        activeGenre = "all";
    }
    
    renderGenreFilters();
    renderGenreManagerList();
    renderMovies();
}

// ========== ADD NEW MOVIE ==========
movieImageInput.addEventListener('input', () => {
    const url = movieImageInput.value.trim();
    if (url) {
        imagePreview.innerHTML = `<i class="fas fa-check-circle"></i> URL ready`;
    } else {
        imagePreview.innerHTML = '<i class="fas fa-eye"></i> Preview will appear';
    }
});

function addNewMovie() {
    if (!isAdminMode) return;
    
    const title = movieTitleInput.value.trim();
    const description = movieDescInput.value.trim();
    const imageUrl = movieImageInput.value.trim();
    const selectedGenres = getSelectedGenres(genreCheckboxes);
    
    if (!title) {
        alert("Please enter movie title!");
        return;
    }
    if (!description) {
        alert("Please write a description!");
        return;
    }
    if (selectedGenres.length === 0) {
        alert("Please select at least one genre!");
        return;
    }
    
    const finalImage = imageUrl || "https://via.placeholder.com/300x280?text=No+Cover";
    
    const newMovie = {
        id: generateId(),
        title: title,
        description: description,
        imageUrl: finalImage,
        genres: selectedGenres
    };
    
    moviesCollection.push(newMovie);
    saveMoviesToStorage();
    closeAddModal();
    renderMovies();
    renderGenreFilters();
    alert(`✅ "${title}" added to your collection!`);
}

// ========== CURSOR & THEME ==========
document.addEventListener('mousemove', (e) => {
    const cursorDot = document.querySelector('.cursor-dot');
    const cursorGlow = document.querySelector('.cursor-glow');
    if (cursorDot) {
        cursorDot.style.transform = `translate(${e.clientX - 4}px, ${e.clientY - 4}px)`;
    }
    if (cursorGlow) {
        cursorGlow.style.transform = `translate(${e.clientX - 20}px, ${e.clientY - 20}px)`;
    }
});

const themeOrb = document.getElementById('themeOrb');
let isDark = true;
themeOrb.addEventListener('click', () => {
    if (isDark) {
        document.documentElement.style.setProperty('--dark-bg', '#faf5ff');
        document.documentElement.style.setProperty('--card-bg', 'rgba(255,255,255,0.8)');
        document.documentElement.style.setProperty('--text-main', '#1a1a2e');
        document.documentElement.style.setProperty('--text-dim', '#4a4e69');
        isDark = false;
    } else {
        document.documentElement.style.setProperty('--dark-bg', '#05070a');
        document.documentElement.style.setProperty('--card-bg', 'rgba(15, 20, 35, 0.65)');
        document.documentElement.style.setProperty('--text-main', '#f0f3ff');
        document.documentElement.style.setProperty('--text-dim', '#8b9bb5');
        isDark = true;
    }
});

// ========== EVENT LISTENERS ==========
resetBtn.addEventListener('click', resetFilter);
adminLoginBtn.addEventListener('click', showLoginModal);
closeLoginBtn.addEventListener('click', closeLoginModal);
cancelLoginBtn.addEventListener('click', closeLoginModal);
submitLoginBtn.addEventListener('click', attemptLogin);
logoutBtn.addEventListener('click', logout);

openAddBtn.addEventListener('click', openAddModal);
closeModalBtn.addEventListener('click', closeAddModal);
cancelBtn.addEventListener('click', closeAddModal);
submitBtn.addEventListener('click', addNewMovie);

closeEditModalBtn.addEventListener('click', closeEditModal);
cancelEditBtn.addEventListener('click', closeEditModal);
saveEditBtn.addEventListener('click', saveEditMovie);

openGenreManagerBtn.addEventListener('click', openGenreManager);
closeGenreManagerBtn.addEventListener('click', closeGenreManager);
closeGenreManagerFooterBtn.addEventListener('click', closeGenreManager);
addGenreBtn.addEventListener('click', addNewGenre);

adminPasswordInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') attemptLogin();
});

newGenreNameInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') addNewGenre();
});

window.addEventListener('click', (e) => {
    if (e.target === addModal) closeAddModal();
    if (e.target === editModal) closeEditModal();
    if (e.target === genreManagerModal) closeGenreManager();
    if (e.target === loginModal) closeLoginModal();
});

// ========== INITIALIZE ==========
function init() {
    loadGenresFromStorage();
    loadMoviesFromStorage();
    renderGenreFilters();
    renderMovies();
}

init();