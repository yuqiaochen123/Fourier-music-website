/**
 * Utility functions for Fourier Music Explorer
 * Handles windowing functions, data processing, and export functionality
 */

/**
 * Apply Hann window function to audio data
 * @param {Float32Array} data - Audio data to window
 * @returns {Float32Array} Windowed audio data
 */
function applyHannWindow(data) {
    const windowed = new Float32Array(data.length);
    for (let i = 0; i < data.length; i++) {
        const windowValue = 0.5 * (1 - Math.cos(2 * Math.PI * i / (data.length - 1)));
        windowed[i] = data[i] * windowValue;
    }
    return windowed;
}

/**
 * Apply rectangular window (no windowing)
 * @param {Float32Array} data - Audio data
 * @returns {Float32Array} Same data (no modification)
 */
function applyRectangularWindow(data) {
    return new Float32Array(data);
}

/**
 * Apply window function to audio data
 * @param {Float32Array} data - Audio data
 * @param {string} windowType - Type of window ('hann' or 'rectangular')
 * @returns {Float32Array} Windowed audio data
 */
function applyWindow(data, windowType) {
    switch (windowType) {
        case 'hann':
            return applyHannWindow(data);
        case 'rectangular':
            return applyRectangularWindow(data);
        default:
            return applyHannWindow(data);
    }
}

/**
 * Smooth frequency data using simple moving average
 * @param {Float32Array} data - Frequency data
 * @param {number} windowSize - Size of smoothing window
 * @returns {Float32Array} Smoothed data
 */
function smoothFrequencyData(data, windowSize = 3) {
    const smoothed = new Float32Array(data.length);
    const halfWindow = Math.floor(windowSize / 2);
    
    for (let i = 0; i < data.length; i++) {
        let sum = 0;
        let count = 0;
        
        for (let j = Math.max(0, i - halfWindow); j <= Math.min(data.length - 1, i + halfWindow); j++) {
            sum += data[j];
            count++;
        }
        
        smoothed[i] = sum / count;
    }
    
    return smoothed;
}

/**
 * Convert frequency to note name using equal temperament
 * @param {number} frequency - Frequency in Hz
 * @returns {string} Note name (e.g., "A4", "C#5")
 */
function frequencyToNote(frequency) {
    if (frequency <= 0 || frequency < 16.35 || frequency > 7902.13) return "N/A";
    
    // A4 = 440 Hz (reference)
    const A4 = 440;
    
    // Calculate semitones from A4
    const semitones = 12 * Math.log2(frequency / A4);
    const roundedSemitones = Math.round(semitones);
    
    // Calculate note number (A4 = 69 in MIDI)
    const noteNumber = 69 + roundedSemitones;
    
    // Calculate octave and note index
    const octave = Math.floor((noteNumber - 12) / 12);
    const noteIndex = ((noteNumber % 12) + 12) % 12; // Ensure positive
    
    const noteNames = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
    
    // Handle edge cases for very low/high frequencies
    if (octave < 0) return noteNames[noteIndex] + '0';
    if (octave > 10) return noteNames[noteIndex] + '10';
    
    return noteNames[noteIndex] + octave;
}

/**
 * Find local maxima in frequency data
 * @param {Float32Array} data - Frequency data
 * @param {number} threshold - Minimum amplitude threshold
 * @param {number} minDistance - Minimum distance between peaks
 * @returns {Array} Array of {index, frequency, amplitude} objects
 */
function findLocalMaxima(data, threshold = 0.01, minDistance = 5) {
    const peaks = [];
    
    for (let i = 1; i < data.length - 1; i++) {
        if (data[i] > threshold && 
            data[i] > data[i - 1] && 
            data[i] > data[i + 1]) {
            
            // Check if this peak is far enough from existing peaks
            const isFarEnough = peaks.every(peak => 
                Math.abs(peak.index - i) >= minDistance
            );
            
            if (isFarEnough) {
                peaks.push({
                    index: i,
                    amplitude: data[i]
                });
            }
        }
    }
    
    // Sort by amplitude (descending)
    peaks.sort((a, b) => b.amplitude - a.amplitude);
    
    return peaks;
}

/**
 * Export data as CSV
 * @param {Array} data - Array of objects with frequency and amplitude
 * @param {string} filename - Name of the file to save
 */
function exportToCSV(data, filename = 'spectral_data.csv') {
    if (!data || data.length === 0) {
        console.warn('No data to export');
        return;
    }
    
    // Create CSV header
    const headers = ['Frequency (Hz)', 'Amplitude', 'Note'];
    const csvContent = [
        headers.join(','),
        ...data.map(item => [
            item.frequency.toFixed(2),
            item.amplitude.toFixed(6),
            item.note || 'N/A'
        ].join(','))
    ].join('\n');
    
    // Create and download file
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

/**
 * Format frequency for display
 * @param {number} frequency - Frequency in Hz
 * @returns {string} Formatted frequency string
 */
function formatFrequency(frequency) {
    if (frequency < 1000) {
        return frequency.toFixed(1) + ' Hz';
    } else {
        return (frequency / 1000).toFixed(2) + ' kHz';
    }
}

/**
 * Format amplitude for display
 * @param {number} amplitude - Amplitude value
 * @returns {string} Formatted amplitude string
 */
function formatAmplitude(amplitude) {
    return amplitude.toFixed(4);
}

/**
 * Calculate frequency resolution for FFT
 * @param {number} sampleRate - Audio sample rate
 * @param {number} fftSize - FFT size
 * @returns {number} Frequency resolution in Hz
 */
function getFrequencyResolution(sampleRate, fftSize) {
    return sampleRate / fftSize;
}

/**
 * Convert FFT bin index to frequency
 * @param {number} binIndex - FFT bin index
 * @param {number} sampleRate - Audio sample rate
 * @param {number} fftSize - FFT size
 * @returns {number} Frequency in Hz
 */
function binToFrequency(binIndex, sampleRate, fftSize) {
    return (binIndex * sampleRate) / fftSize;
}

/**
 * Debounce function to limit function calls
 * @param {Function} func - Function to debounce
 * @param {number} wait - Wait time in milliseconds
 * @returns {Function} Debounced function
 */
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

/**
 * Clamp value between min and max
 * @param {number} value - Value to clamp
 * @param {number} min - Minimum value
 * @param {number} max - Maximum value
 * @returns {number} Clamped value
 */
function clamp(value, min, max) {
    return Math.min(Math.max(value, min), max);
}

/**
 * Linear interpolation between two values
 * @param {number} a - Start value
 * @param {number} b - End value
 * @param {number} t - Interpolation factor (0-1)
 * @returns {number} Interpolated value
 */
function lerp(a, b, t) {
    return a + (b - a) * t;
}

// Export functions for use in other modules
window.FourierUtils = {
    applyWindow,
    applyHannWindow,
    applyRectangularWindow,
    smoothFrequencyData,
    frequencyToNote,
    findLocalMaxima,
    exportToCSV,
    formatFrequency,
    formatAmplitude,
    getFrequencyResolution,
    binToFrequency,
    debounce,
    clamp,
    lerp
};
