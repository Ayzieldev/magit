import { attributes, ratingOptions, attributeDescriptions, ctaCopy } from './data.js';
import { showScreen, updateProgress, createRatingOptions, updateAttributeDisplay, setRatingSelection } from './ui.js';
import { createRadarChart, displayScores } from './chart.js';

// Preferences
const PREFS = {
    theme: 'starTheme',
    chartStyle: 'chartStyle' // 'outline' | 'filled'
};

// State management
let currentAttributeIndex = 0;
let responses = {};
let currentScreen = 'landing';
let chartStyle = (localStorage.getItem(PREFS.chartStyle) || 'filled');

// Event handlers
function startAssessment() {
    // Resume if there is saved state
    const saved = localStorage.getItem('starAssessmentState');
    if (saved) {
        try {
            const parsed = JSON.parse(saved);
            currentAttributeIndex = parsed.currentAttributeIndex || 0;
            responses = parsed.responses || {};
        } catch { currentAttributeIndex = 0; responses = {}; }
    } else {
        currentAttributeIndex = 0;
        responses = {};
    }
    showScreen('assessment');
    loadAttribute();
}

function loadAttribute() {
    const attribute = attributes[currentAttributeIndex];
    updateAttributeDisplay(attribute);
    updateProgress(currentAttributeIndex, attributes.length);
    createRatingOptions(ratingOptions, selectRating);
    document.getElementById('nextBtn').disabled = true;
    
    // Update button text
    document.getElementById('nextBtn').textContent = 
        currentAttributeIndex === attributes.length - 1 ? ctaCopy.submit : ctaCopy.next;

    // Initialize slider to current selection or default
    const slider = document.getElementById('starSlider');
    const sliderStars = document.getElementById('sliderStars');
    const existing = responses[attribute.name];
    const value = existing && typeof existing === 'object' ? existing.score : (existing || 1);
    slider.value = value;
    slider.setAttribute('aria-valuenow', String(value));
    sliderStars.textContent = '⭐'.repeat(Number(value));
    // If there is an existing selection, reflect it in cards and enable Next
    const optionsEls = document.querySelectorAll('.rating-option');
    if (optionsEls[value - 1]) {
        setRatingSelection(optionsEls[value - 1]);
        document.getElementById('nextBtn').disabled = false;
    }
    slider.oninput = (e) => {
        const v = Number(e.target.value);
        sliderStars.textContent = '⭐'.repeat(v);
        slider.setAttribute('aria-valuenow', String(v));
        // Update response live and refresh mini preview if needed later
        responses[attribute.name] = { score: v, insight: attributeDescriptions[attribute.name].insights[v] };
        // Live preview: update progress chart when available
        if (document.getElementById('radarChart')) {
            createRadarChart(attributes, responses, chartStyle);
        }
        // Auto-select corresponding rating card and enable Next
        const opts = document.querySelectorAll('.rating-option');
        if (opts[v - 1]) { selectRating(v, opts[v - 1]); }
    };
}

function selectRating(value, element) {
    setRatingSelection(element);
    const attribute = attributes[currentAttributeIndex];
    responses[attribute.name] = {
        score: value,
        insight: attributeDescriptions[attribute.name].insights[value]
    };
    document.getElementById('nextBtn').disabled = false;
    // Sync slider when clicking cards
    const slider = document.getElementById('starSlider');
    const sliderStars = document.getElementById('sliderStars');
    if (slider && sliderStars) { slider.value = value; sliderStars.textContent = '⭐'.repeat(Number(value)); }
}

function nextAttribute() {
    if (currentAttributeIndex < attributes.length - 1) {
        currentAttributeIndex++;
        loadAttribute();
    } else {
        showResults();
    }
    // Persist after move
    localStorage.setItem('starAssessmentState', JSON.stringify({ currentAttributeIndex, responses }));
}

function goBack() {
    if (currentAttributeIndex > 0) {
        currentAttributeIndex--;
        loadAttribute();
    } else {
        showScreen('landing');
    }
    localStorage.setItem('starAssessmentState', JSON.stringify({ currentAttributeIndex, responses }));
}

function showResults() {
    showScreen('results');
    createRadarChart(attributes, responses, chartStyle);
    displayScores(attributes, responses);
}

function showLeadForm() {
    showScreen('leadForm');
}

function restartAssessment() {
    showScreen('landing');
    localStorage.removeItem('starAssessmentState');
}

// Theme toggle with persistence
function applyTheme(theme) {
    const body = document.body;
    const themeToggle = document.getElementById('themeToggle');
    const chartStyleToggle = document.getElementById('chartStyleToggle');
    
    if (theme === 'light') { 
        body.classList.add('light'); 
        themeToggle.checked = true;
    } else { 
        body.classList.remove('light'); 
        themeToggle.checked = false;
    }

    // Reset chart style to default (filled) when changing themes
    chartStyle = 'filled';
    localStorage.setItem(PREFS.chartStyle, chartStyle);
    if (chartStyleToggle) {
        chartStyleToggle.checked = true;
    }

    // Re-render chart to apply palette if needed
    if (document.getElementById('radarChart')) {
        createRadarChart(attributes, responses, chartStyle);
    }
}

function toggleTheme() {
    const themeToggle = document.getElementById('themeToggle');
    const isCurrentlyLight = document.body.classList.contains('light');
    
    // Toggle the light class explicitly
    document.body.classList.toggle('light', !isCurrentlyLight);
    
    // Update checkbox state
    themeToggle.checked = !isCurrentlyLight;
    
    // Save to localStorage
    localStorage.setItem('starTheme', !isCurrentlyLight ? 'light' : 'dark');
    
    // Reset chart style to default (filled) when changing themes
    const chartStyleToggle = document.getElementById('chartStyleToggle');
    chartStyle = 'filled';
    localStorage.setItem(PREFS.chartStyle, chartStyle);
    if (chartStyleToggle) {
        chartStyleToggle.checked = true;
    }

    // Re-render chart to apply palette if needed
    if (document.getElementById('radarChart')) {
        createRadarChart(attributes, responses, chartStyle);
    }
}

// Add event listener to the new checkbox
document.addEventListener('DOMContentLoaded', () => {
    const themeToggle = document.getElementById('themeToggle');
    if (themeToggle) themeToggle.addEventListener('change', toggleTheme);

    // Chart style toggle
    const styleToggle = document.getElementById('chartStyleToggle');
    if (styleToggle) {
        // initialize from saved state
        styleToggle.checked = (chartStyle === 'filled');
        styleToggle.addEventListener('change', () => {
            chartStyle = styleToggle.checked ? 'filled' : 'outline';
            localStorage.setItem(PREFS.chartStyle, chartStyle);
            if (document.getElementById('radarChart')) {
                createRadarChart(attributes, responses, chartStyle);
            }
        });
    }

    // Apply persisted theme on load
    const savedTheme = localStorage.getItem('starTheme') || 'dark';
    applyTheme(savedTheme);

    // Handle deep-linking back from booking page
    if (window.location.hash === '#lead') {
        showLeadForm();
    }
});

function previewPdf() {
    const data = {};
    Object.keys(responses).forEach(key => {
        const entry = responses[key];
        data[key] = typeof entry === 'object' ? entry : { score: entry, insight: '' };
    });
    const encoded = encodeURIComponent(JSON.stringify(data));
    const nameEl = document.getElementById('name');
    const name = nameEl && nameEl.value ? nameEl.value : 'Anonymous';
    const url = `assets/pdf-template/report.html?name=${encodeURIComponent(name)}&data=${encoded}`;
    window.open(url, '_blank');
}

async function generateResultsPdf() {
    try {
        const resultsEl = document.getElementById('results');
        if (!resultsEl) return;
        const chartEl = document.querySelector('#results .chart-container');
        const scoresEl = document.getElementById('scoreGrid');
        if (!chartEl || !scoresEl) return;

        // Force LIGHT mode for export
        const wasLight = document.body.classList.contains('light');
        if (!wasLight) document.body.classList.add('light');

        // 1) Capture CHART in full black (small but readable)
        document.body.classList.add('pdf-black');
        // Inject strong CSS to force pure black strokes and text at 100% opacity
        const pdfStyle = document.createElement('style');
        pdfStyle.id = 'pdfForceBlack';
        pdfStyle.textContent = `
            .pdf-black #radarChart, .pdf-black #radarChart * { filter: none !important; opacity: 1 !important; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
            .pdf-black #radarChart * { stroke: #000 !important; }
            .pdf-black #radarChart text { fill: #000 !important; }
        `;
        document.head.appendChild(pdfStyle);
        // Re-render chart in outline style for crisp black lines
        createRadarChart(attributes, responses, 'outline');
        await new Promise(r => requestAnimationFrame(r));
        // Render SVG directly to canvas with padding to avoid clipping
        const svgEl = document.getElementById('radarChart');
        async function svgToCanvas(element, paddingPx, scale) {
            // Clone and enforce explicit width/height to prevent browser default (300x150) scaling
            const vb = element.getAttribute('viewBox');
            let vbW = 800, vbH = 600;
            if (vb) {
                const parts = vb.split(' ').map(Number);
                vbW = parts[2]; vbH = parts[3];
            } else {
                const rect = element.getBoundingClientRect();
                vbW = Math.max(1, rect.width);
                vbH = Math.max(1, rect.height);
            }

            const clone = element.cloneNode(true);
            clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
            clone.setAttribute('width', String(vbW));
            clone.setAttribute('height', String(vbH));
            clone.setAttribute('viewBox', `0 0 ${vbW} ${vbH}`);
            clone.setAttribute('preserveAspectRatio', 'xMidYMid meet');
            clone.setAttribute('overflow', 'visible');

            const serializer = new XMLSerializer();
            const raw = serializer.serializeToString(clone);
            const dataUrl = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(raw);

            const img = new Image();
            await new Promise((res, rej) => { img.onload = res; img.onerror = rej; img.src = dataUrl; });

            const canvas = document.createElement('canvas');
            const outW = Math.round((vbW + paddingPx * 2) * scale);
            const outH = Math.round((vbH + paddingPx * 2) * scale);
            canvas.width = outW;
            canvas.height = outH;
            const ctx = canvas.getContext('2d');
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, outW, outH);
            ctx.drawImage(img, paddingPx * scale, paddingPx * scale, vbW * scale, vbH * scale);
            return canvas;
        }
        const chartCanvas = await svgToCanvas(svgEl, 48, 3);
        document.body.classList.remove('pdf-black');
        if (pdfStyle && pdfStyle.parentNode) pdfStyle.parentNode.removeChild(pdfStyle);

        // 2) Capture SCORES in light mode with solid white background for clarity
        await new Promise(r => requestAnimationFrame(r));
        const scoresCanvas = await html2canvas(scoresEl, { backgroundColor: '#ffffff', scale: 2 });

        const { jsPDF } = window.jspdf;
        const pdf = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' });

        const pageWidth = pdf.internal.pageSize.getWidth();
        const margin = 32;
        let cursorY = margin;

        // Title
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(18);
        pdf.text('STAR of Well-Being Report', pageWidth / 2, cursorY, { align: 'center' });
        cursorY += 18 + 12;

        // Chart image
        const chartImg = chartCanvas.toDataURL('image/png');
        // Make the chart moderately larger (~420pt wide) and centered
        const chartW = Math.min(420, pageWidth - margin * 2);
        const chartH = (chartCanvas.height / chartCanvas.width) * chartW;
        const chartX = (pageWidth - chartW) / 2;
        pdf.addImage(chartImg, 'PNG', chartX, cursorY, chartW, chartH, undefined, 'FAST');
        cursorY += chartH + 10;

        // Scores on same page
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(16);
        pdf.text('Your Well-Being Scores', pageWidth / 2, cursorY, { align: 'center' });
        cursorY += 16 + 10;

        const scoresImg = scoresCanvas.toDataURL('image/png');
        const scoresW = pageWidth - margin * 2;
        const scoresH = (scoresCanvas.height / scoresCanvas.width) * scoresW;
        pdf.addImage(scoresImg, 'PNG', margin, cursorY, scoresW, scoresH, undefined, 'FAST');

        pdf.save('STAR-Wellbeing-Report.pdf');

        // Restore previous theme and re-render chart as user saw it
        if (!wasLight) {
            document.body.classList.remove('light');
        }
        createRadarChart(attributes, responses, chartStyle);
    } catch (err) {
        console.error('PDF generation failed', err);
        alert('Unable to generate PDF on this device. Please try a desktop browser.');
    }
}

// Form submission
document.getElementById('contactForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    const name = (document.getElementById('name').value || '').trim();
    const email = (document.getElementById('email').value || '').trim();
    const company = (document.getElementById('company').value || '').trim();
    const role = (document.getElementById('position').value || '').trim();
    // Prepare payload for backend
    const data = {};
    Object.keys(responses).forEach(key => {
        const entry = responses[key];
        data[key] = typeof entry === 'object' ? entry : { score: entry, insight: '' };
    });
    const payload = { name, email, company, role, data };
    
    await sendReportEmail(payload);
    // Clear caches after sending
    localStorage.removeItem('starAssessmentState');
    showScreen('thankYou');
});

// Update initial CTA text
document.querySelector('#landing button').textContent = ctaCopy.start;
document.querySelector('#results button').textContent = ctaCopy.download;
document.querySelector('#contactForm button').textContent = ctaCopy.submit;
// Keep thank-you buttons custom; don't overwrite with CTA copy

// Export functions for HTML
window.startAssessment = startAssessment;
window.nextAttribute = nextAttribute;
window.goBack = goBack;
window.showLeadForm = showLeadForm;
window.restartAssessment = restartAssessment;
window.previewPdf = previewPdf;
window.generateResultsPdf = generateResultsPdf;
window.toggleTheme = toggleTheme;

// Make attributeDescriptions globally available
window.attributeDescriptions = attributeDescriptions;

// Helper: send report email
async function sendReportEmail(payload) {
    const { name, email, data } = payload;
    const reportUrl = `${location.origin}/assets/pdf-template/report.html?name=${encodeURIComponent(name || 'Anonymous')}&data=${encodeURIComponent(JSON.stringify(data))}`;
    try {
        if (window.emailjs) {
            await emailjs.send('service_ejxuv7g', 'template_basw2me', {
                to_email: email,
                to_name: name || 'Friend',
                report_url: reportUrl,
                message: `Your STAR report is ready. Click to view or print as PDF: ${reportUrl}`
            });
        }
    } catch (err) { }
}