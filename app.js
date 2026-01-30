/**
 * EcoPrompt - LLM Sustainability Analyzer
 * Calculates environmental impact of AI prompts
 */

// ===== CONFIGURATION =====
const MODEL_DATA = {
    gpt5: {
        name: 'GPT-5',
        company: 'OpenAI',
        energyPer1kTokens: 0.35,
        icon: '🧠'
    },
    claude: {
        name: 'Claude 3.5',
        company: 'Anthropic',
        energyPer1kTokens: 0.25,
        icon: '🤖'
    },
    gemini: {
        name: 'Gemini 2.0',
        company: 'Google',
        energyPer1kTokens: 0.22,
        icon: '✨'
    },
    llama: {
        name: 'Llama 3.1',
        company: 'Meta',
        energyPer1kTokens: 0.15,
        icon: '🦙'
    },
    mistral: {
        name: 'Mistral Large',
        company: 'Mistral AI',
        energyPer1kTokens: 0.12,
        icon: '🌊'
    }
};

// Environmental constants (research-based estimates)
const CO2_PER_KWH = 0.4; // kg CO2 per kWh (global average)
const WATER_PER_KWH = 1.8; // liters per kWh (data center cooling)

// Comparisons for context
const COMPARISONS = {
    energy: [
        { value: 0.01, text: 'lighting an LED bulb for 1 second' },
        { value: 0.05, text: 'charging your phone for 30 seconds' },
        { value: 0.1, text: 'running a laptop for 20 seconds' },
        { value: 0.5, text: 'brewing a cup of coffee' },
        { value: 1, text: 'running a microwave for 3 seconds' },
        { value: 5, text: 'running a TV for 5 minutes' }
    ],
    co2: [
        { value: 0.001, text: 'breathing for 3 seconds' },
        { value: 0.01, text: 'driving a car for 50 meters' },
        { value: 0.1, text: 'sending 10 emails' },
        { value: 1, text: 'streaming video for 10 minutes' }
    ],
    water: [
        { value: 0.1, text: 'a few drops of water' },
        { value: 1, text: 'a small sip of water' },
        { value: 10, text: 'flushing a toilet once' },
        { value: 100, text: 'taking a 30-second shower' }
    ]
};

// ===== DOM ELEMENTS =====
const elements = {
    promptInput: document.getElementById('promptInput'),
    charCount: document.getElementById('charCount'),
    wordCount: document.getElementById('wordCount'),
    tokenEstimate: document.getElementById('tokenEstimate'),
    analyzeBtn: document.getElementById('analyzeBtn'),
    modelCards: document.querySelectorAll('.model-card'),
    themeToggle: document.getElementById('themeToggle'),

    // Results
    energyValue: document.getElementById('energyValue'),
    co2Value: document.getElementById('co2Value'),
    waterValue: document.getElementById('waterValue'),
    tokenValue: document.getElementById('tokenValue'),
    inputTokens: document.getElementById('inputTokens'),
    outputTokens: document.getElementById('outputTokens'),
    energyBar: document.getElementById('energyBar'),
    co2Bar: document.getElementById('co2Bar'),
    waterBar: document.getElementById('waterBar'),
    energyComparison: document.getElementById('energyComparison'),
    co2Comparison: document.getElementById('co2Comparison'),
    waterComparison: document.getElementById('waterComparison'),

    // AI Agent
    agentMessage: document.getElementById('agentMessage'),
    suggestionsList: document.getElementById('suggestionsList'),
    comparisonChart: document.getElementById('comparisonChart')
};

// ===== STATE =====
let state = {
    selectedModel: 'gpt5',
    prompt: '',
    expectedOutputTokens: 500,
    results: null
};

// ===== TOKENIZER (Simple estimation) =====
function estimateTokens(text) {
    if (!text) return 0;
    // Rough estimation: ~4 characters per token for English
    // More accurate would use tiktoken or similar
    const words = text.trim().split(/\s+/).filter(w => w.length > 0);
    const chars = text.length;

    // Hybrid approach: average of word-based and char-based estimates
    const wordBasedEstimate = words.length * 1.3;
    const charBasedEstimate = chars / 4;

    return Math.round((wordBasedEstimate + charBasedEstimate) / 2);
}

// ===== CALCULATIONS =====
function calculateImpact(inputTokens, outputTokens, modelKey) {
    const model = MODEL_DATA[modelKey];
    const totalTokens = inputTokens + outputTokens;

    // Energy in Wh
    const energyWh = (totalTokens / 1000) * model.energyPer1kTokens;

    // CO2 in grams (converting from kg)
    const co2Grams = (energyWh / 1000) * CO2_PER_KWH * 1000;

    // Water in mL (converting from liters)
    const waterMl = (energyWh / 1000) * WATER_PER_KWH * 1000;

    return {
        inputTokens,
        outputTokens,
        totalTokens,
        energyWh,
        co2Grams,
        waterMl,
        model: model
    };
}

function getComparison(value, type) {
    const comparisons = COMPARISONS[type];
    for (let i = comparisons.length - 1; i >= 0; i--) {
        if (value >= comparisons[i].value) {
            const ratio = value / comparisons[i].value;
            if (ratio >= 1.5) {
                return `≈ ${ratio.toFixed(1)}x ${comparisons[i].text}`;
            }
            return `≈ ${comparisons[i].text}`;
        }
    }
    return `Less than ${comparisons[0].text}`;
}

// ===== UI UPDATES =====
function updatePromptStats() {
    const text = elements.promptInput.value;
    const chars = text.length;
    const words = text.trim() ? text.trim().split(/\s+/).length : 0;
    const tokens = estimateTokens(text);

    elements.charCount.textContent = `${chars} characters`;
    elements.wordCount.textContent = `${words} words`;
    elements.tokenEstimate.textContent = `~${tokens} tokens`;

    state.prompt = text;
}

function selectModel(modelKey) {
    state.selectedModel = modelKey;

    elements.modelCards.forEach(card => {
        if (card.dataset.model === modelKey) {
            card.classList.add('active');
        } else {
            card.classList.remove('active');
        }
    });
}

function animateValue(element, start, end, duration = 800) {
    const startTime = performance.now();
    const isDecimal = end < 1;

    function update(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);

        // Easing function
        const easeOut = 1 - Math.pow(1 - progress, 3);
        const current = start + (end - start) * easeOut;

        if (isDecimal) {
            element.textContent = current.toFixed(3);
        } else if (end >= 1000) {
            element.textContent = current.toFixed(1);
        } else {
            element.textContent = current.toFixed(2);
        }

        if (progress < 1) {
            requestAnimationFrame(update);
        }
    }

    requestAnimationFrame(update);
}

function updateResults(results) {
    // Animate values
    animateValue(elements.energyValue, 0, results.energyWh);
    animateValue(elements.co2Value, 0, results.co2Grams);
    animateValue(elements.waterValue, 0, results.waterMl);

    elements.tokenValue.textContent = results.totalTokens;
    elements.inputTokens.textContent = results.inputTokens;
    elements.outputTokens.textContent = results.outputTokens;

    // Update bars (max values for scaling)
    const maxEnergy = 2; // Wh
    const maxCo2 = 1; // grams
    const maxWater = 5; // mL

    setTimeout(() => {
        elements.energyBar.style.width = `${Math.min(results.energyWh / maxEnergy * 100, 100)}%`;
        elements.co2Bar.style.width = `${Math.min(results.co2Grams / maxCo2 * 100, 100)}%`;
        elements.waterBar.style.width = `${Math.min(results.waterMl / maxWater * 100, 100)}%`;
    }, 100);

    // Update comparisons
    elements.energyComparison.textContent = getComparison(results.energyWh, 'energy');
    elements.co2Comparison.textContent = getComparison(results.co2Grams / 1000, 'co2');
    elements.waterComparison.textContent = getComparison(results.waterMl, 'water');

    state.results = results;
}

function updateAIAgent(results) {
    const model = MODEL_DATA[state.selectedModel];
    const prompt = state.prompt;

    // Generate AI-like message
    let message = generateAgentMessage(results, prompt, model);

    elements.agentMessage.innerHTML = `<p class="message-content">${message}</p>`;

    // Update suggestions
    updateSuggestions(results, prompt);

    // Update comparison chart
    updateComparisonChart(results);
}

function generateAgentMessage(results, prompt, model) {
    const messages = [];

    // Energy context
    if (results.energyWh > 0.5) {
        messages.push(`⚡ <strong>High energy usage detected!</strong> Your prompt with ${model.name} consumed ${results.energyWh.toFixed(3)} Wh — equivalent to ${getComparison(results.energyWh, 'energy').replace('≈ ', '')}.`);
    } else if (results.energyWh > 0.1) {
        messages.push(`⚡ Your prompt used <strong>${results.energyWh.toFixed(3)} Wh</strong> of energy — ${getComparison(results.energyWh, 'energy').replace('≈ ', '')}.`);
    } else {
        messages.push(`⚡ <strong>Great news!</strong> Your prompt is quite efficient, using only ${results.energyWh.toFixed(3)} Wh of energy.`);
    }

    // Model efficiency comparison
    const mostEfficient = findMostEfficientModel();
    if (state.selectedModel !== mostEfficient) {
        const efficientModel = MODEL_DATA[mostEfficient];
        const savings = calculateSavings(results.totalTokens, state.selectedModel, mostEfficient);
        messages.push(`<br><br>💡 <strong>Tip:</strong> Switching to ${efficientModel.name} could reduce your energy consumption by <strong>${savings.percentage.toFixed(0)}%</strong> (saving ${savings.energySaved.toFixed(3)} Wh per prompt).`);
    }

    // Prompt optimization hints
    if (prompt.length > 500) {
        messages.push(`<br><br>✂️ Your prompt is quite detailed. Consider being more concise to reduce token usage and environmental impact.`);
    }

    return messages.join('');
}

function findMostEfficientModel() {
    let minEnergy = Infinity;
    let mostEfficient = 'mistral';

    for (const [key, model] of Object.entries(MODEL_DATA)) {
        if (model.energyPer1kTokens < minEnergy) {
            minEnergy = model.energyPer1kTokens;
            mostEfficient = key;
        }
    }

    return mostEfficient;
}

function calculateSavings(totalTokens, currentModel, alternativeModel) {
    const currentEnergy = (totalTokens / 1000) * MODEL_DATA[currentModel].energyPer1kTokens;
    const alternativeEnergy = (totalTokens / 1000) * MODEL_DATA[alternativeModel].energyPer1kTokens;

    return {
        energySaved: currentEnergy - alternativeEnergy,
        percentage: ((currentEnergy - alternativeEnergy) / currentEnergy) * 100
    };
}

function updateSuggestions(results, prompt) {
    const suggestions = [];

    // Prompt length suggestion
    if (prompt.length > 300) {
        suggestions.push({
            icon: '✂️',
            title: 'Optimize Prompt Length',
            description: `Your prompt has ${estimateTokens(prompt)} tokens. Try to be more concise — every token counts!`
        });
    }

    // Model suggestion
    const mostEfficient = findMostEfficientModel();
    if (state.selectedModel !== mostEfficient) {
        const savings = calculateSavings(results.totalTokens, state.selectedModel, mostEfficient);
        suggestions.push({
            icon: '🔄',
            title: `Switch to ${MODEL_DATA[mostEfficient].name}`,
            description: `Save ${savings.percentage.toFixed(0)}% energy without sacrificing too much capability for simpler tasks.`
        });
    }

    // Output length suggestion
    if (state.expectedOutputTokens > 1000) {
        suggestions.push({
            icon: '📝',
            title: 'Request Shorter Responses',
            description: 'Consider asking for bullet points or summaries instead of lengthy explanations.'
        });
    }

    // Batch processing suggestion
    suggestions.push({
        icon: '📦',
        title: 'Batch Similar Requests',
        description: 'Group similar prompts together to reduce overhead and improve efficiency.'
    });

    // Carbon offset suggestion
    if (results.co2Grams > 0.1) {
        suggestions.push({
            icon: '🌳',
            title: 'Consider Carbon Offsets',
            description: `Your usage produces ${results.co2Grams.toFixed(2)}g CO₂. Plant trees or support renewable energy projects!`
        });
    }

    // Render suggestions
    elements.suggestionsList.innerHTML = suggestions.map(s => `
        <div class="suggestion-card">
            <span class="suggestion-icon">${s.icon}</span>
            <div class="suggestion-content">
                <strong>${s.title}</strong>
                <p>${s.description}</p>
            </div>
        </div>
    `).join('');
}

function updateComparisonChart(results) {
    const chartHTML = Object.entries(MODEL_DATA).map(([key, model]) => {
        const modelResults = calculateImpact(results.inputTokens, results.outputTokens, key);
        const maxEnergy = MODEL_DATA.gpt4.energyPer1kTokens * results.totalTokens / 1000;
        const percentage = (modelResults.energyWh / maxEnergy) * 100;
        const isCurrent = key === state.selectedModel;

        return `
            <div class="comparison-bar">
                <span class="comparison-label">${model.icon} ${model.name}</span>
                <div class="comparison-track">
                    <div class="comparison-fill ${isCurrent ? 'current' : 'alternative'}" 
                         style="width: ${percentage}%">
                        ${modelResults.energyWh.toFixed(3)} Wh
                    </div>
                </div>
            </div>
        `;
    }).join('');

    elements.comparisonChart.innerHTML = chartHTML;
}

// ===== NLP OPTIMIZER INTEGRATION =====
let promptOptimizer = null;
let lastOptimizationResult = null;

function initNLPOptimizer() {
    if (typeof PromptOptimizer !== 'undefined') {
        promptOptimizer = new PromptOptimizer();
        console.log('🧠 NLP Prompt Optimizer initialized');
    } else {
        console.warn('⚠️ PromptOptimizer not loaded');
    }
}

function runPromptOptimization(prompt) {
    if (!promptOptimizer || !prompt.trim()) return null;

    const result = promptOptimizer.optimize(prompt);
    lastOptimizationResult = result;

    // Update UI
    displayOptimizationResults(result);

    return result;
}

function displayOptimizationResults(result) {
    const resultsContainer = document.getElementById('optimizationResults');
    const suggestionsContainer = document.getElementById('nlpSuggestions');

    if (!resultsContainer) return;

    // Only show if there are actual savings
    if (result.savings.tokensSaved <= 0) {
        resultsContainer.style.display = 'none';
        suggestionsContainer.style.display = 'none';
        document.getElementById('optimizerContent').innerHTML = `
            <p class="optimizer-intro">✅ <strong>Great job!</strong> Your prompt is already well-optimized with minimal verbosity.</p>
        `;
        return;
    }

    // Show results
    resultsContainer.style.display = 'block';

    // Update analysis scores
    const complexityScore = document.getElementById('complexityScore');
    const redundancyScore = document.getElementById('redundancyScore');
    const fillerScore = document.getElementById('fillerScore');

    if (complexityScore) {
        complexityScore.style.width = `${result.analysis.complexityScore}%`;
        document.getElementById('complexityValue').textContent = result.analysis.complexityScore;
    }
    if (redundancyScore) {
        redundancyScore.style.width = `${Math.min(result.analysis.redundancyScore * 5, 100)}%`;
        document.getElementById('redundancyValue').textContent = `${result.analysis.redundancyScore.toFixed(1)}%`;
    }
    if (fillerScore) {
        const fillerPercent = Math.min(result.analysis.fillerWordCount * 10, 100);
        fillerScore.style.width = `${fillerPercent}%`;
        document.getElementById('fillerValue').textContent = result.analysis.fillerWordCount;
    }

    // Update comparison texts
    document.getElementById('originalPromptDisplay').textContent = result.original;
    document.getElementById('optimizedPromptDisplay').textContent = result.optimized;
    document.getElementById('originalTokenCount').textContent = `${result.savings.originalTokens} tokens`;
    document.getElementById('optimizedTokenCount').textContent = `${result.savings.optimizedTokens} tokens`;

    // Update savings
    document.getElementById('tokensSaved').textContent = result.savings.tokensSaved;
    document.getElementById('energySaved').textContent = `${result.savings.energySaved.toFixed(4)} Wh`;
    document.getElementById('co2Saved').textContent = `${result.savings.co2Saved.toFixed(4)} g`;
    document.getElementById('waterSaved').textContent = `${result.savings.waterSaved.toFixed(4)} mL`;
    document.getElementById('savingsPercentage').textContent = `${result.savings.percentageSaved.toFixed(1)}%`;

    // Update NLP suggestions
    if (result.suggestions && result.suggestions.length > 0) {
        suggestionsContainer.style.display = 'block';
        const suggestionsList = document.getElementById('nlpSuggestionsList');
        suggestionsList.innerHTML = result.suggestions.map(s => `
            <div class="nlp-suggestion-item ${s.impact}">
                <span class="icon">${s.icon}</span>
                <div class="content">
                    <div class="title">${s.title}</div>
                    <div class="description">${s.description}</div>
                </div>
                <span class="impact-badge ${s.impact}">${s.impact}</span>
            </div>
        `).join('');
    } else {
        suggestionsContainer.style.display = 'none';
    }
}

function applyOptimizedPrompt() {
    if (!lastOptimizationResult) return;

    // Apply the optimized prompt
    elements.promptInput.value = lastOptimizationResult.optimized;
    updatePromptStats();

    // Visual feedback
    elements.promptInput.style.transition = 'box-shadow 0.3s ease';
    elements.promptInput.style.boxShadow = '0 0 20px rgba(139, 92, 246, 0.5)';
    setTimeout(() => {
        elements.promptInput.style.boxShadow = '';
    }, 1000);

    // Hide the optimization results since prompt is now optimized
    const resultsContainer = document.getElementById('optimizationResults');
    if (resultsContainer) {
        resultsContainer.style.display = 'none';
    }

    document.getElementById('optimizerContent').innerHTML = `
        <p class="optimizer-intro">✅ <strong>Optimized prompt applied!</strong> Your prompt is now ${lastOptimizationResult.savings.percentageSaved.toFixed(1)}% more efficient.</p>
    `;

    // Re-run analysis with new prompt
    setTimeout(() => {
        analyzePrompt();
    }, 500);
}

// ===== ENHANCED ANALYZE FUNCTION =====
async function analyzePrompt() {
    if (!state.prompt.trim()) {
        // Shake the button if no prompt
        if (typeof AnimationsEngine !== 'undefined') {
            AnimationsEngine.shake(elements.analyzeBtn);
        }
        showNotification('Please enter a prompt to analyze', 'warning');
        return;
    }

    // Show loading state
    elements.analyzeBtn.classList.add('loading');

    // Run NLP optimization
    if (promptOptimizer) {
        runPromptOptimization(state.prompt);
    }

    // Simulate processing time for better UX
    await new Promise(resolve => setTimeout(resolve, 800));

    // Calculate
    const inputTokens = estimateTokens(state.prompt);
    const outputTokens = state.expectedOutputTokens;
    const results = calculateImpact(inputTokens, outputTokens, state.selectedModel);

    // Update UI
    updateResults(results);
    updateAIAgent(results);

    // Remove loading state
    elements.analyzeBtn.classList.remove('loading');

    // Trigger success animations
    const resultsPanel = document.getElementById('resultsPanel');
    if (resultsPanel && typeof AnimationsEngine !== 'undefined') {
        // Success pulse on results panel
        AnimationsEngine.successPulse(resultsPanel);

        // Confetti from the button
        const btnRect = elements.analyzeBtn.getBoundingClientRect();
        AnimationsEngine.confetti(
            btnRect.left + btnRect.width / 2,
            btnRect.top + btnRect.height / 2
        );
    }

    // Add updating class to metric values for animation
    document.querySelectorAll('.metric-value').forEach(el => {
        el.classList.add('updating');
        setTimeout(() => el.classList.remove('updating'), 500);
    });

    // Scroll to results on mobile
    if (window.innerWidth < 1200) {
        document.getElementById('resultsPanel').scrollIntoView({ behavior: 'smooth' });
    }
}

function showNotification(message, type = 'info') {
    // Create toast notification
    const toast = document.createElement('div');
    toast.className = `toast-notification toast-${type}`;
    toast.innerHTML = `
        <span class="toast-icon">${type === 'warning' ? '⚠️' : type === 'error' ? '❌' : 'ℹ️'}</span>
        <span class="toast-message">${message}</span>
    `;
    toast.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        padding: 1rem 1.5rem;
        background: var(--bg-secondary);
        border-radius: 12px;
        box-shadow: 0 10px 40px rgba(0,0,0,0.2);
        display: flex;
        align-items: center;
        gap: 0.75rem;
        z-index: 9999;
        animation: slide-in-right 0.3s ease-out forwards;
        border-left: 4px solid ${type === 'warning' ? '#f59e0b' : type === 'error' ? '#ef4444' : '#3b82f6'};
    `;

    document.body.appendChild(toast);

    // Remove after 3 seconds
    setTimeout(() => {
        toast.style.animation = 'slide-out-right 0.3s ease-in forwards';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// Add toast animation styles
const toastStyles = document.createElement('style');
toastStyles.textContent = `
    @keyframes slide-in-right {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    @keyframes slide-out-right {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
`;
document.head.appendChild(toastStyles);

// ===== THEME TOGGLE =====
function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
}

function initTheme() {
    const savedTheme = localStorage.getItem('theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const theme = savedTheme || (prefersDark ? 'dark' : 'light');
    document.documentElement.setAttribute('data-theme', theme);
}

// ===== EVENT LISTENERS =====
function initEventListeners() {
    // Prompt input
    elements.promptInput.addEventListener('input', updatePromptStats);

    // Model selection
    elements.modelCards.forEach(card => {
        card.addEventListener('click', () => selectModel(card.dataset.model));
    });

    // Analyze button
    elements.analyzeBtn.addEventListener('click', analyzePrompt);

    // Theme toggle
    elements.themeToggle.addEventListener('click', toggleTheme);

    // Apply optimization button
    const applyBtn = document.getElementById('applyOptimizationBtn');
    if (applyBtn) {
        applyBtn.addEventListener('click', applyOptimizedPrompt);
    }

    // Keyboard shortcut
    document.addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
            analyzePrompt();
        }
    });
}

// ===== INITIALIZATION =====
function init() {
    initTheme();
    initNLPOptimizer();
    initEventListeners();
    updatePromptStats();
    updateResponseLength();

    console.log('🌱 EcoPrompt initialized');
    console.log('📊 Research-based energy estimates loaded');
    console.log('🧠 NLP Prompt Optimizer ready');
}

// Start the app
document.addEventListener('DOMContentLoaded', init);

