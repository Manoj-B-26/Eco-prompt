/**
 * Advanced NLP Prompt Optimizer
 * Analyzes prompts and suggests optimizations to reduce environmental impact
 */

class PromptOptimizer {
    constructor() {
        // Filler words and phrases that can be removed
        this.fillerWords = new Set([
            'actually', 'basically', 'literally', 'really', 'very', 'quite',
            'somewhat', 'rather', 'fairly', 'pretty', 'just', 'simply',
            'honestly', 'frankly', 'certainly', 'definitely', 'absolutely',
            'obviously', 'clearly', 'naturally', 'of course', 'you know',
            'i mean', 'like', 'um', 'uh', 'well', 'so', 'anyway', 'anyways',
            'kind of', 'sort of', 'type of', 'a bit', 'a little', 'a lot'
        ]);

        // Verbose phrases and their concise alternatives
        this.verbosePhrases = {
            'in order to': 'to',
            'for the purpose of': 'to',
            'with the aim of': 'to',
            'due to the fact that': 'because',
            'owing to the fact that': 'because',
            'in light of the fact that': 'because',
            'on account of': 'because',
            'as a result of': 'because',
            'at this point in time': 'now',
            'at the present time': 'now',
            'in the event that': 'if',
            'in the case that': 'if',
            'on the condition that': 'if',
            'provided that': 'if',
            'with regard to': 'about',
            'with respect to': 'about',
            'in reference to': 'about',
            'pertaining to': 'about',
            'concerning the matter of': 'about',
            'in spite of the fact that': 'although',
            'despite the fact that': 'although',
            'regardless of the fact that': 'although',
            'a large number of': 'many',
            'a great deal of': 'much',
            'a significant amount of': 'much',
            'the vast majority of': 'most',
            'in the near future': 'soon',
            'at a later date': 'later',
            'prior to': 'before',
            'subsequent to': 'after',
            'in addition to': 'besides',
            'as well as': 'and',
            'in conjunction with': 'with',
            'for the reason that': 'because',
            'by means of': 'by',
            'in the absence of': 'without',
            'with the exception of': 'except',
            'in the vicinity of': 'near',
            'in close proximity to': 'near',
            'has the ability to': 'can',
            'is able to': 'can',
            'has the capacity to': 'can',
            'make a decision': 'decide',
            'come to a conclusion': 'conclude',
            'take into consideration': 'consider',
            'give consideration to': 'consider',
            'conduct an investigation': 'investigate',
            'perform an analysis': 'analyze',
            'make an improvement': 'improve',
            'it is important to note that': '',
            'it should be noted that': '',
            'it is worth mentioning that': '',
            'needless to say': '',
            'it goes without saying': '',
            'as a matter of fact': '',
            'the fact of the matter is': '',
            'first and foremost': 'first',
            'each and every': 'each',
            'any and all': 'all',
            'one and only': 'only',
            'null and void': 'void',
            'peace and quiet': 'quiet',
            'various different': 'various',
            'completely eliminate': 'eliminate',
            'absolutely essential': 'essential',
            'basic fundamentals': 'fundamentals',
            'end result': 'result',
            'final outcome': 'outcome',
            'future plans': 'plans',
            'past history': 'history',
            'true facts': 'facts',
            'free gift': 'gift',
            'advance planning': 'planning',
            'added bonus': 'bonus',
            'close proximity': 'proximity',
            'brief summary': 'summary',
            'general consensus': 'consensus',
            'new innovation': 'innovation',
            'unexpected surprise': 'surprise',
            'personal opinion': 'opinion',
            'whether or not': 'whether'
        };

        // Redundant question patterns
        this.redundantPatterns = [
            { pattern: /please\s+can\s+you/gi, replacement: 'please' },
            { pattern: /could\s+you\s+please\s+please/gi, replacement: 'could you please' },
            { pattern: /i\s+would\s+like\s+you\s+to/gi, replacement: 'please' },
            { pattern: /i\s+want\s+you\s+to/gi, replacement: 'please' },
            { pattern: /i\s+need\s+you\s+to/gi, replacement: 'please' },
            { pattern: /can\s+you\s+help\s+me\s+to/gi, replacement: 'help me' },
            { pattern: /would\s+you\s+be\s+able\s+to/gi, replacement: 'can you' },
            { pattern: /is\s+it\s+possible\s+for\s+you\s+to/gi, replacement: 'can you' },
            { pattern: /i\s+was\s+wondering\s+if\s+you\s+could/gi, replacement: 'please' },
            { pattern: /do\s+you\s+think\s+you\s+could/gi, replacement: 'please' }
        ];

        // Output format shortcuts
        this.formatOptimizations = {
            'give me a detailed explanation': 'explain briefly',
            'provide a comprehensive overview': 'summarize',
            'write a long detailed': 'write a concise',
            'explain in great detail': 'explain briefly',
            'give me all the information about': 'summarize',
            'tell me everything about': 'briefly describe',
            'write an essay about': 'summarize',
            'write a comprehensive guide': 'write a brief guide'
        };

        // Common instruction patterns that can be simplified
        this.instructionPatterns = [
            {
                pattern: /explain\s+(.+?)\s+to\s+me\s+like\s+i('m|am)\s+five/gi,
                replacement: 'explain $1 simply'
            },
            {
                pattern: /explain\s+(.+?)\s+in\s+simple\s+terms\s+that\s+anyone\s+can\s+understand/gi,
                replacement: 'explain $1 simply'
            },
            {
                pattern: /write\s+a\s+(.+?)\s+that\s+is\s+both\s+informative\s+and\s+engaging/gi,
                replacement: 'write an engaging $1'
            }
        ];

        // Sentence structure analysis
        this.complexConnectors = [
            'furthermore', 'moreover', 'nevertheless', 'notwithstanding',
            'consequently', 'subsequently', 'additionally', 'alternatively',
            'correspondingly', 'simultaneously', 'preliminarily'
        ];

        // Task-specific optimizations
        this.taskOptimizations = {
            code: {
                keywords: ['code', 'function', 'program', 'script', 'algorithm', 'implement'],
                suggestion: 'For code tasks, specify: language, input/output format, and constraints. Remove explanations unless needed.'
            },
            summary: {
                keywords: ['summarize', 'summary', 'tldr', 'brief', 'overview'],
                suggestion: 'For summaries, specify max length (e.g., "3 bullet points" or "50 words").'
            },
            translation: {
                keywords: ['translate', 'translation', 'convert to'],
                suggestion: 'For translations, just provide source text and target language.'
            },
            creative: {
                keywords: ['story', 'poem', 'creative', 'write a', 'compose'],
                suggestion: 'For creative tasks, set word/paragraph limits to control output length.'
            },
            analysis: {
                keywords: ['analyze', 'analysis', 'evaluate', 'assess', 'review'],
                suggestion: 'For analysis, specify the aspects to focus on to get targeted results.'
            }
        };
    }

    /**
     * Main optimization function
     */
    optimize(prompt) {
        if (!prompt || typeof prompt !== 'string') {
            return { original: prompt, optimized: prompt, savings: {}, suggestions: [] };
        }

        const analysis = this.analyzePrompt(prompt);
        let optimized = prompt;

        // Apply optimizations in order
        optimized = this.removeFillerWords(optimized);
        optimized = this.replaceVerbosePhrases(optimized);
        optimized = this.applyRedundantPatterns(optimized);
        optimized = this.applyInstructionPatterns(optimized);
        optimized = this.applyFormatOptimizations(optimized);
        optimized = this.cleanupWhitespace(optimized);

        // Calculate savings
        const originalTokens = this.estimateTokens(prompt);
        const optimizedTokens = this.estimateTokens(optimized);
        const tokensSaved = originalTokens - optimizedTokens;
        const percentageSaved = originalTokens > 0 ? (tokensSaved / originalTokens) * 100 : 0;

        return {
            original: prompt,
            optimized: optimized,
            analysis: analysis,
            savings: {
                originalTokens,
                optimizedTokens,
                tokensSaved,
                percentageSaved,
                energySaved: this.calculateEnergySaved(tokensSaved),
                co2Saved: this.calculateCO2Saved(tokensSaved),
                waterSaved: this.calculateWaterSaved(tokensSaved)
            },
            suggestions: this.generateSuggestions(prompt, analysis)
        };
    }

    /**
     * Analyze prompt characteristics
     */
    analyzePrompt(prompt) {
        const words = prompt.toLowerCase().split(/\s+/);
        const sentences = prompt.split(/[.!?]+/).filter(s => s.trim());

        return {
            wordCount: words.length,
            sentenceCount: sentences.length,
            avgWordsPerSentence: sentences.length > 0 ? words.length / sentences.length : 0,
            fillerWordCount: this.countFillerWords(prompt),
            verbosePhraseCount: this.countVerbosePhrases(prompt),
            redundancyScore: this.calculateRedundancyScore(prompt),
            complexityScore: this.calculateComplexityScore(prompt),
            taskType: this.detectTaskType(prompt),
            hasLengthConstraint: this.hasLengthConstraint(prompt),
            questionCount: (prompt.match(/\?/g) || []).length,
            politenessOverhead: this.calculatePolitenessOverhead(prompt)
        };
    }

    /**
     * Count filler words in text
     */
    countFillerWords(text) {
        const words = text.toLowerCase().split(/\s+/);
        return words.filter(w => this.fillerWords.has(w)).length;
    }

    /**
     * Count verbose phrases
     */
    countVerbosePhrases(text) {
        const lowerText = text.toLowerCase();
        let count = 0;
        for (const phrase of Object.keys(this.verbosePhrases)) {
            const matches = lowerText.match(new RegExp(phrase, 'gi'));
            if (matches) count += matches.length;
        }
        return count;
    }

    /**
     * Calculate redundancy score (0-100)
     */
    calculateRedundancyScore(text) {
        const words = text.toLowerCase().split(/\s+/);
        const uniqueWords = new Set(words);
        const repetitionRatio = 1 - (uniqueWords.size / words.length);

        // Check for repeated phrases
        const phrases = [];
        for (let i = 0; i < words.length - 2; i++) {
            phrases.push(words.slice(i, i + 3).join(' '));
        }
        const uniquePhrases = new Set(phrases);
        const phraseRepetition = phrases.length > 0 ? 1 - (uniquePhrases.size / phrases.length) : 0;

        return Math.round((repetitionRatio * 50 + phraseRepetition * 50) * 100) / 100;
    }

    /**
     * Calculate complexity score (0-100)
     */
    calculateComplexityScore(text) {
        const sentences = text.split(/[.!?]+/).filter(s => s.trim());
        const words = text.split(/\s+/);

        // Factors: sentence length, complex words, nested clauses
        const avgSentenceLength = sentences.length > 0 ? words.length / sentences.length : 0;
        const complexWords = words.filter(w => w.length > 10).length;
        const nestedClauses = (text.match(/,\s*\w+\s*,/g) || []).length;
        const complexConnectorCount = this.complexConnectors.filter(c =>
            text.toLowerCase().includes(c)
        ).length;

        const lengthScore = Math.min(avgSentenceLength / 30, 1) * 30;
        const complexWordScore = Math.min(complexWords / 10, 1) * 30;
        const nestingScore = Math.min(nestedClauses / 5, 1) * 20;
        const connectorScore = Math.min(complexConnectorCount / 5, 1) * 20;

        return Math.round(lengthScore + complexWordScore + nestingScore + connectorScore);
    }

    /**
     * Detect task type from prompt
     */
    detectTaskType(text) {
        const lowerText = text.toLowerCase();

        for (const [type, config] of Object.entries(this.taskOptimizations)) {
            if (config.keywords.some(kw => lowerText.includes(kw))) {
                return type;
            }
        }
        return 'general';
    }

    /**
     * Check if prompt has length constraints
     */
    hasLengthConstraint(text) {
        const patterns = [
            /\d+\s*words?/i,
            /\d+\s*sentences?/i,
            /\d+\s*paragraphs?/i,
            /\d+\s*bullet\s*points?/i,
            /brief(ly)?/i,
            /concise(ly)?/i,
            /short/i,
            /summary/i
        ];
        return patterns.some(p => p.test(text));
    }

    /**
     * Calculate politeness overhead
     */
    calculatePolitenessOverhead(text) {
        const politePatterns = [
            /please/gi, /thank you/gi, /thanks/gi, /kindly/gi,
            /would you mind/gi, /if you could/gi, /i appreciate/gi,
            /i would be grateful/gi, /could you please/gi
        ];

        let overhead = 0;
        for (const pattern of politePatterns) {
            const matches = text.match(pattern);
            if (matches) overhead += matches.length * 2; // ~2 tokens per polite phrase
        }
        return overhead;
    }

    /**
     * Remove filler words
     */
    removeFillerWords(text) {
        let result = text;

        // Remove standalone filler words (with word boundaries)
        for (const filler of this.fillerWords) {
            const pattern = new RegExp(`\\b${filler}\\b\\s*`, 'gi');
            result = result.replace(pattern, (match, offset) => {
                // Keep if at start of sentence or seems intentional
                const before = result.substring(Math.max(0, offset - 2), offset);
                if (/[.!?]\s*$/.test(before) || offset === 0) {
                    return match; // Keep filler at sentence start
                }
                return '';
            });
        }

        return result;
    }

    /**
     * Replace verbose phrases with concise alternatives
     */
    replaceVerbosePhrases(text) {
        let result = text;

        for (const [verbose, concise] of Object.entries(this.verbosePhrases)) {
            const pattern = new RegExp(verbose, 'gi');
            result = result.replace(pattern, concise);
        }

        return result;
    }

    /**
     * Apply redundant pattern replacements
     */
    applyRedundantPatterns(text) {
        let result = text;

        for (const { pattern, replacement } of this.redundantPatterns) {
            result = result.replace(pattern, replacement);
        }

        return result;
    }

    /**
     * Apply instruction pattern optimizations
     */
    applyInstructionPatterns(text) {
        let result = text;

        for (const { pattern, replacement } of this.instructionPatterns) {
            result = result.replace(pattern, replacement);
        }

        return result;
    }

    /**
     * Apply format optimizations
     */
    applyFormatOptimizations(text) {
        let result = text;

        for (const [verbose, concise] of Object.entries(this.formatOptimizations)) {
            const pattern = new RegExp(verbose, 'gi');
            result = result.replace(pattern, concise);
        }

        return result;
    }

    /**
     * Clean up whitespace
     */
    cleanupWhitespace(text) {
        return text
            .replace(/\s+/g, ' ')           // Multiple spaces to single
            .replace(/\s+([.,!?])/g, '$1')  // Remove space before punctuation
            .replace(/([.,!?])\s*/g, '$1 ') // Ensure space after punctuation
            .trim();
    }

    /**
     * Estimate tokens (simple approximation)
     */
    estimateTokens(text) {
        if (!text) return 0;
        const words = text.trim().split(/\s+/).filter(w => w.length > 0);
        const chars = text.length;
        return Math.round((words.length * 1.3 + chars / 4) / 2);
    }

    /**
     * Calculate energy saved (Wh) - using GPT-4 as baseline
     */
    calculateEnergySaved(tokensSaved) {
        const energyPerToken = 0.3 / 1000; // 0.3 Wh per 1000 tokens (GPT-4)
        return tokensSaved * energyPerToken;
    }

    /**
     * Calculate CO2 saved (grams)
     */
    calculateCO2Saved(tokensSaved) {
        const energySaved = this.calculateEnergySaved(tokensSaved);
        return (energySaved / 1000) * 0.4 * 1000; // Convert to grams
    }

    /**
     * Calculate water saved (mL)
     */
    calculateWaterSaved(tokensSaved) {
        const energySaved = this.calculateEnergySaved(tokensSaved);
        return (energySaved / 1000) * 1.8 * 1000; // Convert to mL
    }

    /**
     * Generate optimization suggestions
     */
    generateSuggestions(prompt, analysis) {
        const suggestions = [];

        // Task-specific suggestion
        if (analysis.taskType !== 'general') {
            const taskConfig = this.taskOptimizations[analysis.taskType];
            suggestions.push({
                type: 'task',
                icon: '🎯',
                title: `${analysis.taskType.charAt(0).toUpperCase() + analysis.taskType.slice(1)} Task Detected`,
                description: taskConfig.suggestion,
                impact: 'medium'
            });
        }

        // Length constraint suggestion
        if (!analysis.hasLengthConstraint) {
            suggestions.push({
                type: 'length',
                icon: '📏',
                title: 'Add Output Length Constraints',
                description: 'Specify desired length (e.g., "in 3 bullet points" or "under 100 words") to reduce response tokens.',
                impact: 'high'
            });
        }

        // Complexity suggestion
        if (analysis.complexityScore > 50) {
            suggestions.push({
                type: 'complexity',
                icon: '🔄',
                title: 'Simplify Sentence Structure',
                description: `Complexity score: ${analysis.complexityScore}/100. Break long sentences into shorter ones.`,
                impact: 'medium'
            });
        }

        // Redundancy suggestion
        if (analysis.redundancyScore > 20) {
            suggestions.push({
                type: 'redundancy',
                icon: '♻️',
                title: 'Remove Redundant Content',
                description: `Redundancy score: ${analysis.redundancyScore}%. Remove repeated words and phrases.`,
                impact: 'medium'
            });
        }

        // Filler words suggestion
        if (analysis.fillerWordCount > 3) {
            suggestions.push({
                type: 'filler',
                icon: '✂️',
                title: 'Remove Filler Words',
                description: `Found ${analysis.fillerWordCount} filler words (like "basically", "actually", "just").`,
                impact: 'low'
            });
        }

        // Verbose phrases suggestion
        if (analysis.verbosePhraseCount > 2) {
            suggestions.push({
                type: 'verbose',
                icon: '📝',
                title: 'Use Concise Phrasing',
                description: `Found ${analysis.verbosePhraseCount} verbose phrases that can be shortened.`,
                impact: 'medium'
            });
        }

        // Politeness overhead
        if (analysis.politenessOverhead > 5) {
            suggestions.push({
                type: 'politeness',
                icon: '👋',
                title: 'Reduce Politeness Overhead',
                description: 'LLMs don\'t require polite phrases. One "please" is enough.',
                impact: 'low'
            });
        }

        // Multiple questions
        if (analysis.questionCount > 2) {
            suggestions.push({
                type: 'questions',
                icon: '❓',
                title: 'Consolidate Questions',
                description: `${analysis.questionCount} questions detected. Consider combining related questions.`,
                impact: 'medium'
            });
        }

        // Model suggestion based on task
        if (['summary', 'translation'].includes(analysis.taskType)) {
            suggestions.push({
                type: 'model',
                icon: '🔋',
                title: 'Consider a Lighter Model',
                description: 'Simple tasks like summaries and translations work well with GPT-3.5 or Mistral.',
                impact: 'high'
            });
        }

        return suggestions;
    }

    /**
     * Get a human-readable diff between original and optimized
     */
    getDiff(original, optimized) {
        const originalWords = original.split(/\s+/);
        const optimizedWords = optimized.split(/\s+/);

        const removed = originalWords.filter(w => !optimizedWords.includes(w));
        const kept = optimizedWords.filter(w => originalWords.includes(w));

        return {
            removed,
            kept,
            originalLength: originalWords.length,
            optimizedLength: optimizedWords.length
        };
    }
}

// Export for use in main app
window.PromptOptimizer = PromptOptimizer;
