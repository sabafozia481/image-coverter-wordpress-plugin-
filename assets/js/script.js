/**
 * Pasha Image Converter - Browser-based Logic
 */

document.addEventListener('DOMContentLoaded', function() {
    const dropzone = document.getElementById('pasha-ic-dropzone');
    const fileInput = document.getElementById('pasha-ic-file-input');
    const previewArea = document.getElementById('pasha-ic-preview-area');
    const resultArea = document.getElementById('pasha-ic-result-area');
    const uploadBox = document.getElementById('pasha-ic-dropzone');
    
    const previewImg = document.getElementById('pasha-ic-preview-img');
    const filenameDisplay = document.getElementById('pasha-ic-filename');
    const filesizeDisplay = document.getElementById('pasha-ic-filesize');
    
    const convertBtn = document.getElementById('pasha-ic-convert-btn');
    const downloadBtn = document.getElementById('pasha-ic-download-btn');
    const resetBtn = document.getElementById('pasha-ic-reset-btn');
    const formatSelect = document.getElementById('pasha-ic-format-select');
    const qualityRange = document.getElementById('pasha-ic-quality-range');
    const qualityValue = document.getElementById('pasha-ic-quality-value');
    
    const btnText = convertBtn.querySelector('.btn-text');
    const spinner = convertBtn.querySelector('.pasha-ic-spinner');

    let currentFile = null;

    // Handle drag and drop
    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
        dropzone.addEventListener(eventName, preventDefaults, false);
    });

    function preventDefaults(e) {
        e.preventDefault();
        e.stopPropagation();
    }

    ['dragenter', 'dragover'].forEach(eventName => {
        dropzone.addEventListener(eventName, () => dropzone.classList.add('dragover'), false);
    });

    ['dragleave', 'drop'].forEach(eventName => {
        dropzone.addEventListener(eventName, () => dropzone.classList.remove('dragover'), false);
    });

    dropzone.addEventListener('drop', handleDrop, false);
    dropzone.addEventListener('click', () => fileInput.click());

    function handleDrop(e) {
        const dt = e.dataTransfer;
        const files = dt.files;
        handleFiles(files);
    }

    qualityRange.addEventListener('input', function() {
        qualityValue.textContent = this.value;
    });

    fileInput.addEventListener('change', function() {
        handleFiles(this.files);
    });

    function handleFiles(files) {
        if (files.length === 0) return;
        
        const file = files[0];
        if (!file.type.match('image.*')) {
            alert('Please select an image file (PNG, JPG, WebP).');
            return;
        }

        currentFile = file;
        displayPreview(file);
    }

    function displayPreview(file) {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onloadend = function() {
            previewImg.src = reader.result;
            filenameDisplay.textContent = file.name;
            filesizeDisplay.textContent = formatBytes(file.size);
            
            uploadBox.classList.add('pasha-ic-hidden');
            previewArea.classList.remove('pasha-ic-hidden');
            resultArea.classList.add('pasha-ic-hidden');
        };
    }

    function formatBytes(bytes, decimals = 2) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const dm = decimals < 0 ? 0 : decimals;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
    }

    // Conversion Logic
    convertBtn.addEventListener('click', async function() {
        if (!currentFile) return;

        const targetFormat = formatSelect.value;
        const extensionMap = {
            'image/webp': 'webp',
            'image/jpeg': 'jpg',
            'image/png': 'png',
            'image/bmp': 'bmp',
            'image/x-icon': 'ico'
        };
        const targetExtension = extensionMap[targetFormat] || 'png';
        
        // Show loading
        convertBtn.disabled = true;
        btnText.classList.add('pasha-ic-hidden');
        spinner.classList.remove('pasha-ic-hidden');

        try {
            const quality = parseInt(qualityRange.value) / 100;
            const convertedBlob = await convertImage(currentFile, targetFormat, quality);
            const url = URL.createObjectURL(convertedBlob);
            
            // Set up download button
            const originalName = currentFile.name.substring(0, currentFile.name.lastIndexOf('.'));
            downloadBtn.href = url;
            downloadBtn.download = `${originalName}.${targetExtension === 'jpeg' ? 'jpg' : targetExtension}`;
            
            // Show result
            resultArea.classList.remove('pasha-ic-hidden');
            convertBtn.classList.add('pasha-ic-hidden');
            
            // Scroll to result
            resultArea.scrollIntoView({ behavior: 'smooth' });

        } catch (error) {
            console.error('Conversion failed:', error);
            alert('Something went wrong during conversion. Please try again.');
        } finally {
            convertBtn.disabled = false;
            btnText.classList.remove('pasha-ic-hidden');
            spinner.classList.add('pasha-ic-hidden');
        }
    });

    function convertImage(file, format, quality) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = function(e) {
                const img = new Image();
                img.src = e.target.result;
                img.onload = function() {
                    const canvas = document.createElement('canvas');
                    canvas.width = img.width;
                    canvas.height = img.height;
                    
                    const ctx = canvas.getContext('2d');
                    ctx.drawImage(img, 0, 0);
                    
                    canvas.toBlob((blob) => {
                        if (blob && blob.type === format) {
                            resolve(blob);
                        } else {
                            reject(new Error('Format not supported by your browser'));
                        }
                    }, format, quality);
                };
                img.onerror = () => reject(new Error('Image failed to load'));
            };
            reader.onerror = () => reject(new Error('FileReader failed'));
        });
    }

    // Reset Logic
    resetBtn.addEventListener('click', function() {
        currentFile = null;
        fileInput.value = '';
        previewArea.classList.add('pasha-ic-hidden');
        resultArea.classList.add('pasha-ic-hidden');
        uploadBox.classList.remove('pasha-ic-hidden');
        convertBtn.classList.remove('pasha-ic-hidden');
    });
});
