// UI related functions
function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(screen => {
        screen.classList.remove('active');
    });
    document.getElementById(screenId).classList.add('active');
}

function updateProgress(currentIndex, total) {
    const progress = ((currentIndex) / total) * 100;
    document.getElementById('progressFill').style.width = progress + '%';
}

function createRatingOptions(options, onSelect) {
    const ratingContainer = document.getElementById('ratingContainer');
    ratingContainer.innerHTML = '';
    
    options.forEach(option => {
        const optionEl = document.createElement('div');
        optionEl.className = 'rating-option';
        optionEl.setAttribute('role', 'button');
        optionEl.setAttribute('tabindex', '0');
        optionEl.setAttribute('aria-label', `${option.value} star: ${option.label}`);
        optionEl.onclick = () => onSelect(option.value, optionEl);
        optionEl.onkeydown = (e) => {
            if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelect(option.value, optionEl); }
        };
        
        optionEl.innerHTML = `
            <div class="stars">${option.stars}</div>
            <div class="rating-label">${option.label}</div>
            <div>${option.description}</div>
        `;
        
        ratingContainer.appendChild(optionEl);
    });
}

function updateAttributeDisplay(attribute) {
    const attributeDetails = window.attributeDescriptions[attribute.name];
    
    document.getElementById('attributeTitle').textContent = attribute.name;
    document.getElementById('attributeDescription').innerHTML = `
        <div style="text-align: left; line-height: 1.4;">
            <strong>Question:</strong> ${attributeDetails.question}<br>
            <strong>Tips:</strong> ${attributeDetails.tips}
        </div>
    `;
}

function clearRatingSelection() {
    document.querySelectorAll('.rating-option').forEach(option => {
        option.classList.remove('selected');
    });
}

function setRatingSelection(element) {
    clearRatingSelection();
    element.classList.add('selected');
}

export {
    showScreen,
    updateProgress,
    createRatingOptions,
    updateAttributeDisplay,
    clearRatingSelection,
    setRatingSelection
};
