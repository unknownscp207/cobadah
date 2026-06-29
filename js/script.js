// ==========================================================================
// CONFIGURATION & SETUP (Silakan edit bagian ini)
// ==========================================================================

// 1. Password Tanggal Jadian (Format wajib DD-MM-YYYY)
const TARGET_PASSWORD = "20-10-2020"; // <-- Ganti dengan tanggal jadian Anda sendiri

// 2. Kumpulan Array Pesan Manis untuk Love Jar (Toples Cinta)
// Anda bisa menambah, mengurangi, atau mengedit pesan di bawah ini sesuka hati.
const SWEET_MESSAGES = [
    "Aku bersyukur banget ada kamu di hidupku. Terima kasih sudah selalu sabar menghadapi aku ya! ♥",
    "Setiap hari bersamamu adalah hari favoritku. Hari ini kamu manis sekali!",
    "Tahu tidak? Senyummu itu hal tercantik yang pernah aku lihat seumur hidupku. Senyum terus ya!",
    "Makasih ya sudah bertahan sejauh ini sama aku. I love you more than words can say. ♥",
    "Semoga hari-hari kita ke depan selalu dipenuhi dengan tawa, kebaikan, dan cinta yang makin dalam.",
    "Kalau nanti kamu merasa lelah, ingat ya kalau aku selalu ada di sini buat dengerin cerita kamu.",
    "Kamu itu rumah buat aku. Tempat paling nyaman untuk pulang dari segala penat dunia.",
    "Terima kasih sudah menjadi bagian dari rencana masa depanku. Bersamamu, semuanya jadi indah.",
    "Jangan lupa makan tepat waktu hari ini ya! Aku peduli banget sama kesehatan kamu.",
    "Ingat ya, tidak ada masalah yang terlalu besar kalau kita hadapi bareng-bareng. I'm selalu ada untukmu! ♥"
];

// ==========================================================================
// STATE MANAGEMENT (Variabel Status Website)
// ==========================================================================
let currentPage = 1;
const totalPages = 5; // Halaman 1-5 (Gate, Gallery, Jar, Wishes, Letter)
let isSakuraActive = false;
let sakuraIntervalId = null;
let typingInterval = null; // Menyimpan timer penulisan pesan otomatis

// DOM Elements
const passwordInput = document.getElementById("password-input");
const unlockBtn = document.getElementById("unlock-btn");
const bgMusic = document.getElementById("bg-music");
const floatingAudioBtn = document.getElementById("floating-audio-btn");
const playIcon = floatingAudioBtn.querySelector(".icon-play");
const pauseIcon = floatingAudioBtn.querySelector(".icon-pause");
const globalNav = document.getElementById("global-nav");
const navPrevBtn = document.getElementById("nav-prev-btn");
const navNextBtn = document.getElementById("nav-next-btn");
const sakuraContainer = document.getElementById("sakura-container");
const confettiContainer = document.getElementById("confetti-container");

// Love Jar Elements
const loveJar = document.getElementById("love-jar");
const flyingScroll = document.getElementById("flying-scroll");
const messageModal = document.getElementById("message-modal");
const sweetMessageText = document.getElementById("sweet-message-text");
const closeModalBtn = document.getElementById("close-modal-btn");

// Envelope Elements
const envelopeInteractive = document.getElementById("envelope-interactive");

// ==========================================================================
// PAGE INITIALIZATION (Efek Dekorasi & Pemuatan Awal)
// ==========================================================================
document.addEventListener("DOMContentLoaded", () => {
    // Inisialisasi dekorasi melayang di latar belakang sejak halaman pertama dibuka
    initBackgroundDecorations();
});

/**
 * Menghasilkan dekorasi kupu-kupu, hati, dan awan melayang di latar belakang secara acak
 */
function initBackgroundDecorations() {
    const floatContainer = document.getElementById("floating-decorations-container");
    if (!floatContainer) return;

    // Spawn 4 awan secara statik di awal pada posisi horizontal yang berbeda agar layar tidak kosong
    const cloudsCount = 4;
    for (let i = 0; i < cloudsCount; i++) {
        spawnCloud(floatContainer, i * 25 + Math.random() * 10);
    }

    // Jalankan interval pemunculan periodik untuk hati dan kupu-kupu
    setInterval(() => {
        // Hanya spawn jika dokumen terfokus agar tidak memakan memori di tab nonaktif
        if (document.hasFocus()) {
            const types = ["heart", "butterfly"];
            const selectedType = types[Math.floor(Math.random() * types.length)];
            
            if (selectedType === "heart") {
                spawnItem(floatContainer, "♥", "float-heart");
            } else {
                spawnItem(floatContainer, "🦋", "float-butterfly");
            }
        }
    }, 4000);

    // Spawn awan baru dari kiri secara lambat setiap 20 detik
    setInterval(() => {
        if (document.hasFocus()) {
            spawnCloud(floatContainer, -10);
        }
    }, 20000);
}

/**
 * Membuat awan dekoratif melayang dari sisi kiri
 */
function spawnCloud(container, startLeftPercent) {
    const cloud = document.createElement("div");
    cloud.classList.add("float-item", "float-cloud");
    cloud.innerHTML = "☁️";
    cloud.style.top = `${Math.random() * 50 + 5}%`; // Batasi pada 5%-55% tinggi layar
    cloud.style.left = `${startLeftPercent}%`;
    cloud.style.animationDuration = `${Math.random() * 25 + 30}s`; // Pergerakan sangat lambat (30-55s)
    
    container.appendChild(cloud);

    // Hapus awan setelah animasi drift selesai
    const duration = parseFloat(cloud.style.animationDuration) * 1000;
    setTimeout(() => {
        cloud.remove();
    }, duration + 1000);
}

/**
 * Membuat satu item melayang (Kupu-kupu / Hati)
 */
function spawnItem(container, emoji, className) {
    const item = document.createElement("div");
    item.classList.add("float-item", className);
    item.innerHTML = emoji;
    
    // Atur posisi horizontal acak dan durasi terbang
    item.style.left = `${Math.random() * 90 + 5}%`;
    item.style.animationDuration = `${Math.random() * 6 + 10}s`; // Waktu naik 10s-16s
    item.style.animationDelay = `${Math.random() * 2}s`;
    
    container.appendChild(item);

    // Bersihkan DOM setelah selesai terbang
    const duration = (parseFloat(item.style.animationDuration) + parseFloat(item.style.animationDelay)) * 1000;
    setTimeout(() => {
        item.remove();
    }, duration + 1000);
}

// ==========================================================================
// CONFETTI SYSTEM (Animasi Ledakan Hati & Kerlipan)
// ==========================================================================

/**
 * Memicu ledakan confetti berbentuk hati dan kilauan
 * @param {number} xPos - Posisi X asal ledakan (pixel)
 * @param {number} yPos - Posisi Y asal ledakan (pixel)
 */
function triggerConfettiExplosion(xPos, yPos) {
    const emojis = ["❤️", "🌸", "✨", "💖", "💕", "🤍"];
    const piecesCount = 50;

    for (let i = 0; i < piecesCount; i++) {
        const piece = document.createElement("div");
        piece.classList.add("confetti-piece");
        piece.innerHTML = emojis[Math.floor(Math.random() * emojis.length)];

        // Tentukan sudut acak dan jarak ledakan radial
        const angle = Math.random() * 2 * Math.PI;
        const velocity = Math.random() * 150 + 80; // Kekuatan ledakan
        const targetX = Math.cos(angle) * velocity;
        const targetY = Math.sin(angle) * velocity - 120; // Dorongan ekstra ke atas (melengkung jatuh)
        const rotation = Math.random() * 360 + 180; // Derajat putaran

        // Set style posisi awal dan variabel tujuan untuk dibaca CSS Keyframes
        piece.style.left = `${xPos}px`;
        piece.style.top = `${yPos}px`;
        piece.style.setProperty("--x", `${targetX}px`);
        piece.style.setProperty("--y", `${targetY}px`);
        piece.style.setProperty("--r", `${rotation}deg`);
        piece.style.animationDuration = `${Math.random() * 0.7 + 1.1}s`;

        confettiContainer.appendChild(piece);

        // Hapus elemen confetti setelah animasi selesai
        setTimeout(() => {
            piece.remove();
        }, 1800);
    }
}

// ==========================================================================
// PAGE NAVIGATION SYSTEM (Sistem Navigasi SPA)
// ==========================================================================

/**
 * Berpindah ke halaman tertentu secara mulus dengan transisi CSS
 * @param {number} targetPageNum - Nomor halaman tujuan (1 sampai 5)
 */
function goToPage(targetPageNum) {
    if (targetPageNum < 1 || targetPageNum > totalPages) return;

    // Sembunyikan halaman lama
    const oldPage = document.getElementById(`page-${currentPage}`);
    if (oldPage) {
        oldPage.classList.remove("active");
    }

    // Tampilkan halaman baru
    currentPage = targetPageNum;
    const newPage = document.getElementById(`page-${currentPage}`);
    if (newPage) {
        newPage.classList.add("active");
    }

    // Atur tombol navigasi
    updateNavigationControls();
}

/**
 * Memperbarui status tombol navigasi bawah (Next/Back) dan tombol melayang audio
 */
function updateNavigationControls() {
    if (currentPage === 1) {
        globalNav.classList.add("hidden");
        floatingAudioBtn.classList.add("hidden");
        return;
    }

    globalNav.classList.remove("hidden");
    floatingAudioBtn.classList.remove("hidden");

    // Tombol BACK: Sembunyikan di Halaman 2 (tidak boleh balik ke Password Gate)
    if (currentPage === 2) {
        navPrevBtn.classList.add("disabled");
    } else {
        navPrevBtn.classList.remove("disabled");
    }

    // Tombol NEXT: Sembunyikan di Halaman Terakhir (Halaman 5)
    if (currentPage === totalPages) {
        navNextBtn.classList.add("disabled");
    } else {
        navNextBtn.classList.remove("disabled");
    }
}

navPrevBtn.addEventListener("click", () => {
    goToPage(currentPage - 1);
});

navNextBtn.addEventListener("click", () => {
    goToPage(currentPage + 1);
});

// ==========================================================================
// PAGE 1: PASSWORD GATE LOGIC (Verifikasi Password)
// ==========================================================================

function verifyPassword() {
    const userInput = passwordInput.value.trim();

    if (userInput === TARGET_PASSWORD) {
        // Password BENAR!
        
        // 1. Dapatkan posisi koordinat tombol untuk memicu ledakan confetti tepat di atas tombol
        const rect = unlockBtn.getBoundingClientRect();
        const startX = rect.left + rect.width / 2;
        const startY = rect.top + window.scrollY + rect.height / 2;
        
        triggerConfettiExplosion(startX, startY);

        // 2. Mainkan musik latar
        playBackgroundMusic();

        // 3. Aktifkan efek sakura berguguran
        startSakuraEffect();

        // 4. Transisi ke Halaman 2 setelah delay kecil (400ms) agar ledakan confetti terlihat terlebih dahulu
        setTimeout(() => {
            goToPage(2);
        }, 400);
    } else {
        // Password SALAH! Input bergetar
        passwordInput.classList.add("shake-input");
        setTimeout(() => {
            passwordInput.classList.remove("shake-input");
        }, 500);
    }
}

unlockBtn.addEventListener("click", verifyPassword);
passwordInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter") verifyPassword();
});

// Otomatisasi format tanda hubung (-) DD-MM-YYYY saat input
passwordInput.addEventListener("input", (e) => {
    let value = e.target.value.replace(/\D/g, "");
    if (value.length > 8) value = value.substring(0, 8);
    
    let formatted = "";
    if (value.length > 0) {
        formatted += value.substring(0, 2);
    }
    if (value.length > 2) {
        formatted += "-" + value.substring(2, 4);
    }
    if (value.length > 4) {
        formatted += "-" + value.substring(4, 8);
    }
    
    e.target.value = formatted;
});

// ==========================================================================
// BACKGROUND MUSIC MANAGEMENT (Audio Kontrol Melayang)
// ==========================================================================

function playBackgroundMusic() {
    bgMusic.play()
        .then(() => {
            playIcon.classList.add("hidden");
            pauseIcon.classList.remove("hidden");
        })
        .catch((error) => {
            console.log("Autoplay ditolak browser. Hubungi user via klik untuk menyalakan audio. Detail: ", error);
        });
}

function pauseBackgroundMusic() {
    bgMusic.pause();
    playIcon.classList.remove("hidden");
    pauseIcon.classList.add("hidden");
}

function toggleMusic() {
    if (bgMusic.paused) {
        playBackgroundMusic();
    } else {
        pauseBackgroundMusic();
    }
}

floatingAudioBtn.addEventListener("click", toggleMusic);

// ==========================================================================
// SAKURA PARTICLES SYSTEM (Animasi Kelopak Sakura Berguguran)
// ==========================================================================

function startSakuraEffect() {
    if (isSakuraActive) return;
    isSakuraActive = true;
    sakuraContainer.classList.add("active");
    sakuraIntervalId = setInterval(createSakuraPetal, 350);
}

function createSakuraPetal() {
    if (!isSakuraActive) return;

    const petal = document.createElement("div");
    petal.classList.add("sakura-petal");

    const size = Math.random() * 12 + 8; // Lebar kelopak 8px-20px
    const startLeft = Math.random() * 100;
    const duration = Math.random() * 6 + 6; // Jatuh 6s-12s
    const delay = Math.random() * 2;
    const initRotation = Math.random() * 360;

    petal.style.width = `${size}px`;
    petal.style.height = `${size * 0.8}px`;
    petal.style.left = `${startLeft}%`;
    petal.style.top = `-20px`;
    petal.style.animationDuration = `${duration}s`;
    petal.style.animationDelay = `${delay}s`;
    petal.style.transform = `rotate(${initRotation}deg)`;

    sakuraContainer.appendChild(petal);

    setTimeout(() => {
        petal.remove();
    }, (duration + delay) * 1000);
}

// ==========================================================================
// PAGE 2: PHOTO GALLERY CAROUSEL (Slider Scrapbook Polaroid)
// ==========================================================================
const slides = Array.from(document.querySelectorAll(".carousel-slide"));
const nextSlideBtn = document.querySelector(".carousel-button-right");
const prevSlideBtn = document.querySelector(".carousel-button-left");
const indicators = Array.from(document.querySelectorAll(".carousel-indicator"));
let currentSlideIndex = 0;

function goToSlide(index) {
    slides[currentSlideIndex].classList.remove("active");
    indicators[currentSlideIndex].classList.remove("active");

    if (index >= slides.length) {
        currentSlideIndex = 0;
    } else if (index < 0) {
        currentSlideIndex = slides.length - 1;
    } else {
        currentSlideIndex = index;
    }

    slides[currentSlideIndex].classList.add("active");
    indicators[currentSlideIndex].classList.add("active");
}

nextSlideBtn.addEventListener("click", () => goToSlide(currentSlideIndex + 1));
prevSlideBtn.addEventListener("click", () => goToSlide(currentSlideIndex - 1));

indicators.forEach((indicator, idx) => {
    indicator.addEventListener("click", () => goToSlide(idx));
});

// Auto-slide galeri foto setiap 6 detik
setInterval(() => {
    if (currentPage === 2) {
        goToSlide(currentSlideIndex + 1);
    }
}, 6000);

// ==========================================================================
// PAGE 3: LOVE JAR ENGINE (Animasi Toples & Efek Ketik Surat Cinta)
// ==========================================================================

loveJar.addEventListener("click", () => {
    // 1. Goyang toplesnya
    loveJar.classList.add("shake-jar");

    // 2. Munculkan visual kertas melayang dari toples
    flyingScroll.classList.remove("hidden");
    flyingScroll.classList.add("fly");

    setTimeout(() => {
        // Hentikan efek goyang & hilangkan visual kertas melayang
        loveJar.classList.remove("shake-jar");
        flyingScroll.classList.remove("fly");
        flyingScroll.classList.add("hidden");

        // 3. Pilih kalimat manis acak
        const randomIndex = Math.floor(Math.random() * SWEET_MESSAGES.length);
        const randomMessage = SWEET_MESSAGES[randomIndex];

        // Tampilkan modal
        messageModal.classList.add("active");

        // 4. Jalankan efek ketik huruf demi huruf secara perlahan
        typeWriterEffect(sweetMessageText, randomMessage, 40);
    }, 650); // Waktu jeda animasi flyOutJar selesai (650ms)
});

closeModalBtn.addEventListener("click", () => {
    messageModal.classList.remove("active");
    if (typingInterval) clearInterval(typingInterval);
});

messageModal.addEventListener("click", (e) => {
    if (e.target === messageModal) {
        messageModal.classList.remove("active");
        if (typingInterval) clearInterval(typingInterval);
    }
});

/**
 * Mencetak teks secara perlahan (efek mengetik / typewriter)
 * @param {HTMLElement} element - Element target text wrapper
 * @param {string} text - Kalimat lengkap yang akan diketik
 * @param {number} speed - Waktu tunda per karakter (milidetik)
 */
function typeWriterEffect(element, text, speed) {
    // Hentikan penulisan sebelumnya jika masih berjalan
    if (typingInterval) clearInterval(typingInterval);
    
    element.innerHTML = "";
    element.classList.add("typing-cursor"); // aktifkan kursor ketik berkedip

    let index = 0;
    typingInterval = setInterval(() => {
        if (index < text.length) {
            // Cek jika ada tag line break <br> agar tidak diketik mentah
            if (text.substring(index, index + 4) === "<br>") {
                element.innerHTML += "<br>";
                index += 4;
            } else {
                element.innerHTML += text.charAt(index);
                index++;
            }
        } else {
            // Selesai mengetik
            clearInterval(typingInterval);
            element.classList.remove("typing-cursor"); // matikan kursor
        }
    }, speed);
}

// ==========================================================================
// PAGE 5: DIGITAL ENVELOPE & LOVE LETTER (Amplop & Surat Cinta)
// ==========================================================================

envelopeInteractive.addEventListener("click", (e) => {
    // Jika belum dibuka, buka amplopnya saat di-klik
    if (!envelopeInteractive.classList.contains("opened")) {
        envelopeInteractive.classList.add("opened");

        // Pemicu ledakan confetti kecil tepat di atas segel lilin amplop untuk merayakan pembukaan surat
        const sealRect = document.getElementById("wax-heart-seal").getBoundingClientRect();
        const startX = sealRect.left + sealRect.width / 2;
        const startY = sealRect.top + window.scrollY + sealRect.height / 2;
        
        // Ledakan confetti kecil
        setTimeout(() => {
            triggerConfettiExplosion(startX, startY);
        }, 300); // Tunggu sampai flap amplop mulai naik
    } else {
        // Jika di-klik kembali setelah terbuka, tutup amplopnya (opsi interaktif)
        // Kita hanya mengizinkan tutup jika di-klik di luar kertas surat, atau klik pada kertas surat tidak memicu penutupan.
        // Cek apakah klik bukan pada kertas surat itu sendiri
        const paper = document.getElementById("love-letter-paper");
        if (!paper.contains(e.target)) {
            envelopeInteractive.classList.remove("opened");
        }
    }
});
