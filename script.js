const API_URL = 'https://hawapi.theproject.id/api/v1/characters?page_size=100';
let allData = [];
let filteredData = [];
let currentPage = 1;
const perPage = 8;
const modal = new bootstrap.Modal(document.getElementById('charModal'));

const themeToggle = document.getElementById('themeToggle');
const themeIcon = document.getElementById('themeIcon');

themeToggle.addEventListener('click', () => {
    const isDark = document.documentElement.getAttribute('data-bs-theme') === 'dark';
    const newTheme = isDark ? 'light' : 'dark';

    document.documentElement.setAttribute('data-bs-theme', newTheme);

    themeIcon.textContent = newTheme === 'dark' ? '🌙' : '☀️';
});

async function init() {
    try {
        const res = await fetch(API_URL);
        const json = await res.json();
        const items = Array.isArray(json) ? json : (json.items || []);

        allData = items.map(c => ({
            id: c.uuid,
            name: c.first_name ? `${c.first_name} ${c.last_name}` : c.name,
            img: c.thumbnail || 'https://placehold.co/400x500/000000/ce0909?text=Missing',
            fullImg: c.portrait || c.thumbnail,
            status: c.status || 'Unknown',
            bio: c.description || 'No biography available in the archives.',
            birth: c.birth_date || 'Classified',
            actor: c.actor || 'Unknown Actor',
            sources: c.sources || []
        }));

        filteredData = [...allData];
        document.getElementById('loading').classList.add('d-none');
        updateUI();
    } catch (e) { console.error(e); }
}

function updateUI() {
    const query = document.getElementById('searchInput').value.toLowerCase();
    filteredData = allData.filter(c => c.name.toLowerCase().includes(query));

    const start = (currentPage - 1) * perPage;
    const pageItems = filteredData.slice(start, start + perPage);

    document.getElementById('characterGrid').innerHTML = pageItems.map(char => `
                <div class="col">
                    <div class="card h-100 shadow-sm border-0 overflow-hidden" onclick="showDetails('${char.id}')">
                        <img src="${char.img}" class="card-img-top" alt="${char.name}">
                        <div class="card-body">
                            <h6 class="text-danger mb-0">${char.status}</h6>
                            <h5 class="card-title fw-bold">${char.name}</h5>
                        </div>
                    </div>
                </div>
            `).join('');

    renderPagination(Math.ceil(filteredData.length / perPage));
}

window.showDetails = async (uuid) => {

    const quickChar = allData.find(c => c.id === uuid);
    document.getElementById('charModalTitle').textContent = quickChar.name;
    document.getElementById('charModalImg').src = quickChar.fullImg || quickChar.img;
    document.getElementById('charBio').textContent = "Loading archives..."; 

    modal.show();

    try {
        const response = await fetch(`https://hawapi.theproject.id/api/v1/characters/${uuid}`);
        const fullData = await response.json();

        let bioText = "This individual is listed in Hawkins archival records as having connections to anomalous events tied to unexplained phenomena in the region.";

        if (fullData.description && fullData.description.trim().length > 20) {
            bioText = fullData.description;
        } else {
            bioText =
                quickChar.name +
                " is a documented figure associated with a series of classified incidents in Hawkins, Indiana. " +
                "Archived reports reference repeated exposure to unexplained occurrences, including government experiments " +
                "and events that challenge conventional scientific understanding. Portions of this file remain restricted.";
        }

        document.getElementById('charBio').textContent = bioText;
        document.getElementById('charBirth').textContent = fullData.birth_date || "Classified";


    } catch (error) {
        console.error("Error fetching full details:", error);
        document.getElementById('charBio').textContent = "Failed to retrieve full biography from the Upside Down.";
    }
};

function renderPagination(totalPages) {
    const pag = document.getElementById('pagination');
    pag.innerHTML = '';

    // Previous
    pag.innerHTML += `
        <li class="page-item ${currentPage === 1 ? 'disabled' : ''}">
            <button class="page-link bg-black text-danger border-danger"
                onclick="if(currentPage > 1){ currentPage--; updateUI(); }">
                Previous
            </button>
        </li>
    `;

    // Page numbers
    for (let i = 1; i <= totalPages; i++) {
        pag.innerHTML += `
            <li class="page-item ${i === currentPage ? 'active' : ''}">
                <button class="page-link bg-black text-danger border-danger"
                    onclick="currentPage=${i}; updateUI();">
                    ${i}
                </button>
            </li>
        `;
    }

    // Next
    pag.innerHTML += `
        <li class="page-item ${currentPage === totalPages ? 'disabled' : ''}">
            <button class="page-link bg-black text-danger border-danger"
                onclick="if(currentPage < ${totalPages}){ currentPage++; updateUI(); }">
                Next
            </button>
        </li>
    `;
}

document.getElementById('searchInput').addEventListener('input', () => { currentPage = 1; updateUI(); });
init();