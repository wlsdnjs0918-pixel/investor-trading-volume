// Mock database for specific popular stocks
const MOCK_STOCK_DATABASE = {
    "삼성전자": { name: "삼성전자", code: "005930", market: "KOSPI", price: 354000, change: -8500, percent: -2.34, status: "down" },
    "005930": { name: "삼성전자", code: "005930", market: "KOSPI", price: 354000, change: -8500, percent: -2.34, status: "down" },
    "SK하이닉스": { name: "SK하이닉스", code: "000660", market: "KOSPI", price: 2764000, change: 79000, percent: 2.94, status: "up" },
    "000660": { name: "SK하이닉스", code: "000660", market: "KOSPI", price: 2764000, change: 79000, percent: 2.94, status: "up" },
    "NAVER": { name: "NAVER", code: "035420", market: "KOSPI", price: 182000, change: -1500, percent: -0.82, status: "down" },
    "035420": { name: "NAVER", code: "035420", market: "KOSPI", price: 182000, change: -1500, percent: -0.82, status: "down" },
    "에코프로비엠": { name: "에코프로비엠", code: "247540", market: "KOSDAQ", price: 195000, change: 3200, percent: 1.67, status: "up" },
    "247540": { name: "에코프로비엠", code: "247540", market: "KOSDAQ", price: 195000, change: 3200, percent: 1.67, status: "up" },
    "카카오": { name: "카카오", code: "035720", market: "KOSPI", price: 42500, change: 0, percent: 0.00, status: "flat" },
    "035720": { name: "카카오", code: "035720", market: "KOSPI", price: 42500, change: 0, percent: 0.00, status: "flat" }
};

// DOM elements
const searchForm = document.getElementById('search-form');
const searchInput = document.getElementById('stock-search-input');
const clearBtn = document.getElementById('clear-btn');
const errorContainer = document.getElementById('error-container');
const errorMessageText = document.getElementById('error-message-text');
const resultContainer = document.getElementById('result-container');

// Result info DOM elements
const resultStockName = document.getElementById('result-stock-name');
const resultStockCode = document.getElementById('result-stock-code');
const resultMarketType = document.getElementById('result-market-type');
const resultStockPrice = document.getElementById('result-stock-price');
const resultStockChange = document.getElementById('result-stock-change');
const verificationStatus = document.getElementById('verification-status');
const updateTime = document.getElementById('update-time');
const tradingDataRows = document.getElementById('trading-data-rows');
const favoriteBtn = document.getElementById('favorite-btn');
const favoritesBar = document.getElementById('favorites-bar');
const favoritesTags = document.getElementById('favorites-tags');

// Active stock tracking for favorite toggle
let currentActiveStock = null;

// Initialize event listeners
document.addEventListener('DOMContentLoaded', () => {
    // Real-time input filtering (No spaces, No special chars, Max 10 chars)
    searchInput.addEventListener('input', handleInputFilter);
    
    // Clear button functionality
    clearBtn.addEventListener('click', () => {
        searchInput.value = '';
        searchInput.classList.remove('input-error');
        clearBtn.classList.remove('visible');
        searchInput.focus();
    });

    // Form submit for search
    searchForm.addEventListener('submit', executeSearch);

    // Favorite Button click
    favoriteBtn.addEventListener('click', toggleFavoriteActiveStock);

    // Load and render favorites bar from LocalStorage
    renderFavoritesBar();
});

// 1. Real-time filtering & maximum 10-character limit
function handleInputFilter(e) {
    let value = e.target.value;
    
    // Remove space and special characters (allowing Korean, English, numbers only)
    const filteredValue = value.replace(/[^a-zA-Z0-9가-힣ㄱ-ㅎㅏ-ㅣ]/g, '');
    
    // Limit length to maximum of 10 characters
    if (filteredValue.length > 10) {
        e.target.value = filteredValue.slice(0, 10);
    } else {
        e.target.value = filteredValue;
    }

    // Toggle clear button visibility
    if (e.target.value.length > 0) {
        clearBtn.classList.add('visible');
        // Clear input-error class as user types valid characters
        searchInput.classList.remove('input-error');
    } else {
        clearBtn.classList.remove('visible');
    }
}

// Format numbers as Korean currency strings
function formatCurrency(val) {
    return new Intl.NumberFormat('ko-KR').format(val);
}

// Generate data mathematically verified for stage 2 and 3 validation
function generateMockTradingData(price, status) {
    const isUp = status === 'up';
    
    // 1. Core aggregates (Main groups)
    const institTotal = Math.round((isUp ? 1 : -1) * (Math.floor(Math.random() * 300000) + 150000));
    const foreignTotal = Math.round((isUp ? 1.3 : -0.7) * (Math.floor(Math.random() * 250000) + 100000));
    const otherCorp = Math.round((Math.random() - 0.5) * 30000);
    const otherForeign = Math.round((Math.random() - 0.5) * 10000);
    
    // Logic Verification Step 3: Closed-market net sum must equal 0 exactly.
    // institTotal + foreignTotal + otherCorp + otherForeign + individual === 0
    const individual = -(institTotal + foreignTotal + otherCorp + otherForeign);

    // 2. Financial Value calculations (scaled to volume with exact net-zero resolution)
    const scaleFactor = price / 1000000;
    const institVal = Math.round(institTotal * scaleFactor);
    const foreignVal = Math.round(foreignTotal * scaleFactor);
    const otherCorpVal = Math.round(otherCorp * scaleFactor);
    const otherForeignVal = Math.round(otherForeign * scaleFactor);
    const individualVal = -(institVal + foreignVal + otherCorpVal + otherForeignVal);

    // 3. Pre-day Changes (with exact net-zero resolution)
    const institChange = Math.round(institTotal * 0.25);
    const foreignChange = Math.round(foreignTotal * 0.2);
    const otherCorpChange = Math.round(otherCorp * 0.1);
    const otherForeignChange = Math.round(otherForeign * 0.1);
    const individualChange = -(institChange + foreignChange + otherCorpChange + otherForeignChange);

    // 4. Exact Share Ratio resolved to 100%
    const institRatio = 32.5;
    const foreignRatio = 38.2;
    const otherCorpRatio = 1.1;
    const otherForeignRatio = 0.4;
    const individualRatio = 27.8; // sums to 100.0% exactly

    // 5. Sub-institutions of 기관계 (Sum resolution: components sum to parent total)
    const finInvestVol = Math.round(institTotal * 0.35);
    const insuranceVol = Math.round(institTotal * 0.1);
    const trustVol = Math.round(institTotal * 0.2);
    const bankVol = Math.round(institTotal * 0.05);
    const otherFinVol = Math.round(institTotal * 0.05);
    const pensionVol = institTotal - (finInvestVol + insuranceVol + trustVol + bankVol + otherFinVol);

    const finInvestVal = Math.round(finInvestVol * scaleFactor);
    const insuranceVal = Math.round(insuranceVol * scaleFactor);
    const trustVal = Math.round(trustVol * scaleFactor);
    const bankVal = Math.round(bankVol * scaleFactor);
    const otherFinVal = Math.round(otherFinVol * scaleFactor);
    const pensionVal = institVal - (finInvestVal + insuranceVal + trustVal + bankVal + otherFinVal);

    const finInvestRatio = parseFloat((institRatio * 0.35).toFixed(2));
    const insuranceRatio = parseFloat((institRatio * 0.1).toFixed(2));
    const trustRatio = parseFloat((institRatio * 0.2).toFixed(2));
    const bankRatio = parseFloat((institRatio * 0.05).toFixed(2));
    const otherFinRatio = parseFloat((institRatio * 0.05).toFixed(2));
    const pensionRatio = parseFloat((institRatio - (finInvestRatio + insuranceRatio + trustRatio + bankRatio + otherFinRatio)).toFixed(2));

    const finInvestChange = Math.round(finInvestVol * 0.1);
    const insuranceChange = Math.round(insuranceVol * 0.1);
    const trustChange = Math.round(trustVol * 0.1);
    const bankChange = Math.round(bankVol * 0.1);
    const otherFinChange = Math.round(otherFinVol * 0.1);
    const pensionChange = institChange - (finInvestChange + insuranceChange + trustChange + bankChange + otherFinChange);

    return [
        { name: "기관계", volume: institTotal, value: institVal, ratio: institRatio, change: institChange, isChild: false },
        { name: "금융투자", volume: finInvestVol, value: finInvestVal, ratio: finInvestRatio, change: finInvestChange, isChild: true },
        { name: "보험", volume: insuranceVol, value: insuranceVal, ratio: insuranceRatio, change: insuranceChange, isChild: true },
        { name: "투신", volume: trustVol, value: trustVal, ratio: trustRatio, change: trustChange, isChild: true },
        { name: "은행", volume: bankVol, value: bankVal, ratio: bankRatio, change: bankChange, isChild: true },
        { name: "기타금융", volume: otherFinVol, value: otherFinVal, ratio: otherFinRatio, change: otherFinChange, isChild: true },
        { name: "연기금 등", volume: pensionVol, value: pensionVal, ratio: pensionRatio, change: pensionChange, isChild: true },
        { name: "외국인", volume: foreignTotal, value: foreignVal, ratio: foreignRatio, change: foreignChange, isChild: false },
        { name: "개인", volume: individual, value: individualVal, ratio: individualRatio, change: individualChange, isChild: false },
        { name: "기타법인", volume: otherCorp, value: otherCorpVal, ratio: otherCorpRatio, change: otherCorpChange, isChild: false },
        { name: "기타외국인", volume: otherForeign, value: otherForeignVal, ratio: otherForeignRatio, change: otherForeignChange, isChild: false }
    ];
}

// 3. Three-stage Data Integrity Verification Engine
function verifyDataIntegrity(tradingData) {
    // 1단계 형식 검증 (Check format & datatypes)
    const formatPass = tradingData.every(item => 
        typeof item.name === 'string' &&
        typeof item.volume === 'number' &&
        typeof item.value === 'number' &&
        typeof item.ratio === 'number' &&
        typeof item.change === 'number'
    );
    if (!formatPass) return false;

    // 2단계 합계 정합성 검증 (Check that sub-components sum to parent total)
    const institRow = tradingData.find(item => item.name === "기관계");
    const subInstitRows = tradingData.filter(item => 
        ["금융투자", "보험", "투신", "은행", "기타금융", "연기금 등"].includes(item.name)
    );
    
    const sumSubVol = subInstitRows.reduce((sum, item) => sum + item.volume, 0);
    const sumSubVal = subInstitRows.reduce((sum, item) => sum + item.value, 0);
    const sumSubRatio = parseFloat(subInstitRows.reduce((sum, item) => sum + item.ratio, 0).toFixed(2));
    const sumSubChange = subInstitRows.reduce((sum, item) => sum + item.change, 0);

    if (institRow.volume !== sumSubVol || 
        institRow.value !== sumSubVal || 
        institRow.change !== sumSubChange ||
        Math.abs(institRow.ratio - sumSubRatio) > 0.05) {
        return false;
    }

    // 3단계 논리성 검증 (Check net-zero sum of closed market & ratio sums to 100%)
    const mainGroupRows = tradingData.filter(item => 
        ["기관계", "외국인", "개인", "기타법인", "기타외국인"].includes(item.name)
    );
    
    const netSumVol = mainGroupRows.reduce((sum, item) => sum + item.volume, 0);
    const netSumVal = mainGroupRows.reduce((sum, item) => sum + item.value, 0);
    const netSumRatio = parseFloat(mainGroupRows.reduce((sum, item) => sum + item.ratio, 0).toFixed(2));
    const netSumChange = mainGroupRows.reduce((sum, item) => sum + item.change, 0);

    if (netSumVol !== 0 || netSumVal !== 0 || netSumChange !== 0 || Math.abs(netSumRatio - 100) > 0.05) {
        return false;
    }

    return true;
}

// Execute search
function executeSearch(e) {
    if (e) e.preventDefault();
    
    const query = searchInput.value.trim();
    
    // 2. Empty search input handler (Adds border #d93025, shows alert text)
    if (!query) {
        searchInput.classList.add('input-error');
        showError("검색어를 입력해 주세요.");
        return;
    }

    // Reset error styling
    searchInput.classList.remove('input-error');

    // Check specific stock data
    let stockData = MOCK_STOCK_DATABASE[query];
    
    // Generate virtual stock if matching valid name/code syntax
    if (!stockData) {
        const isNumericCode = /^\d{6}$/.test(query);
        const isValidName = /^[가-힣a-zA-Z0-9\s]{2,10}$/.test(query); // Filters to max 10
        
        if (isNumericCode) {
            stockData = {
                name: `가상기업_${query.slice(-3)}`,
                code: query,
                market: Math.random() > 0.4 ? "KOSPI" : "KOSDAQ",
                price: Math.floor(Math.random() * 150000) + 5000,
                change: Math.floor((Math.random() - 0.48) * 10000),
                percent: 0,
                status: "flat"
            };
            stockData.percent = parseFloat(((stockData.change / stockData.price) * 100).toFixed(2));
            stockData.status = stockData.change > 0 ? "up" : (stockData.change < 0 ? "down" : "flat");
        } else if (isValidName) {
            const randomCode = Math.floor(100000 + Math.random() * 900000).toString();
            stockData = {
                name: query,
                code: randomCode,
                market: Math.random() > 0.3 ? "KOSPI" : "KOSDAQ",
                price: Math.floor(Math.random() * 280000) + 3000,
                change: Math.floor((Math.random() - 0.45) * 15000),
                percent: 0,
                status: "flat"
            };
            stockData.percent = parseFloat(((stockData.change / stockData.price) * 100).toFixed(2));
            stockData.status = stockData.change > 0 ? "up" : (stockData.change < 0 ? "down" : "flat");
        }
    }

    if (stockData) {
        currentActiveStock = stockData;
        renderResults(stockData);
    } else {
        showError(`'${query}' 종목을 찾을 수 없습니다. (예시: 삼성전자, 005930, SK하이닉스 등)`);
    }
}

function showError(message) {
    resultContainer.classList.add('hidden');
    errorMessageText.textContent = message;
    errorContainer.classList.remove('hidden');
    
    errorContainer.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function renderResults(stock) {
    errorContainer.classList.add('hidden');
    
    // Populate stock summary details
    resultStockName.textContent = stock.name;
    resultStockCode.textContent = stock.code;
    resultMarketType.textContent = stock.market;
    resultStockPrice.textContent = `${formatCurrency(stock.price)}원`;
    
    let changeHTML = '';
    if (stock.status === 'up') {
        resultStockChange.className = 'stock-change price-up';
        changeHTML = `<i class="fa-solid fa-caret-up"></i> ${formatCurrency(stock.change)} (+${stock.percent}%)`;
    } else if (stock.status === 'down') {
        resultStockChange.className = 'stock-change price-down';
        changeHTML = `<i class="fa-solid fa-caret-down"></i> ${formatCurrency(Math.abs(stock.change))} (${stock.percent}%)`;
    } else {
        resultStockChange.className = 'stock-change price-neutral';
        changeHTML = `0 (0.00%)`;
    }
    resultStockChange.innerHTML = changeHTML;

    // Check favorite status of currently loaded stock
    updateFavoriteBtnUI(stock.code);

    // Set Update Time
    const now = new Date();
    const formattedDate = `${now.getFullYear()}.${String(now.getMonth() + 1).padStart(2, '0')}.${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')} 기준`;
    updateTime.textContent = formattedDate;

    // Generate table data
    const tradingData = generateMockTradingData(stock.price, stock.status);
    
    // 3. Stage Verification Check
    const verificationOk = verifyDataIntegrity(tradingData);
    if (verificationOk) {
        verificationStatus.innerHTML = `
            <div class="verification-badge">
                <i class="fa-solid fa-square-check"></i>
                <span>데이터 3단계 검증 완료: 정상</span>
            </div>
        `;
    } else {
        verificationStatus.innerHTML = `
            <div class="verification-badge" style="color: #ef4444; border-color: rgba(239,68,68,0.3); background: rgba(239,68,68,0.15)">
                <i class="fa-solid fa-triangle-exclamation"></i>
                <span>데이터 3단계 검증 오류</span>
            </div>
        `;
    }

    // Populate rows
    tradingDataRows.innerHTML = '';
    tradingData.forEach(item => {
        const row = document.createElement('tr');
        
        const volClass = item.volume > 0 ? 'price-up' : (item.volume < 0 ? 'price-down' : 'price-neutral');
        const valClass = item.value > 0 ? 'price-up' : (item.value < 0 ? 'price-down' : 'price-neutral');
        const changeClass = item.change > 0 ? 'price-up' : (item.change < 0 ? 'price-down' : 'price-neutral');
        
        const volSign = item.volume > 0 ? '+' : '';
        const valSign = item.value > 0 ? '+' : '';
        const changeSign = item.change > 0 ? '+' : '';
        
        const changeIcon = item.change > 0 
            ? '<i class="fa-solid fa-arrow-trend-up"></i> ' 
            : (item.change < 0 ? '<i class="fa-solid fa-arrow-trend-down"></i> ' : '');

        const indentClass = item.isChild ? 'indent-1' : '';
        const weightClass = !item.isChild ? 'font-weight-medium' : '';
        
        row.innerHTML = `
            <td class="investor-type ${indentClass} ${weightClass}">${item.name}</td>
            <td class="text-right ${volClass}">${volSign}${formatCurrency(item.volume)}</td>
            <td class="text-right ${valClass}">${valSign}${formatCurrency(item.value)}</td>
            <td class="text-right">${item.ratio.toFixed(1)}%</td>
            <td class="text-right ${changeClass}">${changeIcon}${changeSign}${formatCurrency(item.change)}</td>
        `;
        
        tradingDataRows.appendChild(row);
    });

    resultContainer.classList.remove('hidden');
    resultContainer.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

// --- LOCAL STORAGE FAVORITES BUSINESS LOGIC ---

// Fetch favorites array from LocalStorage
function getFavorites() {
    const favorites = localStorage.getItem('investtrack_favorites');
    return favorites ? JSON.parse(favorites) : [];
}

// Save favorites array to LocalStorage
function saveFavorites(favorites) {
    localStorage.setItem('investtrack_favorites', JSON.stringify(favorites));
}

// 4. Toggle active stock as favorite with 5 limits
function toggleFavoriteActiveStock() {
    if (!currentActiveStock) return;
    
    let favorites = getFavorites();
    const index = favorites.findIndex(fav => fav.code === currentActiveStock.code);
    
    if (index > -1) {
        // Already registered -> Remove it
        favorites.splice(index, 1);
        saveFavorites(favorites);
    } else {
        // Registering a new stock -> Check 5-limit restriction
        if (favorites.length >= 5) {
            alert("최대 5개까지만 등록 가능합니다");
            return;
        }
        
        favorites.push({
            name: currentActiveStock.name,
            code: currentActiveStock.code
        });
        saveFavorites(favorites);
    }
    
    // Refresh Favorite Icon UI and the favorites bar tags
    updateFavoriteBtnUI(currentActiveStock.code);
    renderFavoritesBar();
}

// Delete favorite by its code from the tag click delete button
function deleteFavoriteByCode(code) {
    let favorites = getFavorites();
    favorites = favorites.filter(fav => fav.code !== code);
    saveFavorites(favorites);
    
    if (currentActiveStock && currentActiveStock.code === code) {
        updateFavoriteBtnUI(code);
    }
    
    renderFavoritesBar();
}

// Update star icon filled state
function updateFavoriteBtnUI(code) {
    const favorites = getFavorites();
    const isFav = favorites.some(fav => fav.code === code);
    
    if (isFav) {
        favoriteBtn.classList.add('active');
        favoriteBtn.innerHTML = '<i class="fa-solid fa-star"></i>';
    } else {
        favoriteBtn.classList.remove('active');
        favoriteBtn.innerHTML = '<i class="fa-regular fa-star"></i>';
    }
}

// Render the favorites tags bar beneath the search input card
function renderFavoritesBar() {
    const favorites = getFavorites();
    
    if (favorites.length === 0) {
        favoritesBar.classList.add('hidden');
        favoritesTags.innerHTML = '';
        return;
    }
    
    favoritesTags.innerHTML = '';
    favorites.forEach(fav => {
        const tag = document.createElement('div');
        tag.className = 'favorite-tag';
        
        // Stock Name text click searches immediately
        const nameSpan = document.createElement('span');
        nameSpan.textContent = `${fav.name} (${fav.code})`;
        nameSpan.addEventListener('click', () => {
            searchInput.value = fav.code;
            searchInput.classList.remove('input-error');
            clearBtn.classList.add('visible');
            executeSearch();
        });
        
        // Tag delete X button
        const delBtn = document.createElement('button');
        delBtn.className = 'favorite-tag-delete';
        delBtn.innerHTML = '<i class="fa-solid fa-xmark"></i>';
        delBtn.setAttribute('aria-label', `${fav.name} 삭제`);
        delBtn.addEventListener('click', (e) => {
            e.stopPropagation(); // prevent searching tag when clicking delete
            deleteFavoriteByCode(fav.code);
        });
        
        tag.appendChild(nameSpan);
        tag.appendChild(delBtn);
        favoritesTags.appendChild(tag);
    });
    
    favoritesBar.classList.remove('hidden');
}
