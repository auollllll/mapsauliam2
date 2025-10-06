// --- Inisialisasi Peta ---
let map;
let currentMarker;
let searchMarker;
let trafficLayer;
let currentMapType = 'default';
let fromMarker;
let toMarker;
let routeLine;
let currentTransportMode = 'car';
let routeData = null;
let currentRoute = null;

// Inisialisasi peta saat halaman dimuat
document.addEventListener('DOMContentLoaded', function() {
    initMap();
    setupEventListeners();
    addTrafficLayer();
    addLandmarks();
});

// Fungsi untuk menginisialisasi peta
function initMap() {
    // Buat peta dengan koordinat default (Jakarta)
    map = L.map('map').setView([-6.2088, 106.8456], 12);
    
    // Tambahkan tile layer dari OpenStreetMap
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }).addTo(map);
    
    // Coba dapatkan lokasi pengguna saat ini
    getCurrentLocation();
}

// Fungsi untuk menambahkan lapisan lalu lintas
function addTrafficLayer() {
    // Buat lapisan lalu lintas dengan garis-garis biru
    trafficLayer = L.layerGroup();
    
    // Simulasi data lalu lintas (dalam aplikasi nyata, ini akan diambil dari API)
    const trafficData = [
        { coords: [[-6.2088, 106.8456], [-6.2100, 106.8500]], level: 'smooth' },
        { coords: [[-6.2100, 106.8500], [-6.2150, 106.8550]], level: 'moderate' },
        { coords: [[-6.2150, 106.8550], [-6.2200, 106.8600]], level: 'heavy' },
        { coords: [[-6.2200, 106.8600], [-6.2250, 106.8650]], level: 'smooth' },
        { coords: [[-6.2250, 106.8650], [-6.2300, 106.8700]], level: 'moderate' },
        { coords: [[-6.2088, 106.8456], [-6.2038, 106.8406]], level: 'heavy' },
        { coords: [[-6.2038, 106.8406], [-6.1988, 106.8356]], level: 'smooth' },
        { coords: [[-6.1988, 106.8356], [-6.1938, 106.8306]], level: 'moderate' }
    ];
    
    // Tambahkan garis lalu lintas ke peta
    trafficData.forEach(road => {
        let color;
        switch(road.level) {
            case 'smooth': color = '#28a745'; break;
            case 'moderate': color = '#ffc107'; break;
            case 'heavy': color = '#dc3545'; break;
            default: color = '#007bff';
        }
        
        L.polyline(road.coords, {
            color: color,
            weight: 5,
            opacity: 0.7
        }).addTo(trafficLayer);
    });
    
    // Tambahkan lapisan lalu lintas ke peta
    trafficLayer.addTo(map);
}

// Fungsi untuk menambahkan landmark
function addLandmarks() {
    // Simulasi data landmark (dalam aplikasi nyata, ini akan diambil dari API)
    const landmarks = [
        { name: "Monas", coords: [-6.1753924, 106.8271528], icon: "monument" },
        { name: "Bundaran HI", coords: [-6.1944, 106.8229], icon: "circle" },
        { name: "Stasiun Gambir", coords: [-6.1775, 106.8303], icon: "train" },
        { name: "Mall Grand Indonesia", coords: [-6.1954, 106.8216], icon: "shopping-cart" },
        { name: "Masjid Istiqlal", coords: [-6.1695, 106.8288], icon: "mosque" },
        { name: "Taman Mini", coords: [-6.3024, 106.8952], icon: "tree" },
        { name: "Ancol", coords: [-6.1255, 106.8317], icon: "umbrella-beach" },
        { name: "Ragunan", coords: [-6.3093, 106.8219], icon: "paw" }
    ];
    
    // Tambahkan marker untuk setiap landmark
    landmarks.forEach(landmark => {
        const icon = L.divIcon({
            html: `<i class="fas fa-${landmark.icon}" style="color: #667eea; font-size: 20px;"></i>`,
            iconSize: [20, 20],
            className: 'landmark-icon'
        });
        
        L.marker(landmark.coords, { icon: icon })
            .addTo(map)
            .bindPopup(`<b>${landmark.name}</b>`);
    });
    
    // Tambahkan label jalan
    const streets = [
        { name: "Jl. Thamrin", coords: [-6.1944, 106.8229] },
        { name: "Jl. Sudirman", coords: [-6.2088, 106.8456] },
        { name: "Jl. Gatot Subroto", coords: [-6.2250, 106.8650] },
        { name: "Jl. Rasuna Said", coords: [-6.2150, 106.8550] },
        { name: "Jl. MH Thamrin", coords: [-6.1954, 106.8216] }
    ];
    
    streets.forEach(street => {
        L.marker(street.coords, {
            icon: L.divIcon({
                className: 'street-label',
                html: `<div class="street-name">${street.name}</div>`,
                iconSize: [100, 20],
                iconAnchor: [50, 10]
            })
        }).addTo(map);
    });
}

// --- Elemen DOM ---
const locationInput = document.getElementById('locationInput');
const searchBtn = document.getElementById('searchBtn');
const currentLocationBtn = document.getElementById('currentLocationBtn');
const locationInfo = document.getElementById('locationInfo');
const closeInfoBtn = document.getElementById('closeInfoBtn');
const errorMessage = document.getElementById('errorMessage');
const loadingMessage = document.getElementById('loadingMessage');
const directionsBtn = document.getElementById('directionsBtn');
const shareBtn = document.getElementById('shareBtn');
const mapTypeBtns = document.querySelectorAll('.map-type-btn');
const menuToggle = document.getElementById('menuToggle');
const sidebar = document.getElementById('sidebar');
const menuItems = document.querySelectorAll('.menu-item');
const menuModal = document.getElementById('menuModal');
const modalTitle = document.getElementById('modalTitle');
const modalBody = document.getElementById('modalBody');
const closeModalBtn = document.getElementById('closeModalBtn');
const transportModes = document.querySelectorAll('.transport-mode');
const fromLocation = document.getElementById('fromLocation');
const toLocation = document.getElementById('toLocation');
const directionSearchBtn = document.getElementById('directionSearchBtn');
const directionsPanel = document.getElementById('directionsPanel');
const closeDirectionsBtn = document.getElementById('closeDirectionsBtn');
const routeSummary = document.getElementById('routeSummary');
const routeDistance = document.getElementById('routeDistance');
const routeTime = document.getElementById('routeTime');
const directionsSteps = document.getElementById('directionsSteps');
const transportOptions = document.querySelectorAll('.transport-option');

// Elemen informasi lokasi
const locationNameEl = document.getElementById('locationName');
const addressEl = document.getElementById('address');
const coordinatesEl = document.getElementById('coordinates');
const countryEl = document.getElementById('country');

// --- Event Listeners ---
function setupEventListeners() {
    // Tombol toggle menu
    menuToggle.addEventListener('click', function() {
        sidebar.classList.toggle('active');
    });
    
    // Tombol pencarian
    searchBtn.addEventListener('click', searchLocation);
    
    // Input pencarian saat menekan Enter
    locationInput.addEventListener('keyup', function(event) {
        if (event.key === 'Enter') {
            searchLocation();
        }
    });
    
    // Tombol lokasi saat ini
    currentLocationBtn.addEventListener('click', getCurrentLocation);
    
    // Tombol tutup panel informasi
    closeInfoBtn.addEventListener('click', function() {
        locationInfo.classList.add('hidden');
    });
    
    // Tombol petunjuk arah
    directionsBtn.addEventListener('click', function() {
        if (currentMarker) {
            const lat = currentMarker.getLatLng().lat;
            const lng = currentMarker.getLatLng().lng;
            window.open(`https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`, '_blank');
        }
    });
    
    // Tombol bagikan
    shareBtn.addEventListener('click', function() {
        if (currentMarker) {
            const lat = currentMarker.getLatLng().lat;
            const lng = currentMarker.getLatLng().lng;
            const locationName = locationNameEl.textContent;
            
            if (navigator.share) {
                navigator.share({
                    title: 'Lokasi Saya',
                    text: `Lihat lokasi: ${locationName}`,
                    url: `https://www.google.com/maps/?q=${lat},${lng}`
                }).catch(err => console.log('Error sharing:', err));
            } else {
                // Fallback jika Web Share API tidak didukung
                const dummy = document.createElement('input');
                document.body.appendChild(dummy);
                dummy.value = `Lihat lokasi: ${locationName} - https://www.google.com/maps/?q=${lat},${lng}`;
                dummy.select();
                document.execCommand('copy');
                document.body.removeChild(dummy);
                
                // Tampilkan notifikasi
                showNotification('Link lokasi disalin ke clipboard!');
            }
        }
    });
    
    // Event listener untuk tombol tipe peta
    mapTypeBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            // Hapus kelas aktif dari semua tombol
            mapTypeBtns.forEach(b => b.classList.remove('active'));
            
            // Tambahkan kelas aktif ke tombol yang diklik
            this.classList.add('active');
            
            // Ubah tipe peta
            changeMapType(this.dataset.type);
        });
    });
    
    // Event listener untuk menu items
    menuItems.forEach(item => {
        item.addEventListener('click', function() {
            const menuType = this.dataset.menu;
            openMenuModal(menuType);
        });
    });
    
    // Event listener untuk tombol tutup modal
    closeModalBtn.addEventListener('click', function() {
        menuModal.classList.add('hidden');
    });
    
    // Event listener untuk transport modes
    transportModes.forEach(mode => {
        mode.addEventListener('click', function() {
            // Hapus kelas aktif dari semua mode
            transportModes.forEach(m => m.classList.remove('active'));
            
            // Tambahkan kelas aktif ke mode yang dipilih
            this.classList.add('active');
            
            // Simpan mode transportasi yang dipilih
            currentTransportMode = this.dataset.mode;
            
            // Jika ada rute yang aktif, perbarui rute dengan mode transportasi baru
            if (routeData && fromMarker && toMarker) {
                updateRouteWithNewTransportMode(currentTransportMode);
            }
        });
    });
    
    // Event listener untuk tombol pencarian arah
    directionSearchBtn.addEventListener('click', function() {
        const destination = toLocation.value.trim();
        if (destination) {
            searchRoute(destination);
        }
    });
    
    // Event listener untuk input tujuan saat menekan Enter
    toLocation.addEventListener('keyup', function(event) {
        if (event.key === 'Enter') {
            const destination = this.value.trim();
            if (destination) {
                searchRoute(destination);
            }
        }
    });
    
    // Event listener untuk klik pada peta untuk memilih tujuan
    map.on('click', function(e) {
        if (toLocation.value === 'Pilih tujuan, atau klik peta...' || toLocation.value === '') {
            setDestination(e.latlng.lat, e.latlng.lng);
        }
    });
    
    // Event listener untuk tombol tutup panel petunjuk arah
    closeDirectionsBtn.addEventListener('click', function() {
        directionsPanel.classList.add('hidden');
    });
    
    // Event listener untuk opsi transportasi di panel petunjuk arah
    transportOptions.forEach(option => {
        option.addEventListener('click', function() {
            // Hapus kelas aktif dari semua opsi
            transportOptions.forEach(o => o.classList.remove('active'));
            
            // Tambahkan kelas aktif ke opsi yang dipilih
            this.classList.add('active');
            
            // Perbarui rute dengan mode transportasi baru
            const transportMode = this.dataset.transport;
            if (routeData && fromMarker && toMarker) {
                updateRouteWithNewTransportMode(transportMode);
            }
        });
    });
}

// Fungsi untuk membuka modal menu
function openMenuModal(menuType) {
    let title = '';
    let content = '';
    
    switch(menuType) {
        case 'peta':
            title = 'Pengaturan Peta';
            content = `
                <div class="menu-option">
                    <h3>Tipe Peta</h3>
                    <div class="option-group">
                        <label>
                            <input type="radio" name="mapView" value="default" checked> Default
                        </label>
                        <label>
                            <input type="radio" name="mapView" value="satellite"> Satelit
                        </label>
                        <label>
                            <input type="radio" name="mapView" value="terrain"> Terrain
                        </label>
                    </div>
                </div>
                <div class="menu-option">
                    <h3>Tampilan</h3>
                    <div class="option-group">
                        <label>
                            <input type="checkbox" id="showTraffic" checked> Tampilkan Lalu Lintas
                        </label>
                        <label>
                            <input type="checkbox" id="showLandmarks" checked> Tampilkan Landmark
                        </label>
                        <label>
                            <input type="checkbox" id="showLabels" checked> Tampilkan Label Jalan
                        </label>
                    </div>
                </div>
            `;
            break;
        case 'lapisan':
            title = 'Lapisan Peta';
            content = `
                <div class="menu-option">
                    <h3>Lapisan yang Tersedia</h3>
                    <div class="layer-list">
                        <div class="layer-item">
                            <label>
                                <input type="checkbox" checked> Lalu Lintas
                            </label>
                        </div>
                        <div class="layer-item">
                            <label>
                                <input type="checkbox" checked> Transportasi Umum
                            </label>
                        </div>
                        <div class="layer-item">
                            <label>
                                <input type="checkbox"> Fasilitas Kesehatan
                            </label>
                        </div>
                        <div class="layer-item">
                            <label>
                                <input type="checkbox"> Tempat Makan
                            </label>
                        </div>
                        <div class="layer-item">
                            <label>
                                <input type="checkbox"> Pom Bensin
                            </label>
                        </div>
                        <div class="layer-item">
                            <label>
                                <input type="checkbox"> ATM
                            </label>
                        </div>
                    </div>
                </div>
            `;
            break;
        case 'tersimpan':
            title = 'Lokasi Tersimpan';
            content = `
                <div class="menu-option">
                    <h3>Lokasi Favorit</h3>
                    <div class="saved-locations">
                        <div class="saved-location">
                            <i class="fas fa-home"></i>
                            <div>
                                <h4>Rumah</h4>
                                <p>Jl. Contoh No. 123, Jakarta</p>
                            </div>
                            <button class="location-action-btn">
                                <i class="fas fa-directions"></i>
                            </button>
                        </div>
                        <div class="saved-location">
                            <i class="fas fa-briefcase"></i>
                            <div>
                                <h4>Kantor</h4>
                                <p>Jl. Kerja No. 456, Jakarta</p>
                            </div>
                            <button class="location-action-btn">
                                <i class="fas fa-directions"></i>
                            </button>
                        </div>
                        <div class="saved-location">
                            <i class="fas fa-dumbbell"></i>
                            <div>
                                <h4>Gym</h4>
                                <p>Jl. Sehat No. 789, Jakarta</p>
                            </div>
                            <button class="location-action-btn">
                                <i class="fas fa-directions"></i>
                            </button>
                        </div>
                    </div>
                    <button class="add-location-btn">
                        <i class="fas fa-plus"></i> Tambah Lokasi Baru
                    </button>
                </div>
            `;
            break;
        case 'bagikan':
            title = 'Bagikan Peta';
            content = `
                <div class="menu-option">
                    <h3>Bagikan Lokasi Saat Ini</h3>
                    <div class="share-options">
                        <button class="share-option-btn">
                            <i class="fab fa-whatsapp"></i> WhatsApp
                        </button>
                        <button class="share-option-btn">
                            <i class="fas fa-link"></i> Salin Link
                        </button>
                        <button class="share-option-btn">
                            <i class="fas fa-envelope"></i> Email
                        </button>
                        <button class="share-option-btn">
                            <i class="fas fa-qrcode"></i> QR Code
                        </button>
                    </div>
                </div>
                <div class="menu-option">
                    <h3>Ekspor Peta</h3>
                    <div class="export-options">
                        <button class="export-option-btn">
                            <i class="fas fa-image"></i> Sebagai Gambar
                        </button>
                        <button class="export-option-btn">
                            <i class="fas fa-file-pdf"></i> Sebagai PDF
                        </button>
                        <button class="export-option-btn">
                            <i class="fas fa-print"></i> Cetak
                        </button>
                    </div>
                </div>
            `;
            break;
        case 'pengaturan':
            title = 'Pengaturan';
            content = `
                <div class="menu-option">
                    <h3>Pengaturan Umum</h3>
                    <div class="setting-group">
                        <div class="setting-item">
                            <label>Bahasa</label>
                            <select>
                                <option value="id">Bahasa Indonesia</option>
                                <option value="en">English</option>
                            </select>
                        </div>
                        <div class="setting-item">
                            <label>Unit Jarak</label>
                            <select>
                                <option value="km">Kilometer</option>
                                <option value="mi">Mil</option>
                            </select>
                        </div>
                        <div class="setting-item">
                            <label>Avoid Tolls</label>
                            <label class="switch">
                                <input type="checkbox">
                                <span class="slider"></span>
                            </label>
                        </div>
                        <div class="setting-item">
                            <label>Avoid Highways</label>
                            <label class="switch">
                                <input type="checkbox">
                                <span class="slider"></span>
                            </label>
                        </div>
                    </div>
                </div>
                <div class="menu-option">
                    <h3>Notifikasi</h3>
                    <div class="setting-group">
                        <div class="setting-item">
                            <label>Lalu Lintas Real-time</label>
                            <label class="switch">
                                <input type="checkbox" checked>
                                <span class="slider"></span>
                            </label>
                        </div>
                        <div class="setting-item">
                            <label>Pembaruan Rute</label>
                            <label class="switch">
                                <input type="checkbox" checked>
                                <span class="slider"></span>
                            </label>
                        </div>
                    </div>
                </div>
            `;
            break;
    }
    
    modalTitle.textContent = title;
    modalBody.innerHTML = content;
    menuModal.classList.remove('hidden');
    
    // Tambahkan event listener untuk elemen dalam modal
    setupModalEventListeners(menuType);
}

// Fungsi untuk setup event listener dalam modal
function setupModalEventListeners(menuType) {
    if (menuType === 'peta') {
        // Event listener untuk radio button tipe peta
        const mapViewRadios = modalBody.querySelectorAll('input[name="mapView"]');
        mapViewRadios.forEach(radio => {
            radio.addEventListener('change', function() {
                changeMapType(this.value);
                // Update tombol tipe peta
                mapTypeBtns.forEach(btn => {
                    btn.classList.remove('active');
                    if (btn.dataset.type === this.value) {
                        btn.classList.add('active');
                    }
                });
            });
        });
        
        // Event listener untuk checkbox tampilan
        const showTraffic = modalBody.getElementById('showTraffic');
        const showLandmarks = modalBody.getElementById('showLandmarks');
        const showLabels = modalBody.getElementById('showLabels');
        
        if (showTraffic) {
            showTraffic.addEventListener('change', function() {
                if (this.checked) {
                    trafficLayer.addTo(map);
                } else {
                    map.removeLayer(trafficLayer);
                }
            });
        }
    }
}

// Fungsi untuk mengubah tipe peta
function changeMapType(type) {
    // Hapus semua layer peta yang ada
    map.eachLayer(function(layer) {
        if (layer instanceof L.TileLayer) {
            map.removeLayer(layer);
        }
    });
    
    // Tambahkan layer peta baru berdasarkan tipe yang dipilih
    let tileLayer;
    switch(type) {
        case 'satellite':
            tileLayer = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
                attribution: 'Tiles &copy; Esri'
            });
            break;
        case 'terrain':
            tileLayer = L.tileLayer('https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png', {
                attribution: 'Map data: &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors, <a href="http://viewfinderpanoramas.org">SRTM</a> | Map style: &copy; <a href="https://opentopomap.org">OpenTopoMap</a>'
            });
            break;
        default:
            tileLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            });
    }
    
    tileLayer.addTo(map);
    currentMapType = type;
    
    // Tambahkan kembali lapisan lalu lintas
    if (trafficLayer) {
        trafficLayer.addTo(map);
    }
}

// Fungsi untuk mencari rute
async function searchRoute(destination) {
    showLoading(true);
    hideError();
    
    try {
        // Geocoding untuk tujuan
        const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(destination)}&limit=1`);
        const data = await response.json();
        
        if (data && data.length > 0) {
            const result = data[0];
            const destLat = parseFloat(result.lat);
            const destLng = parseFloat(result.lon);
            
            // Set tujuan
            setDestination(destLat, destLng);
            
            // Dapatkan lokasi awal (lokasi pengguna saat ini)
            if (navigator.geolocation) {
                navigator.geolocation.getCurrentPosition(
                    function(position) {
                        const fromLat = position.coords.latitude;
                        const fromLng = position.coords.longitude;
                        
                        // Set lokasi awal
                        setOrigin(fromLat, fromLng);
                        
                        // Dapatkan rute untuk semua mode transportasi
                        getRouteForAllModes(fromLat, fromLng, destLat, destLng);
                    },
                    function(error) {
                        console.error('Error getting location:', error);
                        // Gunakan lokasi default jika tidak bisa mendapatkan lokasi pengguna
                        setOrigin(-6.2088, 106.8456);
                        getRouteForAllModes(-6.2088, 106.8456, destLat, destLng);
                    }
                );
            } else {
                // Gunakan lokasi default jika browser tidak mendukung geolocation
                setOrigin(-6.2088, 106.8456);
                getRouteForAllModes(-6.2088, 106.8456, destLat, destLng);
            }
        } else {
            showError('Tujuan tidak ditemukan. Silakan coba lagi.');
        }
    } catch (error) {
        console.error('Error searching route:', error);
        showError('Terjadi kesalahan saat mencari rute. Silakan coba lagi.');
    } finally {
        showLoading(false);
    }
}

// Fungsi untuk mendapatkan rute untuk semua mode transportasi
async function getRouteForAllModes(fromLat, fromLng, toLat, toLng) {
    const transportModes = ['car', 'motorcycle', 'bike', 'walk'];
    const routes = {};
    
    // Dapatkan rute untuk setiap mode transportasi
    for (const mode of transportModes) {
        try {
            const route = await getRoute(fromLat, fromLng, toLat, toLng, mode);
            routes[mode] = route;
        } catch (error) {
            console.error(`Error getting route for ${mode}:`, error);
            // Berikan nilai default jika gagal
            routes[mode] = {
                distance: 0,
                duration: 0,
                steps: []
            };
        }
    }
    
    // Simpan data rute
    routeData = routes;
    
    // Tampilkan rute untuk mode transportasi yang dipilih
    displayRoute(currentTransportMode);
    
    // Tampilkan panel petunjuk arah
    showDirectionsPanel();
}

// Fungsi untuk mendapatkan rute dari API
async function getRoute(fromLat, fromLng, toLat, toLng, transportMode) {
    // Dalam aplikasi nyata, ini akan menggunakan API routing seperti OpenRouteService atau GraphHopper
    // Untuk contoh ini, kita akan menggunakan data simulasi
    
    // Hitung jarak lurus
    const distance = calculateDistance(fromLat, fromLng, toLat, toLng);
    
    // Estimasi waktu berdasarkan mode transportasi
    let speed, duration;
    switch(transportMode) {
        case 'car':
            speed = 40; // km/jam di kota
            break;
        case 'motorcycle':
            speed = 50; // km/jam di kota
            break;
        case 'bike':
            speed = 15; // km/jam
            break;
        case 'walk':
            speed = 5; // km/jam
            break;
        default:
            speed = 40;
    }
    
    // Tambahkan faktor kemacetan (simulasi)
    const trafficFactor = 1.2 + Math.random() * 0.5; // 1.2 - 1.7
    duration = (distance / speed) * trafficFactor * 60; // dalam menit
    
    // Generate langkah-langkah petunjuk arah (simulasi)
    const steps = generateRouteSteps(fromLat, fromLng, toLat, toLng, transportMode, distance);
    
    return {
        distance: distance,
        duration: duration,
        steps: steps
    };
}

// Fungsi untuk menghitung jarak antara dua koordinat
function calculateDistance(lat1, lon1, lat2, lon2) {
    const R = 6371; // Radius bumi dalam km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = 
        Math.sin(dLat/2) * Math.sin(dLat/2) +
        Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
        Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
}

// Fungsi untuk menghasilkan langkah-langkah petunjuk arah
function generateRouteSteps(fromLat, fromLng, toLat, toLng, transportMode, totalDistance) {
    const steps = [];
    const numSteps = Math.min(Math.max(Math.floor(totalDistance / 2), 3), 8); // 3-8 langkah
    
    // Langkah awal
    steps.push({
        instruction: `Mulai dari lokasi Anda`,
        distance: 0,
        icon: 'fa-play'
    });
    
    // Generate langkah perjalanan
    for (let i = 1; i < numSteps; i++) {
        const progress = i / numSteps;
        const lat = fromLat + (toLat - fromLat) * progress;
        const lng = fromLng + (toLng - fromLng) * progress;
        
        // Dapatkan nama jalan (simulasi)
        const streetNames = ['Jl. Sudirman', 'Jl. Thamrin', 'Jl. Gatot Subroto', 'Jl. Rasuna Said', 'Jl. MH Thamrin'];
        const streetName = streetNames[Math.floor(Math.random() * streetNames.length)];
        
        // Generate instruksi berdasarkan progress
        let instruction;
        if (i === 1) {
            instruction = `Head ${getDirection(fromLat, fromLng, lat, lng)} on ${streetName}`;
        } else if (i === numSteps - 1) {
            instruction = `Continue on ${streetName}`;
        } else {
            const turnDirections = ['Turn left', 'Turn right', 'Continue straight'];
            instruction = `${turnDirections[Math.floor(Math.random() * turnDirections.length)]} onto ${streetName}`;
        }
        
        steps.push({
            instruction: instruction,
            distance: totalDistance / numSteps,
            icon: getDirectionIcon(i, numSteps)
        });
    }
    
    // Langkah akhir
    steps.push({
        instruction: `Anda telah tiba di tujuan`,
        distance: 0,
        icon: 'fa-flag-checkered'
    });
    
    return steps;
}

// Fungsi untuk mendapatkan arah mata angin
function getDirection(fromLat, fromLng, toLat, toLng) {
    const dLon = (toLng - fromLng) * Math.PI / 180;
    const y = Math.sin(dLon) * Math.cos(toLat * Math.PI / 180);
    const x = Math.cos(fromLat * Math.PI / 180) * Math.sin(toLat * Math.PI / 180) -
              Math.sin(fromLat * Math.PI / 180) * Math.cos(toLat * Math.PI / 180) * Math.cos(dLon);
    const bearing = Math.atan2(y, x) * 180 / Math.PI;
    const compass = Math.round((bearing + 360) % 360);
    
    const directions = ['North', 'North-East', 'East', 'South-East', 'South', 'South-West', 'West', 'North-West'];
    return directions[Math.floor(compass / 45)];
}

// Fungsi untuk mendapatkan ikon arah
function getDirectionIcon(step, totalSteps) {
    if (step === 1) return 'fa-arrow-up';
    if (step === totalSteps - 1) return 'fa-flag-checkered';
    
    const icons = ['fa-arrow-up', 'fa-arrow-left', 'fa-arrow-right', 'fa-arrow-up'];
    return icons[Math.floor(Math.random() * icons.length)];
}

// Fungsi untuk menampilkan rute
function displayRoute(transportMode) {
    if (!routeData || !routeData[transportMode]) return;
    
    const route = routeData[transportMode];
    currentRoute = route;
    
    // Hapus rute sebelumnya jika ada
    if (routeLine) {
        map.removeLayer(routeLine);
    }
    
    // Gambar rute baru
    if (fromMarker && toMarker) {
        const fromCoords = fromMarker.getLatLng();
        const toCoords = toMarker.getLatLng();
        
        // Warna rute berdasarkan mode transportasi
        let routeColor;
        switch(transportMode) {
            case 'car': routeColor = '#4285F4'; break;
            case 'motorcycle': routeColor = '#FF9800'; break;
            case 'bike': routeColor = '#4CAF50'; break;
            case 'walk': routeColor = '#9C27B0'; break;
            default: routeColor = '#4285F4';
        }
        
        routeLine = L.polyline([fromCoords, toCoords], {
            color: routeColor,
            weight: 5,
            opacity: 0.7
        }).addTo(map);
        
        // Sesuaikan view peta untuk menampilkan seluruh rute
        const bounds = L.latLngBounds([fromCoords, toCoords]);
        map.fitBounds(bounds, { padding: [50, 50] });
    }
    
    // Update panel petunjuk arah
    updateDirectionsPanel(transportMode);
}

// Fungsi untuk memperbarui panel petunjuk arah
function updateDirectionsPanel(transportMode) {
    if (!routeData || !routeData[transportMode]) return;
    
    const route = routeData[transportMode];
    
    // Update ringkasan rute
    routeSummary.textContent = `Rute ke ${toLocation.value}`;
    routeDistance.textContent = `${route.distance.toFixed(1)} km`;
    routeTime.textContent = `${Math.round(route.duration)} menit`;
    
    // Update waktu untuk setiap mode transportasi
    document.getElementById('carTime').textContent = routeData.car ? `${Math.round(routeData.car.duration)} menit` : '-- menit';
    document.getElementById('motorcycleTime').textContent = routeData.motorcycle ? `${Math.round(routeData.motorcycle.duration)} menit` : '-- menit';
    document.getElementById('bikeTime').textContent = routeData.bike ? `${Math.round(routeData.bike.duration)} menit` : '-- menit';
    document.getElementById('walkTime').textContent = routeData.walk ? `${Math.round(routeData.walk.duration)} menit` : '-- menit';
    
    // Update opsi transportasi yang aktif
    transportOptions.forEach(option => {
        option.classList.remove('active');
        if (option.dataset.transport === transportMode) {
            option.classList.add('active');
        }
    });
    
    // Tampilkan langkah-langkah petunjuk arah
    displayRouteSteps(route.steps);
}

// Fungsi untuk menampilkan langkah-langkah petunjuk arah
function displayRouteSteps(steps) {
    directionsSteps.innerHTML = '';
    
    steps.forEach((step, index) => {
        const stepElement = document.createElement('div');
        stepElement.className = 'direction-step';
        
        stepElement.innerHTML = `
            <div class="step-icon">
                <i class="fas ${step.icon}"></i>
            </div>
            <div class="step-content">
                <div class="step-instruction">${step.instruction}</div>
                ${step.distance > 0 ? `<div class="step-distance">${step.distance.toFixed(1)} km</div>` : ''}
            </div>
        `;
        
        directionsSteps.appendChild(stepElement);
    });
}

// Fungsi untuk menampilkan panel petunjuk arah
function showDirectionsPanel() {
    directionsPanel.classList.remove('hidden');
}

// Fungsi untuk memperbarui rute dengan mode transportasi baru
function updateRouteWithNewTransportMode(transportMode) {
    if (routeData && routeData[transportMode]) {
        displayRoute(transportMode);
    }
}

// Fungsi untuk menetapkan titik asal
function setOrigin(lat, lng) {
    // Hapus marker asal sebelumnya jika ada
    if (fromMarker) {
        map.removeLayer(fromMarker);
    }
    
    // Tambahkan marker asal baru
    fromMarker = L.marker([lat, lng], {
        icon: L.icon({
            iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png',
            shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
            iconSize: [25, 41],
            iconAnchor: [12, 41],
            popupAnchor: [1, -34],
            shadowSize: [41, 41]
        })
    }).addTo(map);
    
    // Update input lokasi asal
    reverseGeocode(lat, lng, function(address) {
        fromLocation.value = address || 'Lokasi Anda';
    });
}

// Fungsi untuk menetapkan tujuan
function setDestination(lat, lng) {
    // Hapus marker tujuan sebelumnya jika ada
    if (toMarker) {
        map.removeLayer(toMarker);
    }
    
    // Tambahkan marker tujuan baru
    toMarker = L.marker([lat, lng], {
        icon: L.icon({
            iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
            shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
            iconSize: [25, 41],
            iconAnchor: [12, 41],
            popupAnchor: [1, -34],
            shadowSize: [41, 41]
        })
    }).addTo(map);
    
    // Update input lokasi tujuan
    reverseGeocode(lat, lng, function(address) {
        toLocation.value = address || 'Tujuan';
    });
    
    // Pindahkan peta ke tujuan
    map.setView([lat, lng], 16);
}

// --- Fungsi Pencarian Lokasi ---
async function searchLocation() {
    const query = locationInput.value.trim();
    if (!query) return;
    
    // Tampilkan pesan loading
    showLoading(true);
    hideError();
    
    try {
        // Gunakan Nominatim API untuk geocoding
        const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=1`);
        const data = await response.json();
        
        if (data && data.length > 0) {
            const result = data[0];
            const lat = parseFloat(result.lat);
            const lng = parseFloat(result.lon);
            
            // Pindahkan peta ke lokasi yang dicari
            map.setView([lat, lng], 16);
            
            // Hapus marker pencarian sebelumnya jika ada
            if (searchMarker) {
                map.removeLayer(searchMarker);
            }
            
            // Tambahkan marker baru
            searchMarker = L.marker([lat, lng]).addTo(map);
            
            // Tampilkan informasi lokasi
            displayLocationInfo({
                name: result.display_name.split(',')[0],
                address: result.display_name,
                lat: lat,
                lng: lng,
                country: result.address ? result.address.country : 'Tidak diketahui'
            });
        } else {
            showError('Lokasi tidak ditemukan. Silakan coba lagi.');
        }
    } catch (error) {
        console.error('Error searching location:', error);
        showError('Terjadi kesalahan saat mencari lokasi. Silakan coba lagi.');
    } finally {
        showLoading(false);
    }
}

// --- Fungsi Mendapatkan Lokasi Saat Ini ---
function getCurrentLocation() {
    if (navigator.geolocation) {
        showLoading(true);
        hideError();
        
        navigator.geolocation.getCurrentPosition(
            function(position) {
                const lat = position.coords.latitude;
                const lng = position.coords.longitude;
                
                // Pindahkan peta ke lokasi pengguna
                map.setView([lat, lng], 16);
                
                // Hapus marker lokasi saat ini sebelumnya jika ada
                if (currentMarker) {
                    map.removeLayer(currentMarker);
                }
                
                // Tambahkan marker baru dengan ikon khusus
                currentMarker = L.marker([lat, lng], {
                    icon: L.icon({
                        iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png',
                        shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
                        iconSize: [25, 41],
                        iconAnchor: [12, 41],
                        popupAnchor: [1, -34],
                        shadowSize: [41, 41]
                    })
                }).addTo(map);
                
                // Dapatkan informasi alamat menggunakan reverse geocoding
                reverseGeocode(lat, lng);
            },
            function(error) {
                console.error('Error getting location:', error);
                showError('Tidak dapat mengakses lokasi Anda. Pastikan izin lokasi diaktifkan.');
                showLoading(false);
            }
        );
    } else {
        showError('Browser Anda tidak mendukung geolocation.');
    }
}

// --- Fungsi Reverse Geocoding ---
async function reverseGeocode(lat, lng, callback) {
    try {
        const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`);
        const data = await response.json();
        
        if (data) {
            const address = data.display_name;
            
            if (callback) {
                callback(address);
            } else {
                displayLocationInfo({
                    name: data.display_name.split(',')[0],
                    address: address,
                    lat: lat,
                    lng: lng,
                    country: data.address ? data.address.country : 'Tidak diketahui'
                });
            }
        }
    } catch (error) {
        console.error('Error reverse geocoding:', error);
        showError('Terjadi kesalahan saat mendapatkan informasi lokasi.');
    } finally {
        if (!callback) {
            showLoading(false);
        }
    }
}

// --- Fungsi Menampilkan Informasi Lokasi ---
function displayLocationInfo(location) {
    locationNameEl.textContent = location.name;
    addressEl.textContent = location.address;
    coordinatesEl.textContent = `${location.lat.toFixed(6)}°, ${location.lng.toFixed(6)}°`;
    countryEl.textContent = location.country;
    
    locationInfo.classList.remove('hidden');
}

// --- Fungsi Bantuan ---
function showLoading(show) {
    if (show) {
        loadingMessage.classList.remove('hidden');
    } else {
        loadingMessage.classList.add('hidden');
    }
}

function showError(message) {
    errorMessage.querySelector('p').textContent = message;
    errorMessage.classList.remove('hidden');
    
    // Sembunyikan pesan error setelah 3 detik
    setTimeout(() => {
        errorMessage.classList.add('hidden');
    }, 3000);
}

function hideError() {
    errorMessage.classList.add('hidden');
}

function showNotification(message) {
    // Buat elemen notifikasi
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        bottom: 20px;
        left: 50%;
        transform: translateX(-50%);
        background: #48bb78;
        color: white;
        padding: 12px 20px;
        border-radius: 8px;
        box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
        z-index: 1002;
        transition: opacity 0.3s;
    `;
    
    document.body.appendChild(notification);
    
    // Hapus notifikasi setelah 3 detik
    setTimeout(() => {
        notification.style.opacity = '0';
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);
}