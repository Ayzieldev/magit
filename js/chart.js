// Chart creation and visualization
function createRadarChart(attributes, responses, style = 'outline') {
    const svg = document.getElementById('radarChart');
    svg.innerHTML = '';
    
    // Determine sizes: larger on website, slightly smaller for PDF export
    const isLight = document.body.classList.contains('light');
    const isPdfBlack = document.body.classList.contains('pdf-black');
    const width = isPdfBlack ? 760 : 900;
    const height = isPdfBlack ? 540 : 640;
    const centerX = width / 2;
    const centerY = height / 2;
    const radius = isPdfBlack ? 230 : 280;
    
    svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
    // Ensure nothing inside SVG clips
    svg.setAttribute('overflow', 'visible');
    if (isPdfBlack) {
        svg.setAttribute('shape-rendering', 'crispEdges');
        svg.setAttribute('color-interpolation-filters', 'sRGB');
    }
    
    // Create concentric circles
    for (let i = 1; i <= 4; i++) {
        const circle = createSVGElement('circle', {
            cx: centerX,
            cy: centerY,
            r: (radius / 4) * i,
            fill: 'none',
            stroke: isPdfBlack ? '#000' : (isLight ? 'rgba(1,31,25,0.25)' : 'rgba(0, 212, 255, 0.2)'),
            'stroke-width': isPdfBlack ? '2' : '1',
            ...(style === 'outline' && !isPdfBlack ? { 'stroke-dasharray': '4 4' } : {}),
            ...(isPdfBlack ? { 'shape-rendering': 'crispEdges', 'opacity': '1' } : {})
        });
        svg.appendChild(circle);
    }
    
    // Create axes and plot data
    const angleStep = (2 * Math.PI) / attributes.length;
    const points = [];
    
    attributes.forEach((attribute, index) => {
        const angle = angleStep * index - Math.PI / 2;
        const responseEntry = responses[attribute.name];
        const rawScore = (responseEntry && typeof responseEntry === 'object' && 'score' in responseEntry)
            ? Number(responseEntry.score)
            : Number(responseEntry || 1);
        const score = Math.min(4, Math.max(1, isNaN(rawScore) ? 1 : rawScore));
        
        // Draw axis line
        const axisLine = createSVGElement('line', {
            x1: centerX,
            y1: centerY,
            x2: centerX + Math.cos(angle) * radius,
            y2: centerY + Math.sin(angle) * radius,
            stroke: isPdfBlack ? '#000' : (isLight ? 'rgba(1,31,25,0.25)' : 'rgba(0, 212, 255, 0.2)'),
            'stroke-width': isPdfBlack ? '2' : '1',
            ...(style === 'outline' && !isPdfBlack ? { 'stroke-dasharray': '4 4' } : {}),
            ...(isPdfBlack ? { 'shape-rendering': 'crispEdges', 'opacity': '1' } : {})
        });
        svg.appendChild(axisLine);
        
        // Add label with smart anchoring and margin
        const labelRadius = radius + 36;
        const lx = centerX + Math.cos(angle) * labelRadius;
        const ly = centerY + Math.sin(angle) * labelRadius;
        const cosA = Math.cos(angle);
        const sinA = Math.sin(angle);
        let anchor = 'middle';
        if (cosA > 0.25) anchor = 'start';
        else if (cosA < -0.25) anchor = 'end';
        let dy = 0;
        if (sinA > 0.35) {
            // Bottom half labels — raise slightly in PDF to avoid clipping
            dy = isPdfBlack ? -12 : 10;
        } else if (sinA < -0.35) {
            // Top half labels — push down in PDF to avoid clipping
            dy = isPdfBlack ? 14 : -8;
        }
        const label = createSVGElement('text', {
            x: lx,
            y: ly,
            'text-anchor': anchor,
            'dominant-baseline': 'middle',
            fill: isPdfBlack ? '#000' : (isLight ? '#011f19' : '#00d4ff'),
            'font-size': isPdfBlack ? '15' : '13',
            'font-weight': isPdfBlack ? '400' : '900',
            'font-family': isPdfBlack ? 'Arial, Helvetica, sans-serif' : undefined,
            ...(isPdfBlack ? { 'opacity': '1' } : {})
        });
        if (dy !== 0) label.setAttribute('dy', String(dy));
        label.textContent = attribute.name;
        svg.appendChild(label);
        
        // Calculate point for polygon
        const pointRadius = (radius / 4) * score;
        const pointX = centerX + Math.cos(angle) * pointRadius;
        const pointY = centerY + Math.sin(angle) * pointRadius;
        points.push(`${pointX},${pointY}`);
        
        // Add data point circle
        const point = createSVGElement('circle', {
            cx: pointX,
            cy: pointY,
            r: '4',
            fill: isPdfBlack ? '#000' : (isLight ? '#65cfba' : '#00d4ff'),
            ...(isPdfBlack ? { 'opacity': '1' } : {})
        });
        svg.appendChild(point);
    });
    
    // Create polygon depending on style
    const polygon = createSVGElement('polygon',
        isPdfBlack
            ? {
                points: points.join(' '),
                fill: 'none',
                stroke: '#000',
                'stroke-width': '3',
                'stroke-linecap': 'round',
                'shape-rendering': 'crispEdges',
                'opacity': '1'
              }
            : (style === 'outline'
                ? {
                    points: points.join(' '),
                    fill: 'none',
                    stroke: isLight ? '#65cfba' : '#00d4ff',
                    'stroke-width': '2',
                    'stroke-dasharray': '6 6',
                    'stroke-linecap': 'round'
                  }
                : {
                    points: points.join(' '),
                    fill: isLight ? 'rgba(101,207,186,0.25)' : 'rgba(0, 212, 255, 0.2)',
                    stroke: isLight ? '#65cfba' : '#00d4ff',
                    'stroke-width': '2'
                  }
              )
    );
    svg.appendChild(polygon);
}

function createSVGElement(type, attributes) {
    const element = document.createElementNS('http://www.w3.org/2000/svg', type);
    for (const [key, value] of Object.entries(attributes)) {
        element.setAttribute(key, value);
    }
    return element;
}

function displayScores(attributes, responses) {
    const scoreGrid = document.getElementById('scoreGrid');
    scoreGrid.innerHTML = '';
    
    attributes.forEach(attribute => {
        const responseEntry = responses[attribute.name];
        const rawScore = (responseEntry && typeof responseEntry === 'object' && 'score' in responseEntry)
            ? Number(responseEntry.score)
            : Number(responseEntry || 1);
        const score = Math.min(4, Math.max(1, isNaN(rawScore) ? 1 : rawScore));
        const scoreItem = document.createElement('div');
        let statusClass = 'status-red';
        if (score === 3) statusClass = 'status-yellow';
        if (score === 4) statusClass = 'status-green';
        scoreItem.className = `score-item ${statusClass}`;
        
        const stars = '⭐'.repeat(score);
        const status = score <= 2 ? 'Needs Attention' : score === 3 ? 'Good Progress' : 'Excellent';
        
        scoreItem.innerHTML = `
            <h4>${attribute.name}</h4>
            <div style="font-size: 1.2rem; margin: 5px 0;">${stars}</div>
            <div class="rating-label">${status}</div>
        `;
        
        scoreGrid.appendChild(scoreItem);
    });
}

export { createRadarChart, displayScores };
