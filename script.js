/* ====================================
   ROOP SUTRA - FASHION OUTFIT SYSTEM
   JavaScript File
   ==================================== */

// ===== AUTHENTICATION FUNCTIONS =====
/**
 * Switch between login and signup tabs
 * @param {String} tab - 'login' or 'signup'
 */
function switchAuthTab(tab) {
    // Update tab buttons
    const tabs = document.querySelectorAll('.auth-tab-btn');
    tabs.forEach(t => t.classList.remove('active'));
    event.target.classList.add('active');
    
    // Update forms
    const loginForm = document.getElementById('login-form');
    const signupForm = document.getElementById('signup-form');
    
    loginForm.classList.remove('active');
    signupForm.classList.remove('active');
    
    if (tab === 'login') {
        loginForm.classList.add('active');
    } else {
        signupForm.classList.add('active');
    }
}

/**
 * Handle login form submission
 * @param {Event} event - Form submission event
 */
function handleLogin(event) {
    event.preventDefault();
    
    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value.trim();
    
    if (!email || !password) {
        showAlert('Please fill in all fields!', 'warning');
        return;
    }
    
    // Check if user exists in localStorage
    const users = JSON.parse(localStorage.getItem('roopsutraUsers') || '[]');
    const user = users.find(u => u.email === email && u.password === password);
    
    if (!user) {
        // For demo, allow any login (auto-create account)
        const newUser = {
            id: Date.now(),
            name: email.split('@')[0],
            email: email,
            password: password
        };
        users.push(newUser);
        localStorage.setItem('roopsutraUsers', JSON.stringify(users));
        user = newUser;
    }
    
    // Set current session
    localStorage.setItem('roopsutraCurrentUser', JSON.stringify(user));
    
    console.log('✓ User logged in:', user.email);
    showAlert(`Welcome back, ${user.name}! 🎉`, 'success');
    
    // Clear forms
    document.getElementById('loginEmail').value = '';
    document.getElementById('loginPassword').value = '';
    
    // Show main app after short delay
    setTimeout(() => {
        showMainApp();
    }, 1000);
}

/**
 * Handle signup form submission
 * @param {Event} event - Form submission event
 */
function handleSignup(event) {
    event.preventDefault();
    
    const name = document.getElementById('signupName').value.trim();
    const email = document.getElementById('signupEmail').value.trim();
    const password = document.getElementById('signupPassword').value.trim();
    const bodyShape = document.getElementById('signupBodyShape').value || 'Not specified';
    const skinTone = document.getElementById('signupSkinTone').value || 'Not specified';
    const undertone = document.getElementById('signupUndertone').value || 'Not specified';
    
    if (!name || !email || !password) {
        showAlert('Please fill in all fields!', 'warning');
        return;
    }
    
    if (password.length < 6) {
        showAlert('Password must be at least 6 characters!', 'warning');
        return;
    }
    
    // Check if user already exists
    const users = JSON.parse(localStorage.getItem('roopsutraUsers') || '[]');
    if (users.some(u => u.email === email)) {
        showAlert('This email is already registered!', 'danger');
        return;
    }
    
    // Create new user with personalization data
    const newUser = {
        id: Date.now(),
        name: name,
        email: email,
        password: password,
        profile: {
            bodyShape: bodyShape,
            skinTone: skinTone,
            undertone: undertone
        }
    };
    
    users.push(newUser);
    localStorage.setItem('roopsutraUsers', JSON.stringify(users));
    
    // Set current session
    localStorage.setItem('roopsutraCurrentUser', JSON.stringify(newUser));
    
    console.log('✓ New user registered:', newUser.email);
    showAlert(`Welcome, ${newUser.name}! Account created! 🎉`, 'success');
    
    // Clear forms
    document.getElementById('signupName').value = '';
    document.getElementById('signupEmail').value = '';
    document.getElementById('signupPassword').value = '';
    document.getElementById('signupBodyShape').value = '';
    document.getElementById('signupSkinTone').value = '';
    document.getElementById('signupUndertone').value = '';
    
    // Show main app after short delay
    setTimeout(() => {
        showMainApp();
    }, 1000);
}

/**
 * Show main app after successful login
 */
function showMainApp() {
    const currentUser = JSON.parse(localStorage.getItem('roopsutraCurrentUser'));
    
    // Hide auth container
    const authContainer = document.getElementById('auth-container');
    authContainer.style.display = 'none';
    
    // Show main app
    const mainApp = document.getElementById('main-app');
    const navbar = document.getElementById('navbar-main');
    const footer = document.getElementById('footer-main');
    
    mainApp.style.display = 'block';
    navbar.style.display = 'block';
    footer.style.display = 'block';
    
    // Update user display name in navbar
    document.getElementById('userDisplayName').textContent = `👤 ${currentUser.name}`;
    
    // Initialize app
    initializeStorage();
    setupEventListeners();
    loadWardrobe();
    updateDashboardStats();
    showDashboard();
}

/**
 * Updated logout function
 */
function logoutApp() {
    if (confirm('Are you sure you want to logout?')) {
        // Clear current user session
        localStorage.removeItem('roopsutraCurrentUser');
        
        console.log('✓ User logged out');
        showAlert('Logged out successfully!', 'success');
        
        // Reload page to show login page
        setTimeout(() => {
            location.reload();
        }, 1500);
    }
}

// ===== INITIALIZATION =====
document.addEventListener('DOMContentLoaded', function() {
    console.log('🌸 RoopSutra App Initializing');
    
    // Check if user is logged in
    const currentUser = localStorage.getItem('roopsutraCurrentUser');
    
    if (currentUser) {
        // User is logged in, show main app
        console.log('✓ User session found');
        showMainApp();
    } else {
        // No user logged in, show auth page
        console.log('→ No session, showing login page');
        const authContainer = document.getElementById('auth-container');
        authContainer.style.display = 'flex';
    }
});

// ===== STORAGE FUNCTIONS =====
/**
 * Get current user ID for data isolation
 * @returns {String} Current user's ID
 */
function getCurrentUserId() {
    const currentUser = localStorage.getItem('roopsutraCurrentUser');
    if (currentUser) {
        const user = JSON.parse(currentUser);
        return user.id.toString();
    }
    return 'guest';
}

/**
 * Initialize localStorage with default data structure (per user)
 */
function initializeStorage() {
    const userId = getCurrentUserId();
    const wardrobeKey = `wardrobeData_${userId}`;
    const statsKey = `stats_${userId}`;
    
    // Initialize user's wardrobe if not exists
    if (!localStorage.getItem(wardrobeKey)) {
        localStorage.setItem(wardrobeKey, JSON.stringify([]));
        console.log(`✓ Initialized wardrobe for user ${userId}`);
    }
    
    // Initialize user's stats if not exists
    if (!localStorage.getItem(statsKey)) {
        localStorage.setItem(statsKey, JSON.stringify({
            outfitsGenerated: 0,
            analysisCount: 0,
            favoriteCount: 0
        }));
        console.log(`✓ Initialized stats for user ${userId}`);
    }
}

/**
 * Get wardrobe data from localStorage (user-specific)
 * @returns {Array} Wardrobe items for current user
 */
function getWardrobeData() {
    const userId = getCurrentUserId();
    const wardrobeKey = `wardrobeData_${userId}`;
    const data = localStorage.getItem(wardrobeKey);
    return data ? JSON.parse(data) : [];
}

/**
 * Save wardrobe data to localStorage (user-specific)
 * @param {Array} data - Wardrobe items to save
 */
function saveWardrobeData(data) {
    const userId = getCurrentUserId();
    const wardrobeKey = `wardrobeData_${userId}`;
    localStorage.setItem(wardrobeKey, JSON.stringify(data));
    console.log(`✓ Saved wardrobe for user ${userId}`);
}

/**
 * Get stats from localStorage (user-specific)
 * @returns {Object} Stats object for current user
 */
function getStats() {
    const userId = getCurrentUserId();
    const statsKey = `stats_${userId}`;
    const data = localStorage.getItem(statsKey);
    return data ? JSON.parse(data) : {
        outfitsGenerated: 0,
        analysisCount: 0,
        favoriteCount: 0
    };
}

/**
 * Save stats to localStorage (user-specific)
 * @param {Object} stats - Stats object to save
 */
function saveStats(stats) {
    const userId = getCurrentUserId();
    const statsKey = `stats_${userId}`;
    localStorage.setItem(statsKey, JSON.stringify(stats));
    console.log(`✓ Saved stats for user ${userId}`);
}

// ===== NAVIGATION FUNCTIONS =====
/**
 * Show a section and hide others
 * @param {String} sectionId - ID of section to show
 */
function showSection(sectionId) {
    // Hide all sections
    const sections = document.querySelectorAll('.section-container');
    sections.forEach(section => {
        section.classList.remove('show');
    });
    
    // Show the selected section
    const selectedSection = document.getElementById(sectionId);
    if (selectedSection) {
        selectedSection.classList.add('show');
        console.log(`✓ Showing section: ${sectionId}`);
    }
}

/**
 * Show saved outfits section
 */
function showSavedOutfits() {
    showSection('saved-section');
    loadSavedOutfits();
    loadFavoriteOutfits();
}

/**
 * Show dashboard section
 */
function showDashboard() {
    showSection('dashboard-section');
    updateDashboardStats();
}

/**
 * Show wardrobe section
 */
function showWardrobe() {
    showSection('wardrobe-section');
    loadWardrobe();
}

/**
 * Show final touch section
 */
function showFinalTouch() {
    showSection('finaltouch-section');
    resetFileUpload();
}

/**
 * Show build outfit section
 */
function showBuildOutfit() {
    showSection('buildoutfit-section');
}

/**
 * Logout and reload page
 */
function logoutAppOld() {
    if (confirm('Are you sure you want to logout? Your data will be preserved.')) {
        location.reload();
    }
}

// ===== WARDROBE FUNCTIONS =====
/**
 * Add a new wardrobe item
 * @param {Event} event - Form submission event
 */
function addWardrobeItem(event) {
    event.preventDefault();
    
    // Get form values
    const itemName = document.getElementById('itemName').value.trim();
    const itemCategory = document.getElementById('itemCategory').value;
    const itemColor = document.getElementById('itemColor').value.trim();
    
    // Validate
    if (!itemName || !itemCategory || !itemColor) {
        showAlert('Please fill all fields!', 'warning');
        return;
    }
    
    // Create item object
    const item = {
        id: Date.now(), // Unique ID using timestamp
        name: itemName,
        category: itemCategory,
        color: itemColor,
        dateAdded: new Date().toLocaleDateString()
    };
    
    // Get existing wardrobe
    const wardrobe = getWardrobeData();
    
    // Add new item
    wardrobe.push(item);
    
    // Save to localStorage
    saveWardrobeData(wardrobe);
    
    // Clear form
    document.getElementById('wardrobeForm').reset();
    
    // Reload wardrobe display
    loadWardrobe();
    
    // Update dashboard
    updateDashboardStats();
    
    // Show success message
    showAlert(`✓ ${itemName} added to wardrobe!`, 'success');
    console.log('Item added:', item);
}

/**
 * Load and display wardrobe items
 */
function loadWardrobe() {
    const wardrobe = getWardrobeData();
    const wardrobeList = document.getElementById('wardrobeList');
    
    if (wardrobe.length === 0) {
        wardrobeList.innerHTML = '<p class="text-muted text-center py-5">No items added yet. Start by adding your first item!</p>';
        return;
    }
    
    // Clear list
    wardrobeList.innerHTML = '';
    
    // Display each item
    wardrobe.forEach(item => {
        const itemHTML = createWardrobeItemHTML(item);
        wardrobeList.innerHTML += itemHTML;
    });
    
    console.log(`✓ Loaded ${wardrobe.length} wardrobe items`);
}

/**
 * Create HTML for a wardrobe item
 * @param {Object} item - Wardrobe item object
 * @returns {String} HTML string
 */
function createWardrobeItemHTML(item) {
    const colorValue = convertColorToHex(item.color);
    
    return `
        <div class="wardrobe-item">
            <div class="wardrobe-item-info">
                <div class="wardrobe-item-name">${item.name}</div>
                <div class="wardrobe-item-details">
                    <strong>${item.category}</strong> • ${item.color}
                </div>
            </div>
            <div style="display: flex; align-items: center; gap: 1rem;">
                <div class="wardrobe-item-color" style="background-color: ${colorValue};"></div>
                <div class="wardrobe-item-actions">
                    <button class="btn btn-delete btn-sm" onclick="deleteWardrobeItem(${item.id})">
                        <i class="fas fa-trash"></i> Delete
                    </button>
                </div>
            </div>
        </div>
    `;
}

/**
 * Delete a wardrobe item
 * @param {Number} itemId - ID of item to delete
 */
function deleteWardrobeItem(itemId) {
    const wardrobe = getWardrobeData();
    const itemToDelete = wardrobe.find(item => item.id === itemId);
    
    if (!itemToDelete) return;
    
    if (confirm(`Delete "${itemToDelete.name}"?`)) {
        // Remove item
        const updatedWardrobe = wardrobe.filter(item => item.id !== itemId);
        
        // Save to localStorage
        saveWardrobeData(updatedWardrobe);
        
        // Reload wardrobe
        loadWardrobe();
        
        // Update dashboard
        updateDashboardStats();
        
        showAlert(`✓ "${itemToDelete.name}" deleted!`, 'success');
        console.log('Item deleted:', itemId);
    }
}

// ===== FILE UPLOAD FUNCTIONS =====
/**
 * Setup file upload drag and drop
 */
function setupEventListeners() {
    const uploadArea = document.getElementById('uploadArea');
    
    if (uploadArea) {
        // Click to upload
        uploadArea.addEventListener('click', () => {
            document.getElementById('imageUpload').click();
        });
        
        // Drag and drop
        uploadArea.addEventListener('dragover', (e) => {
            e.preventDefault();
            uploadArea.style.backgroundColor = '#F0DCCB';
        });
        
        uploadArea.addEventListener('dragleave', () => {
            uploadArea.style.backgroundColor = 'var(--secondary-color)';
        });
        
        uploadArea.addEventListener('drop', (e) => {
            e.preventDefault();
            uploadArea.style.backgroundColor = 'var(--secondary-color)';
            
            const files = e.dataTransfer.files;
            if (files.length > 0) {
                handleImageUploadFile(files[0]);
            }
        });
    }
}

/**
 * Handle image file upload
 * @param {File} file - Image file
 */
function handleImageUploadFile(file) {
    if (!file.type.startsWith('image/')) {
        showAlert('Please upload an image file!', 'danger');
        return;
    }
    
    const reader = new FileReader();
    
    reader.onload = (e) => {
        const imageData = e.target.result;
        localStorage.setItem('uploadedImage', imageData);
        displayImagePreview(imageData);
        console.log('✓ Image uploaded');
    };
    
    reader.readAsDataURL(file);
}

/**
 * Handle image input change event
 * @param {Event} event - Input change event
 */
function handleImageUpload(event) {
    const file = event.target.files[0];
    if (file) {
        handleImageUploadFile(file);
    }
}

/**
 * Display image preview
 * @param {String} imageData - Base64 image data
 */
function displayImagePreview(imageData) {
    const previewContainer = document.getElementById('imagePreviewContainer');
    const previewImage = document.getElementById('imagePreview');
    
    previewImage.src = imageData;
    previewContainer.style.display = 'block';
    
    // Enable analyze button
    document.getElementById('analyzeBtn').disabled = false;
}

/**
 * Reset file upload
 */
function resetFileUpload() {
    document.getElementById('imageUpload').value = '';
    document.getElementById('imagePreviewContainer').style.display = 'none';
    document.getElementById('analyzeBtn').disabled = true;
    document.getElementById('outfitComplexity').value = '';
    document.getElementById('analysisUndertone').value = '';
    document.getElementById('suggestionsContainer').innerHTML = `
        <p class="text-muted text-center py-5">Upload an outfit image and click "Analyze Outfit" to get suggestions</p>
    `;
}

// ===== OUTFIT ANALYSIS FUNCTIONS =====
/**
 * Improved outfit analysis based on user profile and image
 */
function analyzeOutfit() {
    const suggestionsContainer = document.getElementById('suggestionsContainer');
    const currentUser = JSON.parse(localStorage.getItem('roopsutraCurrentUser'));
    const userProfile = currentUser.profile || {};
    const outfitComplexity = document.getElementById('outfitComplexity').value;
    const analysisUndertone = document.getElementById('analysisUndertone').value;
    
    // Show loading message
    suggestionsContainer.innerHTML = '<p class="text-muted text-center py-5"><i class="fas fa-spinner fa-spin"></i> Analyzing your outfit...</p>';
    
    // Simulate analysis delay
    setTimeout(() => {
        // Get outfit-specific suggestions
        const outfitSuggestions = generateOutfitSpecificSuggestions(outfitComplexity);
        
        // Get color recommendations based on undertone
        const colorSuggestions = generateColorSuggestions(analysisUndertone, outfitComplexity);
        
        // Get personalized suggestions based on user profile
        const personalSuggestions = generatePersonalizedSuggestions(userProfile);
        
        // Combine all suggestions (prioritize outfit-specific)
        const allSuggestions = [...outfitSuggestions, ...colorSuggestions, ...personalSuggestions].slice(0, 6);
        
        // Update stats
        const stats = getStats();
        stats.analysisCount += 1;
        saveStats(stats);
        updateDashboardStats();
        
        // Display suggestions with context
        let suggestionsHTML = '<div class="suggestions-list">';
        
        // Show analysis context
        if (outfitComplexity || analysisUndertone) {
            let contextInfo = '📊 Analysis Context: ';
            if (outfitComplexity) contextInfo += `Style: ${outfitComplexity}`;
            if (analysisUndertone) contextInfo += ` | Undertone: ${analysisUndertone}`;
            suggestionsHTML += `<div class="alert alert-info"><small><strong>${contextInfo}</strong></small></div>`;
        }
        
        // Show profile info if available
        if (userProfile.bodyShape && userProfile.bodyShape !== 'Not specified') {
            suggestionsHTML += `<div class="alert alert-secondary"><small><strong>👤 Your Profile:</strong> Body Shape: ${userProfile.bodyShape}, Skin Tone: ${userProfile.skinTone || 'Not specified'}</small></div>`;
        }
        
        allSuggestions.forEach(suggestion => {
            suggestionsHTML += `
                <div class="suggestion-item">
                    <strong>${suggestion.title}</strong>
                    <p>${suggestion.description}</p>
                </div>
            `;
        });
        suggestionsHTML += '</div>';
        
        suggestionsContainer.innerHTML = suggestionsHTML;
        showAlert('✓ Outfit analysis complete!', 'success');
        console.log('✓ Outfit analyzed with personalized suggestions:', allSuggestions);
    }, 1500);
}

/**
 * Generate outfit-specific suggestions based on outfit style
 * @param {String} outfitStyle - Style of outfit (Casual, Business, Formal, Party, Athletic)
 * @returns {Array} Array of outfit-specific suggestion objects
 */
function generateOutfitSpecificSuggestions(outfitStyle) {
    const suggestions = {
        'Casual': [
            { title: "👟 Shoes Match", description: "White or neutral sneakers with casual jeans and t-shirt pair perfectly. Keep it relaxed and comfortable." },
            { title: "⌚ Accessories", description: "A simple watch or casual bracelet complements the look. Keep accessories minimal and functional." },
            { title: "🧥 Layering", description: "Add a light jacket or hoodie to create dimension and prepare for changing weather." }
        ],
        'Business': [
            { title: "👞 Professional Shoes", description: "Pair with polished leather shoes (oxfords, loafers) to maintain a professional appearance." },
            { title: "⌚ Formal Watch", description: "A classic watch with a leather or metal band adds sophistication and shows attention to detail." },
            { title: "👔 Finishing Touch", description: "Consider a belt in matching color and minimalist accessories to complete the professional look." }
        ],
        'Formal': [
            { title: "👠 Elegant Heels", description: "Formal wear deserves elegant heels in gold, silver, black, or nude tones for an elongated silhouette." },
            { title: "💎 Statement Jewelry", description: "A delicate necklace, earrings, or bracelet elevates the formal outfit. Choose matching metals." },
            { title: "👜 Clutch or Bag", description: "A small elegant clutch or structured handbag completes the formal ensemble perfectly." }
        ],
        'Party': [
            { title: "👠 Stylish Heels", description: "Party outfits shine with statement heels or elegant pumps in contrasting or metallic colors." },
            { title: "💎 Bold Accessories", description: "Go bold with layered jewelry - stacked bracelets, statement necklaces, or chandelier earrings." },
            { title: "✨ Shimmer Details", description: "Metallic belts, shiny shoes, or sequined accessories add that party sparkle and glamour." }
        ],
        'Athletic': [
            { title: "👟 Performance Shoes", description: "Match with high-quality athletic sneakers designed for your activity for comfort and support." },
            { title: "⌚ Sports Watch", description: "A fitness tracker or sports watch is both functional and stylish with athletic wear." },
            { title: "🎒 Proper Bag", description: "Use a backpack or gym bag designed for athletic activities - practical yet coordinated." }
        ]
    };
    
    return suggestions[outfitStyle] || suggestions['Casual'];
}

/**
 * Generate color recommendations based on undertone
 * @param {String} undertone - User's undertone (Warm, Cool, Neutral)
 * @param {String} outfitStyle - Style of outfit
 * @returns {Array} Array of color suggestion objects
 */
function generateColorSuggestions(undertone, outfitStyle) {
    const suggestions = {
        'Warm': [
            { title: "🌞 Gold Over Silver", description: "Gold jewelry, warm metal tones, and rose gold accessories complement warm undertones beautifully." },
            { title: "🎨 Warm Color Palette", description: "Choose warm colors: coral, peach, warm reds, olive greens, warm browns, mustard yellow, and gold." },
            { title: "✨ Metallic Choice", description: "Copper and bronze metallics are your best friends. Avoid cool silvers and icy tones." }
        ],
        'Cool': [
            { title: "💎 Silver Over Gold", description: "Silver, platinum, and white gold jewelry enhance cool undertones. Avoid warm metallics." },
            { title: "🎨 Cool Color Palette", description: "Stick to cool colors: true reds, blues, purples, jewel tones, blacks, grays, and cool pinks." },
            { title: "✨ Cool Metallics", description: "Silver, platinum, and white metals look stunning. Avoid copper and rose gold finishes." }
        ],
        'Neutral': [
            { title: "⚖️ Both Metals Work", description: "You're lucky! Both gold and silver look great on you. Mix and match based on your outfit." },
            { title: "🎨 Flexible Palette", description: "Experiment with both warm and cool colors. Your neutral undertone adapts well to most shades." },
            { title: "✨ Mix Metallics", description: "Feel free to combine gold and silver in the same outfit - it creates an interesting look for you." }
        ]
    };
    
    return suggestions[undertone] || suggestions['Neutral'];
}

/**
 * Generate personalized outfit suggestions based on user profile
 * @param {Object} userProfile - User's profile data (bodyShape, skinTone, undertone)
 * @returns {Array} Array of personalized suggestion objects
 */
function generatePersonalizedSuggestions(userProfile) {
    const bodyShape = userProfile.bodyShape || 'Not specified';
    const skinTone = userProfile.skinTone || 'Not specified';
    const undertone = userProfile.undertone || 'Not specified';
    
    // Body shape specific suggestions
    const bodyShapeSuggestions = {
        'Hourglass': [
            { title: "⏳ Accentuate Your Curves", description: "Wear fitted clothing that shows off your balanced proportions. Wrap dresses, belted styles, and form-fitting tops work great for you." },
            { title: "🎯 Perfect Fit Tips", description: "Choose pieces that cinch at the waist to highlight your natural curves. Avoid oversized or shapeless clothing." }
        ],
        'Pear': [
            { title: "🍐 Balance Your Silhouette", description: "Wear tops with details (patterns, bright colors, ruffles) to draw attention upward. A-line or bootcut pants balance wider hips." },
            { title: "👚 Focus on Upper Body", description: "Pair fitted or dark bottoms with statement tops. Light-colored or textured tops complement your shape." }
        ],
        'Apple': [
            { title: "🍎 Minimize Midsection", description: "Wear loose, flowing tops that drape away from the center. Vertical lines and darker colors on the torso are flattering." },
            { title: "👖 Leg Focus", description: "Fitted or light-colored bottoms draw attention to your legs. Straight or bootcut styles work well." }
        ],
        'Rectangle': [
            { title: "📦 Create Definition", description: "Add volume at the bust and hips with ruffles, patterns, or embellishments. Peplum tops and layered clothing add curves." },
            { title: "🎀 Belted Styles", description: "Belted dresses and cinched waistlines create the illusion of curves. Horizontal stripes and strategic color blocking help." }
        ],
        'Inverted Triangle': [
            { title: "△ Balance Shoulders", description: "Wear darker colors or fitted tops on top. Light colors, patterns, and volume on bottom draw attention to your lower body." },
            { title: "🎨 Pattern Play", description: "Use colorful or patterned bottoms to balance broader shoulders. A-line skirts and wide-leg pants work beautifully." }
        ]
    };
    
    // Skin tone/undertone specific suggestions
    const toneSuggestions = {
        'Warm': [
            { title: "🌞 Warm Color Palette", description: `As a ${skinTone} skin tone with warm undertones, colors like gold, copper, coral, olive green, and warm browns complement you beautifully.` },
            { title: "✨ Avoid Cool Tones", description: "Silver jewelry and cool-toned clothing might wash you out. Choose rose gold, bronze, and warm metallics instead." }
        ],
        'Cool': [
            { title: "❄️ Cool Color Palette", description: `With your ${skinTone} skin and cool undertone, blues, purples, pinks, and silvers are your best friends. Cool jewel tones look stunning.` },
            { title: "💎 Choose Silver & Platinum", description: "Silver jewelry and platinum metals enhance your natural coloring. Avoid warm golds and oranges." }
        ],
        'Neutral': [
            { title: "⚖️ Maximum Flexibility", description: `Your ${skinTone} neutral undertone means you can wear both warm and cool colors beautifully. Experiment freely!` },
            { title: "🎨 Best of Both", description: "You can pull off both gold and silver jewelry. Focus on colors that complement your personal style." }
        ]
    };
    
    let suggestions = [];
    
    // Add body shape suggestions
    if (bodyShapeSuggestions[bodyShape]) {
        suggestions.push(...bodyShapeSuggestions[bodyShape]);
    }
    
    // Add tone suggestions
    if (toneSuggestions[undertone]) {
        suggestions.push(...toneSuggestions[undertone]);
    }
    
    // Add general outfit suggestions if profile is not specified
    if (!userProfile.bodyShape || userProfile.bodyShape === 'Not specified') {
        suggestions.push(...getGeneralOutfitSuggestions());
    }
    
    // Shuffle and return up to 5 suggestions
    const shuffled = suggestions.sort(() => 0.5 - Math.random());
    return shuffled.slice(0, 5);
}

/**
 * Generate general outfit suggestions (no profile data)
 * @returns {Array} Array of suggestion objects
 */
function getGeneralOutfitSuggestions() {
    return [
        {
            title: "🎀 Accessorize",
            description: "Try adding accessories like a belt, watch, or jewelry to enhance the overall look and make it more sophisticated."
        },
        {
            title: "🌈 Color Harmony",
            description: "Use contrasting colors to create visual interest. Consider adding a statement piece in a complementary color."
        },
        {
            title: "✨ Layering",
            description: "Add layers like a jacket, cardigan, or scarf to create depth and dimension in your outfit."
        },
        {
            title: "👠 Footwear",
            description: "The shoes can completely change an outfit. Consider pairing with different shoe styles like loafers, heels, or sneakers."
        },
        {
            title: "🎨 Avoid Clashing",
            description: "Avoid mixing too many patterns. Stick to one main pattern and complement with solid colors."
        }
    ];
}

// ===== BUILD OUTFIT FUNCTIONS =====
/**
 * Generate random outfits based on occasion (with accessories)
 */
/**
 * Get occasion-specific suggestion outfits
 * @param {String} occasion - The occasion (Casual, Party, Date, Wedding)
 * @param {Number} count - Number of suggestions to return (default 2)
 * @returns {Array} Array of outfit suggestions for the occasion
 */
function getOccasionSuggestionOutfits(occasion, count = 2) {
    const occasionSuggestions = {
        'Casual': [
            { 
                occasion: 'Casual',
                top: { name: 'T-Shirt', color: 'Blue' }, 
                bottom: { name: 'Jeans', color: 'Dark Blue' }, 
                shoes: { name: 'Sneakers', color: 'White' },
                accessories: { name: 'Casual Watch', color: 'Black' }
            },
            { 
                occasion: 'Casual',
                top: { name: 'Casual Shirt', color: 'White' }, 
                bottom: { name: 'Chinos', color: 'Beige' }, 
                shoes: { name: 'Casual Shoes', color: 'Brown' },
                accessories: { name: 'Leather Belt', color: 'Brown' }
            },
            { 
                occasion: 'Casual',
                top: { name: 'Hoodie', color: 'Gray' }, 
                bottom: { name: 'Joggers', color: 'Gray' }, 
                shoes: { name: 'Sneakers', color: 'Black' },
                accessories: null
            }
        ],
        'Party': [
            { 
                occasion: 'Party',
                top: { name: 'Blazer', color: 'Black' }, 
                bottom: { name: 'Dress Pants', color: 'Black' }, 
                shoes: { name: 'Formal Shoes', color: 'Black' },
                accessories: { name: 'Cufflinks', color: 'Silver' }
            },
            { 
                occasion: 'Party',
                top: { name: 'Party Top', color: 'Gold' }, 
                bottom: { name: 'Black Dress Pants', color: 'Black' }, 
                shoes: { name: 'Heels', color: 'Gold' },
                accessories: { name: 'Gold Necklace', color: 'Gold' }
            },
            { 
                occasion: 'Party',
                top: { name: 'Shirt', color: 'Navy' }, 
                bottom: { name: 'Dress Pants', color: 'Navy' }, 
                shoes: { name: 'Formal Shoes', color: 'Brown' },
                accessories: { name: 'Tie', color: 'Navy' }
            }
        ],
        'Date': [
            { 
                occasion: 'Date',
                top: { name: 'Blouse', color: 'Burgundy' }, 
                bottom: { name: 'Jeans', color: 'Light Blue' }, 
                shoes: { name: 'Boots', color: 'Brown' },
                accessories: { name: 'Scarf', color: 'Burgundy' }
            },
            { 
                occasion: 'Date',
                top: { name: 'Sweater', color: 'Cream' }, 
                bottom: { name: 'Skirt', color: 'Navy' }, 
                shoes: { name: 'Flats', color: 'Navy' },
                accessories: { name: 'Pearl Earrings', color: 'White' }
            },
            { 
                occasion: 'Date',
                top: { name: 'Dress', color: 'Coral' }, 
                bottom: { name: 'Dress', color: 'Coral' }, 
                shoes: { name: 'Sandals', color: 'Gold' },
                accessories: { name: 'Delicate Bracelet', color: 'Gold' }
            }
        ],
        'Wedding': [
            { 
                occasion: 'Wedding',
                top: { name: 'Dress', color: 'Maroon' }, 
                bottom: { name: 'Gown Skirt', color: 'Maroon' }, 
                shoes: { name: 'Heels', color: 'Maroon' },
                accessories: { name: 'Diamond Earrings', color: 'Silver' }
            },
            { 
                occasion: 'Wedding',
                top: { name: 'Dress', color: 'Maroon' }, 
                bottom: { name: 'Gown Skirt', color: 'Red' }, 
                shoes: { name: 'Heels', color: 'Red' },
                accessories: { name: 'Diamond Bracelet', color: 'Silver' }
            },
            { 
                occasion: 'Wedding',
                top: { name: 'Dress', color: 'Gold' }, 
                bottom: { name: 'Dress Bottom', color: 'Gold' }, 
                shoes: { name: 'Heels', color: 'Gold' },
                accessories: { name: 'Gold Clutch', color: 'Gold' }
            }
        ]
    };
    
    const suggestions = occasionSuggestions[occasion] || occasionSuggestions['Casual'];
    
    // Shuffle and return requested count
    const shuffled = suggestions.sort(() => Math.random() - 0.5);
    return shuffled.slice(0, count);
}
function generateOutfits() {

    const occasion = document.getElementById('occasionSelect').value;
    const wardrobe = getWardrobeData();
    const outfitsContainer = document.getElementById('outfitsContainer');
    
    // Check if wardrobe has items
    if (wardrobe.length === 0) {
        console.log('No wardrobe items, showing default outfits');
        displayDefaultOutfits(occasion);
        return;
    }
    
    // Generate 1 outfit from actual wardrobe items
    const wardrobeOutfit = {
        outfitId: Date.now(),
        occasion: occasion,
        isFromWardrobe: true,
        top: getRandomItemByCategory('Top', wardrobe),
        bottom: getRandomItemByCategory('Bottom', wardrobe),
        shoes: getRandomItemByCategory('Shoes', wardrobe) || { name: 'Casual Shoes', color: 'Brown' },
        accessories: getRandomItemByCategory('Accessories', wardrobe)
    };
    
    // Get 2 occasion-specific suggestion outfits
    const suggestionOutfits = getOccasionSuggestionOutfits(occasion, 2);
    suggestionOutfits.forEach((outfit, idx) => {
        outfit.isFromWardrobe = false;
        outfit.outfitId = Date.now() + idx + 1;
    });
    
    // Combine outfits (wardrobe outfit first, then suggestions)
    const outfits = [wardrobeOutfit, ...suggestionOutfits];
    
    // Display outfits
    displayOutfits(outfits, occasion);
    
    // Update stats (don't count outfits generated)
    const stats = getStats();
    saveStats(stats);
    updateDashboardStats();
    
    showAlert('✓ Outfits generated successfully! 👗', 'success');
    console.log('✓ Generated outfits for', occasion, outfits);
}

/**
 * Get saved outfits for current user
 * @returns {Array} Array of saved outfit objects
 */
function getSavedOutfits() {
    const userId = getCurrentUserId();
    const key = `savedOutfits_${userId}`;
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : [];
}

/**
 * Save outfit to saved list
 * @param {Object} outfit - Outfit object to save
 */
function saveSavedOutfit(outfit) {
    const userId = getCurrentUserId();
    const key = `savedOutfits_${userId}`;
    const outfits = getSavedOutfits();
    
    outfit.savedId = Date.now();
    outfit.savedDate = new Date().toLocaleDateString();
    outfits.push(outfit);
    
    localStorage.setItem(key, JSON.stringify(outfits));
    console.log(`✓ Outfit saved for user ${userId}`);
}

/**
 * Get favorite outfits for current user
 * @returns {Array} Array of favorite outfit objects
 */
function getFavoriteOutfits() {
    const userId = getCurrentUserId();
    const key = `favoriteOutfits_${userId}`;
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : [];
}

/**
 * Save outfit to favorites
 * @param {Object} outfit - Outfit object to save as favorite
 */
function saveFavoriteOutfit(outfit) {
    const userId = getCurrentUserId();
    const key = `favoriteOutfits_${userId}`;
    const outfits = getFavoriteOutfits();
    
    outfit.favoriteId = Date.now();
    outfit.favoriteDate = new Date().toLocaleDateString();
    outfits.push(outfit);
    
    localStorage.setItem(key, JSON.stringify(outfits));
    console.log(`✓ Outfit added to favorites for user ${userId}`);
}

/**
 * Remove outfit from saved list
 * @param {Number} savedId - Saved outfit ID
 */
function removeSavedOutfit(savedId) {
    const userId = getCurrentUserId();
    const key = `savedOutfits_${userId}`;
    let outfits = getSavedOutfits();
    
    outfits = outfits.filter(outfit => outfit.savedId !== savedId);
    localStorage.setItem(key, JSON.stringify(outfits));
    
    showAlert('✓ Outfit removed from saved', 'info');
    loadSavedOutfits();
}

/**
 * Remove outfit from favorites
 * @param {Number} favoriteId - Favorite outfit ID
 */
function removeFavoriteOutfit(favoriteId) {
    const userId = getCurrentUserId();
    const key = `favoriteOutfits_${userId}`;
    let outfits = getFavoriteOutfits();
    
    outfits = outfits.filter(outfit => outfit.favoriteId !== favoriteId);
    localStorage.setItem(key, JSON.stringify(outfits));
    
    showAlert('❤️ Outfit removed from favorites', 'info');
    loadFavoriteOutfits();
}

/**
 * Get random item by category from wardrobe
 * @param {String} category - Item category
 * @param {Array} wardrobe - Wardrobe items
 * @returns {Object} Random item or null
 */
function getRandomItemByCategory(category, wardrobe) {
    const itemsInCategory = wardrobe.filter(item => item.category === category);
    
    if (itemsInCategory.length === 0) return null;
    
    return itemsInCategory[Math.floor(Math.random() * itemsInCategory.length)];
}

/**
 * Display default outfits (when wardrobe is empty)
 * @param {String} occasion - Selected occasion
 */
function displayDefaultOutfits(occasion) {
    const defaultOutfits = {
        'Casual': [
            { 
                outfitId: 1, 
                occasion: 'Casual',
                top: { name: 'T-Shirt', color: 'Blue' }, 
                bottom: { name: 'Jeans', color: 'Dark Blue' }, 
                shoes: { name: 'Sneakers', color: 'White' },
                accessories: { name: 'Casual Watch', color: 'Black' }
            },
            { 
                outfitId: 2, 
                occasion: 'Casual',
                top: { name: 'Casual Shirt', color: 'White' }, 
                bottom: { name: 'Chinos', color: 'Beige' }, 
                shoes: { name: 'Casual Shoes', color: 'Brown' },
                accessories: { name: 'Leather Belt', color: 'Brown' }
            },
            { 
                outfitId: 3, 
                occasion: 'Casual',
                top: { name: 'Hoodie', color: 'Gray' }, 
                bottom: { name: 'Joggers', color: 'Gray' }, 
                shoes: { name: 'Sneakers', color: 'Black' },
                accessories: null
            }
        ],
        'Party': [
            { 
                outfitId: 4, 
                occasion: 'Party',
                top: { name: 'Blazer', color: 'Black' }, 
                bottom: { name: 'Dress Pants', color: 'Black' }, 
                shoes: { name: 'Formal Shoes', color: 'Black' },
                accessories: { name: 'Cufflinks', color: 'Silver' }
            },
            { 
                outfitId: 5, 
                occasion: 'Party',
                top: { name: 'Party Top', color: 'Gold' }, 
                bottom: { name: 'Black Dress Pants', color: 'Black' }, 
                shoes: { name: 'Heels', color: 'Gold' },
                accessories: { name: 'Gold Necklace', color: 'Gold' }
            },
            { 
                outfitId: 6, 
                occasion: 'Party',
                top: { name: 'Shirt', color: 'Navy' }, 
                bottom: { name: 'Dress Pants', color: 'Navy' }, 
                shoes: { name: 'Formal Shoes', color: 'Brown' },
                accessories: { name: 'Tie', color: 'Navy' }
            }
        ],
        'Date': [
            { 
                outfitId: 7, 
                occasion: 'Date',
                top: { name: 'Blouse', color: 'Burgundy' }, 
                bottom: { name: 'Jeans', color: 'Light Blue' }, 
                shoes: { name: 'Boots', color: 'Brown' },
                accessories: { name: 'Scarf', color: 'Burgundy' }
            },
            { 
                outfitId: 8, 
                occasion: 'Date',
                top: { name: 'Sweater', color: 'Cream' }, 
                bottom: { name: 'Skirt', color: 'Navy' }, 
                shoes: { name: 'Flats', color: 'Navy' },
                accessories: { name: 'Pearl Earrings', color: 'White' }
            },
            { 
                outfitId: 9, 
                occasion: 'Date',
                top: { name: 'Shirt', color: 'Pink' }, 
                bottom: { name: 'Jeans', color: 'Black' }, 
                shoes: { name: 'Sneakers', color: 'Pink' },
                accessories: null
            }
        ],
        'Wedding': [
            { 
                outfitId: 10, 
                occasion: 'Wedding',
                top: { name: 'Dress Shirt', color: 'White' }, 
                bottom: { name: 'Suit Pants', color: 'Black' }, 
                shoes: { name: 'Formal Shoes', color: 'Black' },
                accessories: { name: 'Pocket Square', color: 'White' }
            },
            { 
                outfitId: 11, 
                occasion: 'Wedding',
                top: { name: 'Gown', color: 'Red' }, 
                bottom: { name: 'Gown Skirt', color: 'Red' }, 
                shoes: { name: 'Heels', color: 'Red' },
                accessories: { name: 'Diamond Bracelet', color: 'Silver' }
            },
            { 
                outfitId: 12, 
                occasion: 'Wedding',
                top: { name: 'Dress', color: 'Gold' }, 
                bottom: { name: 'Dress Bottom', color: 'Gold' }, 
                shoes: { name: 'Heels', color: 'Gold' },
                accessories: { name: 'Gold Clutch', color: 'Gold' }
            }
        ]
    };
    
    const outfits = defaultOutfits[occasion] || defaultOutfits['Casual'];
    displayOutfits(outfits, occasion);
}

/**
 * Display outfit cards
 * @param {Array} outfits - Array of outfit objects
 * @param {String} occasion - Selected occasion
 */
function displayOutfits(outfits, occasion) {
    const outfitsContainer = document.getElementById('outfitsContainer');
    let outfitsHTML = '';
    
    outfits.forEach((outfit, index) => {
        const accessoriesHTML = outfit.accessories ? `
            <div class="outfit-item">
                <div class="outfit-item-category">💎 Accessories</div>
                <div class="outfit-item-name">${outfit.accessories.name}</div>
                <div class="outfit-item-color" style="background-color: ${convertColorToHex(outfit.accessories.color || 'Gray')}; margin-top: 0.5rem;"></div>
                <div style="font-size: 0.85rem; color: var(--text-light); margin-top: 0.5rem;">${outfit.accessories.color || 'Gray'}</div>
            </div>
        ` : '';

        const outfitData = JSON.stringify(outfit).replace(/"/g, '&quot;');
        
        // Add badge to show if outfit is from wardrobe or suggestion
        const badgeHTML = outfit.isFromWardrobe 
            ? '<span style="display: inline-block; background-color: #28a745; color: white; padding: 0.25rem 0.75rem; border-radius: 20px; font-size: 0.75rem; margin-bottom: 1rem; font-weight: bold;">👕 From Your Wardrobe</span>'
            : '<span style="display: inline-block; background-color: #007bff; color: white; padding: 0.25rem 0.75rem; border-radius: 20px; font-size: 0.75rem; margin-bottom: 1rem; font-weight: bold;">✨ Occasion Suggestion</span>';
        
        const outfitHTML = `
            <div class="col-lg-4 mb-4">
                <div class="outfit-card">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
                        <h5 style="color: var(--primary-color); margin-bottom: 0;">
                            <i class="fas fa-shirt"></i> Outfit ${index + 1}
                        </h5>
                    </div>
                    ${badgeHTML}
                    
                    <div class="outfit-item">
                        <div class="outfit-item-category">👕 Top</div>
                        <div class="outfit-item-name">${outfit.top?.name || 'Top'}</div>
                        <div class="outfit-item-color" style="background-color: ${convertColorToHex(outfit.top?.color || 'Gray')}; margin-top: 0.5rem;"></div>
                        <div style="font-size: 0.85rem; color: var(--text-light); margin-top: 0.5rem;">${outfit.top?.color || 'Gray'}</div>
                    </div>
                    
                    <div class="outfit-item">
                        <div class="outfit-item-category">👖 Bottom</div>
                        <div class="outfit-item-name">${outfit.bottom?.name || 'Bottom'}</div>
                        <div class="outfit-item-color" style="background-color: ${convertColorToHex(outfit.bottom?.color || 'Blue')}; margin-top: 0.5rem;"></div>
                        <div style="font-size: 0.85rem; color: var(--text-light); margin-top: 0.5rem;">${outfit.bottom?.color || 'Blue'}</div>
                    </div>
                    
                    <div class="outfit-item">
                        <div class="outfit-item-category">👠 Shoes</div>
                        <div class="outfit-item-name">${outfit.shoes?.name || 'Shoes'}</div>
                        <div class="outfit-item-color" style="background-color: ${convertColorToHex(outfit.shoes?.color || 'Brown')}; margin-top: 0.5rem;"></div>
                        <div style="font-size: 0.85rem; color: var(--text-light); margin-top: 0.5rem;">${outfit.shoes?.color || 'Brown'}</div>
                    </div>
                    
                    ${accessoriesHTML}
                    
                    <div class="outfit-actions">
                        <button class="btn btn-outline-custom btn-sm" onclick="addOutfitToFavorites('${outfitData}')">
                            <i class="fas fa-heart"></i> Favorite
                        </button>
                        <button class="btn btn-outline-custom btn-sm" onclick="addOutfitToSaved('${outfitData}')">
                            <i class="fas fa-save"></i> Save
                        </button>
                    </div>
                </div>
            </div>
        `;
        outfitsHTML += outfitHTML;
    });
    
    outfitsContainer.innerHTML = outfitsHTML;
}

/**
 * Add outfit to favorites
 * @param {String} outfitData - Outfit data as JSON string
 */
function addOutfitToFavorites(outfitData) {
    const outfit = JSON.parse(outfitData.replace(/&quot;/g, '"'));
    saveFavoriteOutfit(outfit);
    
    const stats = getStats();
    stats.favoriteCount += 1;
    saveStats(stats);
    updateDashboardStats();
    
    showAlert('❤️ Added to favorites!', 'success');
    console.log('Outfit added to favorites:', outfit);
}

/**
 * Save outfit
 * @param {String} outfitData - Outfit data as JSON string
 */
function addOutfitToSaved(outfitData) {
    const outfit = JSON.parse(outfitData.replace(/&quot;/g, '"'));
    saveSavedOutfit(outfit);
    
    showAlert('💾 Outfit saved!', 'success');
    console.log('Outfit saved:', outfit);
}

/**
 * Load and display saved outfits
 */
function loadSavedOutfits() {
    const outfits = getSavedOutfits();
    const container = document.getElementById('savedOutfitsContainer');
    
    if (outfits.length === 0) {
        container.innerHTML = '<p class="text-muted text-center py-5">No saved outfits yet. Generate an outfit and save it!</p>';
        return;
    }
    
    let html = '';
    outfits.forEach((outfit) => {
        const accessoriesHTML = outfit.accessories ? `
            <div class="outfit-item">
                <div class="outfit-item-category">💎 Accessories</div>
                <div class="outfit-item-name">${outfit.accessories.name}</div>
                <div class="outfit-item-color" style="background-color: ${convertColorToHex(outfit.accessories.color || 'Gray')}; margin-top: 0.5rem;"></div>
            </div>
        ` : '';

        html += `
            <div class="col-lg-4 mb-4">
                <div class="outfit-card">
                    <h5 style="color: var(--primary-color); margin-bottom: 1rem;">
                        <i class="fas fa-shirt"></i> ${outfit.occasion || 'Outfit'}
                    </h5>
                    <p style="font-size: 0.85rem; color: var(--text-light);">Saved: ${outfit.savedDate || 'Recently'}</p>
                    
                    <div class="outfit-item">
                        <div class="outfit-item-category">👕 Top</div>
                        <div class="outfit-item-name">${outfit.top?.name || 'Top'}</div>
                        <div class="outfit-item-color" style="background-color: ${convertColorToHex(outfit.top?.color || 'Gray')}; margin-top: 0.5rem;"></div>
                    </div>
                    
                    <div class="outfit-item">
                        <div class="outfit-item-category">👖 Bottom</div>
                        <div class="outfit-item-name">${outfit.bottom?.name || 'Bottom'}</div>
                        <div class="outfit-item-color" style="background-color: ${convertColorToHex(outfit.bottom?.color || 'Blue')}; margin-top: 0.5rem;"></div>
                    </div>
                    
                    <div class="outfit-item">
                        <div class="outfit-item-category">👠 Shoes</div>
                        <div class="outfit-item-name">${outfit.shoes?.name || 'Shoes'}</div>
                        <div class="outfit-item-color" style="background-color: ${convertColorToHex(outfit.shoes?.color || 'Brown')}; margin-top: 0.5rem;"></div>
                    </div>
                    
                    ${accessoriesHTML}
                    
                    <div class="outfit-actions">
                        <button class="btn btn-outline-danger btn-sm" onclick="removeSavedOutfit(${outfit.savedId})">
                            <i class="fas fa-trash"></i> Remove
                        </button>
                    </div>
                </div>
            </div>
        `;
    });
    
    container.innerHTML = html;
}

/**
 * Load and display favorite outfits
 */
function loadFavoriteOutfits() {
    const outfits = getFavoriteOutfits();
    const container = document.getElementById('favoritesContainer');
    
    if (outfits.length === 0) {
        container.innerHTML = '<p class="text-muted text-center py-5">No favorite outfits yet. Generate an outfit and add to favorites!</p>';
        return;
    }
    
    let html = '';
    outfits.forEach((outfit) => {
        const accessoriesHTML = outfit.accessories ? `
            <div class="outfit-item">
                <div class="outfit-item-category">💎 Accessories</div>
                <div class="outfit-item-name">${outfit.accessories.name}</div>
                <div class="outfit-item-color" style="background-color: ${convertColorToHex(outfit.accessories.color || 'Gray')}; margin-top: 0.5rem;"></div>
            </div>
        ` : '';

        html += `
            <div class="col-lg-4 mb-4">
                <div class="outfit-card">
                    <h5 style="color: var(--primary-color); margin-bottom: 1rem;">
                        <i class="fas fa-heart"></i> ${outfit.occasion || 'Outfit'}
                    </h5>
                    <p style="font-size: 0.85rem; color: var(--text-light);">Favorited: ${outfit.favoriteDate || 'Recently'}</p>
                    
                    <div class="outfit-item">
                        <div class="outfit-item-category">👕 Top</div>
                        <div class="outfit-item-name">${outfit.top?.name || 'Top'}</div>
                        <div class="outfit-item-color" style="background-color: ${convertColorToHex(outfit.top?.color || 'Gray')}; margin-top: 0.5rem;"></div>
                    </div>
                    
                    <div class="outfit-item">
                        <div class="outfit-item-category">👖 Bottom</div>
                        <div class="outfit-item-name">${outfit.bottom?.name || 'Bottom'}</div>
                        <div class="outfit-item-color" style="background-color: ${convertColorToHex(outfit.bottom?.color || 'Blue')}; margin-top: 0.5rem;"></div>
                    </div>
                    
                    <div class="outfit-item">
                        <div class="outfit-item-category">👠 Shoes</div>
                        <div class="outfit-item-name">${outfit.shoes?.name || 'Shoes'}</div>
                        <div class="outfit-item-color" style="background-color: ${convertColorToHex(outfit.shoes?.color || 'Brown')}; margin-top: 0.5rem;"></div>
                    </div>
                    
                    ${accessoriesHTML}
                    
                    <div class="outfit-actions">
                        <button class="btn btn-outline-danger btn-sm" onclick="removeFavoriteOutfit(${outfit.favoriteId})">
                            <i class="fas fa-trash"></i> Remove
                        </button>
                    </div>
                </div>
            </div>
        `;
    });
    
    container.innerHTML = html;
}

// ===== UTILITY FUNCTIONS =====
/**
 * Convert color name to hex code
 * @param {String} colorName - Color name
 * @returns {String} Hex color code
 */
function convertColorToHex(colorName) {
    const colorMap = {
        'red': '#FF6B6B',
        'blue': '#4ECDC4',
        'green': '#95E1D3',
        'yellow': '#FFE66D',
        'purple': '#C45899',
        'pink': '#FF6B9D',
        'black': '#2C2C2C',
        'white': '#FFFFFF',
        'gray': '#A8A8A8',
        'brown': '#8B5A2B',
        'beige': '#D4A574',
        'navy': '#001F3F',
        'gold': '#FFD700',
        'silver': '#C0C0C0',
        'burgundy': '#800020',
        'cream': '#FFFDD0',
        'dark blue': '#001F3F',
        'light blue': '#87CEEB',
        'dark': '#2C2C2C',
        'burgundy': '#800020',
        'crimson': '#DC143C',
        'teal': '#008080',
        'khaki': '#F0E68C',
        'salmon': '#FA8072',
        'tan': '#D2B48C',
        'olive': '#808000',
        'maroon': '#800000',
        'navy blue': '#001F3F',
        'olive green': '#808000',
        'forest green': '#228B22'
    };
    
    const lowerColor = colorName.toLowerCase();
    return colorMap[lowerColor] || '#' + Math.floor(Math.random()*16777215).toString(16);
}

/**
 * Show alert message
 * @param {String} message - Message to show
 * @param {String} type - Alert type (success, danger, warning, info)
 */
function showAlert(message, type = 'info') {
    // Create alert element
    const alertDiv = document.createElement('div');
    alertDiv.className = `alert alert-${type} alert-dismissible fade show`;
    alertDiv.style.position = 'fixed';
    alertDiv.style.top = '80px';
    alertDiv.style.right = '20px';
    alertDiv.style.zIndex = '9999';
    alertDiv.style.maxWidth = '400px';
    alertDiv.style.animation = 'slideIn 0.3s ease';
    
    alertDiv.innerHTML = `
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;
    
    // Add to page
    document.body.appendChild(alertDiv);
    
    // Auto remove after 4 seconds
    setTimeout(() => {
        alertDiv.remove();
    }, 4000);
}

/**
 * Update dashboard statistics
 */
function updateDashboardStats() {
    const wardrobe = getWardrobeData();
    const stats = getStats();
    
    document.getElementById('wardrobeCount').textContent = wardrobe.length;
    document.getElementById('analysisCount').textContent = stats.analysisCount;
    document.getElementById('favoriteCount').textContent = stats.favoriteCount;
}

// ===== LOG STARTUP MESSAGE =====
console.log('%c🌸 RoopSutra Fashion Recommendation System', 'color: #D4A574; font-size: 20px; font-weight: bold;');
console.log('%cVersion 1.0 | Frontend Only | All data saved locally', 'color: #8B7355; font-size: 12px;');
console.log('✓ Ready to use!');
