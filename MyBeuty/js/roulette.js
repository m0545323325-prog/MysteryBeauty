/**
 * =========================================================================
 * MYSTERY BEAUTY - ROULETTE ENGINE & CART
 * =========================================================================
 */

let selectedProduct = null;
let drawnCategories = new Set(); // שומר את הקטגוריות שכבר הוגרלו

// --- התמונות שלך מהמחשב שיופיעו בזמן הסיבוב ---
const fillerImages = [
    "/images/eyebrows/anastasia.jpeg",
    "/images/liquidBlush/beautyCare.jpeg",
    "/images/concealer/fitMe.jpeg",
    "/images/mascara/essence.jpeg",
    "/images/liquidBronzer/contourStick.jpeg"
];

// Load categories on page load
document.addEventListener('DOMContentLoaded', loadCategories);

// --- פונקציית טוסט קופץ (הודעות שגיאה/הצלחה) ---
function showToast(message, type = 'success') {
    const toast = document.getElementById("toast");
    toast.querySelector('span').innerText = message;
    
    // Icon Logic
    const icon = toast.querySelector('i');
    if (type === 'error') {
        icon.className = 'fas fa-exclamation-circle';
    } else {
        icon.className = 'fas fa-check-circle';
    }
    
    toast.className = "show " + type; 
    
    setTimeout(function(){ 
        toast.className = toast.className.replace("show " + type, ""); 
    }, 3000);
}

async function loadCategories() {
    try {
        const response = await fetch('http://localhost:8080/api/mystery/categories');
        const categories = await response.json();
        const container = document.getElementById('categories-container');
        
        container.innerHTML = ''; // Clear container
        
        categories.forEach(cat => {
            const card = document.createElement('div');
            card.className = 'category-card';
            card.id = `card-${cat.id}`;
            
            // Checking if category was already drawn
            if (drawnCategories.has(cat.id)) {
                card.style.opacity = "0.5";
                card.style.filter = "grayscale(80%)";
                card.style.pointerEvents = "none";
                card.innerHTML = `
                    <button class="add-product-btn" onclick="openAddProductModal('${cat.id}', '${cat.name}', event)" title="הוסף תמונה לקטגוריה">
                        <i class="fas fa-plus"></i>
                    </button>
                    <i class="fas ${cat.icon}"></i>
                    <h3>${cat.name}</h3>
                    <p style="color: #00E676; font-weight: 800; font-size: 18px; margin-top: 20px; background: rgba(0,230,118,0.1); padding: 8px 20px; border-radius: 50px; border: 1px solid rgba(0,230,118,0.3);"><i class="fas fa-check"></i> הוגרל</p>
                `;
            } else {
                card.onclick = () => openRoulette(cat.id, cat.name);
                card.innerHTML = `
                    <button class="add-product-btn" onclick="openAddProductModal('${cat.id}', '${cat.name}', event)" title="הוסף תמונה לקטגוריה">
                        <i class="fas fa-plus"></i>
                    </button>
                    <i class="fas ${cat.icon}"></i>
                    <h3>${cat.name}</h3>
                `;
            }
            container.appendChild(card);
        });

        // Add the "Add Category" card
        const addCard = document.createElement('div');
        addCard.className = 'category-card add-category-card';
        addCard.onclick = () => openAddCategoryModal();
        addCard.innerHTML = `
            <i class="fas fa-plus-circle" style="font-size: 55px;"></i>
            <h3 style="color: rgba(255,255,255,0.5);">הוסף קטגוריה</h3>
        `;
        container.appendChild(addCard);

    } catch (error) {
        console.error("Failed to load categories:", error);
    }
}

// Add modals logic
function openAddCategoryModal() {
    document.getElementById('add-modal').style.display = 'block';
    document.getElementById('add-modal-title').innerText = 'הוספת קטגוריה חדשה';
    document.getElementById('add-category-form').style.display = 'block';
    document.getElementById('add-product-form').style.display = 'none';
}

function openAddProductModal(categoryId, categoryName, event) {
    if (event) {
        event.stopPropagation(); // Prevent opening the roulette
    }
    document.getElementById('add-modal').style.display = 'block';
    document.getElementById('add-modal-title').innerText = 'הוספת מוצר לגלריה';
    document.getElementById('add-category-form').style.display = 'none';
    document.getElementById('add-product-form').style.display = 'block';
    
    document.getElementById('current-category-id').value = categoryId;
    document.getElementById('current-category-name').innerText = `${categoryName}`;
    
    // Reset file input label
    document.getElementById('file-name-display').innerText = 'לחץ כאן לבחירת תמונה מהגלריה';
}

function closeAddModal() {
    document.getElementById('add-modal').style.display = 'none';
    document.getElementById('new-product-img').value = ''; 
    document.getElementById('new-product-name').value = '';
    document.getElementById('file-name-display').innerText = 'לחץ כאן לבחירת תמונה מהגלריה';
}

function closeConfirmModal() {
    document.getElementById('confirm-modal').style.display = 'none';
}

function confirmDuplicate() {
    closeConfirmModal();
    saveProduct(true); // קריאה לפונקציה ושליחת הדגל 'force=true'
}

async function saveCategory() {
    const name = document.getElementById('new-category-name').value;
    const id = document.getElementById('new-category-id').value;
    
    if (!name || !id) {
        showToast("נא למלא את כל השדות", "error");
        return;
    }

    const newCategory = { id, name, icon: "fa-star" };

    try {
        await fetch('http://localhost:8080/api/mystery/categories', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newCategory)
        });
        
        closeAddModal();
        showToast("קטגוריה נוספה בהצלחה!");
        loadCategories(); // Refresh categories
    } catch (error) {
        console.error("Failed to save category:", error);
        showToast("שגיאה בשמירת הקטגוריה", "error");
    }
}

async function saveProduct(force = false) {
    const categoryId = document.getElementById('current-category-id').value;
    const name = document.getElementById('new-product-name').value;
    const fileInput = document.getElementById('new-product-img');
    const file = fileInput.files[0];

    if (!name || !file) {
        showToast("נא למלא שם ולבחור תמונה מהגלריה", "error");
        return;
    }

    // יצירת FormData כדי לשלוח קובץ לשרת
    const formData = new FormData();
    formData.append("name", name);
    formData.append("category", categoryId);
    formData.append("image", file);
    formData.append("force", force);

    try {
        const response = await fetch('http://localhost:8080/api/mystery/products/upload', {
            method: 'POST',
            body: formData
        });
        
        if (response.status === 409) {
            // השרת החזיר קוד המעיד על כך שהמוצר כבר קיים ואנחנו צריכים אישור
            const errorType = await response.text();
            if (errorType === "DUPLICATE_PRODUCT") {
                document.getElementById('confirm-modal').style.display = 'block';
                return;
            }
        }

        if (!response.ok) {
            throw new Error('Upload failed');
        }
        
        const newProduct = await response.json();
        
        closeAddModal();
        showToast("המוצר הועלה למאגר בהצלחה!");
        
        // Add to filler images if valid
        if (newProduct.imageUrl) {
            fillerImages.push(newProduct.imageUrl);
        }
    } catch (error) {
        console.error("Failed to save product:", error);
        showToast("התרחשה שגיאה בשמירת המוצר", "error");
    }
}

async function openRoulette(categoryApiName, categoryDisplayName) {
    // 1. חוק: מוצר אחד מכל סוג (נעילת קטגוריה)
    if (drawnCategories.has(categoryApiName)) {
        showToast(`כבר הגרלת מוצר מקטגוריית ${categoryDisplayName}!`, "error");
        return;
    }

    const modal = document.getElementById('roulette-modal');
    const strip = document.getElementById('roulette-strip');
    const resultDisplay = document.getElementById('result-display');

    // איפוס מצב מודאל
    modal.style.display = 'block';
    resultDisplay.style.display = 'none';
    strip.style.transition = 'none';
    strip.style.transform = 'translateX(0)';
    document.getElementById('modal-title').innerText = `מגרילים ${categoryDisplayName}...`;

    try {
        // 2. בקשה מהשרת
        const response = await fetch(`http://localhost:8080/api/mystery/draw/${categoryApiName}`);
        
        if (!response.ok || response.status === 204) {
             showToast("אופס! אין מספיק מוצרים עם תמונות בקטגוריה זו.", "error");
             modal.style.display = 'none';
             return;
        }
        
        const text = await response.text();
        if(!text) {
             showToast("אופס! אין מספיק מוצרים עם תמונות בקטגוריה זו.", "error");
             modal.style.display = 'none';
             return;
        }
        
        selectedProduct = JSON.parse(text);

        if (!selectedProduct) {
            showToast("אופס! אין מספיק מוצרים בקטגוריה זו.", "error");
            modal.style.display = 'none';
            return;
        }

        // 3. בניית פס הרולטה
        strip.innerHTML = '';
        for (let i = 0; i < 75; i++) { // הארכת הפס כדי לתת אפקט יותר דרמטי
            const img = document.createElement('img');

            if (i === 60) {
                // התמונה הזוכה
                img.src = selectedProduct.imageUrl;
                img.id = "winner-img";
            } else {
                // שאר התמונות שרצות
                const randomFiller = fillerImages[Math.floor(Math.random() * fillerImages.length)];
                img.src = randomFiller;
            }

            strip.appendChild(img);
        }

        // 4. הפעלת האנימציה
        setTimeout(() => {
            strip.style.transition = 'transform 7s cubic-bezier(0.12, 0, 0.08, 1)'; // תנועה חלקה וארוכה יותר

            const containerWidth = document.querySelector('.roulette-container').offsetWidth;
            const cardWidth = 170; // רוחב התמונה (140) + שוליים (30)

            // חישוב מדויק כדי לעצור בדיוק על הקו האמצעי
            const offset = (60 * cardWidth) - (containerWidth / 2) + (cardWidth / 2);

            strip.style.transform = `translateX(${offset}px)`;
        }, 100);

        // 5. סיום והצגת התוצאה
        setTimeout(() => {
            showWinner(categoryApiName);
        }, 7200);

    } catch (error) {
        console.error("Draw failed:", error);
        showToast("שגיאה בגישה לשרת", "error");
        modal.style.display = 'none';
    }
}

function showWinner(categoryApiName) {
    document.getElementById('winner-name').innerHTML = `מזל טוב! <br> יצא לך: <span style="color:#FFF;">${selectedProduct.name}</span>`;
    document.getElementById('result-display').style.display = 'block';
    
    const winnerImg = document.getElementById('winner-img');
    winnerImg.style.border = "6px solid #FF3366";
    winnerImg.style.boxShadow = "0 0 40px rgba(255, 51, 102, 0.8), inset 0 0 20px rgba(255, 51, 102, 0.5)";
    winnerImg.style.transform = "scale(1.2)";
    winnerImg.style.zIndex = "10";
    winnerImg.style.position = "relative";
    winnerImg.style.filter = "brightness(1.1)";

    // סימון הקטגוריה כ"הוגרלה" (נעילה)
    drawnCategories.add(categoryApiName);
    loadCategories(); // Refresh to update the UI
}

function addToMysteryCart() {
    const cartDisplay = document.getElementById('mystery-cart-display');
    const emptyMsg = document.getElementById('empty-cart-msg');

    // הסרת הודעת "סל ריק"
    if (emptyMsg) emptyMsg.remove();

    // הוספת המוצר לגלריית האוסף למטה
    const itemDiv = document.createElement('div');
    itemDiv.className = 'cart-item';

    itemDiv.innerHTML = `
        <img src="${selectedProduct.imageUrl}" alt="${selectedProduct.name}">
        <p>${selectedProduct.name}</p>
        <small style="color: rgba(255,255,255,0.5); font-size: 13px;">${selectedProduct.category}</small>
    `;

    cartDisplay.appendChild(itemDiv);

    // סגירת המודאל
    document.getElementById('roulette-modal').style.display = 'none';
    showToast("המוצר צורף לאוסף שלך!");
}

// פונקציית איפוס כללית
function resetAll() {
    drawnCategories.clear();
    const cartDisplay = document.getElementById('mystery-cart-display');
    cartDisplay.innerHTML = '<p id="empty-cart-msg" style="color: rgba(255,255,255,0.4); font-size: 20px; width: 100%; text-align: center; margin-top: 50px;">עדיין לא הגרלת מוצרים... התחילי לשחק!</p>';
    showToast("המשחק אופס. התחילי מהתחלה!");
    loadCategories();
}

// סגירת מודאל בלחיצה בחוץ
window.onclick = function(event) {
    const rouletteModal = document.getElementById('roulette-modal');
    const addModal = document.getElementById('add-modal');
    const confirmModal = document.getElementById('confirm-modal');
    
    if (event.target == rouletteModal) {
        rouletteModal.style.display = "none";
    }
    if (event.target == addModal) {
        addModal.style.display = "none";
    }
    if (event.target == confirmModal) {
        confirmModal.style.display = "none";
    }
}