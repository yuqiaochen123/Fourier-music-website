/**
 * UI management module for Fourier Music Explorer
 * Handles chart rendering, user interactions, and data visualization
 */

class UIManager {
    constructor() {
        this.chart = null;
        this.currentAnalysis = null;
        this.isSnapshotMode = false;
        this.snapshotData = null;
        
        this.initializeElements();
        this.setupEventListeners();
        this.initializeChart();
    }
    
    /**
     * Initialize DOM elements
     */
    initializeElements() {
        this.elements = {
            // Audio input
            micToggle: document.getElementById('mic-toggle'),
            micStatus: document.getElementById('mic-status'),
            
            // Controls
            fftSize: document.getElementById('fft-size'),
            windowFunction: document.getElementById('window-function'),
            snapshotBtn: document.getElementById('snapshot-btn'),
            resetBtn: document.getElementById('reset-btn'),
            
            // Export
            exportPng: document.getElementById('export-png'),
            exportCsv: document.getElementById('export-csv'),
            
            // Chart
            chartCanvas: document.getElementById('spectrum-chart'),
            
            // Note Detection
            primaryNote: document.getElementById('primary-note'),
            primaryFrequency: document.getElementById('primary-frequency'),
            allNotes: document.getElementById('all-notes')
        };
    }
    
    /**
     * Setup event listeners
     */
    setupEventListeners() {
        // Microphone toggle
        this.elements.micToggle.addEventListener('click', () => {
            this.toggleMicrophone();
        });
        
        // FFT size change
        this.elements.fftSize.addEventListener('change', (e) => {
            const newSize = parseInt(e.target.value);
            window.audioProcessor.updateFFTSize(newSize);
        });
        
        // Snapshot button
        this.elements.snapshotBtn.addEventListener('click', () => {
            this.takeSnapshot();
        });
        
        // Reset button
        this.elements.resetBtn.addEventListener('click', () => {
            this.resetAnalysis();
        });
        
        // Export buttons
        this.elements.exportPng.addEventListener('click', () => {
            this.exportChartAsPNG();
        });
        
        this.elements.exportCsv.addEventListener('click', () => {
            this.exportDataAsCSV();
        });
    }
    
    /**
     * Initialize Chart.js chart
     */
    initializeChart() {
        const ctx = this.elements.chartCanvas.getContext('2d');
        
        this.chart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: [],
                datasets: [{
                    label: 'Frequency Spectrum',
                    data: [],
                    borderColor: '#667eea',
                    backgroundColor: 'rgba(102, 126, 234, 0.1)',
                    borderWidth: 2,
                    fill: true,
                    tension: 0.1,
                    pointRadius: 0,
                    pointHoverRadius: 4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                interaction: {
                    intersect: false,
                    mode: 'index'
                },
                plugins: {
                    title: {
                        display: true,
                        text: 'Frequency Spectrum Analysis',
                        font: {
                            size: 16,
                            weight: 'bold'
                        }
                    },
                    legend: {
                        display: false
                    },
                    tooltip: {
                        callbacks: {
                            title: (context) => {
                                const dataIndex = context[0].dataIndex;
                                const frequency = this.getFrequencyFromIndex(dataIndex);
                                return `Frequency: ${window.FourierUtils.formatFrequency(frequency)}`;
                            },
                            label: (context) => {
                                return `Amplitude: ${context.parsed.y.toFixed(4)}`;
                            }
                        }
                    }
                },
                scales: {
                    x: {
                        type: 'linear',
                        position: 'bottom',
                        title: {
                            display: true,
                            text: 'Frequency (Hz)',
                            font: {
                                size: 14,
                                weight: 'bold'
                            }
                        },
                        grid: {
                            color: 'rgba(0, 0, 0, 0.1)'
                        },
                        ticks: {
                            callback: function(value) {
                                return window.FourierUtils.formatFrequency(value);
                            }
                        }
                    },
                    y: {
                        title: {
                            display: true,
                            text: 'Amplitude',
                            font: {
                                size: 14,
                                weight: 'bold'
                            }
                        },
                        grid: {
                            color: 'rgba(0, 0, 0, 0.1)'
                        },
                        beginAtZero: true
                    }
                },
                animation: {
                    duration: 0 // Disable animation for real-time updates
                }
            }
        });
    }
    
    /**
     * Update chart with new frequency data
     * @param {Object} frequencyData - Processed frequency data
     */
    updateChart(frequencyData) {
        if (!frequencyData || !this.chart) return;
        
        const visualizationData = window.spectralAnalyzer.getVisualizationData();
        
        if (visualizationData.length === 0) return;
        
        // Update chart data
        this.chart.data.datasets[0].data = visualizationData.map(point => ({
            x: point.frequency,
            y: point.amplitude
        }));
        
        // Update x-axis scale
        const maxFreq = Math.max(...visualizationData.map(p => p.frequency));
        this.chart.options.scales.x.max = maxFreq;
        
        // Update y-axis scale
        const maxAmp = Math.max(...visualizationData.map(p => p.amplitude));
        this.chart.options.scales.y.max = maxAmp * 1.1;
        
        this.chart.update('none'); // Update without animation
        
        // Update note detection
        this.updateNoteDetection(visualizationData);
        
        // Enable export buttons when we have data
        this.elements.exportPng.disabled = false;
        this.elements.exportCsv.disabled = false;
    }
    
    /**
     * Update note detection display
     * @param {Array} visualizationData - Frequency/amplitude data
     */
    updateNoteDetection(visualizationData) {
        if (!visualizationData || visualizationData.length === 0) {
            this.clearNoteDetection();
            return;
        }
        
        // Find peaks for note detection
        const peaks = this.findSignificantPeaks(visualizationData);
        
        if (peaks.length === 0) {
            this.clearNoteDetection();
            return;
        }
        
        // Get primary note (strongest peak)
        const primaryPeak = peaks[0];
        const primaryNote = window.FourierUtils.frequencyToNote(primaryPeak.frequency);
        
        // Update primary note display
        this.elements.primaryNote.textContent = primaryNote;
        this.elements.primaryFrequency.textContent = `(${primaryPeak.frequency.toFixed(1)} Hz)`;
        
        // Create note chips for all detected notes
        const noteChips = peaks.slice(0, 12).map((peak, index) => {
            const note = window.FourierUtils.frequencyToNote(peak.frequency);
            const strength = peak.amplitude / peaks[0].amplitude; // Relative to strongest peak
            const isStrong = strength > 0.15; // Reduced threshold - strong if > 15% of primary
            
            return `<span class="note-chip ${isStrong ? 'strong' : ''}" title="Frequency: ${peak.frequency.toFixed(1)} Hz, Amplitude: ${peak.amplitude.toFixed(4)}, Strength: ${(strength * 100).toFixed(1)}%">${note}</span>`;
        }).join('');
        
        this.elements.allNotes.innerHTML = noteChips || 'No strong peaks detected';
    }
    
    /**
     * Find significant peaks in frequency data for note detection
     * @param {Array} data - Frequency/amplitude data
     * @returns {Array} Array of peak objects sorted by amplitude
     */
    findSignificantPeaks(data) {
        const peaks = [];
        
        // Much more sensitive thresholds
        const maxAmplitude = Math.max(...data.map(d => d.amplitude));
        const minAmplitude = maxAmplitude * 0.05; // 5% of max amplitude (much more sensitive)
        const minDistance = 3; // Reduced distance between peaks
        
        // Find local maxima with better detection
        for (let i = 1; i < data.length - 1; i++) {
            const current = data[i];
            
            // More sensitive peak detection - only need to be higher than immediate neighbors
            if (current.amplitude > minAmplitude &&
                current.amplitude > data[i-1].amplitude &&
                current.amplitude > data[i+1].amplitude) {
                
                // Check minimum distance from existing peaks
                const isFarEnough = peaks.every(peak => 
                    Math.abs(peak.index - i) >= minDistance
                );
                
                if (isFarEnough && current.frequency >= 80 && current.frequency <= 2000) {
                    // Focus on musical range (roughly C2 to C7)
                    peaks.push({
                        index: i,
                        frequency: current.frequency,
                        amplitude: current.amplitude
                    });
                }
            }
        }
        
        // Sort by amplitude (descending) and return top peaks
        return peaks.sort((a, b) => b.amplitude - a.amplitude);
    }
    
    /**
     * Clear note detection display
     */
    clearNoteDetection() {
        this.elements.primaryNote.textContent = '--';
        this.elements.primaryFrequency.textContent = '(-- Hz)';
        this.elements.allNotes.textContent = 'No audio detected';
    }
    
    /**
     * Update chart with analysis results (fundamental and harmonics)
     * @param {Object} analysis - Analysis results
     */
    updateChartWithAnalysis(analysis) {
        if (!analysis || !this.chart) return;
        
        this.currentAnalysis = analysis;
        
        // Update main spectrum
        this.updateChart(window.spectralAnalyzer.currentData);
        
        // Add annotations for fundamental and harmonics
        this.addChartAnnotations(analysis);
    }
    
    /**
     * Add annotations to chart for fundamental and harmonics
     * @param {Object} analysis - Analysis results
     */
    addChartAnnotations(analysis) {
        if (!this.chart || !analysis.fundamental) return;
        
        // Clear existing annotations
        this.chart.options.plugins.annotation = {
            annotations: {}
        };
        
        // Add fundamental frequency annotation
        this.chart.options.plugins.annotation.annotations.fundamental = {
            type: 'line',
            mode: 'vertical',
            scaleID: 'x',
            value: analysis.fundamental.frequency,
            borderColor: '#ff6b6b',
            borderWidth: 3,
            label: {
                content: 'Fundamental',
                enabled: true,
                position: 'top',
                backgroundColor: '#ff6b6b',
                color: 'white',
                font: {
                    size: 12,
                    weight: 'bold'
                }
            }
        };
        
        // Add harmonic annotations
        analysis.harmonics.forEach((harmonic, index) => {
            if (harmonic.amplitude > 0 && harmonic.rank > 1) {
                this.chart.options.plugins.annotation.annotations[`harmonic_${harmonic.rank}`] = {
                    type: 'line',
                    mode: 'vertical',
                    scaleID: 'x',
                    value: harmonic.frequency,
                    borderColor: '#00b894',
                    borderWidth: 2,
                    borderDash: [5, 5],
                    label: {
                        content: `H${harmonic.rank}`,
                        enabled: true,
                        position: 'top',
                        backgroundColor: '#00b894',
                        color: 'white',
                        font: {
                            size: 10
                        }
                    }
                };
            }
        });
        
        this.chart.update('none');
    }
    
    
    /**
     * Toggle microphone recording
     */
    async toggleMicrophone() {
        const micButton = this.elements.micToggle;
        const micText = micButton.querySelector('.mic-text');
        
        if (window.audioProcessor.isRecording) {
            window.audioProcessor.stopMicrophone();
            micButton.classList.remove('recording');
            micText.textContent = 'Use Microphone';
            this.elements.snapshotBtn.disabled = true;
        } else {
            await window.audioProcessor.startMicrophone();
            micButton.classList.add('recording');
            micText.textContent = 'Stop Recording';
            this.elements.snapshotBtn.disabled = false;
        }
    }
    
    /**
     * Take snapshot of current spectrum
     */
    takeSnapshot() {
        const snapshotData = window.audioProcessor.getSnapshot();
        if (!snapshotData) {
            this.updateMicStatus('error', 'No audio data available for snapshot');
            return;
        }
        
        this.snapshotData = snapshotData;
        this.isSnapshotMode = true;
        
        // Analyze the snapshot
        const analysis = window.spectralAnalyzer.analyze(snapshotData);
        this.updateChartWithAnalysis(analysis);
        
        // Enable export buttons
        this.elements.exportPng.disabled = false;
        this.elements.exportCsv.disabled = false;
        
        this.updateMicStatus('success', 'Snapshot taken successfully');
    }
    
    /**
     * Reset analysis
     */
    resetAnalysis() {
        this.currentAnalysis = null;
        this.snapshotData = null;
        this.isSnapshotMode = false;
        
        // Clear chart
        if (this.chart) {
            this.chart.data.datasets[0].data = [];
            this.chart.options.plugins.annotation = { annotations: {} };
            this.chart.update();
        }
        
        // Clear note detection
        this.clearNoteDetection();
        
        // Disable export buttons
        this.elements.exportPng.disabled = true;
        this.elements.exportCsv.disabled = true;
        
        // Stop audio processing
        window.audioProcessor.stopPlayback();
        
        // Reset UI elements
        this.elements.micToggle.classList.remove('recording');
        this.elements.micToggle.querySelector('.mic-text').textContent = 'Use Microphone';
        this.elements.snapshotBtn.disabled = true;
        
        this.updateMicStatus('info', 'Analysis reset');
        this.updateMicStatus('info', 'Ready for new analysis');
    }
    
    /**
     * Export chart as PNG
     */
    exportChartAsPNG() {
        if (!this.chart) {
            this.updateMicStatus('error', 'No chart data to export');
            return;
        }
        
        try {
            const link = document.createElement('a');
            link.download = 'fourier_spectrum.png';
            link.href = this.chart.toBase64Image('image/png', 1.0);
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            this.updateMicStatus('success', 'Chart exported as PNG');
        } catch (error) {
            console.error('Error exporting PNG:', error);
            this.updateMicStatus('error', 'Failed to export PNG');
        }
    }
    
    /**
     * Export data as CSV
     */
    exportDataAsCSV() {
        if (!this.currentAnalysis && !window.spectralAnalyzer.currentData) {
            this.updateMicStatus('error', 'No analysis data to export');
            return;
        }
        
        try {
            // Get the full spectrum data for export
            const visualizationData = window.spectralAnalyzer.getVisualizationData();
            
            if (visualizationData.length === 0) {
                this.updateMicStatus('error', 'No spectral data to export');
                return;
            }
            
            // Convert to export format
            const exportData = visualizationData.map(point => ({
                frequency: point.frequency,
                amplitude: point.amplitude,
                note: window.FourierUtils.frequencyToNote(point.frequency)
            }));
            
            window.FourierUtils.exportToCSV(exportData, 'fourier_spectrum_data.csv');
            this.updateMicStatus('success', 'Spectral data exported as CSV');
        } catch (error) {
            console.error('Error exporting CSV:', error);
            this.updateMicStatus('error', 'Failed to export CSV');
        }
    }
    
    
    /**
     * Update microphone status message
     * @param {string} type - Status type
     * @param {string} message - Status message
     */
    updateMicStatus(type, message) {
        this.updateStatus(this.elements.micStatus, type, message);
    }
    
    /**
     * Update status message element
     * @param {HTMLElement} element - Status element
     * @param {string} type - Status type
     * @param {string} message - Status message
     */
    updateStatus(element, type, message) {
        element.textContent = message;
        element.className = `status-message ${type}`;
    }
    
    /**
     * Get frequency from chart data index
     * @param {number} index - Data index
     * @returns {number} Frequency in Hz
     */
    getFrequencyFromIndex(index) {
        if (!window.spectralAnalyzer.currentData) return 0;
        
        return window.FourierUtils.binToFrequency(
            index,
            window.spectralAnalyzer.currentData.sampleRate,
            window.spectralAnalyzer.currentData.fftSize
        );
    }
}

// Global function for audio processor to update status
window.updateAudioStatus = function(type, message) {
    if (window.uiManager) {
        window.uiManager.updateMicStatus(type, message);
    }
};

// Create global UI manager instance
window.uiManager = new UIManager();

// Export for use in other modules
window.UIManager = UIManager;
